import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { OrderPayment, PaymentStatus } from './entities/order-payment.entity';
import { OrdersService } from '../orders/orders.service';
import { Order, OrderStatus } from '../orders/entities/order.entity';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    @InjectRepository(OrderPayment)
    private paymentsRepository: Repository<OrderPayment>,
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    private ordersService: OrdersService,
    private configService: ConfigService,
  ) {
    const stripeKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (stripeKey) {
      this.stripe = new Stripe(stripeKey, {
        apiVersion: '2024-11-20.acacia' as any,
      });
    }
  }

  /**
   * Create payment intent for an order
   */
  async createPaymentIntent(
    tenantId: string,
    orderId: string,
    amount: number,
    currency: string = 'usd',
    metadata?: any,
  ): Promise<{ client_secret: string; payment_intent_id: string }> {
    if (!this.stripe) {
      throw new BadRequestException('Stripe not configured');
    }

    // Verify order exists and belongs to tenant
    const order = await this.ordersService.findOne(tenantId, orderId);

    if (order.payment_status === 'paid') {
      throw new BadRequestException('Order is already paid');
    }

    // Create payment intent
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: currency.toLowerCase(),
      metadata: {
        tenant_id: tenantId,
        order_id: orderId,
        order_number: order.order_number,
        ...metadata,
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    // Update order with payment intent
    await this.ordersRepository.update(orderId, {
      stripe_payment_intent_id: paymentIntent.id,
      stripe_client_secret: paymentIntent.client_secret,
      payment_status: 'pending',
    });

    // Create payment record
    const payment = this.paymentsRepository.create({
      tenant_id: tenantId,
      order_id: orderId,
      stripe_payment_intent_id: paymentIntent.id,
      amount,
      currency: currency.toLowerCase(),
      status: PaymentStatus.PENDING,
      metadata,
    });

    await this.paymentsRepository.save(payment);

    return {
      client_secret: paymentIntent.client_secret!,
      payment_intent_id: paymentIntent.id,
    };
  }

  /**
   * Confirm payment intent (after customer completes payment)
   */
  async confirmPayment(
    tenantId: string,
    orderId: string,
    paymentIntentId: string,
  ): Promise<OrderPayment> {
    if (!this.stripe) {
      throw new BadRequestException('Stripe not configured');
    }

    // Retrieve payment intent from Stripe
    const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.metadata.tenant_id !== tenantId || paymentIntent.metadata.order_id !== orderId) {
      throw new BadRequestException('Payment intent does not match order');
    }

    // Find payment record
    const payment = await this.paymentsRepository.findOne({
      where: {
        stripe_payment_intent_id: paymentIntentId,
        tenant_id: tenantId,
        order_id: orderId,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment record not found');
    }

    // Update payment status based on Stripe status
    let newStatus: PaymentStatus;
    if (paymentIntent.status === 'succeeded') {
      newStatus = PaymentStatus.SUCCEEDED;
      
      // Update order
      await this.ordersRepository.update(orderId, {
        payment_status: 'paid',
        paid_at: new Date(),
        status: OrderStatus.ACCEPTED, // Auto-accept paid orders
      });

      payment.paid_at = new Date();
      if (paymentIntent.payment_method) {
        const paymentMethod = await this.stripe.paymentMethods.retrieve(
          typeof paymentIntent.payment_method === 'string'
            ? paymentIntent.payment_method
            : paymentIntent.payment_method.id,
        );
        payment.payment_method = paymentMethod.type;
      }
    } else if (paymentIntent.status === 'canceled') {
      newStatus = PaymentStatus.CANCELLED;
    } else {
      // Other statuses: requires_payment_method, requires_confirmation, requires_action, processing, requires_capture
      newStatus = PaymentStatus.PENDING;
    }

    payment.status = newStatus;
    await this.paymentsRepository.save(payment);

    return payment;
  }

  /**
   * Handle Stripe webhook for payment updates
   */
  async handlePaymentWebhook(event: Stripe.Event): Promise<void> {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.payment_failed':
        await this.handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.canceled':
        await this.handlePaymentCanceled(event.data.object as Stripe.PaymentIntent);
        break;

      default:
        console.log(`Unhandled payment event type: ${event.type}`);
    }
  }

  private async handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    const tenantId = paymentIntent.metadata?.tenant_id;
    const orderId = paymentIntent.metadata?.order_id;

    if (!tenantId || !orderId) return;

    await this.confirmPayment(tenantId, orderId, paymentIntent.id);
  }

  private async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    const tenantId = paymentIntent.metadata?.tenant_id;
    const orderId = paymentIntent.metadata?.order_id;

    if (!tenantId || !orderId) return;

    const payment = await this.paymentsRepository.findOne({
      where: { stripe_payment_intent_id: paymentIntent.id },
    });

    if (payment) {
      payment.status = PaymentStatus.FAILED;
      await this.paymentsRepository.save(payment);
    }

    await this.ordersRepository.update(orderId, {
      payment_status: 'failed',
    });
  }

  private async handlePaymentCanceled(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    const tenantId = paymentIntent.metadata?.tenant_id;
    const orderId = paymentIntent.metadata?.order_id;

    if (!tenantId || !orderId) return;

    const payment = await this.paymentsRepository.findOne({
      where: { stripe_payment_intent_id: paymentIntent.id },
    });

    if (payment) {
      payment.status = PaymentStatus.CANCELLED;
      await this.paymentsRepository.save(payment);
    }

    await this.ordersRepository.update(orderId, {
      payment_status: 'unpaid',
      stripe_payment_intent_id: null,
      stripe_client_secret: null,
    });
  }

  /**
   * Get payment status for an order
   */
  async getOrderPayment(tenantId: string, orderId: string): Promise<OrderPayment | null> {
    return this.paymentsRepository.findOne({
      where: {
        tenant_id: tenantId,
        order_id: orderId,
      },
      order: { created_at: 'DESC' },
    });
  }

  /**
   * Refund a payment
   */
  async refundPayment(
    tenantId: string,
    orderId: string,
    amount?: number,
  ): Promise<OrderPayment> {
    if (!this.stripe) {
      throw new BadRequestException('Stripe not configured');
    }

    const payment = await this.getOrderPayment(tenantId, orderId);
    if (!payment || !payment.stripe_payment_intent_id) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== PaymentStatus.SUCCEEDED) {
      throw new BadRequestException('Can only refund succeeded payments');
    }

    // Create refund in Stripe
    const refundAmount = amount ? Math.round(amount * 100) : undefined;
    const refund = await this.stripe.refunds.create({
      payment_intent: payment.stripe_payment_intent_id,
      amount: refundAmount,
    });

    // Update payment record
    payment.status = PaymentStatus.REFUNDED;
    payment.refunded_at = new Date();
    payment.refund_amount = refundAmount ? refundAmount / 100 : payment.amount;

    await this.paymentsRepository.save(payment);

    // Update order
    await this.ordersRepository.update(orderId, {
      payment_status: 'refunded',
    });

    return payment;
  }
}


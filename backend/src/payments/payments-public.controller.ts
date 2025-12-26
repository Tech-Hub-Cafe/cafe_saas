import {
  Controller,
  Post,
  Param,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { OrdersService } from '../orders/orders.service';
import { TenantsService } from '../tenants/tenants.service';

@Controller('payments/public')
export class PaymentsPublicController {
  constructor(
    private paymentsService: PaymentsService,
    private ordersService: OrdersService,
    private tenantsService: TenantsService,
  ) {}

  /**
   * Create payment intent for a public order
   */
  @Post('create-intent/:tenantSlug/:orderId')
  async createPaymentIntent(
    @Param('tenantSlug') tenantSlug: string,
    @Param('orderId') orderId: string,
    @Body() body: {
      currency?: string;
      metadata?: any;
    },
  ) {
    // Get tenant by slug
    const tenant = await this.tenantsService.findBySlug(tenantSlug);

    // Validate tenant is active
    if (tenant.status === 'suspended') {
      throw new BadRequestException('This cafe is currently unavailable');
    }

    if (tenant.status === 'trial' && tenant.isTrialExpired()) {
      throw new BadRequestException('This cafe trial has expired');
    }

    // Get order
    const order = await this.ordersService.findOne(tenant.id, orderId);

    if (order.payment_status === 'paid') {
      throw new BadRequestException('Order is already paid');
    }

    // Create payment intent
    return this.paymentsService.createPaymentIntent(
      tenant.id,
      orderId,
      Number(order.total_amount),
      body.currency || 'usd',
      body.metadata,
    );
  }

  /**
   * Confirm payment after customer completes payment
   */
  @Post('confirm/:tenantSlug/:orderId')
  async confirmPayment(
    @Param('tenantSlug') tenantSlug: string,
    @Param('orderId') orderId: string,
    @Body() body: {
      payment_intent_id: string;
    },
  ) {
    const tenant = await this.tenantsService.findBySlug(tenantSlug);
    
    const payment = await this.paymentsService.confirmPayment(
      tenant.id,
      orderId,
      body.payment_intent_id,
    );

    return {
      success: payment.status === 'succeeded',
      payment_status: payment.status,
      order_id: orderId,
    };
  }
}


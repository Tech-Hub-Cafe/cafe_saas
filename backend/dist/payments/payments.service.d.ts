import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { OrderPayment } from './entities/order-payment.entity';
import { OrdersService } from '../orders/orders.service';
import { Order } from '../orders/entities/order.entity';
export declare class PaymentsService {
    private paymentsRepository;
    private ordersRepository;
    private ordersService;
    private configService;
    private stripe;
    constructor(paymentsRepository: Repository<OrderPayment>, ordersRepository: Repository<Order>, ordersService: OrdersService, configService: ConfigService);
    createPaymentIntent(tenantId: string, orderId: string, amount: number, currency?: string, metadata?: any): Promise<{
        client_secret: string;
        payment_intent_id: string;
    }>;
    confirmPayment(tenantId: string, orderId: string, paymentIntentId: string): Promise<OrderPayment>;
    handlePaymentWebhook(event: Stripe.Event): Promise<void>;
    private handlePaymentSucceeded;
    private handlePaymentFailed;
    private handlePaymentCanceled;
    getOrderPayment(tenantId: string, orderId: string): Promise<OrderPayment | null>;
    refundPayment(tenantId: string, orderId: string, amount?: number): Promise<OrderPayment>;
}

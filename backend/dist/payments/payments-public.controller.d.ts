import { PaymentsService } from './payments.service';
import { OrdersService } from '../orders/orders.service';
import { TenantsService } from '../tenants/tenants.service';
export declare class PaymentsPublicController {
    private paymentsService;
    private ordersService;
    private tenantsService;
    constructor(paymentsService: PaymentsService, ordersService: OrdersService, tenantsService: TenantsService);
    createPaymentIntent(tenantSlug: string, orderId: string, body: {
        currency?: string;
        metadata?: any;
    }): Promise<{
        client_secret: string;
        payment_intent_id: string;
    }>;
    confirmPayment(tenantSlug: string, orderId: string, body: {
        payment_intent_id: string;
    }): Promise<{
        success: boolean;
        payment_status: import("./entities/order-payment.entity").PaymentStatus;
        order_id: string;
    }>;
}

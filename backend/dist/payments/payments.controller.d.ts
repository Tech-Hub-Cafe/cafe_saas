import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private paymentsService;
    constructor(paymentsService: PaymentsService);
    getOrderPayment(tenant: any, orderId: string): Promise<import("./entities/order-payment.entity").OrderPayment>;
    refundPayment(tenant: any, orderId: string, body: {
        amount?: number;
    }): Promise<import("./entities/order-payment.entity").OrderPayment>;
}

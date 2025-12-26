import { TenantBaseEntity } from '../../common/entities/base.entity';
import { Order } from '../../orders/entities/order.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';
export declare enum PaymentStatus {
    PENDING = "pending",
    SUCCEEDED = "succeeded",
    FAILED = "failed",
    CANCELLED = "cancelled",
    REFUNDED = "refunded"
}
export declare class OrderPayment extends TenantBaseEntity {
    tenant: Tenant;
    order_id: string;
    order: Order;
    stripe_payment_intent_id: string;
    amount: number;
    currency: string;
    status: PaymentStatus;
    payment_method: string;
    paid_at: Date;
    refunded_at: Date;
    refund_amount: number;
    metadata: any;
}

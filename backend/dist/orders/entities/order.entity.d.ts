import { TenantBaseEntity } from '../../common/entities/base.entity';
import { OrderItem } from './order-item.entity';
export declare enum OrderType {
    PICKUP = "pickup",
    DINE_IN = "dine_in",
    DELIVERY = "delivery"
}
export declare enum OrderStatus {
    PENDING = "pending",
    ACCEPTED = "accepted",
    PREPARING = "preparing",
    READY = "ready",
    COMPLETED = "completed",
    CANCELLED = "cancelled"
}
export declare class Order extends TenantBaseEntity {
    order_number: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    order_type: OrderType;
    status: OrderStatus;
    total_amount: number;
    special_instructions: string;
    completed_at: Date;
    payment_status: string;
    stripe_payment_intent_id: string;
    stripe_client_secret: string;
    paid_at: Date;
    items: OrderItem[];
}

import { TenantBaseEntity } from '../../common/entities/base.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';
import { TenantSubscription } from './tenant-subscription.entity';
export declare enum InvoiceStatus {
    PENDING = "pending",
    PAID = "paid",
    FAILED = "failed",
    REFUNDED = "refunded",
    VOID = "void"
}
export declare class Invoice extends TenantBaseEntity {
    tenant: Tenant;
    subscription_id: string;
    subscription: TenantSubscription;
    invoice_number: string;
    amount: number;
    tax_amount: number;
    total_amount: number;
    status: InvoiceStatus;
    stripe_invoice_id: string;
    due_date: Date;
    paid_at: Date;
}

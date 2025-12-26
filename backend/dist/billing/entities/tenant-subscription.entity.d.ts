import { TenantBaseEntity } from '../../common/entities/base.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';
import { SubscriptionPlan } from './subscription-plan.entity';
export declare enum SubscriptionStatus {
    ACTIVE = "active",
    CANCELLED = "cancelled",
    PAST_DUE = "past_due",
    INCOMPLETE = "incomplete",
    TRIALING = "trialing"
}
export declare class TenantSubscription extends TenantBaseEntity {
    tenant: Tenant;
    plan_id: string;
    plan: SubscriptionPlan;
    plan_name: string;
    billing_cycle: string;
    amount: number;
    status: SubscriptionStatus;
    stripe_subscription_id: string;
    stripe_customer_id: string;
    current_period_start: Date;
    current_period_end: Date;
    cancelled_at: Date;
}

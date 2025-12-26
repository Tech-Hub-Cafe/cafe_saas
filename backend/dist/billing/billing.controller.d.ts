import { BillingService } from './billing.service';
export declare class BillingController {
    private billingService;
    constructor(billingService: BillingService);
    getPlans(): Promise<import("./entities/subscription-plan.entity").SubscriptionPlan[]>;
    getSubscription(tenant: any): Promise<import("./entities/tenant-subscription.entity").TenantSubscription>;
    createSubscription(tenant: any, body: {
        plan_id: string;
        billing_cycle: 'monthly' | 'yearly';
        payment_method_id?: string;
    }): Promise<import("./entities/tenant-subscription.entity").TenantSubscription>;
    updateSubscription(tenant: any, body: {
        plan_id: string;
        billing_cycle: 'monthly' | 'yearly';
    }): Promise<import("./entities/tenant-subscription.entity").TenantSubscription>;
    cancelSubscription(tenant: any): Promise<import("./entities/tenant-subscription.entity").TenantSubscription>;
    getInvoices(tenant: any): Promise<import("./entities/invoice.entity").Invoice[]>;
    getInvoice(tenant: any, id: string): Promise<import("./entities/invoice.entity").Invoice>;
    createCheckoutSession(tenant: any, body: {
        plan_id: string;
        billing_cycle: 'monthly' | 'yearly';
        success_url: string;
        cancel_url: string;
    }): Promise<{
        session_id: string;
    }>;
}

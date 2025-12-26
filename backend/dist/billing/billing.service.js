"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const config_1 = require("@nestjs/config");
const stripe_1 = __importDefault(require("stripe"));
const subscription_plan_entity_1 = require("./entities/subscription-plan.entity");
const tenant_subscription_entity_1 = require("./entities/tenant-subscription.entity");
const invoice_entity_1 = require("./entities/invoice.entity");
const tenants_service_1 = require("../tenants/tenants.service");
const features_service_1 = require("../features/features.service");
let BillingService = class BillingService {
    constructor(plansRepository, subscriptionsRepository, invoicesRepository, tenantsService, featuresService, configService) {
        this.plansRepository = plansRepository;
        this.subscriptionsRepository = subscriptionsRepository;
        this.invoicesRepository = invoicesRepository;
        this.tenantsService = tenantsService;
        this.featuresService = featuresService;
        this.configService = configService;
        const stripeKey = this.configService.get('STRIPE_SECRET_KEY');
        if (stripeKey) {
            this.stripe = new stripe_1.default(stripeKey, {
                apiVersion: '2024-11-20.acacia',
            });
        }
    }
    async getPlans() {
        return this.plansRepository.find({
            where: { is_active: true },
            order: { price_monthly: 'ASC' },
        });
    }
    async getPlan(id) {
        const plan = await this.plansRepository.findOne({ where: { id } });
        if (!plan) {
            throw new common_1.NotFoundException('Subscription plan not found');
        }
        return plan;
    }
    async getOrCreateStripeCustomer(tenantId, email) {
        const tenant = await this.tenantsService.findOne(tenantId);
        const existingSubscription = await this.subscriptionsRepository.findOne({
            where: { tenant_id: tenantId },
            order: { created_at: 'DESC' },
        });
        if (existingSubscription?.stripe_customer_id) {
            return existingSubscription.stripe_customer_id;
        }
        if (!this.stripe) {
            throw new common_1.BadRequestException('Stripe not configured');
        }
        const customer = await this.stripe.customers.create({
            email,
            metadata: {
                tenant_id: tenantId,
                tenant_name: tenant.name,
            },
        });
        return customer.id;
    }
    async createSubscription(tenantId, planId, billingCycle, paymentMethodId) {
        const plan = await this.getPlan(planId);
        const tenant = await this.tenantsService.findOne(tenantId);
        const amount = billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly;
        const customerId = await this.getOrCreateStripeCustomer(tenantId, tenant.owner_email);
        let stripeSubscriptionId = null;
        if (this.stripe && paymentMethodId) {
            const priceId = await this.getOrCreateStripePrice(plan, billingCycle);
            const subscription = await this.stripe.subscriptions.create({
                customer: customerId,
                items: [{ price: priceId }],
                payment_behavior: 'default_incomplete',
                payment_settings: { save_default_payment_method: 'on_subscription' },
                expand: ['latest_invoice.payment_intent'],
                metadata: {
                    tenant_id: tenantId,
                    plan_id: planId,
                },
            });
            stripeSubscriptionId = subscription.id;
        }
        const subscription = this.subscriptionsRepository.create({
            tenant_id: tenantId,
            plan_id: planId,
            plan_name: plan.name,
            billing_cycle: billingCycle,
            amount: Number(amount),
            status: paymentMethodId ? tenant_subscription_entity_1.SubscriptionStatus.ACTIVE : tenant_subscription_entity_1.SubscriptionStatus.TRIALING,
            stripe_customer_id: customerId,
            stripe_subscription_id: stripeSubscriptionId,
        });
        const savedSubscription = await this.subscriptionsRepository.save(subscription);
        await this.tenantsService.update(tenantId, {
            plan: plan.name,
            billing_cycle: billingCycle,
            status: 'active',
        });
        await this.featuresService.syncFeaturesFromPlan(tenantId, planId);
        return savedSubscription;
    }
    async getSubscription(tenantId) {
        return this.subscriptionsRepository.findOne({
            where: { tenant_id: tenantId },
            relations: ['plan'],
            order: { created_at: 'DESC' },
        });
    }
    async cancelSubscription(tenantId) {
        const subscription = await this.getSubscription(tenantId);
        if (!subscription) {
            throw new common_1.NotFoundException('Subscription not found');
        }
        if (subscription.stripe_subscription_id && this.stripe) {
            await this.stripe.subscriptions.cancel(subscription.stripe_subscription_id);
        }
        subscription.status = tenant_subscription_entity_1.SubscriptionStatus.CANCELLED;
        subscription.cancelled_at = new Date();
        await this.subscriptionsRepository.save(subscription);
        await this.tenantsService.update(tenantId, {
            status: 'suspended',
        });
        return subscription;
    }
    async updateSubscription(tenantId, newPlanId, billingCycle) {
        const currentSubscription = await this.getSubscription(tenantId);
        if (!currentSubscription) {
            throw new common_1.NotFoundException('Subscription not found');
        }
        const newPlan = await this.getPlan(newPlanId);
        const newAmount = billingCycle === 'yearly' ? newPlan.price_yearly : newPlan.price_monthly;
        if (currentSubscription.stripe_subscription_id && this.stripe) {
            const priceId = await this.getOrCreateStripePrice(newPlan, billingCycle);
            await this.stripe.subscriptions.update(currentSubscription.stripe_subscription_id, {
                items: [{
                        id: (await this.stripe.subscriptions.retrieve(currentSubscription.stripe_subscription_id)).items.data[0].id,
                        price: priceId,
                    }],
                metadata: {
                    tenant_id: tenantId,
                    plan_id: newPlanId,
                },
            });
        }
        currentSubscription.plan_id = newPlanId;
        currentSubscription.plan_name = newPlan.name;
        currentSubscription.billing_cycle = billingCycle;
        currentSubscription.amount = Number(newAmount);
        await this.subscriptionsRepository.save(currentSubscription);
        await this.tenantsService.update(tenantId, {
            plan: newPlan.name,
            billing_cycle: billingCycle,
        });
        await this.featuresService.syncFeaturesFromPlan(tenantId, newPlanId);
        return currentSubscription;
    }
    async getInvoices(tenantId) {
        return this.invoicesRepository.find({
            where: { tenant_id: tenantId },
            relations: ['subscription'],
            order: { created_at: 'DESC' },
        });
    }
    async getInvoice(tenantId, id) {
        const invoice = await this.invoicesRepository.findOne({
            where: { id, tenant_id: tenantId },
            relations: ['subscription'],
        });
        if (!invoice) {
            throw new common_1.NotFoundException('Invoice not found');
        }
        return invoice;
    }
    async createInvoice(tenantId, subscriptionId, amount, taxAmount = 0, stripeInvoiceId) {
        const invoiceNumber = await this.generateInvoiceNumber(tenantId);
        const invoice = this.invoicesRepository.create({
            tenant_id: tenantId,
            subscription_id: subscriptionId,
            invoice_number: invoiceNumber,
            amount,
            tax_amount: taxAmount,
            total_amount: amount + taxAmount,
            status: invoice_entity_1.InvoiceStatus.PENDING,
            stripe_invoice_id: stripeInvoiceId,
        });
        return this.invoicesRepository.save(invoice);
    }
    async markInvoicePaid(invoiceId) {
        const invoice = await this.invoicesRepository.findOne({ where: { id: invoiceId } });
        if (!invoice) {
            throw new common_1.NotFoundException('Invoice not found');
        }
        invoice.status = invoice_entity_1.InvoiceStatus.PAID;
        invoice.paid_at = new Date();
        return this.invoicesRepository.save(invoice);
    }
    async handleStripeWebhook(event) {
        switch (event.type) {
            case 'invoice.payment_succeeded':
                await this.handleInvoicePaymentSucceeded(event.data.object);
                break;
            case 'invoice.payment_failed':
                await this.handleInvoicePaymentFailed(event.data.object);
                break;
            case 'customer.subscription.updated':
                await this.handleSubscriptionUpdated(event.data.object);
                break;
            case 'customer.subscription.deleted':
                await this.handleSubscriptionDeleted(event.data.object);
                break;
            default:
                console.log(`Unhandled event type: ${event.type}`);
        }
    }
    async handleInvoicePaymentSucceeded(invoice) {
        if (!invoice.subscription || typeof invoice.subscription === 'string')
            return;
        const subscription = await this.subscriptionsRepository.findOne({
            where: { stripe_subscription_id: typeof invoice.subscription === 'string' ? invoice.subscription : invoice.subscription?.id || '' },
        });
        if (!subscription)
            return;
        let dbInvoice = await this.invoicesRepository.findOne({
            where: { stripe_invoice_id: invoice.id },
        });
        if (!dbInvoice) {
            dbInvoice = await this.createInvoice(subscription.tenant_id, subscription.id, invoice.amount_paid / 100, 0, invoice.id);
        }
        await this.markInvoicePaid(dbInvoice.id);
    }
    async handleInvoicePaymentFailed(invoice) {
        if (!invoice.subscription || typeof invoice.subscription === 'string')
            return;
        const subscription = await this.subscriptionsRepository.findOne({
            where: { stripe_subscription_id: typeof invoice.subscription === 'string' ? invoice.subscription : invoice.subscription?.id || '' },
        });
        if (!subscription)
            return;
        subscription.status = tenant_subscription_entity_1.SubscriptionStatus.PAST_DUE;
        await this.subscriptionsRepository.save(subscription);
    }
    async handleSubscriptionUpdated(stripeSubscription) {
        const subscription = await this.subscriptionsRepository.findOne({
            where: { stripe_subscription_id: stripeSubscription.id },
        });
        if (!subscription)
            return;
        subscription.current_period_start = new Date(stripeSubscription.current_period_start * 1000);
        subscription.current_period_end = new Date(stripeSubscription.current_period_end * 1000);
        subscription.status = this.mapStripeStatus(stripeSubscription.status);
        await this.subscriptionsRepository.save(subscription);
    }
    async handleSubscriptionDeleted(stripeSubscription) {
        const subscription = await this.subscriptionsRepository.findOne({
            where: { stripe_subscription_id: stripeSubscription.id },
        });
        if (!subscription)
            return;
        subscription.status = tenant_subscription_entity_1.SubscriptionStatus.CANCELLED;
        subscription.cancelled_at = new Date();
        await this.subscriptionsRepository.save(subscription);
        await this.tenantsService.update(subscription.tenant_id, {
            status: 'suspended',
        });
    }
    async getOrCreateStripePrice(plan, billingCycle) {
        if (!this.stripe) {
            throw new common_1.BadRequestException('Stripe not configured');
        }
        const amount = billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly;
        const price = await this.stripe.prices.create({
            unit_amount: Math.round(Number(amount) * 100),
            currency: 'usd',
            recurring: {
                interval: billingCycle === 'yearly' ? 'year' : 'month',
            },
            product_data: {
                name: `${plan.name} (${billingCycle})`,
                metadata: {
                    plan_id: plan.id,
                },
            },
        });
        return price.id;
    }
    mapStripeStatus(status) {
        switch (status) {
            case 'active':
                return tenant_subscription_entity_1.SubscriptionStatus.ACTIVE;
            case 'canceled':
            case 'cancelled':
                return tenant_subscription_entity_1.SubscriptionStatus.CANCELLED;
            case 'past_due':
                return tenant_subscription_entity_1.SubscriptionStatus.PAST_DUE;
            case 'incomplete':
            case 'incomplete_expired':
                return tenant_subscription_entity_1.SubscriptionStatus.INCOMPLETE;
            case 'trialing':
                return tenant_subscription_entity_1.SubscriptionStatus.TRIALING;
            default:
                return tenant_subscription_entity_1.SubscriptionStatus.ACTIVE;
        }
    }
    async generateInvoiceNumber(tenantId) {
        const count = await this.invoicesRepository.count({
            where: { tenant_id: tenantId },
        });
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const sequence = String(count + 1).padStart(4, '0');
        return `INV-${year}${month}-${sequence}`;
    }
    async createCheckoutSession(tenantId, planId, billingCycle, successUrl, cancelUrl) {
        if (!this.stripe) {
            throw new common_1.BadRequestException('Stripe not configured');
        }
        const plan = await this.getPlan(planId);
        const tenant = await this.tenantsService.findOne(tenantId);
        const customerId = await this.getOrCreateStripeCustomer(tenantId, tenant.owner_email);
        const priceId = await this.getOrCreateStripePrice(plan, billingCycle);
        const session = await this.stripe.checkout.sessions.create({
            customer: customerId,
            payment_method_types: ['card'],
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            mode: 'subscription',
            success_url: successUrl,
            cancel_url: cancelUrl,
            metadata: {
                tenant_id: tenantId,
                plan_id: planId,
            },
        });
        return session.id;
    }
};
exports.BillingService = BillingService;
exports.BillingService = BillingService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(subscription_plan_entity_1.SubscriptionPlan)),
    __param(1, (0, typeorm_1.InjectRepository)(tenant_subscription_entity_1.TenantSubscription)),
    __param(2, (0, typeorm_1.InjectRepository)(invoice_entity_1.Invoice)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        tenants_service_1.TenantsService,
        features_service_1.FeaturesService,
        config_1.ConfigService])
], BillingService);
//# sourceMappingURL=billing.service.js.map
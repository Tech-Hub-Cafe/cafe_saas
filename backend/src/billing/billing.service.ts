import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { SubscriptionPlan } from './entities/subscription-plan.entity';
import { TenantSubscription, SubscriptionStatus } from './entities/tenant-subscription.entity';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';
import { TenantsService } from '../tenants/tenants.service';
import { FeaturesService } from '../features/features.service';

@Injectable()
export class BillingService {
  private stripe: Stripe;

  constructor(
    @InjectRepository(SubscriptionPlan)
    private plansRepository: Repository<SubscriptionPlan>,
    @InjectRepository(TenantSubscription)
    private subscriptionsRepository: Repository<TenantSubscription>,
    @InjectRepository(Invoice)
    private invoicesRepository: Repository<Invoice>,
    private tenantsService: TenantsService,
    private featuresService: FeaturesService,
    private configService: ConfigService,
  ) {
    const stripeKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (stripeKey) {
      this.stripe = new Stripe(stripeKey, {
        apiVersion: '2024-11-20.acacia' as any,
      });
    }
  }

  // ==================== SUBSCRIPTION PLANS ====================

  async getPlans(): Promise<SubscriptionPlan[]> {
    return this.plansRepository.find({
      where: { is_active: true },
      order: { price_monthly: 'ASC' },
    });
  }

  async getPlan(id: string): Promise<SubscriptionPlan> {
    const plan = await this.plansRepository.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException('Subscription plan not found');
    }
    return plan;
  }

  // ==================== STRIPE CUSTOMER ====================

  async getOrCreateStripeCustomer(tenantId: string, email: string): Promise<string> {
    const tenant = await this.tenantsService.findOne(tenantId);
    
    // Check if customer already exists
    const existingSubscription = await this.subscriptionsRepository.findOne({
      where: { tenant_id: tenantId },
      order: { created_at: 'DESC' },
    });

    if (existingSubscription?.stripe_customer_id) {
      return existingSubscription.stripe_customer_id;
    }

    // Create new Stripe customer
    if (!this.stripe) {
      throw new BadRequestException('Stripe not configured');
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

  // ==================== SUBSCRIPTIONS ====================

  async createSubscription(
    tenantId: string,
    planId: string,
    billingCycle: 'monthly' | 'yearly',
    paymentMethodId?: string,
  ): Promise<TenantSubscription> {
    const plan = await this.getPlan(planId);
    const tenant = await this.tenantsService.findOne(tenantId);
    
    const amount = billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly;

    // Get or create Stripe customer
    const customerId = await this.getOrCreateStripeCustomer(tenantId, tenant.owner_email);

    let stripeSubscriptionId: string | null = null;

    // Create Stripe subscription if payment method provided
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

    // Create subscription record
    const subscription = this.subscriptionsRepository.create({
      tenant_id: tenantId,
      plan_id: planId,
      plan_name: plan.name,
      billing_cycle: billingCycle,
      amount: Number(amount),
      status: paymentMethodId ? SubscriptionStatus.ACTIVE : SubscriptionStatus.TRIALING,
      stripe_customer_id: customerId,
      stripe_subscription_id: stripeSubscriptionId,
    });

    const savedSubscription = await this.subscriptionsRepository.save(subscription);

    // Update tenant plan
    await this.tenantsService.update(tenantId, {
      plan: plan.name,
      billing_cycle: billingCycle,
      status: 'active',
    });

    // Sync features from plan
    await this.featuresService.syncFeaturesFromPlan(tenantId, planId);

    return savedSubscription;
  }

  async getSubscription(tenantId: string): Promise<TenantSubscription | null> {
    return this.subscriptionsRepository.findOne({
      where: { tenant_id: tenantId },
      relations: ['plan'],
      order: { created_at: 'DESC' },
    });
  }

  async cancelSubscription(tenantId: string): Promise<TenantSubscription> {
    const subscription = await this.getSubscription(tenantId);
    
    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    if (subscription.stripe_subscription_id && this.stripe) {
      await this.stripe.subscriptions.cancel(subscription.stripe_subscription_id);
    }

    subscription.status = SubscriptionStatus.CANCELLED;
    subscription.cancelled_at = new Date();

    await this.subscriptionsRepository.save(subscription);

    // Update tenant status
    await this.tenantsService.update(tenantId, {
      status: 'suspended',
    });

    return subscription;
  }

  async updateSubscription(
    tenantId: string,
    newPlanId: string,
    billingCycle: 'monthly' | 'yearly',
  ): Promise<TenantSubscription> {
    const currentSubscription = await this.getSubscription(tenantId);
    
    if (!currentSubscription) {
      throw new NotFoundException('Subscription not found');
    }

    const newPlan = await this.getPlan(newPlanId);
    const newAmount = billingCycle === 'yearly' ? newPlan.price_yearly : newPlan.price_monthly;

    // Update Stripe subscription if exists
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

    // Update subscription record
    currentSubscription.plan_id = newPlanId;
    currentSubscription.plan_name = newPlan.name;
    currentSubscription.billing_cycle = billingCycle;
    currentSubscription.amount = Number(newAmount);

    await this.subscriptionsRepository.save(currentSubscription);

    // Update tenant
    await this.tenantsService.update(tenantId, {
      plan: newPlan.name,
      billing_cycle: billingCycle,
    });

    // Sync features from new plan
    await this.featuresService.syncFeaturesFromPlan(tenantId, newPlanId);

    return currentSubscription;
  }

  // ==================== INVOICES ====================

  async getInvoices(tenantId: string): Promise<Invoice[]> {
    return this.invoicesRepository.find({
      where: { tenant_id: tenantId },
      relations: ['subscription'],
      order: { created_at: 'DESC' },
    });
  }

  async getInvoice(tenantId: string, id: string): Promise<Invoice> {
    const invoice = await this.invoicesRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ['subscription'],
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return invoice;
  }

  async createInvoice(
    tenantId: string,
    subscriptionId: string,
    amount: number,
    taxAmount: number = 0,
    stripeInvoiceId?: string,
  ): Promise<Invoice> {
    const invoiceNumber = await this.generateInvoiceNumber(tenantId);

    const invoice = this.invoicesRepository.create({
      tenant_id: tenantId,
      subscription_id: subscriptionId,
      invoice_number: invoiceNumber,
      amount,
      tax_amount: taxAmount,
      total_amount: amount + taxAmount,
      status: InvoiceStatus.PENDING,
      stripe_invoice_id: stripeInvoiceId,
    });

    return this.invoicesRepository.save(invoice);
  }

  async markInvoicePaid(invoiceId: string): Promise<Invoice> {
    const invoice = await this.invoicesRepository.findOne({ where: { id: invoiceId } });
    
    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    invoice.status = InvoiceStatus.PAID;
    invoice.paid_at = new Date();

    return this.invoicesRepository.save(invoice);
  }

  // ==================== STRIPE WEBHOOKS ====================

  async handleStripeWebhook(event: Stripe.Event): Promise<void> {
    switch (event.type) {
      case 'invoice.payment_succeeded':
        await this.handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await this.handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  }

  private async handleInvoicePaymentSucceeded(invoice: Stripe.Invoice): Promise<void> {
    if (!invoice.subscription || typeof invoice.subscription === 'string') return;

    const subscription = await this.subscriptionsRepository.findOne({
      where: { stripe_subscription_id: typeof invoice.subscription === 'string' ? invoice.subscription : invoice.subscription?.id || '' },
    });

    if (!subscription) return;

    // Create or update invoice
    let dbInvoice = await this.invoicesRepository.findOne({
      where: { stripe_invoice_id: invoice.id },
    });

    if (!dbInvoice) {
      dbInvoice = await this.createInvoice(
        subscription.tenant_id,
        subscription.id,
        invoice.amount_paid / 100, // Convert from cents
        0,
        invoice.id,
      );
    }

    await this.markInvoicePaid(dbInvoice.id);
  }

  private async handleInvoicePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
    if (!invoice.subscription || typeof invoice.subscription === 'string') return;

    const subscription = await this.subscriptionsRepository.findOne({
      where: { stripe_subscription_id: typeof invoice.subscription === 'string' ? invoice.subscription : invoice.subscription?.id || '' },
    });

    if (!subscription) return;

    subscription.status = SubscriptionStatus.PAST_DUE;
    await this.subscriptionsRepository.save(subscription);
  }

  private async handleSubscriptionUpdated(stripeSubscription: Stripe.Subscription): Promise<void> {
    const subscription = await this.subscriptionsRepository.findOne({
      where: { stripe_subscription_id: stripeSubscription.id },
    });

    if (!subscription) return;

    subscription.current_period_start = new Date(stripeSubscription.current_period_start * 1000);
    subscription.current_period_end = new Date(stripeSubscription.current_period_end * 1000);
    subscription.status = this.mapStripeStatus(stripeSubscription.status);

    await this.subscriptionsRepository.save(subscription);
  }

  private async handleSubscriptionDeleted(stripeSubscription: Stripe.Subscription): Promise<void> {
    const subscription = await this.subscriptionsRepository.findOne({
      where: { stripe_subscription_id: stripeSubscription.id },
    });

    if (!subscription) return;

    subscription.status = SubscriptionStatus.CANCELLED;
    subscription.cancelled_at = new Date();

    await this.subscriptionsRepository.save(subscription);

    await this.tenantsService.update(subscription.tenant_id, {
      status: 'suspended',
    });
  }

  // ==================== HELPERS ====================

  private async getOrCreateStripePrice(
    plan: SubscriptionPlan,
    billingCycle: 'monthly' | 'yearly',
  ): Promise<string> {
    if (!this.stripe) {
      throw new BadRequestException('Stripe not configured');
    }

    // In a real app, you'd store price IDs in the database
    // For now, we'll create them on the fly (not recommended for production)
    const amount = billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly;

    const price = await this.stripe.prices.create({
      unit_amount: Math.round(Number(amount) * 100), // Convert to cents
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

  private mapStripeStatus(status: string): SubscriptionStatus {
    switch (status) {
      case 'active':
        return SubscriptionStatus.ACTIVE;
      case 'canceled':
      case 'cancelled':
        return SubscriptionStatus.CANCELLED;
      case 'past_due':
        return SubscriptionStatus.PAST_DUE;
      case 'incomplete':
      case 'incomplete_expired':
        return SubscriptionStatus.INCOMPLETE;
      case 'trialing':
        return SubscriptionStatus.TRIALING;
      default:
        return SubscriptionStatus.ACTIVE;
    }
  }

  private async generateInvoiceNumber(tenantId: string): Promise<string> {
    const count = await this.invoicesRepository.count({
      where: { tenant_id: tenantId },
    });

    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const sequence = String(count + 1).padStart(4, '0');

    return `INV-${year}${month}-${sequence}`;
  }

  // ==================== PAYMENT INTENT (for checkout) ====================

  async createCheckoutSession(
    tenantId: string,
    planId: string,
    billingCycle: 'monthly' | 'yearly',
    successUrl: string,
    cancelUrl: string,
  ): Promise<string> {
    if (!this.stripe) {
      throw new BadRequestException('Stripe not configured');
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
}

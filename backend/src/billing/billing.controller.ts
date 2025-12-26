import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { Tenant } from '../common/decorators/tenant.decorator';

@Controller('billing')
@UseGuards(JwtAuthGuard, TenantGuard)
export class BillingController {
  constructor(private billingService: BillingService) {}

  @Get('plans')
  async getPlans() {
    return this.billingService.getPlans();
  }

  @Get('subscription')
  async getSubscription(@Tenant() tenant: any) {
    return this.billingService.getSubscription(tenant.id);
  }

  @Post('subscription')
  async createSubscription(
    @Tenant() tenant: any,
    @Body() body: {
      plan_id: string;
      billing_cycle: 'monthly' | 'yearly';
      payment_method_id?: string;
    },
  ) {
    return this.billingService.createSubscription(
      tenant.id,
      body.plan_id,
      body.billing_cycle,
      body.payment_method_id,
    );
  }

  @Put('subscription')
  async updateSubscription(
    @Tenant() tenant: any,
    @Body() body: {
      plan_id: string;
      billing_cycle: 'monthly' | 'yearly';
    },
  ) {
    return this.billingService.updateSubscription(
      tenant.id,
      body.plan_id,
      body.billing_cycle,
    );
  }

  @Post('subscription/cancel')
  async cancelSubscription(@Tenant() tenant: any) {
    return this.billingService.cancelSubscription(tenant.id);
  }

  @Get('invoices')
  async getInvoices(@Tenant() tenant: any) {
    return this.billingService.getInvoices(tenant.id);
  }

  @Get('invoices/:id')
  async getInvoice(
    @Tenant() tenant: any,
    @Param('id') id: string,
  ) {
    return this.billingService.getInvoice(tenant.id, id);
  }

  @Post('checkout-session')
  async createCheckoutSession(
    @Tenant() tenant: any,
    @Body() body: {
      plan_id: string;
      billing_cycle: 'monthly' | 'yearly';
      success_url: string;
      cancel_url: string;
    },
  ) {
    const sessionId = await this.billingService.createCheckoutSession(
      tenant.id,
      body.plan_id,
      body.billing_cycle,
      body.success_url,
      body.cancel_url,
    );
    return { session_id: sessionId };
  }
}

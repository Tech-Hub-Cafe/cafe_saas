import {
  Controller,
  Post,
  Headers,
  Body,
  RawBodyRequest,
  Request,
} from '@nestjs/common';
import { BillingService } from './billing.service';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

// Separate controller for webhooks (no auth required)
@Controller('billing/webhook')
export class BillingWebhookController {
  constructor(
    private billingService: BillingService,
    private configService: ConfigService,
  ) {}

  @Post()
  async handleWebhook(
    @Headers('stripe-signature') signature: string,
    @Request() req: RawBodyRequest<Request>,
  ) {
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');

    if (!webhookSecret) {
      throw new Error('Stripe webhook secret not configured');
    }

    let event: Stripe.Event;

    try {
      const stripeKey = this.configService.get<string>('STRIPE_SECRET_KEY');
      if (!stripeKey) {
        throw new Error('Stripe secret key not configured');
      }

      const stripe = new Stripe(stripeKey, {
        apiVersion: '2024-11-20.acacia' as any,
      });

      const rawBody = req.rawBody as Buffer;

      event = stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      );
    } catch (err) {
      throw new Error(`Webhook signature verification failed: ${err.message}`);
    }

    await this.billingService.handleStripeWebhook(event);

    return { received: true };
  }
}


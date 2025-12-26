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
exports.BillingWebhookController = void 0;
const common_1 = require("@nestjs/common");
const billing_service_1 = require("./billing.service");
const config_1 = require("@nestjs/config");
const stripe_1 = __importDefault(require("stripe"));
let BillingWebhookController = class BillingWebhookController {
    constructor(billingService, configService) {
        this.billingService = billingService;
        this.configService = configService;
    }
    async handleWebhook(signature, req) {
        const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET');
        if (!webhookSecret) {
            throw new Error('Stripe webhook secret not configured');
        }
        let event;
        try {
            const stripeKey = this.configService.get('STRIPE_SECRET_KEY');
            if (!stripeKey) {
                throw new Error('Stripe secret key not configured');
            }
            const stripe = new stripe_1.default(stripeKey, {
                apiVersion: '2024-11-20.acacia',
            });
            const rawBody = req.rawBody;
            event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
        }
        catch (err) {
            throw new Error(`Webhook signature verification failed: ${err.message}`);
        }
        await this.billingService.handleStripeWebhook(event);
        return { received: true };
    }
};
exports.BillingWebhookController = BillingWebhookController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Headers)('stripe-signature')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BillingWebhookController.prototype, "handleWebhook", null);
exports.BillingWebhookController = BillingWebhookController = __decorate([
    (0, common_1.Controller)('billing/webhook'),
    __metadata("design:paramtypes", [billing_service_1.BillingService,
        config_1.ConfigService])
], BillingWebhookController);
//# sourceMappingURL=billing-webhook.controller.js.map
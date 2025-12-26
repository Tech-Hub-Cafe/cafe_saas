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
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const config_1 = require("@nestjs/config");
const stripe_1 = __importDefault(require("stripe"));
const order_payment_entity_1 = require("./entities/order-payment.entity");
const orders_service_1 = require("../orders/orders.service");
const order_entity_1 = require("../orders/entities/order.entity");
let PaymentsService = class PaymentsService {
    constructor(paymentsRepository, ordersRepository, ordersService, configService) {
        this.paymentsRepository = paymentsRepository;
        this.ordersRepository = ordersRepository;
        this.ordersService = ordersService;
        this.configService = configService;
        const stripeKey = this.configService.get('STRIPE_SECRET_KEY');
        if (stripeKey) {
            this.stripe = new stripe_1.default(stripeKey, {
                apiVersion: '2024-11-20.acacia',
            });
        }
    }
    async createPaymentIntent(tenantId, orderId, amount, currency = 'usd', metadata) {
        if (!this.stripe) {
            throw new common_1.BadRequestException('Stripe not configured');
        }
        const order = await this.ordersService.findOne(tenantId, orderId);
        if (order.payment_status === 'paid') {
            throw new common_1.BadRequestException('Order is already paid');
        }
        const paymentIntent = await this.stripe.paymentIntents.create({
            amount: Math.round(amount * 100),
            currency: currency.toLowerCase(),
            metadata: {
                tenant_id: tenantId,
                order_id: orderId,
                order_number: order.order_number,
                ...metadata,
            },
            automatic_payment_methods: {
                enabled: true,
            },
        });
        await this.ordersRepository.update(orderId, {
            stripe_payment_intent_id: paymentIntent.id,
            stripe_client_secret: paymentIntent.client_secret,
            payment_status: 'pending',
        });
        const payment = this.paymentsRepository.create({
            tenant_id: tenantId,
            order_id: orderId,
            stripe_payment_intent_id: paymentIntent.id,
            amount,
            currency: currency.toLowerCase(),
            status: order_payment_entity_1.PaymentStatus.PENDING,
            metadata,
        });
        await this.paymentsRepository.save(payment);
        return {
            client_secret: paymentIntent.client_secret,
            payment_intent_id: paymentIntent.id,
        };
    }
    async confirmPayment(tenantId, orderId, paymentIntentId) {
        if (!this.stripe) {
            throw new common_1.BadRequestException('Stripe not configured');
        }
        const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
        if (paymentIntent.metadata.tenant_id !== tenantId || paymentIntent.metadata.order_id !== orderId) {
            throw new common_1.BadRequestException('Payment intent does not match order');
        }
        const payment = await this.paymentsRepository.findOne({
            where: {
                stripe_payment_intent_id: paymentIntentId,
                tenant_id: tenantId,
                order_id: orderId,
            },
        });
        if (!payment) {
            throw new common_1.NotFoundException('Payment record not found');
        }
        let newStatus;
        if (paymentIntent.status === 'succeeded') {
            newStatus = order_payment_entity_1.PaymentStatus.SUCCEEDED;
            await this.ordersRepository.update(orderId, {
                payment_status: 'paid',
                paid_at: new Date(),
                status: order_entity_1.OrderStatus.ACCEPTED,
            });
            payment.paid_at = new Date();
            if (paymentIntent.payment_method) {
                const paymentMethod = await this.stripe.paymentMethods.retrieve(typeof paymentIntent.payment_method === 'string'
                    ? paymentIntent.payment_method
                    : paymentIntent.payment_method.id);
                payment.payment_method = paymentMethod.type;
            }
        }
        else if (paymentIntent.status === 'canceled') {
            newStatus = order_payment_entity_1.PaymentStatus.CANCELLED;
        }
        else {
            newStatus = order_payment_entity_1.PaymentStatus.PENDING;
        }
        payment.status = newStatus;
        await this.paymentsRepository.save(payment);
        return payment;
    }
    async handlePaymentWebhook(event) {
        switch (event.type) {
            case 'payment_intent.succeeded':
                await this.handlePaymentSucceeded(event.data.object);
                break;
            case 'payment_intent.payment_failed':
                await this.handlePaymentFailed(event.data.object);
                break;
            case 'payment_intent.canceled':
                await this.handlePaymentCanceled(event.data.object);
                break;
            default:
                console.log(`Unhandled payment event type: ${event.type}`);
        }
    }
    async handlePaymentSucceeded(paymentIntent) {
        const tenantId = paymentIntent.metadata?.tenant_id;
        const orderId = paymentIntent.metadata?.order_id;
        if (!tenantId || !orderId)
            return;
        await this.confirmPayment(tenantId, orderId, paymentIntent.id);
    }
    async handlePaymentFailed(paymentIntent) {
        const tenantId = paymentIntent.metadata?.tenant_id;
        const orderId = paymentIntent.metadata?.order_id;
        if (!tenantId || !orderId)
            return;
        const payment = await this.paymentsRepository.findOne({
            where: { stripe_payment_intent_id: paymentIntent.id },
        });
        if (payment) {
            payment.status = order_payment_entity_1.PaymentStatus.FAILED;
            await this.paymentsRepository.save(payment);
        }
        await this.ordersRepository.update(orderId, {
            payment_status: 'failed',
        });
    }
    async handlePaymentCanceled(paymentIntent) {
        const tenantId = paymentIntent.metadata?.tenant_id;
        const orderId = paymentIntent.metadata?.order_id;
        if (!tenantId || !orderId)
            return;
        const payment = await this.paymentsRepository.findOne({
            where: { stripe_payment_intent_id: paymentIntent.id },
        });
        if (payment) {
            payment.status = order_payment_entity_1.PaymentStatus.CANCELLED;
            await this.paymentsRepository.save(payment);
        }
        await this.ordersRepository.update(orderId, {
            payment_status: 'unpaid',
            stripe_payment_intent_id: null,
            stripe_client_secret: null,
        });
    }
    async getOrderPayment(tenantId, orderId) {
        return this.paymentsRepository.findOne({
            where: {
                tenant_id: tenantId,
                order_id: orderId,
            },
            order: { created_at: 'DESC' },
        });
    }
    async refundPayment(tenantId, orderId, amount) {
        if (!this.stripe) {
            throw new common_1.BadRequestException('Stripe not configured');
        }
        const payment = await this.getOrderPayment(tenantId, orderId);
        if (!payment || !payment.stripe_payment_intent_id) {
            throw new common_1.NotFoundException('Payment not found');
        }
        if (payment.status !== order_payment_entity_1.PaymentStatus.SUCCEEDED) {
            throw new common_1.BadRequestException('Can only refund succeeded payments');
        }
        const refundAmount = amount ? Math.round(amount * 100) : undefined;
        const refund = await this.stripe.refunds.create({
            payment_intent: payment.stripe_payment_intent_id,
            amount: refundAmount,
        });
        payment.status = order_payment_entity_1.PaymentStatus.REFUNDED;
        payment.refunded_at = new Date();
        payment.refund_amount = refundAmount ? refundAmount / 100 : payment.amount;
        await this.paymentsRepository.save(payment);
        await this.ordersRepository.update(orderId, {
            payment_status: 'refunded',
        });
        return payment;
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(order_payment_entity_1.OrderPayment)),
    __param(1, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        orders_service_1.OrdersService,
        config_1.ConfigService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map
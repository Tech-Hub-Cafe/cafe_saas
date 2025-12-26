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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsPublicController = void 0;
const common_1 = require("@nestjs/common");
const payments_service_1 = require("./payments.service");
const orders_service_1 = require("../orders/orders.service");
const tenants_service_1 = require("../tenants/tenants.service");
let PaymentsPublicController = class PaymentsPublicController {
    constructor(paymentsService, ordersService, tenantsService) {
        this.paymentsService = paymentsService;
        this.ordersService = ordersService;
        this.tenantsService = tenantsService;
    }
    async createPaymentIntent(tenantSlug, orderId, body) {
        const tenant = await this.tenantsService.findBySlug(tenantSlug);
        if (tenant.status === 'suspended') {
            throw new common_1.BadRequestException('This cafe is currently unavailable');
        }
        if (tenant.status === 'trial' && tenant.isTrialExpired()) {
            throw new common_1.BadRequestException('This cafe trial has expired');
        }
        const order = await this.ordersService.findOne(tenant.id, orderId);
        if (order.payment_status === 'paid') {
            throw new common_1.BadRequestException('Order is already paid');
        }
        return this.paymentsService.createPaymentIntent(tenant.id, orderId, Number(order.total_amount), body.currency || 'usd', body.metadata);
    }
    async confirmPayment(tenantSlug, orderId, body) {
        const tenant = await this.tenantsService.findBySlug(tenantSlug);
        const payment = await this.paymentsService.confirmPayment(tenant.id, orderId, body.payment_intent_id);
        return {
            success: payment.status === 'succeeded',
            payment_status: payment.status,
            order_id: orderId,
        };
    }
};
exports.PaymentsPublicController = PaymentsPublicController;
__decorate([
    (0, common_1.Post)('create-intent/:tenantSlug/:orderId'),
    __param(0, (0, common_1.Param)('tenantSlug')),
    __param(1, (0, common_1.Param)('orderId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], PaymentsPublicController.prototype, "createPaymentIntent", null);
__decorate([
    (0, common_1.Post)('confirm/:tenantSlug/:orderId'),
    __param(0, (0, common_1.Param)('tenantSlug')),
    __param(1, (0, common_1.Param)('orderId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], PaymentsPublicController.prototype, "confirmPayment", null);
exports.PaymentsPublicController = PaymentsPublicController = __decorate([
    (0, common_1.Controller)('payments/public'),
    __metadata("design:paramtypes", [payments_service_1.PaymentsService,
        orders_service_1.OrdersService,
        tenants_service_1.TenantsService])
], PaymentsPublicController);
//# sourceMappingURL=payments-public.controller.js.map
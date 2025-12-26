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
exports.OrdersPublicController = void 0;
const common_1 = require("@nestjs/common");
const orders_service_1 = require("./orders.service");
const tenants_service_1 = require("../tenants/tenants.service");
const menu_service_1 = require("../menu/menu.service");
let OrdersPublicController = class OrdersPublicController {
    constructor(ordersService, tenantsService, menuService) {
        this.ordersService = ordersService;
        this.tenantsService = tenantsService;
        this.menuService = menuService;
    }
    async createPublicOrder(tenantSlug, orderData) {
        const tenant = await this.tenantsService.findBySlug(tenantSlug);
        if (tenant.status === 'suspended') {
            throw new common_1.BadRequestException('This cafe is currently unavailable');
        }
        if (tenant.status === 'trial' && tenant.isTrialExpired()) {
            throw new common_1.BadRequestException('This cafe trial has expired');
        }
        if (!orderData.items || orderData.items.length === 0) {
            throw new common_1.BadRequestException('Order must contain at least one item');
        }
        if (!orderData.order_type || !['pickup', 'dine_in', 'delivery'].includes(orderData.order_type)) {
            throw new common_1.BadRequestException('Invalid order type');
        }
        const orderItems = [];
        for (const item of orderData.items) {
            try {
                const menuItem = await this.menuService.getItem(tenant.id, item.menu_item_id);
                if (!menuItem.is_available) {
                    throw new common_1.BadRequestException(`Item "${menuItem.name}" is not available`);
                }
                orderItems.push({
                    menu_item_id: item.menu_item_id,
                    item_name: menuItem.name,
                    item_price: Number(menuItem.price),
                    quantity: item.quantity,
                    special_instructions: item.special_instructions,
                });
            }
            catch (error) {
                throw new common_1.BadRequestException(`Menu item "${item.menu_item_id}" not found`);
            }
        }
        const order = await this.ordersService.create(tenant.id, {
            customer_name: orderData.customer_name,
            customer_email: orderData.customer_email,
            customer_phone: orderData.customer_phone,
            order_type: orderData.order_type,
            items: orderItems,
            special_instructions: orderData.special_instructions,
        });
        return {
            success: true,
            order: {
                id: order.id,
                order_number: order.order_number,
                status: order.status,
                total_amount: order.total_amount,
                payment_status: order.payment_status || 'unpaid',
                created_at: order.created_at,
            },
        };
    }
};
exports.OrdersPublicController = OrdersPublicController;
__decorate([
    (0, common_1.Post)(':tenantSlug'),
    __param(0, (0, common_1.Param)('tenantSlug')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersPublicController.prototype, "createPublicOrder", null);
exports.OrdersPublicController = OrdersPublicController = __decorate([
    (0, common_1.Controller)('orders/public'),
    __metadata("design:paramtypes", [orders_service_1.OrdersService,
        tenants_service_1.TenantsService,
        menu_service_1.MenuService])
], OrdersPublicController);
//# sourceMappingURL=orders-public.controller.js.map
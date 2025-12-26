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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const order_entity_1 = require("./entities/order.entity");
const order_item_entity_1 = require("./entities/order-item.entity");
const usage_service_1 = require("../usage/usage.service");
let OrdersService = class OrdersService {
    constructor(ordersRepository, orderItemsRepository, usageService) {
        this.ordersRepository = ordersRepository;
        this.orderItemsRepository = orderItemsRepository;
        this.usageService = usageService;
    }
    async create(tenantId, orderData) {
        const orderNumber = await this.generateOrderNumber(tenantId);
        const totalAmount = orderData.items.reduce((sum, item) => sum + item.item_price * item.quantity, 0);
        const order = this.ordersRepository.create({
            order_number: orderNumber,
            customer_name: orderData.customer_name,
            customer_email: orderData.customer_email,
            customer_phone: orderData.customer_phone,
            order_type: orderData.order_type,
            total_amount: totalAmount,
            special_instructions: orderData.special_instructions,
            status: order_entity_1.OrderStatus.PENDING,
        });
        order.tenant_id = tenantId;
        const savedOrder = await this.ordersRepository.save(order);
        const items = orderData.items.map((item) => this.orderItemsRepository.create({
            tenant_id: tenantId,
            order_id: savedOrder.id,
            menu_item_id: item.menu_item_id,
            item_name: item.item_name,
            item_price: item.item_price,
            quantity: item.quantity,
            special_instructions: item.special_instructions,
        }));
        await this.orderItemsRepository.save(items);
        await this.usageService.trackOrderCreated(tenantId);
        return this.findOne(tenantId, savedOrder.id);
    }
    async findAll(tenantId) {
        return this.ordersRepository.find({
            where: { tenant_id: tenantId },
            relations: ['items'],
            order: { created_at: 'DESC' },
        });
    }
    async findOne(tenantId, id) {
        const order = await this.ordersRepository.findOne({
            where: { id, tenant_id: tenantId },
            relations: ['items'],
        });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        return order;
    }
    async updateStatus(tenantId, id, status) {
        const order = await this.findOne(tenantId, id);
        const updateData = { status };
        if (status === order_entity_1.OrderStatus.COMPLETED) {
            updateData.completed_at = new Date();
        }
        await this.ordersRepository.update(id, updateData);
        return this.findOne(tenantId, id);
    }
    async generateOrderNumber(tenantId) {
        const today = new Date();
        const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
        const startOfDay = new Date(today);
        startOfDay.setHours(0, 0, 0, 0);
        const count = await this.ordersRepository
            .createQueryBuilder('order')
            .where('order.tenant_id = :tenantId', { tenantId })
            .andWhere('order.created_at >= :startOfDay', { startOfDay })
            .getCount();
        const sequence = (count + 1).toString().padStart(4, '0');
        return `${dateStr}-${sequence}`;
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __param(1, (0, typeorm_1.InjectRepository)(order_item_entity_1.OrderItem)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        usage_service_1.UsageService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map
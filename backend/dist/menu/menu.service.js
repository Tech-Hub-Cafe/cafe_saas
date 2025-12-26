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
exports.MenuService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const menu_category_entity_1 = require("./entities/menu-category.entity");
const menu_item_entity_1 = require("./entities/menu-item.entity");
let MenuService = class MenuService {
    constructor(categoriesRepository, itemsRepository) {
        this.categoriesRepository = categoriesRepository;
        this.itemsRepository = itemsRepository;
    }
    async createCategory(tenantId, data) {
        const category = this.categoriesRepository.create({
            tenant_id: tenantId,
            ...data,
        });
        return this.categoriesRepository.save(category);
    }
    async getCategories(tenantId) {
        return this.categoriesRepository.find({
            where: { tenant_id: tenantId, is_active: true },
            relations: ['items'],
            order: { display_order: 'ASC', name: 'ASC' },
        });
    }
    async updateCategory(tenantId, id, data) {
        await this.categoriesRepository.update({ id, tenant_id: tenantId }, data);
        return this.categoriesRepository.findOne({
            where: { id, tenant_id: tenantId },
        });
    }
    async deleteCategory(tenantId, id) {
        await this.categoriesRepository.delete({ id, tenant_id: tenantId });
    }
    async createItem(tenantId, data) {
        const item = this.itemsRepository.create({
            tenant_id: tenantId,
            ...data,
        });
        return this.itemsRepository.save(item);
    }
    async getItems(tenantId, categoryId) {
        const where = { tenant_id: tenantId, is_available: true };
        if (categoryId) {
            where.category_id = categoryId;
        }
        return this.itemsRepository.find({
            where,
            relations: ['category'],
            order: { display_order: 'ASC', name: 'ASC' },
        });
    }
    async getItem(tenantId, id) {
        const item = await this.itemsRepository.findOne({
            where: { id, tenant_id: tenantId },
            relations: ['category'],
        });
        if (!item) {
            throw new common_1.NotFoundException('Menu item not found');
        }
        return item;
    }
    async updateItem(tenantId, id, data) {
        await this.itemsRepository.update({ id, tenant_id: tenantId }, data);
        return this.getItem(tenantId, id);
    }
    async deleteItem(tenantId, id) {
        await this.itemsRepository.delete({ id, tenant_id: tenantId });
    }
    async getPublicMenu(tenantId) {
        const categories = await this.getCategories(tenantId);
        const items = await this.getItems(tenantId);
        return categories.map((category) => ({
            ...category,
            items: items.filter((item) => item.category_id === category.id),
        }));
    }
};
exports.MenuService = MenuService;
exports.MenuService = MenuService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(menu_category_entity_1.MenuCategory)),
    __param(1, (0, typeorm_1.InjectRepository)(menu_item_entity_1.MenuItem)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], MenuService);
//# sourceMappingURL=menu.service.js.map
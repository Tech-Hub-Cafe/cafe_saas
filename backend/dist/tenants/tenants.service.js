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
exports.TenantsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const tenant_entity_1 = require("./entities/tenant.entity");
const users_service_1 = require("../users/users.service");
let TenantsService = class TenantsService {
    constructor(tenantsRepository, usersService) {
        this.tenantsRepository = tenantsRepository;
        this.usersService = usersService;
    }
    async create(data) {
        const slug = this.generateSlug(data.name);
        const trialDays = data.trial_days || 7;
        const trialStart = new Date();
        const trialEnd = new Date(trialStart);
        trialEnd.setDate(trialEnd.getDate() + trialDays);
        const tenant = this.tenantsRepository.create({
            name: data.name,
            slug,
            owner_email: data.owner_email,
            trial_start_date: trialStart,
            trial_end_date: trialEnd,
            trial_days: trialDays,
            status: 'trial',
            plan: 'trial',
        });
        return this.tenantsRepository.save(tenant);
    }
    async findAll() {
        return this.tenantsRepository.find({
            relations: ['users'],
            order: { created_at: 'DESC' },
        });
    }
    async findOne(id) {
        const tenant = await this.tenantsRepository.findOne({
            where: { id },
            relations: ['users'],
        });
        if (!tenant) {
            throw new common_1.NotFoundException('Tenant not found');
        }
        return tenant;
    }
    async findBySlug(slug) {
        const tenant = await this.tenantsRepository.findOne({
            where: { slug },
        });
        if (!tenant) {
            throw new common_1.NotFoundException('Tenant not found');
        }
        return tenant;
    }
    async update(id, data) {
        await this.tenantsRepository.update(id, data);
        return this.findOne(id);
    }
    async extendTrial(id, additionalDays) {
        const tenant = await this.findOne(id);
        if (tenant.status !== 'trial') {
            throw new Error('Can only extend trial for tenants in trial status');
        }
        const currentEndDate = tenant.trial_end_date || new Date();
        const newEndDate = new Date(currentEndDate);
        newEndDate.setDate(newEndDate.getDate() + additionalDays);
        return this.update(id, {
            trial_end_date: newEndDate,
            trial_days: tenant.trial_days + additionalDays,
        });
    }
    async activate(id, plan) {
        return this.update(id, {
            status: 'active',
            plan,
        });
    }
    async suspend(id) {
        return this.update(id, {
            status: 'suspended',
        });
    }
    async getStats(id) {
        const tenant = await this.findOne(id);
        const staffCount = await this.usersService.countByTenant(id);
        return {
            tenant,
            staff_count: staffCount,
            trial_active: tenant.isTrialActive(),
            trial_expired: tenant.isTrialExpired(),
        };
    }
    generateSlug(name) {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
            .substring(0, 100);
    }
};
exports.TenantsService = TenantsService;
exports.TenantsService = TenantsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(tenant_entity_1.Tenant)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        users_service_1.UsersService])
], TenantsService);
//# sourceMappingURL=tenants.service.js.map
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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const tenant_entity_1 = require("../tenants/entities/tenant.entity");
const user_entity_1 = require("../users/entities/user.entity");
const tenants_service_1 = require("../tenants/tenants.service");
const users_service_1 = require("../users/users.service");
let AdminService = class AdminService {
    constructor(tenantsRepository, usersRepository, tenantsService, usersService) {
        this.tenantsRepository = tenantsRepository;
        this.usersRepository = usersRepository;
        this.tenantsService = tenantsService;
        this.usersService = usersService;
    }
    async getAllTenants() {
        const tenants = await this.tenantsRepository.find({
            order: { created_at: 'DESC' },
        });
        const tenantsWithStats = await Promise.all(tenants.map(async (tenant) => {
            const staffCount = await this.usersService.countByTenant(tenant.id);
            return {
                id: tenant.id,
                name: tenant.name,
                slug: tenant.slug,
                owner_email: tenant.owner_email,
                status: tenant.status,
                plan: tenant.plan,
                trial_start_date: tenant.trial_start_date,
                trial_end_date: tenant.trial_end_date,
                trial_days: tenant.trial_days,
                is_trial_active: tenant.isTrialActive(),
                is_trial_expired: tenant.isTrialExpired(),
                staff_count: staffCount,
                created_at: tenant.created_at,
            };
        }));
        return tenantsWithStats;
    }
    async getTenantDetails(id) {
        return this.tenantsService.getStats(id);
    }
    async extendTrial(tenantId, additionalDays) {
        return this.tenantsService.extendTrial(tenantId, additionalDays);
    }
    async activateTenant(tenantId, plan) {
        return this.tenantsService.activate(tenantId, plan);
    }
    async suspendTenant(tenantId) {
        return this.tenantsService.suspend(tenantId);
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(tenant_entity_1.Tenant)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        tenants_service_1.TenantsService,
        users_service_1.UsersService])
], AdminService);
//# sourceMappingURL=admin.service.js.map
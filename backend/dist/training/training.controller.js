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
exports.TrainingController = void 0;
const common_1 = require("@nestjs/common");
const training_service_1 = require("./training.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const tenant_guard_1 = require("../common/guards/tenant.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const tenant_decorator_1 = require("../common/decorators/tenant.decorator");
const user_decorator_1 = require("../common/decorators/user.decorator");
const user_entity_1 = require("../users/entities/user.entity");
let TrainingController = class TrainingController {
    constructor(trainingService) {
        this.trainingService = trainingService;
    }
    async createModule(tenant, user, data) {
        return this.trainingService.createModule(tenant.id, data, user.id);
    }
    async getModules(tenant, category, activeOnly) {
        const active = activeOnly !== 'false';
        return this.trainingService.getModules(tenant.id, category, active);
    }
    async getCategories(tenant) {
        return this.trainingService.getCategories(tenant.id);
    }
    async getModule(tenant, id) {
        return this.trainingService.getModule(tenant.id, id);
    }
    async updateModule(tenant, id, data) {
        return this.trainingService.updateModule(tenant.id, id, data);
    }
    async deleteModule(tenant, id) {
        await this.trainingService.deleteModule(tenant.id, id);
        return { message: 'Module deleted' };
    }
    async completeModule(tenant, user, moduleId, data) {
        return this.trainingService.completeModule(tenant.id, user.id, moduleId, data);
    }
    async getCompletions(tenant, userId, moduleId) {
        return this.trainingService.getCompletions(tenant.id, userId, moduleId);
    }
    async getCompletion(tenant, userId, moduleId) {
        return this.trainingService.getCompletion(tenant.id, userId, moduleId);
    }
    async deleteCompletion(tenant, userId, moduleId) {
        await this.trainingService.deleteCompletion(tenant.id, userId, moduleId);
        return { message: 'Completion deleted' };
    }
    async getUserProgress(tenant, user) {
        return this.trainingService.getUserProgress(tenant.id, user.id);
    }
    async getUserProgressById(tenant, userId) {
        return this.trainingService.getUserProgress(tenant.id, userId);
    }
    async getModuleStats(tenant, moduleId) {
        return this.trainingService.getModuleStats(tenant.id, moduleId);
    }
};
exports.TrainingController = TrainingController;
__decorate([
    (0, common_1.Post)('modules'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.OWNER, user_entity_1.UserRole.MANAGER),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, user_entity_1.User, Object]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "createModule", null);
__decorate([
    (0, common_1.Get)('modules'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Query)('category')),
    __param(2, (0, common_1.Query)('active_only')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "getModules", null);
__decorate([
    (0, common_1.Get)('modules/categories'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "getCategories", null);
__decorate([
    (0, common_1.Get)('modules/:id'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "getModule", null);
__decorate([
    (0, common_1.Put)('modules/:id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.OWNER, user_entity_1.UserRole.MANAGER),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "updateModule", null);
__decorate([
    (0, common_1.Delete)('modules/:id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.OWNER, user_entity_1.UserRole.MANAGER),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "deleteModule", null);
__decorate([
    (0, common_1.Post)('modules/:moduleId/complete'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Param)('moduleId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, user_entity_1.User, String, Object]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "completeModule", null);
__decorate([
    (0, common_1.Get)('completions'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Query)('user_id')),
    __param(2, (0, common_1.Query)('module_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "getCompletions", null);
__decorate([
    (0, common_1.Get)('completions/:userId/:moduleId'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('userId')),
    __param(2, (0, common_1.Param)('moduleId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "getCompletion", null);
__decorate([
    (0, common_1.Delete)('completions/:userId/:moduleId'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.OWNER, user_entity_1.UserRole.MANAGER),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('userId')),
    __param(2, (0, common_1.Param)('moduleId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "deleteCompletion", null);
__decorate([
    (0, common_1.Get)('progress'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, user_entity_1.User]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "getUserProgress", null);
__decorate([
    (0, common_1.Get)('progress/:userId'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.OWNER, user_entity_1.UserRole.MANAGER),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "getUserProgressById", null);
__decorate([
    (0, common_1.Get)('modules/:moduleId/stats'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.OWNER, user_entity_1.UserRole.MANAGER),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('moduleId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], TrainingController.prototype, "getModuleStats", null);
exports.TrainingController = TrainingController = __decorate([
    (0, common_1.Controller)('training'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, tenant_guard_1.TenantGuard),
    __metadata("design:paramtypes", [training_service_1.TrainingService])
], TrainingController);
//# sourceMappingURL=training.controller.js.map
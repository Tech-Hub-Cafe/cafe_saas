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
exports.TrainingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const training_module_entity_1 = require("./entities/training-module.entity");
const training_completion_entity_1 = require("./entities/training-completion.entity");
const users_service_1 = require("../users/users.service");
let TrainingService = class TrainingService {
    constructor(modulesRepository, completionsRepository, usersService) {
        this.modulesRepository = modulesRepository;
        this.completionsRepository = completionsRepository;
        this.usersService = usersService;
    }
    async createModule(tenantId, data, createdBy) {
        const module = this.modulesRepository.create({
            tenant_id: tenantId,
            ...data,
            content_type: data.content_type || training_module_entity_1.ContentType.TEXT,
            created_by: createdBy,
            is_active: true,
        });
        return this.modulesRepository.save(module);
    }
    async getModules(tenantId, category, activeOnly = true) {
        const where = { tenant_id: tenantId };
        if (category) {
            where.category = category;
        }
        if (activeOnly) {
            where.is_active = true;
        }
        return this.modulesRepository.find({
            where,
            relations: ['creator'],
            order: { display_order: 'ASC', title: 'ASC' },
        });
    }
    async getModule(tenantId, id) {
        const module = await this.modulesRepository.findOne({
            where: { id, tenant_id: tenantId },
            relations: ['creator'],
        });
        if (!module) {
            throw new common_1.NotFoundException('Training module not found');
        }
        return module;
    }
    async updateModule(tenantId, id, data) {
        await this.modulesRepository.update({ id, tenant_id: tenantId }, data);
        return this.getModule(tenantId, id);
    }
    async deleteModule(tenantId, id) {
        await this.modulesRepository.delete({ id, tenant_id: tenantId });
    }
    async getCategories(tenantId) {
        const modules = await this.modulesRepository.find({
            where: { tenant_id: tenantId, is_active: true },
            select: ['category'],
        });
        const categories = new Set(modules
            .map((m) => m.category)
            .filter((c) => c !== null && c !== undefined));
        return Array.from(categories);
    }
    async completeModule(tenantId, userId, moduleId, data) {
        await this.getModule(tenantId, moduleId);
        const existing = await this.completionsRepository.findOne({
            where: {
                tenant_id: tenantId,
                module_id: moduleId,
                user_id: userId,
            },
        });
        if (existing) {
            existing.completed_at = new Date();
            if (data?.acknowledgment_data) {
                existing.acknowledgment_data = data.acknowledgment_data;
            }
            if (data?.notes) {
                existing.notes = data.notes;
            }
            return this.completionsRepository.save(existing);
        }
        const completion = this.completionsRepository.create({
            tenant_id: tenantId,
            module_id: moduleId,
            user_id: userId,
            acknowledgment_data: data?.acknowledgment_data,
            notes: data?.notes,
            completed_at: new Date(),
        });
        return this.completionsRepository.save(completion);
    }
    async getCompletions(tenantId, userId, moduleId) {
        const where = { tenant_id: tenantId };
        if (userId) {
            where.user_id = userId;
        }
        if (moduleId) {
            where.module_id = moduleId;
        }
        return this.completionsRepository.find({
            where,
            relations: ['module', 'user'],
            order: { completed_at: 'DESC' },
        });
    }
    async getCompletion(tenantId, userId, moduleId) {
        return this.completionsRepository.findOne({
            where: {
                tenant_id: tenantId,
                user_id: userId,
                module_id: moduleId,
            },
            relations: ['module', 'user'],
        });
    }
    async getUserProgress(tenantId, userId) {
        const allModules = await this.getModules(tenantId, undefined, true);
        const completions = await this.getCompletions(tenantId, userId);
        const completedModuleIds = new Set(completions.map((c) => c.module_id));
        const completed = allModules.filter((m) => completedModuleIds.has(m.id));
        const pending = allModules.filter((m) => !completedModuleIds.has(m.id));
        return {
            total_modules: allModules.length,
            completed_count: completed.length,
            pending_count: pending.length,
            completion_rate: allModules.length > 0
                ? Math.round((completed.length / allModules.length) * 100)
                : 0,
            completed_modules: completed,
            pending_modules: pending,
            completions: completions,
        };
    }
    async getModuleStats(tenantId, moduleId) {
        const module = await this.getModule(tenantId, moduleId);
        const users = await this.usersService.findByTenant(tenantId);
        const totalUsers = users.length;
        const completions = await this.getCompletions(tenantId, undefined, moduleId);
        const completedCount = completions.length;
        return {
            module: {
                id: module.id,
                title: module.title,
                category: module.category,
                estimated_duration: module.estimated_duration,
            },
            stats: {
                total_users: totalUsers,
                completed_count: completedCount,
                pending_count: totalUsers - completedCount,
                completion_rate: totalUsers > 0
                    ? Math.round((completedCount / totalUsers) * 100)
                    : 0,
            },
            completions: completions,
        };
    }
    async deleteCompletion(tenantId, userId, moduleId) {
        await this.completionsRepository.delete({
            tenant_id: tenantId,
            user_id: userId,
            module_id: moduleId,
        });
    }
};
exports.TrainingService = TrainingService;
exports.TrainingService = TrainingService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(training_module_entity_1.TrainingModule)),
    __param(1, (0, typeorm_1.InjectRepository)(training_completion_entity_1.TrainingCompletion)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        users_service_1.UsersService])
], TrainingService);
//# sourceMappingURL=training.service.js.map
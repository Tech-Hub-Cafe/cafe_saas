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
exports.FeaturesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const tenant_feature_entity_1 = require("./entities/tenant-feature.entity");
const subscription_plan_entity_1 = require("../billing/entities/subscription-plan.entity");
const tenants_service_1 = require("../tenants/tenants.service");
let FeaturesService = class FeaturesService {
    constructor(featuresRepository, plansRepository, tenantsService) {
        this.featuresRepository = featuresRepository;
        this.plansRepository = plansRepository;
        this.tenantsService = tenantsService;
    }
    async isFeatureEnabled(tenantId, featureKey) {
        const feature = await this.featuresRepository.findOne({
            where: { tenant_id: tenantId, feature_key: featureKey },
        });
        return feature?.enabled || false;
    }
    async getFeatureLimits(tenantId, featureKey) {
        const feature = await this.featuresRepository.findOne({
            where: { tenant_id: tenantId, feature_key: featureKey },
        });
        return feature?.limits || null;
    }
    async getTenantFeatures(tenantId) {
        return this.featuresRepository.find({
            where: { tenant_id: tenantId },
        });
    }
    async syncFeaturesFromPlan(tenantId, planId) {
        const tenant = await this.tenantsService.findOne(tenantId);
        if (!planId || tenant.plan === 'trial') {
            await this.disableAllFeatures(tenantId);
            return;
        }
        const plan = await this.plansRepository.findOne({ where: { id: planId } });
        if (!plan) {
            throw new common_1.NotFoundException('Subscription plan not found');
        }
        const features = plan.features;
        for (const [featureKey, featureConfig] of Object.entries(features)) {
            await this.updateFeature(tenantId, featureKey, {
                enabled: featureConfig?.enabled || false,
                limits: featureConfig?.limits || null,
            });
        }
    }
    async updateFeature(tenantId, featureKey, data) {
        let feature = await this.featuresRepository.findOne({
            where: { tenant_id: tenantId, feature_key: featureKey },
        });
        if (feature) {
            feature.enabled = data.enabled;
            if (data.limits !== undefined) {
                feature.limits = data.limits;
            }
        }
        else {
            feature = this.featuresRepository.create({
                tenant_id: tenantId,
                feature_key: featureKey,
                enabled: data.enabled,
                limits: data.limits || null,
            });
        }
        return this.featuresRepository.save(feature);
    }
    async enableFeature(tenantId, featureKey, limits) {
        return this.updateFeature(tenantId, featureKey, { enabled: true, limits });
    }
    async disableFeature(tenantId, featureKey) {
        return this.updateFeature(tenantId, featureKey, { enabled: false });
    }
    async disableAllFeatures(tenantId) {
        await this.featuresRepository.update({ tenant_id: tenantId }, { enabled: false });
    }
    async checkLimit(tenantId, featureKey, limitKey, currentUsage) {
        const limits = await this.getFeatureLimits(tenantId, featureKey);
        if (!limits || !limits[limitKey]) {
            return false;
        }
        const limit = limits[limitKey];
        if (limit === -1) {
            return false;
        }
        return currentUsage >= limit;
    }
    async getRemainingQuota(tenantId, featureKey, limitKey, currentUsage) {
        const limits = await this.getFeatureLimits(tenantId, featureKey);
        if (!limits || !limits[limitKey]) {
            return null;
        }
        const limit = limits[limitKey];
        if (limit === -1) {
            return null;
        }
        return Math.max(0, limit - currentUsage);
    }
};
exports.FeaturesService = FeaturesService;
exports.FeaturesService = FeaturesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(tenant_feature_entity_1.TenantFeature)),
    __param(1, (0, typeorm_1.InjectRepository)(subscription_plan_entity_1.SubscriptionPlan)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        tenants_service_1.TenantsService])
], FeaturesService);
//# sourceMappingURL=features.service.js.map
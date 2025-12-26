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
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeatureGuard = exports.FEATURE_KEY = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const features_service_1 = require("../features.service");
exports.FEATURE_KEY = 'feature';
let FeatureGuard = class FeatureGuard {
    constructor(reflector, featuresService) {
        this.reflector = reflector;
        this.featuresService = featuresService;
    }
    async canActivate(context) {
        const requiredFeature = this.reflector.getAllAndOverride(exports.FEATURE_KEY, [context.getHandler(), context.getClass()]);
        if (!requiredFeature) {
            return true;
        }
        const request = context.switchToHttp().getRequest();
        const tenantId = request.user?.tenant_id || request.tenant?.id;
        if (!tenantId) {
            throw new common_1.ForbiddenException('Tenant context required');
        }
        const isEnabled = await this.featuresService.isFeatureEnabled(tenantId, requiredFeature);
        if (!isEnabled) {
            throw new common_1.ForbiddenException(`Feature "${requiredFeature}" is not enabled for your plan`);
        }
        return true;
    }
};
exports.FeatureGuard = FeatureGuard;
exports.FeatureGuard = FeatureGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        features_service_1.FeaturesService])
], FeatureGuard);
//# sourceMappingURL=feature.guard.js.map
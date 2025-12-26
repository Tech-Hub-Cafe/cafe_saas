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
exports.ThemesPublicController = void 0;
const common_1 = require("@nestjs/common");
const themes_service_1 = require("./themes.service");
const tenants_service_1 = require("../tenants/tenants.service");
let ThemesPublicController = class ThemesPublicController {
    constructor(themesService, tenantsService) {
        this.themesService = themesService;
        this.tenantsService = tenantsService;
    }
    async getPublicTheme(tenantSlug) {
        const tenant = await this.tenantsService.findBySlug(tenantSlug);
        if (tenant.status === 'suspended') {
            throw new Error('This cafe is currently unavailable');
        }
        if (tenant.status === 'trial' && tenant.isTrialExpired()) {
            throw new Error('This cafe trial has expired');
        }
        const theme = await this.themesService.getTenantTheme(tenant.id);
        return {
            ...theme,
            tenant_name: tenant.name,
        };
    }
};
exports.ThemesPublicController = ThemesPublicController;
__decorate([
    (0, common_1.Get)(':tenantSlug'),
    __param(0, (0, common_1.Param)('tenantSlug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ThemesPublicController.prototype, "getPublicTheme", null);
exports.ThemesPublicController = ThemesPublicController = __decorate([
    (0, common_1.Controller)('themes/public'),
    __metadata("design:paramtypes", [themes_service_1.ThemesService,
        tenants_service_1.TenantsService])
], ThemesPublicController);
//# sourceMappingURL=themes-public.controller.js.map
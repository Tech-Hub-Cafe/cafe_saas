"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThemesModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const themes_service_1 = require("./themes.service");
const themes_controller_1 = require("./themes.controller");
const themes_public_controller_1 = require("./themes-public.controller");
const tenant_theme_entity_1 = require("./entities/tenant-theme.entity");
const tenants_module_1 = require("../tenants/tenants.module");
let ThemesModule = class ThemesModule {
};
exports.ThemesModule = ThemesModule;
exports.ThemesModule = ThemesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([tenant_theme_entity_1.TenantTheme]),
            tenants_module_1.TenantsModule,
        ],
        providers: [themes_service_1.ThemesService],
        controllers: [themes_controller_1.ThemesController, themes_public_controller_1.ThemesPublicController],
        exports: [themes_service_1.ThemesService],
    })
], ThemesModule);
//# sourceMappingURL=themes.module.js.map
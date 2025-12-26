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
exports.ThemesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const tenant_theme_entity_1 = require("./entities/tenant-theme.entity");
const tenants_service_1 = require("../tenants/tenants.service");
const template_definitions_1 = require("./template-definitions");
let ThemesService = class ThemesService {
    constructor(themesRepository, tenantsService) {
        this.themesRepository = themesRepository;
        this.tenantsService = tenantsService;
    }
    async getTenantTheme(tenantId) {
        const theme = await this.themesRepository.findOne({
            where: { tenant_id: tenantId, is_active: true },
        });
        if (!theme) {
            return (0, template_definitions_1.getDefaultTheme)('minimal');
        }
        const template = (0, template_definitions_1.getTemplateDefinition)(theme.template_id);
        if (!template) {
            return (0, template_definitions_1.getDefaultTheme)('minimal');
        }
        const colors = {
            ...template.defaultColors,
            ...(theme.custom_colors || {}),
        };
        const fonts = {
            ...template.defaultFonts,
            ...(theme.custom_fonts || {}),
        };
        return {
            template_id: theme.template_id,
            colors,
            fonts,
            custom_logo_url: theme.custom_logo_url,
            custom_favicon_url: theme.custom_favicon_url,
        };
    }
    async updateTheme(tenantId, data) {
        await this.tenantsService.findOne(tenantId);
        if (data.template_id) {
            const template = (0, template_definitions_1.getTemplateDefinition)(data.template_id);
            if (!template) {
                throw new common_1.BadRequestException(`Invalid template_id: ${data.template_id}`);
            }
        }
        if (data.custom_colors) {
            this.validateColors(data.custom_colors);
        }
        if (data.custom_fonts) {
            this.validateFonts(data.custom_fonts);
        }
        let theme = await this.themesRepository.findOne({
            where: { tenant_id: tenantId },
        });
        if (theme) {
            if (data.template_id !== undefined)
                theme.template_id = data.template_id;
            if (data.custom_colors !== undefined)
                theme.custom_colors = data.custom_colors;
            if (data.custom_fonts !== undefined)
                theme.custom_fonts = data.custom_fonts;
            if (data.custom_logo_url !== undefined)
                theme.custom_logo_url = data.custom_logo_url;
            if (data.custom_favicon_url !== undefined)
                theme.custom_favicon_url = data.custom_favicon_url;
        }
        else {
            theme = this.themesRepository.create({
                tenant_id: tenantId,
                template_id: data.template_id || 'minimal',
                custom_colors: data.custom_colors || null,
                custom_fonts: data.custom_fonts || null,
                custom_logo_url: data.custom_logo_url || null,
                custom_favicon_url: data.custom_favicon_url || null,
                is_active: true,
            });
        }
        return this.themesRepository.save(theme);
    }
    getAvailableTemplates() {
        return template_definitions_1.TEMPLATE_DEFINITIONS.map((template) => ({
            id: template.id,
            name: template.name,
            description: template.description,
            previewImage: template.previewImage,
            defaultColors: template.defaultColors,
            defaultFonts: template.defaultFonts,
            customizableFields: template.customizableFields,
        }));
    }
    validateColors(colors) {
        if (typeof colors !== 'object') {
            throw new common_1.BadRequestException('Colors must be an object');
        }
        const validColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
        for (const [key, value] of Object.entries(colors)) {
            if (typeof value !== 'string') {
                throw new common_1.BadRequestException(`Color value for ${key} must be a string`);
            }
            if (!validColorRegex.test(value)) {
                throw new common_1.BadRequestException(`Invalid color format for ${key}: ${value}`);
            }
        }
    }
    validateFonts(fonts) {
        if (typeof fonts !== 'object') {
            throw new common_1.BadRequestException('Fonts must be an object');
        }
        for (const [key, value] of Object.entries(fonts)) {
            if (typeof value !== 'string') {
                throw new common_1.BadRequestException(`Font value for ${key} must be a string`);
            }
            if (value.length > 100) {
                throw new common_1.BadRequestException(`Font name for ${key} is too long`);
            }
        }
    }
    async getPreviewTheme(tenantId, templateId, customColors, customFonts) {
        const template = (0, template_definitions_1.getTemplateDefinition)(templateId);
        if (!template) {
            throw new common_1.BadRequestException(`Invalid template_id: ${templateId}`);
        }
        if (customColors) {
            this.validateColors(customColors);
        }
        if (customFonts) {
            this.validateFonts(customFonts);
        }
        const colors = {
            ...template.defaultColors,
            ...(customColors || {}),
        };
        const fonts = {
            ...template.defaultFonts,
            ...(customFonts || {}),
        };
        return {
            template_id: templateId,
            colors,
            fonts,
        };
    }
};
exports.ThemesService = ThemesService;
exports.ThemesService = ThemesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(tenant_theme_entity_1.TenantTheme)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        tenants_service_1.TenantsService])
], ThemesService);
//# sourceMappingURL=themes.service.js.map
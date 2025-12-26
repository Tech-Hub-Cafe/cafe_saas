import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TenantTheme } from './entities/tenant-theme.entity';
import { TenantsService } from '../tenants/tenants.service';
import { TEMPLATE_DEFINITIONS, getTemplateDefinition, getDefaultTheme } from './template-definitions';

@Injectable()
export class ThemesService {
  constructor(
    @InjectRepository(TenantTheme)
    private themesRepository: Repository<TenantTheme>,
    private tenantsService: TenantsService,
  ) {}

  /**
   * Get tenant theme or return default
   */
  async getTenantTheme(tenantId: string): Promise<any> {
    const theme = await this.themesRepository.findOne({
      where: { tenant_id: tenantId, is_active: true },
    });

    if (!theme) {
      return getDefaultTheme('minimal');
    }

    const template = getTemplateDefinition(theme.template_id);
    if (!template) {
      return getDefaultTheme('minimal');
    }

    // Merge custom colors/fonts with defaults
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

  /**
   * Update or create theme for tenant
   */
  async updateTheme(
    tenantId: string,
    data: {
      template_id?: string;
      custom_colors?: any;
      custom_fonts?: any;
      custom_logo_url?: string;
      custom_favicon_url?: string;
    },
  ): Promise<TenantTheme> {
    // Validate tenant exists
    await this.tenantsService.findOne(tenantId);

    // Validate template_id if provided
    if (data.template_id) {
      const template = getTemplateDefinition(data.template_id);
      if (!template) {
        throw new BadRequestException(`Invalid template_id: ${data.template_id}`);
      }
    }

    // Validate colors if provided
    if (data.custom_colors) {
      this.validateColors(data.custom_colors);
    }

    // Validate fonts if provided
    if (data.custom_fonts) {
      this.validateFonts(data.custom_fonts);
    }

    let theme = await this.themesRepository.findOne({
      where: { tenant_id: tenantId },
    });

    if (theme) {
      // Update existing theme
      if (data.template_id !== undefined) theme.template_id = data.template_id;
      if (data.custom_colors !== undefined) theme.custom_colors = data.custom_colors;
      if (data.custom_fonts !== undefined) theme.custom_fonts = data.custom_fonts;
      if (data.custom_logo_url !== undefined) theme.custom_logo_url = data.custom_logo_url;
      if (data.custom_favicon_url !== undefined) theme.custom_favicon_url = data.custom_favicon_url;
    } else {
      // Create new theme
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

  /**
   * Get all available templates
   */
  getAvailableTemplates(): any[] {
    return TEMPLATE_DEFINITIONS.map((template) => ({
      id: template.id,
      name: template.name,
      description: template.description,
      previewImage: template.previewImage,
      defaultColors: template.defaultColors,
      defaultFonts: template.defaultFonts,
      customizableFields: template.customizableFields,
    }));
  }

  /**
   * Validate color values
   */
  private validateColors(colors: any): void {
    if (typeof colors !== 'object') {
      throw new BadRequestException('Colors must be an object');
    }

    const validColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    
    for (const [key, value] of Object.entries(colors)) {
      if (typeof value !== 'string') {
        throw new BadRequestException(`Color value for ${key} must be a string`);
      }
      if (!validColorRegex.test(value)) {
        throw new BadRequestException(`Invalid color format for ${key}: ${value}`);
      }
    }
  }

  /**
   * Validate font values
   */
  private validateFonts(fonts: any): void {
    if (typeof fonts !== 'object') {
      throw new BadRequestException('Fonts must be an object');
    }

    for (const [key, value] of Object.entries(fonts)) {
      if (typeof value !== 'string') {
        throw new BadRequestException(`Font value for ${key} must be a string`);
      }
      // Basic validation - could be expanded to check against available fonts
      if (value.length > 100) {
        throw new BadRequestException(`Font name for ${key} is too long`);
      }
    }
  }

  /**
   * Get theme for preview (without saving)
   */
  async getPreviewTheme(
    tenantId: string,
    templateId: string,
    customColors?: any,
    customFonts?: any,
  ): Promise<any> {
    const template = getTemplateDefinition(templateId);
    if (!template) {
      throw new BadRequestException(`Invalid template_id: ${templateId}`);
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
}



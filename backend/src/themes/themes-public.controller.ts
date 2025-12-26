import { Controller, Get, Param } from '@nestjs/common';
import { ThemesService } from './themes.service';
import { TenantsService } from '../tenants/tenants.service';

@Controller('themes/public')
export class ThemesPublicController {
  constructor(
    private themesService: ThemesService,
    private tenantsService: TenantsService,
  ) {}

  @Get(':tenantSlug')
  async getPublicTheme(@Param('tenantSlug') tenantSlug: string) {
    // Get tenant by slug
    const tenant = await this.tenantsService.findBySlug(tenantSlug);

    // Check if tenant is active
    if (tenant.status === 'suspended') {
      throw new Error('This cafe is currently unavailable');
    }

    if (tenant.status === 'trial' && tenant.isTrialExpired()) {
      throw new Error('This cafe trial has expired');
    }

    // Get theme for tenant
    const theme = await this.themesService.getTenantTheme(tenant.id);

    return {
      ...theme,
      tenant_name: tenant.name,
    };
  }
}



import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ThemesService } from './themes.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Tenant } from '../common/decorators/tenant.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('themes')
@UseGuards(JwtAuthGuard, TenantGuard)
export class ThemesController {
  constructor(private themesService: ThemesService) {}

  @Get()
  async getTheme(@Tenant() tenant: any) {
    return this.themesService.getTenantTheme(tenant.id);
  }

  @Get('templates')
  async getAvailableTemplates() {
    return this.themesService.getAvailableTemplates();
  }

  @Post('preview')
  async getPreview(
    @Tenant() tenant: any,
    @Body() body: {
      template_id: string;
      custom_colors?: any;
      custom_fonts?: any;
    },
  ) {
    return this.themesService.getPreviewTheme(
      tenant.id,
      body.template_id,
      body.custom_colors,
      body.custom_fonts,
    );
  }

  @Put()
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async updateTheme(
    @Tenant() tenant: any,
    @Body() body: {
      template_id?: string;
      custom_colors?: any;
      custom_fonts?: any;
      custom_logo_url?: string;
      custom_favicon_url?: string;
    },
  ) {
    return this.themesService.updateTheme(tenant.id, body);
  }
}



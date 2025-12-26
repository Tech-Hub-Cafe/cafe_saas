import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { MenuService } from './menu.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { Tenant } from '../common/decorators/tenant.decorator';
import { TenantsService } from '../tenants/tenants.service';

@Controller('menu')
export class MenuController {
  constructor(
    private menuService: MenuService,
    private tenantsService: TenantsService,
  ) {}

  // Public menu endpoint (no auth required)
  @Get('public/:tenantSlug')
  async getPublicMenu(@Param('tenantSlug') tenantSlug: string) {
    const tenant = await this.tenantsService.findBySlug(tenantSlug);
    
    // Check if tenant is active
    if (tenant.status === 'suspended') {
      throw new Error('This cafe is currently unavailable');
    }
    
    // Check if trial expired
    if (tenant.status === 'trial' && tenant.isTrialExpired()) {
      throw new Error('This cafe trial has expired');
    }
    
    return this.menuService.getPublicMenu(tenant.id);
  }

  // Categories (requires auth)
  @Post('categories')
  @UseGuards(JwtAuthGuard, TenantGuard)
  async createCategory(
    @Tenant() tenant: any,
    @Body() data: any,
  ) {
    return this.menuService.createCategory(tenant.id, data);
  }

  @Get('categories')
  @UseGuards(JwtAuthGuard, TenantGuard)
  async getCategories(@Tenant() tenant: any) {
    return this.menuService.getCategories(tenant.id);
  }

  @Put('categories/:id')
  @UseGuards(JwtAuthGuard, TenantGuard)
  async updateCategory(
    @Tenant() tenant: any,
    @Param('id') id: string,
    @Body() data: any,
  ) {
    return this.menuService.updateCategory(tenant.id, id, data);
  }

  @Delete('categories/:id')
  @UseGuards(JwtAuthGuard, TenantGuard)
  async deleteCategory(
    @Tenant() tenant: any,
    @Param('id') id: string,
  ) {
    await this.menuService.deleteCategory(tenant.id, id);
    return { message: 'Category deleted' };
  }

  // Items (requires auth)
  @Post('items')
  @UseGuards(JwtAuthGuard, TenantGuard)
  async createItem(
    @Tenant() tenant: any,
    @Body() data: any,
  ) {
    return this.menuService.createItem(tenant.id, data);
  }

  @Get('items')
  @UseGuards(JwtAuthGuard, TenantGuard)
  async getItems(
    @Tenant() tenant: any,
    @Param('categoryId') categoryId?: string,
  ) {
    return this.menuService.getItems(tenant.id, categoryId);
  }

  @Get('items/:id')
  @UseGuards(JwtAuthGuard, TenantGuard)
  async getItem(
    @Tenant() tenant: any,
    @Param('id') id: string,
  ) {
    return this.menuService.getItem(tenant.id, id);
  }

  @Put('items/:id')
  @UseGuards(JwtAuthGuard, TenantGuard)
  async updateItem(
    @Tenant() tenant: any,
    @Param('id') id: string,
    @Body() data: any,
  ) {
    return this.menuService.updateItem(tenant.id, id, data);
  }

  @Delete('items/:id')
  @UseGuards(JwtAuthGuard, TenantGuard)
  async deleteItem(
    @Tenant() tenant: any,
    @Param('id') id: string,
  ) {
    await this.menuService.deleteItem(tenant.id, id);
    return { message: 'Item deleted' };
  }
}


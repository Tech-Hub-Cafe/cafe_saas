import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('tenants')
  async getAllTenants() {
    return this.adminService.getAllTenants();
  }

  @Get('tenants/:id')
  async getTenantDetails(@Param('id') id: string) {
    return this.adminService.getTenantDetails(id);
  }

  @Post('tenants/:id/extend-trial')
  async extendTrial(
    @Param('id') id: string,
    @Body() body: { additional_days: number },
  ) {
    return this.adminService.extendTrial(id, body.additional_days);
  }

  @Put('tenants/:id/activate')
  async activateTenant(
    @Param('id') id: string,
    @Body() body: { plan: string },
  ) {
    return this.adminService.activateTenant(id, body.plan);
  }

  @Put('tenants/:id/suspend')
  async suspendTenant(@Param('id') id: string) {
    return this.adminService.suspendTenant(id);
  }
}


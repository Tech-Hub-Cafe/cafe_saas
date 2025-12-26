import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { UsageService } from './usage.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Tenant } from '../common/decorators/tenant.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('usage')
@UseGuards(JwtAuthGuard, TenantGuard)
export class UsageController {
  constructor(private usageService: UsageService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async getUsage(
    @Tenant() tenant: any,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.usageService.getTenantStats(tenant.id, start, end);
  }

  @Get('orders/monthly')
  async getMonthlyOrders(@Tenant() tenant: any) {
    return this.usageService.getStat(tenant.id, 'orders_monthly');
  }

  @Get('staff/count')
  async getStaffCount(@Tenant() tenant: any) {
    return this.usageService.getStat(tenant.id, 'staff_count');
  }
}


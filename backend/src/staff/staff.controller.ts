import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { StaffService } from './staff.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Tenant } from '../common/decorators/tenant.decorator';
import { CurrentUser } from '../common/decorators/user.decorator';
import { User, UserRole } from '../users/entities/user.entity';
import { TimeOffStatus } from './entities/time-off-request.entity';

@Controller('staff')
@UseGuards(JwtAuthGuard, TenantGuard)
export class StaffController {
  constructor(private staffService: StaffService) {}

  // ==================== ATTENDANCE ====================

  @Post('clock-in')
  async clockIn(
    @Tenant() tenant: any,
    @CurrentUser() user: User,
    @Body() body: { notes?: string },
  ) {
    return this.staffService.clockIn(tenant.id, user.id, body.notes);
  }

  @Post('clock-out')
  async clockOut(
    @Tenant() tenant: any,
    @CurrentUser() user: User,
    @Body() body: { notes?: string },
  ) {
    return this.staffService.clockOut(tenant.id, user.id, body.notes);
  }

  @Post('break/start')
  async startBreak(
    @Tenant() tenant: any,
    @CurrentUser() user: User,
  ) {
    return this.staffService.startBreak(tenant.id, user.id);
  }

  @Post('break/end')
  async endBreak(
    @Tenant() tenant: any,
    @CurrentUser() user: User,
  ) {
    return this.staffService.endBreak(tenant.id, user.id);
  }

  @Get('attendance/current')
  async getCurrentAttendance(
    @Tenant() tenant: any,
    @CurrentUser() user: User,
  ) {
    return this.staffService.getCurrentAttendance(tenant.id, user.id);
  }

  @Get('attendance')
  async getAttendanceHistory(
    @Tenant() tenant: any,
    @Query('user_id') userId?: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.staffService.getAttendanceHistory(tenant.id, userId, start, end);
  }

  @Get('attendance/:userId')
  async getUserAttendance(
    @Tenant() tenant: any,
    @Param('userId') userId: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.staffService.getAttendanceHistory(tenant.id, userId, start, end);
  }

  // ==================== ROSTERS ====================

  @Post('rosters')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async createRoster(
    @Tenant() tenant: any,
    @CurrentUser() user: User,
    @Body() data: any,
  ) {
    return this.staffService.createRoster(tenant.id, data, user.id);
  }

  @Get('rosters')
  async getRosters(
    @Tenant() tenant: any,
    @Query('user_id') userId?: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.staffService.getRosters(tenant.id, userId, start, end);
  }

  @Get('rosters/:id')
  async getRoster(
    @Tenant() tenant: any,
    @Param('id') id: string,
  ) {
    return this.staffService.getRoster(tenant.id, id);
  }

  @Put('rosters/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async updateRoster(
    @Tenant() tenant: any,
    @Param('id') id: string,
    @Body() data: any,
  ) {
    return this.staffService.updateRoster(tenant.id, id, data);
  }

  @Delete('rosters/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async deleteRoster(
    @Tenant() tenant: any,
    @Param('id') id: string,
  ) {
    await this.staffService.deleteRoster(tenant.id, id);
    return { message: 'Roster deleted' };
  }

  // ==================== TIME OFF ====================

  @Post('time-off')
  async createTimeOffRequest(
    @Tenant() tenant: any,
    @CurrentUser() user: User,
    @Body() data: any,
  ) {
    return this.staffService.createTimeOffRequest(tenant.id, user.id, {
      start_date: new Date(data.start_date),
      end_date: new Date(data.end_date),
      reason: data.reason,
    });
  }

  @Get('time-off')
  async getTimeOffRequests(
    @Tenant() tenant: any,
    @Query('user_id') userId?: string,
    @Query('status') status?: TimeOffStatus,
  ) {
    return this.staffService.getTimeOffRequests(tenant.id, userId, status);
  }

  @Get('time-off/:id')
  async getTimeOffRequest(
    @Tenant() tenant: any,
    @Param('id') id: string,
  ) {
    return this.staffService.getTimeOffRequest(tenant.id, id);
  }

  @Put('time-off/:id/review')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async reviewTimeOffRequest(
    @Tenant() tenant: any,
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() body: { status: TimeOffStatus },
  ) {
    return this.staffService.reviewTimeOffRequest(tenant.id, id, user.id, body.status);
  }

  @Delete('time-off/:id')
  async deleteTimeOffRequest(
    @Tenant() tenant: any,
    @Param('id') id: string,
    @CurrentUser() user: User,
  ) {
    // Users can only delete their own pending requests
    const request = await this.staffService.getTimeOffRequest(tenant.id, id);
    if (request.user_id !== user.id && user.role !== UserRole.OWNER && user.role !== UserRole.MANAGER) {
      throw new Error('Unauthorized');
    }
    await this.staffService.deleteTimeOffRequest(tenant.id, id);
    return { message: 'Time off request deleted' };
  }

  // ==================== REPORTS ====================

  @Get('timesheet/:userId')
  async getTimesheet(
    @Tenant() tenant: any,
    @Param('userId') userId: string,
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
  ) {
    return this.staffService.getTimesheet(
      tenant.id,
      userId,
      new Date(startDate),
      new Date(endDate),
    );
  }
}

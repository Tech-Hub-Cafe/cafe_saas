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
import { TrainingService } from './training.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Tenant } from '../common/decorators/tenant.decorator';
import { CurrentUser } from '../common/decorators/user.decorator';
import { User, UserRole } from '../users/entities/user.entity';

@Controller('training')
@UseGuards(JwtAuthGuard, TenantGuard)
export class TrainingController {
  constructor(private trainingService: TrainingService) {}

  // ==================== MODULES ====================

  @Post('modules')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async createModule(
    @Tenant() tenant: any,
    @CurrentUser() user: User,
    @Body() data: any,
  ) {
    return this.trainingService.createModule(tenant.id, data, user.id);
  }

  @Get('modules')
  async getModules(
    @Tenant() tenant: any,
    @Query('category') category?: string,
    @Query('active_only') activeOnly?: string,
  ) {
    const active = activeOnly !== 'false';
    return this.trainingService.getModules(tenant.id, category, active);
  }

  @Get('modules/categories')
  async getCategories(@Tenant() tenant: any) {
    return this.trainingService.getCategories(tenant.id);
  }

  @Get('modules/:id')
  async getModule(
    @Tenant() tenant: any,
    @Param('id') id: string,
  ) {
    return this.trainingService.getModule(tenant.id, id);
  }

  @Put('modules/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async updateModule(
    @Tenant() tenant: any,
    @Param('id') id: string,
    @Body() data: any,
  ) {
    return this.trainingService.updateModule(tenant.id, id, data);
  }

  @Delete('modules/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async deleteModule(
    @Tenant() tenant: any,
    @Param('id') id: string,
  ) {
    await this.trainingService.deleteModule(tenant.id, id);
    return { message: 'Module deleted' };
  }

  // ==================== COMPLETIONS ====================

  @Post('modules/:moduleId/complete')
  async completeModule(
    @Tenant() tenant: any,
    @CurrentUser() user: User,
    @Param('moduleId') moduleId: string,
    @Body() data?: any,
  ) {
    return this.trainingService.completeModule(tenant.id, user.id, moduleId, data);
  }

  @Get('completions')
  async getCompletions(
    @Tenant() tenant: any,
    @Query('user_id') userId?: string,
    @Query('module_id') moduleId?: string,
  ) {
    return this.trainingService.getCompletions(tenant.id, userId, moduleId);
  }

  @Get('completions/:userId/:moduleId')
  async getCompletion(
    @Tenant() tenant: any,
    @Param('userId') userId: string,
    @Param('moduleId') moduleId: string,
  ) {
    return this.trainingService.getCompletion(tenant.id, userId, moduleId);
  }

  @Delete('completions/:userId/:moduleId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async deleteCompletion(
    @Tenant() tenant: any,
    @Param('userId') userId: string,
    @Param('moduleId') moduleId: string,
  ) {
    await this.trainingService.deleteCompletion(tenant.id, userId, moduleId);
    return { message: 'Completion deleted' };
  }

  // ==================== PROGRESS & STATS ====================

  @Get('progress')
  async getUserProgress(
    @Tenant() tenant: any,
    @CurrentUser() user: User,
  ) {
    return this.trainingService.getUserProgress(tenant.id, user.id);
  }

  @Get('progress/:userId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async getUserProgressById(
    @Tenant() tenant: any,
    @Param('userId') userId: string,
  ) {
    return this.trainingService.getUserProgress(tenant.id, userId);
  }

  @Get('modules/:moduleId/stats')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async getModuleStats(
    @Tenant() tenant: any,
    @Param('moduleId') moduleId: string,
  ) {
    return this.trainingService.getModuleStats(tenant.id, moduleId);
  }
}

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TrainingModule, ContentType } from './entities/training-module.entity';
import { TrainingCompletion } from './entities/training-completion.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class TrainingService {
  constructor(
    @InjectRepository(TrainingModule)
    private modulesRepository: Repository<TrainingModule>,
    @InjectRepository(TrainingCompletion)
    private completionsRepository: Repository<TrainingCompletion>,
    private usersService: UsersService,
  ) {}

  // ==================== TRAINING MODULES ====================

  async createModule(
    tenantId: string,
    data: {
      title: string;
      description?: string;
      content_type?: ContentType;
      content?: any;
      category?: string;
      estimated_duration?: number;
      display_order?: number;
    },
    createdBy: string,
  ): Promise<TrainingModule> {
    const module = this.modulesRepository.create({
      tenant_id: tenantId,
      ...data,
      content_type: data.content_type || ContentType.TEXT,
      created_by: createdBy,
      is_active: true,
    });

    return this.modulesRepository.save(module);
  }

  async getModules(
    tenantId: string,
    category?: string,
    activeOnly: boolean = true,
  ): Promise<TrainingModule[]> {
    const where: any = { tenant_id: tenantId };

    if (category) {
      where.category = category;
    }

    if (activeOnly) {
      where.is_active = true;
    }

    return this.modulesRepository.find({
      where,
      relations: ['creator'],
      order: { display_order: 'ASC', title: 'ASC' },
    });
  }

  async getModule(tenantId: string, id: string): Promise<TrainingModule> {
    const module = await this.modulesRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ['creator'],
    });

    if (!module) {
      throw new NotFoundException('Training module not found');
    }

    return module;
  }

  async updateModule(
    tenantId: string,
    id: string,
    data: Partial<TrainingModule>,
  ): Promise<TrainingModule> {
    await this.modulesRepository.update({ id, tenant_id: tenantId }, data);
    return this.getModule(tenantId, id);
  }

  async deleteModule(tenantId: string, id: string): Promise<void> {
    await this.modulesRepository.delete({ id, tenant_id: tenantId });
  }

  async getCategories(tenantId: string): Promise<string[]> {
    const modules = await this.modulesRepository.find({
      where: { tenant_id: tenantId, is_active: true },
      select: ['category'],
    });

    const categories = new Set(
      modules
        .map((m) => m.category)
        .filter((c) => c !== null && c !== undefined),
    );

    return Array.from(categories);
  }

  // ==================== COMPLETIONS ====================

  async completeModule(
    tenantId: string,
    userId: string,
    moduleId: string,
    data?: {
      acknowledgment_data?: any;
      notes?: string;
    },
  ): Promise<TrainingCompletion> {
    // Verify module exists and belongs to tenant
    await this.getModule(tenantId, moduleId);

    // Check if already completed
    const existing = await this.completionsRepository.findOne({
      where: {
        tenant_id: tenantId,
        module_id: moduleId,
        user_id: userId,
      },
    });

    if (existing) {
      // Update existing completion
      existing.completed_at = new Date();
      if (data?.acknowledgment_data) {
        existing.acknowledgment_data = data.acknowledgment_data;
      }
      if (data?.notes) {
        existing.notes = data.notes;
      }
      return this.completionsRepository.save(existing);
    }

    // Create new completion
    const completion = this.completionsRepository.create({
      tenant_id: tenantId,
      module_id: moduleId,
      user_id: userId,
      acknowledgment_data: data?.acknowledgment_data,
      notes: data?.notes,
      completed_at: new Date(),
    });

    return this.completionsRepository.save(completion);
  }

  async getCompletions(
    tenantId: string,
    userId?: string,
    moduleId?: string,
  ): Promise<TrainingCompletion[]> {
    const where: any = { tenant_id: tenantId };

    if (userId) {
      where.user_id = userId;
    }

    if (moduleId) {
      where.module_id = moduleId;
    }

    return this.completionsRepository.find({
      where,
      relations: ['module', 'user'],
      order: { completed_at: 'DESC' },
    });
  }

  async getCompletion(
    tenantId: string,
    userId: string,
    moduleId: string,
  ): Promise<TrainingCompletion | null> {
    return this.completionsRepository.findOne({
      where: {
        tenant_id: tenantId,
        user_id: userId,
        module_id: moduleId,
      },
      relations: ['module', 'user'],
    });
  }

  async getUserProgress(tenantId: string, userId: string): Promise<any> {
    const allModules = await this.getModules(tenantId, undefined, true);
    const completions = await this.getCompletions(tenantId, userId);

    const completedModuleIds = new Set(completions.map((c) => c.module_id));
    const completed = allModules.filter((m) => completedModuleIds.has(m.id));
    const pending = allModules.filter((m) => !completedModuleIds.has(m.id));

    return {
      total_modules: allModules.length,
      completed_count: completed.length,
      pending_count: pending.length,
      completion_rate: allModules.length > 0 
        ? Math.round((completed.length / allModules.length) * 100) 
        : 0,
      completed_modules: completed,
      pending_modules: pending,
      completions: completions,
    };
  }

  async getModuleStats(tenantId: string, moduleId: string): Promise<any> {
    const module = await this.getModule(tenantId, moduleId);
    
    // Get all users for this tenant
    const users = await this.usersService.findByTenant(tenantId);
    const totalUsers = users.length;

    // Get completions for this module
    const completions = await this.getCompletions(tenantId, undefined, moduleId);
    const completedCount = completions.length;

    return {
      module: {
        id: module.id,
        title: module.title,
        category: module.category,
        estimated_duration: module.estimated_duration,
      },
      stats: {
        total_users: totalUsers,
        completed_count: completedCount,
        pending_count: totalUsers - completedCount,
        completion_rate: totalUsers > 0 
          ? Math.round((completedCount / totalUsers) * 100) 
          : 0,
      },
      completions: completions,
    };
  }

  async deleteCompletion(
    tenantId: string,
    userId: string,
    moduleId: string,
  ): Promise<void> {
    await this.completionsRepository.delete({
      tenant_id: tenantId,
      user_id: userId,
      module_id: moduleId,
    });
  }
}

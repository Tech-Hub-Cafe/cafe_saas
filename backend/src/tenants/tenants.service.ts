import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { Tenant } from './entities/tenant.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Tenant)
    private tenantsRepository: Repository<Tenant>,
    private usersService: UsersService,
  ) {}

  async create(data: {
    name: string;
    owner_email: string;
    trial_days?: number;
  }): Promise<Tenant> {
    const slug = this.generateSlug(data.name);
    const trialDays = data.trial_days || 7;
    const trialStart = new Date();
    const trialEnd = new Date(trialStart);
    trialEnd.setDate(trialEnd.getDate() + trialDays);

    const tenant = this.tenantsRepository.create({
      name: data.name,
      slug,
      owner_email: data.owner_email,
      trial_start_date: trialStart,
      trial_end_date: trialEnd,
      trial_days: trialDays,
      status: 'trial',
      plan: 'trial',
    });

    return this.tenantsRepository.save(tenant);
  }

  async findAll(): Promise<Tenant[]> {
    return this.tenantsRepository.find({
      relations: ['users'],
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Tenant> {
    const tenant = await this.tenantsRepository.findOne({
      where: { id },
      relations: ['users'],
    });
    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }
    return tenant;
  }

  async findBySlug(slug: string): Promise<Tenant> {
    const tenant = await this.tenantsRepository.findOne({
      where: { slug },
    });
    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }
    return tenant;
  }

  async update(id: string, data: Partial<Tenant>): Promise<Tenant> {
    await this.tenantsRepository.update(id, data);
    return this.findOne(id);
  }

  async extendTrial(id: string, additionalDays: number): Promise<Tenant> {
    const tenant = await this.findOne(id);
    
    if (tenant.status !== 'trial') {
      throw new Error('Can only extend trial for tenants in trial status');
    }

    const currentEndDate = tenant.trial_end_date || new Date();
    const newEndDate = new Date(currentEndDate);
    newEndDate.setDate(newEndDate.getDate() + additionalDays);

    return this.update(id, {
      trial_end_date: newEndDate,
      trial_days: tenant.trial_days + additionalDays,
    });
  }

  async activate(id: string, plan: string): Promise<Tenant> {
    return this.update(id, {
      status: 'active',
      plan,
    });
  }

  async suspend(id: string): Promise<Tenant> {
    return this.update(id, {
      status: 'suspended',
    });
  }

  async getStats(id: string): Promise<any> {
    const tenant = await this.findOne(id);
    const staffCount = await this.usersService.countByTenant(id);

    return {
      tenant,
      staff_count: staffCount,
      trial_active: tenant.isTrialActive(),
      trial_expired: tenant.isTrialExpired(),
    };
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .substring(0, 100);
  }
}


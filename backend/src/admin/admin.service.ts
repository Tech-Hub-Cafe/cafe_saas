import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from '../tenants/entities/tenant.entity';
import { User } from '../users/entities/user.entity';
import { TenantsService } from '../tenants/tenants.service';
import { UsersService } from '../users/users.service';

export interface TenantListItem {
  id: string;
  name: string;
  slug: string;
  owner_email: string;
  status: string;
  plan: string;
  trial_start_date: Date;
  trial_end_date: Date;
  trial_days: number;
  is_trial_active: boolean;
  is_trial_expired: boolean;
  staff_count: number;
  created_at: Date;
}

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Tenant)
    private tenantsRepository: Repository<Tenant>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private tenantsService: TenantsService,
    private usersService: UsersService,
  ) {}

  async getAllTenants(): Promise<TenantListItem[]> {
    const tenants = await this.tenantsRepository.find({
      order: { created_at: 'DESC' },
    });

    const tenantsWithStats = await Promise.all(
      tenants.map(async (tenant) => {
        const staffCount = await this.usersService.countByTenant(tenant.id);
        return {
          id: tenant.id,
          name: tenant.name,
          slug: tenant.slug,
          owner_email: tenant.owner_email,
          status: tenant.status,
          plan: tenant.plan,
          trial_start_date: tenant.trial_start_date,
          trial_end_date: tenant.trial_end_date,
          trial_days: tenant.trial_days,
          is_trial_active: tenant.isTrialActive(),
          is_trial_expired: tenant.isTrialExpired(),
          staff_count: staffCount,
          created_at: tenant.created_at,
        };
      }),
    );

    return tenantsWithStats;
  }

  async getTenantDetails(id: string): Promise<any> {
    return this.tenantsService.getStats(id);
  }

  async extendTrial(tenantId: string, additionalDays: number): Promise<Tenant> {
    return this.tenantsService.extendTrial(tenantId, additionalDays);
  }

  async activateTenant(tenantId: string, plan: string): Promise<Tenant> {
    return this.tenantsService.activate(tenantId, plan);
  }

  async suspendTenant(tenantId: string): Promise<Tenant> {
    return this.tenantsService.suspend(tenantId);
  }
}


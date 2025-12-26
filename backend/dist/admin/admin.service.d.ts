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
export declare class AdminService {
    private tenantsRepository;
    private usersRepository;
    private tenantsService;
    private usersService;
    constructor(tenantsRepository: Repository<Tenant>, usersRepository: Repository<User>, tenantsService: TenantsService, usersService: UsersService);
    getAllTenants(): Promise<TenantListItem[]>;
    getTenantDetails(id: string): Promise<any>;
    extendTrial(tenantId: string, additionalDays: number): Promise<Tenant>;
    activateTenant(tenantId: string, plan: string): Promise<Tenant>;
    suspendTenant(tenantId: string): Promise<Tenant>;
}

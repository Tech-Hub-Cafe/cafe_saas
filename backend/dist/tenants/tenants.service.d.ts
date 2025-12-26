import { Repository } from 'typeorm';
import { Tenant } from './entities/tenant.entity';
import { UsersService } from '../users/users.service';
export declare class TenantsService {
    private tenantsRepository;
    private usersService;
    constructor(tenantsRepository: Repository<Tenant>, usersService: UsersService);
    create(data: {
        name: string;
        owner_email: string;
        trial_days?: number;
    }): Promise<Tenant>;
    findAll(): Promise<Tenant[]>;
    findOne(id: string): Promise<Tenant>;
    findBySlug(slug: string): Promise<Tenant>;
    update(id: string, data: Partial<Tenant>): Promise<Tenant>;
    extendTrial(id: string, additionalDays: number): Promise<Tenant>;
    activate(id: string, plan: string): Promise<Tenant>;
    suspend(id: string): Promise<Tenant>;
    getStats(id: string): Promise<any>;
    private generateSlug;
}

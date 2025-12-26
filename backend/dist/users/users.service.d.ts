import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UsageService } from '../usage/usage.service';
export declare class UsersService {
    private usersRepository;
    private usageService?;
    constructor(usersRepository: Repository<User>, usageService?: UsageService);
    create(data: Partial<User>): Promise<User>;
    findOne(id: string): Promise<User>;
    findByEmail(email: string, tenantId?: string): Promise<User | null>;
    findByTenant(tenantId: string): Promise<User[]>;
    update(id: string, data: Partial<User>): Promise<User>;
    updateLastLogin(id: string): Promise<void>;
    delete(id: string): Promise<void>;
    countByTenant(tenantId: string): Promise<number>;
}

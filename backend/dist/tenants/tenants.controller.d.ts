import { TenantsService } from './tenants.service';
import { User } from '../users/entities/user.entity';
export declare class TenantsController {
    private tenantsService;
    constructor(tenantsService: TenantsService);
    getMyTenant(user: User): Promise<any>;
}

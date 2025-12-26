import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { TenantsService } from '../tenants/tenants.service';
import { User } from '../users/entities/user.entity';
export interface JwtPayload {
    sub: string;
    email: string;
    role: string;
    tenant_id?: string;
}
export interface AuthResponse {
    access_token: string;
    user: {
        id: string;
        email: string;
        role: string;
        tenant_id?: string;
        first_name?: string;
        last_name?: string;
    };
}
export declare class AuthService {
    private usersService;
    private tenantsService;
    private jwtService;
    constructor(usersService: UsersService, tenantsService: TenantsService, jwtService: JwtService);
    validateUser(email: string, password: string): Promise<User | null>;
    login(user: User): Promise<AuthResponse>;
    registerTenant(data: {
        cafe_name: string;
        owner_email: string;
        password: string;
        owner_first_name?: string;
        owner_last_name?: string;
    }): Promise<AuthResponse>;
    createSuperAdmin(email: string, password: string): Promise<User>;
}

import { AuthService } from './auth.service';
import { RegisterTenantDto } from './dto/register-tenant.dto';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    register(registerDto: RegisterTenantDto): Promise<import("./auth.service").AuthResponse>;
    login(loginDto: LoginDto, req: any): Promise<import("./auth.service").AuthResponse>;
    getProfile(req: any): Promise<{
        user: {
            id: any;
            email: any;
            role: any;
            tenant_id: any;
            first_name: any;
            last_name: any;
        };
    }>;
}

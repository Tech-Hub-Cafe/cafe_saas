import { BaseEntity } from '../../common/entities/base.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';
export declare enum UserRole {
    SUPER_ADMIN = "super_admin",
    OWNER = "owner",
    MANAGER = "manager",
    STAFF = "staff"
}
export declare class User extends BaseEntity {
    tenant_id: string;
    tenant: Tenant;
    email: string;
    password_hash: string;
    role: UserRole;
    first_name: string;
    last_name: string;
    phone: string;
    is_active: boolean;
    last_login: Date;
    getFullName(): string;
    isSuperAdmin(): boolean;
}

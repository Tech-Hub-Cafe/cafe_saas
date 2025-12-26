import { AdminService } from './admin.service';
export declare class AdminController {
    private adminService;
    constructor(adminService: AdminService);
    getAllTenants(): Promise<import("./admin.service").TenantListItem[]>;
    getTenantDetails(id: string): Promise<any>;
    extendTrial(id: string, body: {
        additional_days: number;
    }): Promise<import("../tenants/entities/tenant.entity").Tenant>;
    activateTenant(id: string, body: {
        plan: string;
    }): Promise<import("../tenants/entities/tenant.entity").Tenant>;
    suspendTenant(id: string): Promise<import("../tenants/entities/tenant.entity").Tenant>;
}

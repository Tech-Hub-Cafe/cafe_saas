import { UsageService } from './usage.service';
export declare class UsageController {
    private usageService;
    constructor(usageService: UsageService);
    getUsage(tenant: any, startDate?: string, endDate?: string): Promise<import("./entities/tenant-usage-stat.entity").TenantUsageStat[]>;
    getMonthlyOrders(tenant: any): Promise<number>;
    getStaffCount(tenant: any): Promise<number>;
}

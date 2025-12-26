import { Repository } from 'typeorm';
import { TenantUsageStat } from './entities/tenant-usage-stat.entity';
export declare enum StatType {
    ORDERS_COUNT = "orders_count",
    ORDERS_MONTHLY = "orders_monthly",
    STAFF_COUNT = "staff_count",
    TRAINING_COMPLETIONS = "training_completions"
}
export declare class UsageService {
    private usageRepository;
    constructor(usageRepository: Repository<TenantUsageStat>);
    incrementStat(tenantId: string, statType: StatType | string, amount?: number, periodStart?: Date): Promise<TenantUsageStat>;
    setStat(tenantId: string, statType: StatType | string, value: number, periodStart?: Date): Promise<TenantUsageStat>;
    getStat(tenantId: string, statType: StatType | string, periodStart?: Date): Promise<number>;
    getTenantStats(tenantId: string, startDate?: Date, endDate?: Date): Promise<TenantUsageStat[]>;
    getStatsByType(tenantId: string, statType: StatType | string, startDate?: Date, endDate?: Date): Promise<TenantUsageStat[]>;
    resetMonthlyStats(tenantId: string): Promise<void>;
    private getPeriodEnd;
    trackOrderCreated(tenantId: string): Promise<void>;
    trackStaffCount(tenantId: string, count: number): Promise<void>;
    trackTrainingCompletion(tenantId: string): Promise<void>;
}

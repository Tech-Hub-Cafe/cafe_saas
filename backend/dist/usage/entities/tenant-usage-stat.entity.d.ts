import { TenantBaseEntity } from '../../common/entities/base.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';
export declare class TenantUsageStat extends TenantBaseEntity {
    tenant: Tenant;
    stat_type: string;
    stat_value: number;
    period_start: Date;
    period_end: Date;
    recorded_at: Date;
}

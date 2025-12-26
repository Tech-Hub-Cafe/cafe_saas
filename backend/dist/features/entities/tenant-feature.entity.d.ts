import { TenantBaseEntity } from '../../common/entities/base.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';
export declare class TenantFeature extends TenantBaseEntity {
    tenant: Tenant;
    feature_key: string;
    enabled: boolean;
    limits: any;
}

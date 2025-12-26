import { TenantBaseEntity } from '../../common/entities/base.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';
export declare class TenantTheme extends TenantBaseEntity {
    tenant: Tenant;
    template_id: string;
    custom_colors: any;
    custom_fonts: any;
    custom_logo_url: string;
    custom_favicon_url: string;
    is_active: boolean;
}

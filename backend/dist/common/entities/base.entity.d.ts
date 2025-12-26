export declare abstract class BaseEntity {
    id: string;
    created_at: Date;
    updated_at: Date;
}
export declare abstract class TenantBaseEntity extends BaseEntity {
    tenant_id: string;
}

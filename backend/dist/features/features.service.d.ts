import { Repository } from 'typeorm';
import { TenantFeature } from './entities/tenant-feature.entity';
import { SubscriptionPlan } from '../billing/entities/subscription-plan.entity';
import { TenantsService } from '../tenants/tenants.service';
export declare class FeaturesService {
    private featuresRepository;
    private plansRepository;
    private tenantsService;
    constructor(featuresRepository: Repository<TenantFeature>, plansRepository: Repository<SubscriptionPlan>, tenantsService: TenantsService);
    isFeatureEnabled(tenantId: string, featureKey: string): Promise<boolean>;
    getFeatureLimits(tenantId: string, featureKey: string): Promise<any>;
    getTenantFeatures(tenantId: string): Promise<TenantFeature[]>;
    syncFeaturesFromPlan(tenantId: string, planId?: string): Promise<void>;
    updateFeature(tenantId: string, featureKey: string, data: {
        enabled: boolean;
        limits?: any;
    }): Promise<TenantFeature>;
    enableFeature(tenantId: string, featureKey: string, limits?: any): Promise<TenantFeature>;
    disableFeature(tenantId: string, featureKey: string): Promise<TenantFeature>;
    private disableAllFeatures;
    checkLimit(tenantId: string, featureKey: string, limitKey: string, currentUsage: number): Promise<boolean>;
    getRemainingQuota(tenantId: string, featureKey: string, limitKey: string, currentUsage: number): Promise<number | null>;
}

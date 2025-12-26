import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TenantFeature } from './entities/tenant-feature.entity';
import { SubscriptionPlan } from '../billing/entities/subscription-plan.entity';
import { TenantsService } from '../tenants/tenants.service';

@Injectable()
export class FeaturesService {
  constructor(
    @InjectRepository(TenantFeature)
    private featuresRepository: Repository<TenantFeature>,
    @InjectRepository(SubscriptionPlan)
    private plansRepository: Repository<SubscriptionPlan>,
    private tenantsService: TenantsService,
  ) {}

  /**
   * Check if a feature is enabled for a tenant
   */
  async isFeatureEnabled(tenantId: string, featureKey: string): Promise<boolean> {
    const feature = await this.featuresRepository.findOne({
      where: { tenant_id: tenantId, feature_key: featureKey },
    });

    return feature?.enabled || false;
  }

  /**
   * Get feature limits for a tenant
   */
  async getFeatureLimits(tenantId: string, featureKey: string): Promise<any> {
    const feature = await this.featuresRepository.findOne({
      where: { tenant_id: tenantId, feature_key: featureKey },
    });

    return feature?.limits || null;
  }

  /**
   * Get all features for a tenant
   */
  async getTenantFeatures(tenantId: string): Promise<TenantFeature[]> {
    return this.featuresRepository.find({
      where: { tenant_id: tenantId },
    });
  }

  /**
   * Sync features from subscription plan
   * Called when subscription is created/updated
   */
  async syncFeaturesFromPlan(tenantId: string, planId?: string): Promise<void> {
    const tenant = await this.tenantsService.findOne(tenantId);

    // If no plan or trial, disable all paid features
    if (!planId || tenant.plan === 'trial') {
      await this.disableAllFeatures(tenantId);
      return;
    }

    const plan = await this.plansRepository.findOne({ where: { id: planId } });
    if (!plan) {
      throw new NotFoundException('Subscription plan not found');
    }

    const features = plan.features;

    // Sync each feature from plan
    for (const [featureKey, featureConfig] of Object.entries(features)) {
      await this.updateFeature(tenantId, featureKey, {
        enabled: (featureConfig as any)?.enabled || false,
        limits: (featureConfig as any)?.limits || null,
      });
    }
  }

  /**
   * Update or create a feature for a tenant
   */
  async updateFeature(
    tenantId: string,
    featureKey: string,
    data: { enabled: boolean; limits?: any },
  ): Promise<TenantFeature> {
    let feature = await this.featuresRepository.findOne({
      where: { tenant_id: tenantId, feature_key: featureKey },
    });

    if (feature) {
      feature.enabled = data.enabled;
      if (data.limits !== undefined) {
        feature.limits = data.limits;
      }
    } else {
      feature = this.featuresRepository.create({
        tenant_id: tenantId,
        feature_key: featureKey,
        enabled: data.enabled,
        limits: data.limits || null,
      });
    }

    return this.featuresRepository.save(feature);
  }

  /**
   * Enable a feature for a tenant
   */
  async enableFeature(tenantId: string, featureKey: string, limits?: any): Promise<TenantFeature> {
    return this.updateFeature(tenantId, featureKey, { enabled: true, limits });
  }

  /**
   * Disable a feature for a tenant
   */
  async disableFeature(tenantId: string, featureKey: string): Promise<TenantFeature> {
    return this.updateFeature(tenantId, featureKey, { enabled: false });
  }

  /**
   * Disable all features (e.g., when trial expires)
   */
  private async disableAllFeatures(tenantId: string): Promise<void> {
    await this.featuresRepository.update(
      { tenant_id: tenantId },
      { enabled: false },
    );
  }

  /**
   * Check if tenant has reached a usage limit
   */
  async checkLimit(tenantId: string, featureKey: string, limitKey: string, currentUsage: number): Promise<boolean> {
    const limits = await this.getFeatureLimits(tenantId, featureKey);
    if (!limits || !limits[limitKey]) {
      return false; // No limit set
    }

    const limit = limits[limitKey];
    if (limit === -1) {
      return false; // Unlimited
    }

    return currentUsage >= limit;
  }

  /**
   * Get remaining quota for a feature limit
   */
  async getRemainingQuota(
    tenantId: string,
    featureKey: string,
    limitKey: string,
    currentUsage: number,
  ): Promise<number | null> {
    const limits = await this.getFeatureLimits(tenantId, featureKey);
    if (!limits || !limits[limitKey]) {
      return null; // No limit set
    }

    const limit = limits[limitKey];
    if (limit === -1) {
      return null; // Unlimited
    }

    return Math.max(0, limit - currentUsage);
  }
}


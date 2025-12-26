import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FeaturesService } from './features.service';
import { FeaturesController } from './features.controller';
import { FeatureGuard } from './guards/feature.guard';
import { TenantFeature } from './entities/tenant-feature.entity';
import { TenantsModule } from '../tenants/tenants.module';
import { SubscriptionPlan } from '../billing/entities/subscription-plan.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([TenantFeature, SubscriptionPlan]),
    TenantsModule,
  ],
  providers: [FeaturesService, FeatureGuard],
  controllers: [FeaturesController],
  exports: [FeaturesService, FeatureGuard],
})
export class FeaturesModule {}


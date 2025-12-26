import { Controller, Get, UseGuards } from '@nestjs/common';
import { FeaturesService } from './features.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { Tenant } from '../common/decorators/tenant.decorator';

@Controller('features')
@UseGuards(JwtAuthGuard, TenantGuard)
export class FeaturesController {
  constructor(private featuresService: FeaturesService) {}

  @Get()
  async getTenantFeatures(@Tenant() tenant: any) {
    return this.featuresService.getTenantFeatures(tenant.id);
  }
}


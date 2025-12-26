import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FeaturesService } from '../features.service';

export const FEATURE_KEY = 'feature';

@Injectable()
export class FeatureGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private featuresService: FeaturesService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredFeature = this.reflector.getAllAndOverride<string>(
      FEATURE_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredFeature) {
      return true; // No feature requirement
    }

    const request = context.switchToHttp().getRequest();
    const tenantId = request.user?.tenant_id || request.tenant?.id;

    if (!tenantId) {
      throw new ForbiddenException('Tenant context required');
    }

    const isEnabled = await this.featuresService.isFeatureEnabled(tenantId, requiredFeature);

    if (!isEnabled) {
      throw new ForbiddenException(`Feature "${requiredFeature}" is not enabled for your plan`);
    }

    return true;
  }
}


import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Super admin can access without tenant
    if (user && user.role === 'super_admin') {
      return true;
    }

    // Other users must have a tenant
    if (!user || !user.tenant_id) {
      throw new UnauthorizedException('Tenant access required');
    }

    request.tenant = { id: user.tenant_id };
    return true;
  }
}


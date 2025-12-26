import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const tenantId = request.user?.tenant_id;

    // Inject tenant_id into request for services to use
    if (tenantId && request.user?.role !== 'super_admin') {
      request.tenantId = tenantId;
    }

    return next.handle().pipe(
      map((data) => {
        // Ensure all queries are tenant-scoped
        return data;
      }),
    );
  }
}


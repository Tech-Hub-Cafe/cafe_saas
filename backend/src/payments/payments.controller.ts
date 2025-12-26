import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Tenant } from '../common/decorators/tenant.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('payments')
@UseGuards(JwtAuthGuard, TenantGuard)
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Get('order/:orderId')
  async getOrderPayment(
    @Tenant() tenant: any,
    @Param('orderId') orderId: string,
  ) {
    return this.paymentsService.getOrderPayment(tenant.id, orderId);
  }

  @Post('order/:orderId/refund')
  @UseGuards(RolesGuard)
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  async refundPayment(
    @Tenant() tenant: any,
    @Param('orderId') orderId: string,
    @Body() body: { amount?: number },
  ) {
    return this.paymentsService.refundPayment(tenant.id, orderId, body.amount);
  }
}


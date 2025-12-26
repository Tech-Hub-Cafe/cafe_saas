import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { Tenant } from '../common/decorators/tenant.decorator';
import { CurrentUser } from '../common/decorators/user.decorator';
import { OrderStatus } from './entities/order.entity';

@Controller('orders')
@UseGuards(JwtAuthGuard, TenantGuard)
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  async createOrder(
    @Tenant() tenant: any,
    @Body() orderData: any,
  ) {
    return this.ordersService.create(tenant.id, orderData);
  }

  @Get()
  async getOrders(@Tenant() tenant: any) {
    return this.ordersService.findAll(tenant.id);
  }

  @Get(':id')
  async getOrder(
    @Tenant() tenant: any,
    @Param('id') id: string,
  ) {
    return this.ordersService.findOne(tenant.id, id);
  }

  @Put(':id/status')
  async updateOrderStatus(
    @Tenant() tenant: any,
    @Param('id') id: string,
    @Body() body: { status: OrderStatus },
  ) {
    return this.ordersService.updateStatus(tenant.id, id, body.status);
  }
}


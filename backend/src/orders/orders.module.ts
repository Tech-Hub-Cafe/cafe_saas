import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { OrdersPublicController } from './orders-public.controller';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { TenantsModule } from '../tenants/tenants.module';
import { MenuModule } from '../menu/menu.module';
import { UsageModule } from '../usage/usage.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem]),
    TenantsModule,
    MenuModule,
    UsageModule,
  ],
  providers: [OrdersService],
  controllers: [OrdersController, OrdersPublicController],
  exports: [OrdersService],
})
export class OrdersModule {}


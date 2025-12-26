import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { PaymentsPublicController } from './payments-public.controller';
import { PaymentsWebhookController } from './payments-webhook.controller';
import { OrderPayment } from './entities/order-payment.entity';
import { Order } from '../orders/entities/order.entity';
import { OrdersModule } from '../orders/orders.module';
import { TenantsModule } from '../tenants/tenants.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([OrderPayment, Order]),
    OrdersModule,
    TenantsModule,
  ],
  providers: [PaymentsService],
  controllers: [PaymentsController, PaymentsPublicController, PaymentsWebhookController],
  exports: [PaymentsService],
})
export class PaymentsModule {}


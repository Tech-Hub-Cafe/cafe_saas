import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { TenantsModule } from './tenants/tenants.module';
import { UsersModule } from './users/users.module';
import { OrdersModule } from './orders/orders.module';
import { MenuModule } from './menu/menu.module';
import { StaffModule } from './staff/staff.module';
import { TrainingModule } from './training/training.module';
import { BillingModule } from './billing/billing.module';
import { AdminModule } from './admin/admin.module';
import { FeaturesModule } from './features/features.module';
import { UsageModule } from './usage/usage.module';
import { ThemesModule } from './themes/themes.module';
import { PaymentsModule } from './payments/payments.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        // Support both DATABASE_URL and individual DB_* variables
        let config: any = {
          entities: [__dirname + '/**/*.entity{.ts,.js}'],
          synchronize: process.env.NODE_ENV === 'development', // Only in dev
          logging: process.env.NODE_ENV === 'development',
        };

        if (process.env.DATABASE_URL) {
          // Use DATABASE_URL if provided (common in production/cloud deployments)
          config.url = process.env.DATABASE_URL;
          config.type = 'postgres';
          // TypeORM will parse the URL automatically
          config.extra = {
            ssl: process.env.DATABASE_URL.includes('sslmode=require') ? {
              rejectUnauthorized: false,
            } : false,
          };
        } else {
          // Fall back to individual variables
          config.type = 'postgres';
          config.host = process.env.DB_HOST || 'localhost';
          config.port = parseInt(process.env.DB_PORT, 10) || 5432;
          config.username = process.env.DB_USERNAME || 'postgres';
          config.password = process.env.DB_PASSWORD;
          config.database = process.env.DB_DATABASE || 'cafe_saas';
        }

        return config;
      },
    }),
    AuthModule,
    TenantsModule,
    UsersModule,
    OrdersModule,
    MenuModule,
    StaffModule,
    TrainingModule,
    BillingModule,
    AdminModule,
    FeaturesModule,
    UsageModule,
    ThemesModule,
    PaymentsModule,
  ],
})
export class AppModule {}


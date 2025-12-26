"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const auth_module_1 = require("./auth/auth.module");
const tenants_module_1 = require("./tenants/tenants.module");
const users_module_1 = require("./users/users.module");
const orders_module_1 = require("./orders/orders.module");
const menu_module_1 = require("./menu/menu.module");
const staff_module_1 = require("./staff/staff.module");
const training_module_1 = require("./training/training.module");
const billing_module_1 = require("./billing/billing.module");
const admin_module_1 = require("./admin/admin.module");
const features_module_1 = require("./features/features.module");
const usage_module_1 = require("./usage/usage.module");
const themes_module_1 = require("./themes/themes.module");
const payments_module_1 = require("./payments/payments.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                useFactory: () => {
                    let config = {
                        entities: [__dirname + '/**/*.entity{.ts,.js}'],
                        synchronize: process.env.NODE_ENV === 'development',
                        logging: process.env.NODE_ENV === 'development',
                    };
                    if (process.env.DATABASE_URL) {
                        config.url = process.env.DATABASE_URL;
                        config.type = 'postgres';
                        config.extra = {
                            ssl: process.env.DATABASE_URL.includes('sslmode=require') ? {
                                rejectUnauthorized: false,
                            } : false,
                        };
                    }
                    else {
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
            auth_module_1.AuthModule,
            tenants_module_1.TenantsModule,
            users_module_1.UsersModule,
            orders_module_1.OrdersModule,
            menu_module_1.MenuModule,
            staff_module_1.StaffModule,
            training_module_1.TrainingModule,
            billing_module_1.BillingModule,
            admin_module_1.AdminModule,
            features_module_1.FeaturesModule,
            usage_module_1.UsageModule,
            themes_module_1.ThemesModule,
            payments_module_1.PaymentsModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThemesService } from './themes.service';
import { ThemesController } from './themes.controller';
import { ThemesPublicController } from './themes-public.controller';
import { TenantTheme } from './entities/tenant-theme.entity';
import { TenantsModule } from '../tenants/tenants.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TenantTheme]),
    TenantsModule,
  ],
  providers: [ThemesService],
  controllers: [ThemesController, ThemesPublicController],
  exports: [ThemesService],
})
export class ThemesModule {}



/**
 * Script to create a super admin user
 * Run with: npx ts-node src/scripts/create-super-admin.ts
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { AuthService } from '../auth/auth.service';

async function createSuperAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const authService = app.get(AuthService);

  const email = process.env.SUPER_ADMIN_EMAIL || 'admin@cafesaaS.com';
  const password = process.env.SUPER_ADMIN_PASSWORD || 'ChangeThisPassword123!';

  try {
    const admin = await authService.createSuperAdmin(email, password);
    console.log('✅ Super admin created successfully!');
    console.log(`   Email: ${admin.email}`);
    console.log(`   ID: ${admin.id}`);
    console.log(`   Role: ${admin.role}`);
    console.log('\n⚠️  Remember to change the password after first login!');
  } catch (error) {
    console.error('❌ Error creating super admin:', error.message);
    process.exit(1);
  }

  await app.close();
}

createSuperAdmin();


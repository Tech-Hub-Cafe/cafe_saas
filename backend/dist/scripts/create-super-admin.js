"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("../app.module");
const auth_service_1 = require("../auth/auth.service");
async function createSuperAdmin() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const authService = app.get(auth_service_1.AuthService);
    const email = process.env.SUPER_ADMIN_EMAIL || 'admin@cafesaaS.com';
    const password = process.env.SUPER_ADMIN_PASSWORD || 'ChangeThisPassword123!';
    try {
        const admin = await authService.createSuperAdmin(email, password);
        console.log('✅ Super admin created successfully!');
        console.log(`   Email: ${admin.email}`);
        console.log(`   ID: ${admin.id}`);
        console.log(`   Role: ${admin.role}`);
        console.log('\n⚠️  Remember to change the password after first login!');
    }
    catch (error) {
        console.error('❌ Error creating super admin:', error.message);
        process.exit(1);
    }
    await app.close();
}
createSuperAdmin();
//# sourceMappingURL=create-super-admin.js.map
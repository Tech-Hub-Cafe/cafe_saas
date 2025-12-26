# Backend TODO - Remaining Items

## ✅ What's Complete
All core modules are **fully implemented**:
- ✅ Auth (JWT, registration, login)
- ✅ Tenants (CRUD, trial management)
- ✅ Users (CRUD, role management)
- ✅ Admin (tenant management, trial extension)
- ✅ Menu (categories, items CRUD)
- ✅ Orders (create, list, update status)
- ✅ Staff (clock in/out, rosters, time off)
- ✅ Training (modules, completions, progress)
- ✅ Billing (Stripe integration, subscriptions, invoices)

---

## 🚧 Critical Missing Features

### 1. **Public Menu Endpoint** (Customer-Facing)
**Status:** Stub exists, needs implementation

**Location:** `backend/src/menu/menu.controller.ts:97`

**What's needed:**
- Get tenant by slug (public, no auth)
- Return menu categories and items
- Allow customers to browse menu before ordering

**Implementation:**
```typescript
// In menu.controller.ts
@Get('public/:tenantSlug')
async getPublicMenu(@Param('tenantSlug') slug: string) {
  const tenant = await this.tenantsService.findBySlug(slug);
  return this.menuService.getPublicMenu(tenant.id);
}
```

---

### 2. **Public Order Creation** (Customer Ordering)
**Status:** Missing

**What's needed:**
- Public endpoint to create orders (no authentication required)
- Accept customer details (name, email, phone)
- Validate tenant is active
- Create order with items

**Endpoints needed:**
- `POST /orders/public/:tenantSlug` - Create order (public)

**Considerations:**
- Rate limiting
- Spam protection
- Tenant validation (active status, trial not expired)

---

### 3. **Feature Flags & Plan Gating Service**
**Status:** Table exists, no service/controller

**Location:** `database/schema.sql:51` (tenant_features table)

**What's needed:**
- Service to check feature access
- Service to sync features from subscription plan
- Guard/decorator for feature gating
- Automatic feature sync when subscription changes

**Implementation needed:**
- `TenantFeaturesService` - CRUD + plan sync
- `FeatureGuard` - Check if feature enabled for tenant
- `@FeatureRequired('online_ordering')` decorator
- Auto-sync features when subscription created/updated

**Example usage:**
```typescript
@FeatureRequired('online_ordering')
@Post('orders')
async createOrder() { ... }
```

---

### 4. **Usage Stats Tracking Service**
**Status:** Table exists, no service/implementation

**Location:** `database/schema.sql:298` (tenant_usage_stats table)

**What's needed:**
- Track usage metrics (orders/month, staff count, etc.)
- Enforce plan limits (e.g., max 500 orders/month for Starter)
- Update stats automatically on events (order created, staff added)
- Admin dashboard stats

**Implementation needed:**
- `UsageStatsService` - Track and query stats
- Event listeners/interceptors to update stats
- Plan limit checking
- Admin endpoint for usage stats

**Events to track:**
- Order created → increment `orders_monthly`
- Staff user created → update `staff_count`
- Training module completed → track training usage

---

### 5. **Super Admin Creation API Endpoint**
**Status:** Script exists, no API endpoint

**Location:** `backend/src/scripts/create-super-admin.ts`

**What's needed:**
- API endpoint to create super admin (one-time setup)
- Should be protected or environment-based
- Better than running script manually

**Suggested endpoint:**
- `POST /auth/create-super-admin` (protected by env var or one-time token)

---

## 🔧 Infrastructure & Quality Improvements

### 6. **Database Migrations**
**Status:** Using `synchronize: true` in dev

**What's needed:**
- TypeORM migrations setup
- Migration files for schema
- Migration commands in package.json

**Why important:**
- Production requires migrations
- Version control for schema changes
- Rollback capability

---

### 7. **API Documentation (Swagger/OpenAPI)**
**Status:** Missing

**What's needed:**
- Swagger/OpenAPI setup
- Document all endpoints
- Request/response schemas
- Authentication documentation

**Implementation:**
- Install `@nestjs/swagger`
- Add decorators to controllers
- Auto-generate API docs

---

### 8. **Global Exception Filter**
**Status:** Basic error handling exists

**What's needed:**
- Consistent error responses
- Proper HTTP status codes
- Error logging
- Development vs production error messages

---

### 9. **Environment Validation**
**Status:** Basic config exists

**What's needed:**
- Validate required env vars on startup
- Type-safe config service
- Default values where appropriate
- Clear error messages for missing vars

**Example:**
```typescript
// config/validation.ts
export class ConfigValidation {
  @IsRequired()
  DB_HOST: string;
  
  @IsOptional()
  @Default('development')
  NODE_ENV: string;
}
```

---

### 10. **Request Logging & Monitoring**
**Status:** Basic logging

**What's needed:**
- Request/response logging middleware
- Performance monitoring
- Error tracking
- Audit logs for admin actions

---

### 11. **Rate Limiting**
**Status:** Missing

**What's needed:**
- Rate limiting for public endpoints
- Prevent abuse
- Different limits for authenticated vs public

**Implementation:**
- `@nestjs/throttler` package
- Per-route rate limits
- IP-based limiting for public endpoints

---

## 📝 Nice-to-Have Enhancements

### 12. **Order Status Webhooks/Notifications**
- Webhook system for order status changes
- Email/SMS notifications (future)
- Real-time updates (WebSocket future)

### 13. **Export/Import Features**
- Export timesheets to CSV/PDF
- Export orders to CSV
- Menu import from CSV

### 14. **Bulk Operations**
- Bulk roster creation
- Bulk staff creation
- Bulk menu item updates

### 15. **Search & Filtering**
- Advanced search for orders
- Filter menu items
- Search staff/users

### 16. **Analytics & Reporting**
- Revenue reports
- Staff performance metrics
- Training completion analytics
- Order trends

---

## 🎯 Priority Order

### **High Priority** (MVP blockers):
1. Public menu endpoint
2. Public order creation
3. Feature flags service
4. Usage stats tracking

### **Medium Priority** (Production ready):
5. Database migrations
6. Super admin API endpoint
7. Global exception filter
8. Environment validation
9. Rate limiting

### **Low Priority** (Quality of life):
10. API documentation
11. Request logging
12. Export/import features
13. Analytics & reporting

---

## 📊 Summary

**Core functionality:** ✅ 100% Complete  
**Public endpoints:** 🚧 50% (menu stub exists, order missing)  
**Feature gating:** 🚧 0% (table exists, no service)  
**Usage tracking:** 🚧 0% (table exists, no service)  
**Production readiness:** ⚠️ 70% (needs migrations, better error handling)  

**Estimated remaining work:** ~2-3 days for high-priority items


# Cafe SaaS Platform

Multi-tenant cafe management SaaS platform with online ordering, staff management, training, and billing.

## 🏗️ Architecture

### Multi-Tenant Design
- Every table includes `tenant_id` for complete data isolation
- Tenant-based row filtering on all queries
- Super Admin can access all tenants
- Regular users are scoped to their tenant

### Tech Stack

**Backend:**
- NestJS (Node.js, TypeScript)
- PostgreSQL (TypeORM)
- JWT Authentication
- Role-based access control (Super Admin, Owner, Manager, Staff)

**Frontend:**
- Next.js 14 (React, TypeScript)
- Tailwind CSS
- React Query for data fetching

## 📁 Project Structure

```
cafe_saas/
├── backend/              # NestJS API
│   ├── src/
│   │   ├── admin/       # Super admin dashboard APIs
│   │   ├── auth/        # Authentication & registration
│   │   ├── tenants/     # Tenant management
│   │   ├── users/       # User management
│   │   ├── orders/      # Online ordering system
│   │   ├── menu/        # Menu management
│   │   ├── staff/       # Staff clock in/out, rosters
│   │   ├── training/    # Training platform
│   │   └── billing/     # Stripe integration
│   └── package.json
├── frontend/            # Next.js dashboard
│   ├── app/            # Next.js app directory
│   ├── components/     # React components
│   └── package.json
├── database/
│   └── schema.sql      # Complete database schema
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Database Setup

```bash
# Create database
createdb cafe_saas

# Run schema
psql -U postgres -d cafe_saas -f database/schema.sql
```

### 2. Backend Setup

```bash
cd backend
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your database credentials

# Start development server
npm run start:dev
```

Backend will run on `http://localhost:3000`

### 3. Frontend Setup

```bash
cd frontend
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:3001`

### 4. Create Super Admin

Create a script or use the API directly:

```bash
curl -X POST http://localhost:3000/auth/create-super-admin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@yourdomain.com",
    "password": "secure_password"
  }'
```

## 📋 Features

### ✅ Implemented (MVP)
- [x] Multi-tenant database schema
- [x] Authentication & authorization
- [x] Tenant registration with trial system
- [x] Admin dashboard API (tenant management, trial extension)
- [x] Menu management (categories, items)
- [x] Online ordering system
- [x] Role-based access control

### 🚧 In Progress / Planned
- [ ] Frontend Admin Dashboard UI
- [ ] Frontend Cafe Dashboard UI
- [ ] Staff clock in/out functionality
- [ ] Rosters & shift management
- [ ] Training platform (modules, completions)
- [ ] Stripe billing integration
- [ ] Feature flags & plan gating
- [ ] Public ordering page (customer-facing)
- [ ] Analytics & reporting

## 🔐 User Roles

1. **Super Admin** - Full access, manages all tenants
2. **Owner** - Cafe owner, full access to their tenant
3. **Manager** - Can manage staff, orders, rosters
4. **Staff** - Can clock in/out, view shifts, complete training

## 📊 Database Schema

Key tables:
- `tenants` - Cafe accounts
- `users` - All user types (NULL tenant_id = super admin)
- `menu_categories` & `menu_items` - Menu management
- `orders` & `order_items` - Online orders
- `staff_attendance` - Clock in/out records
- `rosters` - Shift schedules
- `training_modules` & `training_completions` - Training platform
- `subscription_plans` & `tenant_subscriptions` - Billing

See `database/schema.sql` for complete schema.

## 🔑 API Endpoints

### Authentication
- `POST /auth/register` - Register new tenant
- `POST /auth/login` - Login
- `GET /auth/me` - Get current user

### Admin (Super Admin only)
- `GET /admin/tenants` - List all tenants
- `GET /admin/tenants/:id` - Get tenant details
- `POST /admin/tenants/:id/extend-trial` - Extend trial period
- `PUT /admin/tenants/:id/activate` - Activate tenant
- `PUT /admin/tenants/:id/suspend` - Suspend tenant

### Tenant Dashboard
- `GET /tenants/me` - Get current tenant info

### Menu
- `GET /menu/categories` - List categories
- `POST /menu/categories` - Create category
- `GET /menu/items` - List items
- `POST /menu/items` - Create item

### Orders
- `GET /orders` - List orders
- `POST /orders` - Create order
- `PUT /orders/:id/status` - Update order status

## 🎯 Next Steps

1. **Frontend Development**
   - Build Admin Dashboard UI
   - Build Cafe Dashboard UI
   - Implement authentication flow

2. **Feature Completion**
   - Complete Staff module (clock in/out, rosters)
   - Complete Training module
   - Integrate Stripe for billing

3. **Testing & Deployment**
   - Add unit tests
   - Add integration tests
   - Set up CI/CD
   - Deploy to production

## 📝 License

MIT


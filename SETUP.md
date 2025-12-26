# Setup Guide

## Quick Start Checklist

### 1. Database Setup
```bash
# Create PostgreSQL database
createdb cafe_saas

# Run the schema
psql -U postgres -d cafe_saas -f database/schema.sql
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file (copy from .env.example)
# Update these values:
# - DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_DATABASE
# - JWT_SECRET (generate a strong random string)
# - STRIPE_SECRET_KEY (if using Stripe)

npm run start:dev
```

### 3. Create Super Admin

```bash
cd backend

# Option 1: Using environment variables
SUPER_ADMIN_EMAIL=admin@yourdomain.com SUPER_ADMIN_PASSWORD=SecurePass123! npx ts-node src/scripts/create-super-admin.ts

# Option 2: Direct (will use defaults)
npx ts-node src/scripts/create-super-admin.ts
```

### 4. Frontend Setup

```bash
cd frontend
npm install

# Create .env.local (optional, defaults to localhost:3000)
# NEXT_PUBLIC_API_URL=http://localhost:3000

npm run dev
```

## Testing the Setup

### 1. Test Tenant Registration

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "cafe_name": "Test Cafe",
    "owner_email": "owner@testcafe.com",
    "password": "password123",
    "owner_first_name": "John",
    "owner_last_name": "Doe"
  }'
```

### 2. Test Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@testcafe.com",
    "password": "password123"
  }'
```

### 3. Test Admin Endpoints (with JWT token)

```bash
# Get token from login response, then:
curl -X GET http://localhost:3000/admin/tenants \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Environment Variables

### Backend (.env)
```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=cafe_saas

JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d

STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

FRONTEND_URL=http://localhost:3001
ADMIN_URL=http://localhost:3001/admin
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running: `pg_isready`
- Check credentials in `.env`
- Ensure database exists: `psql -l | grep cafe_saas`

### Port Already in Use
- Backend default: 3000 (change PORT in .env)
- Frontend default: 3001 (change port in package.json script)

### TypeORM Issues
- In development, `synchronize: true` will auto-create tables
- For production, use migrations instead
- Check database logs if entities aren't creating

## Next Steps

1. ✅ Database schema created
2. ✅ Backend API running
3. ✅ Super admin created
4. 🚧 Build frontend dashboard UI
5. 🚧 Complete staff module
6. 🚧 Complete training module
7. 🚧 Integrate Stripe billing


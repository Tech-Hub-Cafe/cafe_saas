# Quick Start Guide

## 🚀 Starting the Application

### Prerequisites
- Node.js 18+ installed
- PostgreSQL database running
- npm or yarn installed

### 1. Database Setup

Make sure PostgreSQL is running and create the database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE cafe_saas;

# Run schema (if not using synchronize)
\i database/schema.sql

# Exit
\q
```

### 2. Environment Configuration

**Backend (.env):**
Create `backend/.env` file:
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password_here
DB_DATABASE=cafe_saas

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# Server
PORT=3000
FRONTEND_URL=http://localhost:3001

# Stripe (Optional)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

**Frontend (.env.local):**
Create `frontend/.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### 3. Install Dependencies

```bash
# Install all dependencies (from root)
npm install

# Or install separately
cd backend && npm install
cd ../frontend && npm install
```

### 4. Start Servers

**Option 1: Run Both Servers (Recommended)**

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Option 2: Use npm workspaces (if configured)**
```bash
# From root directory
npm run dev
```

### 5. Access the Application

- **Backend API:** http://localhost:3000
- **Frontend:** http://localhost:3001
- **API Health Check:** http://localhost:3000/health (if implemented)

### 6. Create Super Admin (First Time)

```bash
cd backend
npx ts-node src/scripts/create-super-admin.ts
```

Or set environment variables:
```bash
SUPER_ADMIN_EMAIL=admin@example.com SUPER_ADMIN_PASSWORD=SecurePass123! npx ts-node src/scripts/create-super-admin.ts
```

## 📋 Next Steps

1. **Login as Super Admin**
   - Use the credentials created above
   - Access: `/login` or `/dashboard`

2. **Create a Tenant**
   - Register a new cafe/tenant
   - Or create via admin panel

3. **Configure Menu**
   - Add menu categories
   - Add menu items

4. **Test Ordering**
   - Visit `/order/[tenant-slug]`
   - Add items to cart
   - Place an order

## 🔧 Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `pg_isready`
- Verify database credentials in `.env`
- Check if port 3000 is available: `lsof -i :3000`

### Frontend won't start
- Check if port 3001 is available: `lsof -i :3001`
- Verify `NEXT_PUBLIC_API_URL` in `.env.local`
- Clear Next.js cache: `rm -rf frontend/.next`

### Database connection errors
- Verify PostgreSQL is running
- Check database exists: `psql -U postgres -l`
- Verify credentials match your PostgreSQL setup

### Missing dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

## 📝 Default Ports

- **Backend:** 3000
- **Frontend:** 3001
- **PostgreSQL:** 5432

## 🎯 Development Workflow

1. Start PostgreSQL
2. Start backend server (`npm run start:dev` in backend/)
3. Start frontend server (`npm run dev` in frontend/)
4. Make changes - hot reload is enabled
5. Test in browser

---

**Note:** Make sure to update the `.env` files with your actual database credentials and JWT secret before running in production!


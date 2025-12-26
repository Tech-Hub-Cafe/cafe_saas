# Database Schema

## Multi-Tenant Architecture

Every table includes `tenant_id` for complete data isolation between cafes.

## Key Principles

1. **Data Isolation**: All queries MUST filter by `tenant_id`
2. **Soft Delete**: Use `is_active` flags where appropriate
3. **Audit Trails**: `created_at` and `updated_at` on all tables
4. **Flexible Features**: JSONB columns for extensible data

## Running the Schema

```bash
# Using psql
psql -U your_user -d cafe_saas -f schema.sql

# Or using environment variables
PGPASSWORD=your_password psql -h localhost -U your_user -d cafe_saas -f schema.sql
```

## Tables Overview

### Core
- `tenants` - Cafe accounts
- `users` - All user types (NULL tenant_id = super admin)
- `tenant_features` - Feature flags per plan

### Online Ordering
- `menu_categories` - Menu organization
- `menu_items` - Products
- `orders` - Customer orders
- `order_items` - Order line items

### Staff Management
- `staff_attendance` - Clock in/out records
- `rosters` - Shift schedules
- `time_off_requests` - Leave management

### Training
- `training_modules` - Training content
- `training_completions` - Staff completion tracking

### Billing
- `subscription_plans` - Available plans
- `tenant_subscriptions` - Active subscriptions
- `invoices` - Billing history

### Analytics
- `tenant_usage_stats` - Usage tracking for limits

## Indexes

All foreign keys and commonly queried columns are indexed for performance.


-- Multi-Tenant Cafe SaaS Database Schema
-- Every table includes tenant_id for data isolation

-- ============================================================================
-- CORE TENANT & AUTH TABLES
-- ============================================================================

-- Tenants (Cafes)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL, -- For subdomain/URL routing
    owner_email VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'trial', -- trial, active, suspended
    trial_start_date TIMESTAMP DEFAULT NOW(),
    trial_end_date TIMESTAMP,
    trial_days INTEGER DEFAULT 7,
    plan VARCHAR(50) DEFAULT 'trial', -- trial, starter, pro
    billing_cycle VARCHAR(20), -- monthly, yearly
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Users (all user types: super admin, owners, managers, staff)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE, -- NULL for super admin
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- super_admin, owner, manager, staff
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(email, tenant_id) -- Same email can exist in different tenants
);

-- Super Admin users (tenant_id = NULL)
CREATE INDEX idx_users_tenant_id ON users(tenant_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- ============================================================================
-- FEATURE FLAGS & PLAN CONFIGURATION
-- ============================================================================

-- Tenant feature flags (config-driven plan gating)
CREATE TABLE tenant_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    feature_key VARCHAR(100) NOT NULL, -- online_ordering, training, rosters, etc.
    enabled BOOLEAN DEFAULT false,
    limits JSONB, -- e.g., {"max_orders_per_month": 100, "max_staff": 5}
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(tenant_id, feature_key)
);

CREATE INDEX idx_tenant_features_tenant_id ON tenant_features(tenant_id);

-- ============================================================================
-- MODULE 1: ONLINE ORDERING SYSTEM
-- ============================================================================

-- Menu Categories
CREATE TABLE menu_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_menu_categories_tenant_id ON menu_categories(tenant_id);

-- Menu Items
CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    category_id UUID REFERENCES menu_categories(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(500),
    is_available BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_menu_items_tenant_id ON menu_items(tenant_id);
CREATE INDEX idx_menu_items_category_id ON menu_items(category_id);

-- Orders
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    order_number VARCHAR(50) NOT NULL, -- Human-readable order number
    customer_name VARCHAR(255),
    customer_email VARCHAR(255),
    customer_phone VARCHAR(50),
    order_type VARCHAR(50) NOT NULL, -- pickup, dine_in, delivery
    status VARCHAR(50) DEFAULT 'pending', -- pending, accepted, preparing, ready, completed, cancelled
    total_amount DECIMAL(10, 2) NOT NULL,
    special_instructions TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP,
    UNIQUE(tenant_id, order_number)
);

CREATE INDEX idx_orders_tenant_id ON orders(tenant_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);

-- Order Items
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
    menu_item_id UUID REFERENCES menu_items(id) ON DELETE SET NULL,
    item_name VARCHAR(255) NOT NULL, -- Snapshot at time of order
    item_price DECIMAL(10, 2) NOT NULL, -- Snapshot at time of order
    quantity INTEGER NOT NULL DEFAULT 1,
    special_instructions TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_order_items_tenant_id ON order_items(tenant_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- ============================================================================
-- MODULE 2: STAFF SIGN-IN / SIGN-OUT & ROSTERS
-- ============================================================================

-- Staff Clock In/Out Records
CREATE TABLE staff_attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    clock_in TIMESTAMP NOT NULL,
    clock_out TIMESTAMP,
    break_start TIMESTAMP,
    break_end TIMESTAMP,
    total_hours DECIMAL(5, 2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_staff_attendance_tenant_id ON staff_attendance(tenant_id);
CREATE INDEX idx_staff_attendance_user_id ON staff_attendance(user_id);
CREATE INDEX idx_staff_attendance_clock_in ON staff_attendance(clock_in DESC);

-- Rosters (Shift Schedules)
CREATE TABLE rosters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    shift_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    role VARCHAR(100), -- barista, manager, cashier, etc.
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_rosters_tenant_id ON rosters(tenant_id);
CREATE INDEX idx_rosters_user_id ON rosters(user_id);
CREATE INDEX idx_rosters_shift_date ON rosters(shift_date);

-- Time Off Requests
CREATE TABLE time_off_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_time_off_tenant_id ON time_off_requests(tenant_id);
CREATE INDEX idx_time_off_user_id ON time_off_requests(user_id);

-- ============================================================================
-- MODULE 3: TRAINING PLATFORM
-- ============================================================================

-- Training Modules
CREATE TABLE training_modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    content_type VARCHAR(50) DEFAULT 'text', -- text, image, video, mixed
    content JSONB, -- Flexible content structure
    category VARCHAR(100), -- opening, closing, cleaning, drinks, food, etc.
    estimated_duration INTEGER, -- minutes
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_training_modules_tenant_id ON training_modules(tenant_id);

-- Training Module Completions
CREATE TABLE training_completions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    module_id UUID REFERENCES training_modules(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    completed_at TIMESTAMP DEFAULT NOW(),
    acknowledgment_data JSONB, -- Signature, checkbox data, etc.
    notes TEXT,
    UNIQUE(tenant_id, module_id, user_id)
);

CREATE INDEX idx_training_completions_tenant_id ON training_completions(tenant_id);
CREATE INDEX idx_training_completions_module_id ON training_completions(module_id);
CREATE INDEX idx_training_completions_user_id ON training_completions(user_id);

-- ============================================================================
-- MODULE 4: BILLING & SUBSCRIPTIONS
-- ============================================================================

-- Subscription Plans
CREATE TABLE subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL, -- starter, pro
    price_monthly DECIMAL(10, 2) NOT NULL,
    price_yearly DECIMAL(10, 2) NOT NULL,
    features JSONB NOT NULL, -- Feature configuration
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Tenant Subscriptions (Billing History)
CREATE TABLE tenant_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    plan_id UUID REFERENCES subscription_plans(id),
    plan_name VARCHAR(100) NOT NULL,
    billing_cycle VARCHAR(20) NOT NULL, -- monthly, yearly
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'active', -- active, cancelled, past_due
    stripe_subscription_id VARCHAR(255),
    stripe_customer_id VARCHAR(255),
    current_period_start TIMESTAMP,
    current_period_end TIMESTAMP,
    cancelled_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_tenant_subscriptions_tenant_id ON tenant_subscriptions(tenant_id);

-- Billing Invoices
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    subscription_id UUID REFERENCES tenant_subscriptions(id),
    invoice_number VARCHAR(100) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    tax_amount DECIMAL(10, 2) DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending', -- pending, paid, failed, refunded
    stripe_invoice_id VARCHAR(255),
    due_date DATE,
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(tenant_id, invoice_number)
);

CREATE INDEX idx_invoices_tenant_id ON invoices(tenant_id);
CREATE INDEX idx_invoices_status ON invoices(status);

-- ============================================================================
-- ADMIN ANALYTICS & USAGE TRACKING
-- ============================================================================

-- Usage Stats (for admin dashboard and plan enforcement)
CREATE TABLE tenant_usage_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    stat_type VARCHAR(100) NOT NULL, -- orders_count, staff_count, orders_monthly, etc.
    stat_value INTEGER NOT NULL,
    period_start DATE,
    period_end DATE,
    recorded_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(tenant_id, stat_type, period_start)
);

CREATE INDEX idx_usage_stats_tenant_id ON tenant_usage_stats(tenant_id);

-- ============================================================================
-- UTILITY FUNCTIONS
-- ============================================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to relevant tables
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_menu_categories_updated_at BEFORE UPDATE ON menu_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_menu_items_updated_at BEFORE UPDATE ON menu_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- INITIAL DATA (Subscription Plans)
-- ============================================================================

-- Insert default subscription plans
INSERT INTO subscription_plans (name, price_monthly, price_yearly, features) VALUES
('Starter', 29.00, 290.00, '{
    "online_ordering": {"enabled": true, "max_orders_per_month": 500},
    "staff_management": {"enabled": true, "max_staff": 5},
    "rosters": {"enabled": true},
    "training": {"enabled": true, "max_modules": 5}
}'),
('Pro', 79.00, 790.00, '{
    "online_ordering": {"enabled": true, "max_orders_per_month": -1},
    "staff_management": {"enabled": true, "max_staff": -1},
    "rosters": {"enabled": true},
    "training": {"enabled": true, "max_modules": -1},
    "advanced_reports": {"enabled": true},
    "api_access": {"enabled": true}
}');


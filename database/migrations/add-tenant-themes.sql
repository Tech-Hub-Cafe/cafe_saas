-- Migration: Add tenant_themes table for template customization
-- Created: 2024-12-01

CREATE TABLE tenant_themes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL UNIQUE,
    template_id VARCHAR(50) NOT NULL DEFAULT 'minimal',
    custom_colors JSONB,
    custom_fonts JSONB,
    custom_logo_url VARCHAR(500),
    custom_favicon_url VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_tenant_themes_tenant_id ON tenant_themes(tenant_id);
CREATE INDEX idx_tenant_themes_template_id ON tenant_themes(template_id);

-- Add trigger for updated_at
CREATE TRIGGER update_tenant_themes_updated_at BEFORE UPDATE ON tenant_themes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE tenant_themes IS 'Stores theme customization for each tenant';
COMMENT ON COLUMN tenant_themes.template_id IS 'Template identifier (minimal, modern, classic, etc.)';
COMMENT ON COLUMN tenant_themes.custom_colors IS 'JSON object with custom color values';
COMMENT ON COLUMN tenant_themes.custom_fonts IS 'JSON object with custom font families';



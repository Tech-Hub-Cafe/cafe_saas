import { Repository } from 'typeorm';
import { TenantTheme } from './entities/tenant-theme.entity';
import { TenantsService } from '../tenants/tenants.service';
export declare class ThemesService {
    private themesRepository;
    private tenantsService;
    constructor(themesRepository: Repository<TenantTheme>, tenantsService: TenantsService);
    getTenantTheme(tenantId: string): Promise<any>;
    updateTheme(tenantId: string, data: {
        template_id?: string;
        custom_colors?: any;
        custom_fonts?: any;
        custom_logo_url?: string;
        custom_favicon_url?: string;
    }): Promise<TenantTheme>;
    getAvailableTemplates(): any[];
    private validateColors;
    private validateFonts;
    getPreviewTheme(tenantId: string, templateId: string, customColors?: any, customFonts?: any): Promise<any>;
}

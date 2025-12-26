import { ThemesService } from './themes.service';
export declare class ThemesController {
    private themesService;
    constructor(themesService: ThemesService);
    getTheme(tenant: any): Promise<any>;
    getAvailableTemplates(): Promise<any[]>;
    getPreview(tenant: any, body: {
        template_id: string;
        custom_colors?: any;
        custom_fonts?: any;
    }): Promise<any>;
    updateTheme(tenant: any, body: {
        template_id?: string;
        custom_colors?: any;
        custom_fonts?: any;
        custom_logo_url?: string;
        custom_favicon_url?: string;
    }): Promise<import("./entities/tenant-theme.entity").TenantTheme>;
}

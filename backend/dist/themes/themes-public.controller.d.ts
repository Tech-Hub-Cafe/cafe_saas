import { ThemesService } from './themes.service';
import { TenantsService } from '../tenants/tenants.service';
export declare class ThemesPublicController {
    private themesService;
    private tenantsService;
    constructor(themesService: ThemesService, tenantsService: TenantsService);
    getPublicTheme(tenantSlug: string): Promise<any>;
}

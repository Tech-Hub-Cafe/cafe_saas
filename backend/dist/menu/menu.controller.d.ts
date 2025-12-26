import { MenuService } from './menu.service';
import { TenantsService } from '../tenants/tenants.service';
export declare class MenuController {
    private menuService;
    private tenantsService;
    constructor(menuService: MenuService, tenantsService: TenantsService);
    getPublicMenu(tenantSlug: string): Promise<any>;
    createCategory(tenant: any, data: any): Promise<import("./entities/menu-category.entity").MenuCategory>;
    getCategories(tenant: any): Promise<import("./entities/menu-category.entity").MenuCategory[]>;
    updateCategory(tenant: any, id: string, data: any): Promise<import("./entities/menu-category.entity").MenuCategory>;
    deleteCategory(tenant: any, id: string): Promise<{
        message: string;
    }>;
    createItem(tenant: any, data: any): Promise<import("./entities/menu-item.entity").MenuItem>;
    getItems(tenant: any, categoryId?: string): Promise<import("./entities/menu-item.entity").MenuItem[]>;
    getItem(tenant: any, id: string): Promise<import("./entities/menu-item.entity").MenuItem>;
    updateItem(tenant: any, id: string, data: any): Promise<import("./entities/menu-item.entity").MenuItem>;
    deleteItem(tenant: any, id: string): Promise<{
        message: string;
    }>;
}

import { Repository } from 'typeorm';
import { MenuCategory } from './entities/menu-category.entity';
import { MenuItem } from './entities/menu-item.entity';
export declare class MenuService {
    private categoriesRepository;
    private itemsRepository;
    constructor(categoriesRepository: Repository<MenuCategory>, itemsRepository: Repository<MenuItem>);
    createCategory(tenantId: string, data: {
        name: string;
        description?: string;
        display_order?: number;
    }): Promise<MenuCategory>;
    getCategories(tenantId: string): Promise<MenuCategory[]>;
    updateCategory(tenantId: string, id: string, data: Partial<MenuCategory>): Promise<MenuCategory>;
    deleteCategory(tenantId: string, id: string): Promise<void>;
    createItem(tenantId: string, data: {
        category_id?: string;
        name: string;
        description?: string;
        price: number;
        image_url?: string;
        display_order?: number;
    }): Promise<MenuItem>;
    getItems(tenantId: string, categoryId?: string): Promise<MenuItem[]>;
    getItem(tenantId: string, id: string): Promise<MenuItem>;
    updateItem(tenantId: string, id: string, data: Partial<MenuItem>): Promise<MenuItem>;
    deleteItem(tenantId: string, id: string): Promise<void>;
    getPublicMenu(tenantId: string): Promise<any>;
}

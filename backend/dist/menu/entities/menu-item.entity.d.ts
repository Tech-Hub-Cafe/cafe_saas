import { TenantBaseEntity } from '../../common/entities/base.entity';
import { MenuCategory } from './menu-category.entity';
export declare class MenuItem extends TenantBaseEntity {
    category_id: string;
    category: MenuCategory;
    name: string;
    description: string;
    price: number;
    image_url: string;
    is_available: boolean;
    display_order: number;
}

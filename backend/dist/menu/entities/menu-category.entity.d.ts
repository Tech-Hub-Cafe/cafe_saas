import { TenantBaseEntity } from '../../common/entities/base.entity';
import { MenuItem } from './menu-item.entity';
export declare class MenuCategory extends TenantBaseEntity {
    name: string;
    description: string;
    display_order: number;
    is_active: boolean;
    items: MenuItem[];
}

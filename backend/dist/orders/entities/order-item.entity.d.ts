import { TenantBaseEntity } from '../../common/entities/base.entity';
import { Order } from './order.entity';
import { MenuItem } from '../../menu/entities/menu-item.entity';
export declare class OrderItem extends TenantBaseEntity {
    order_id: string;
    order: Order;
    menu_item_id: string;
    menu_item: MenuItem;
    item_name: string;
    item_price: number;
    quantity: number;
    special_instructions: string;
}

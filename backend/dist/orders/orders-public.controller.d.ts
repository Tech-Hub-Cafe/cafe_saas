import { OrdersService } from './orders.service';
import { TenantsService } from '../tenants/tenants.service';
import { MenuService } from '../menu/menu.service';
export declare class OrdersPublicController {
    private ordersService;
    private tenantsService;
    private menuService;
    constructor(ordersService: OrdersService, tenantsService: TenantsService, menuService: MenuService);
    createPublicOrder(tenantSlug: string, orderData: {
        customer_name?: string;
        customer_email?: string;
        customer_phone?: string;
        order_type: string;
        items: Array<{
            menu_item_id: string;
            quantity: number;
            special_instructions?: string;
        }>;
        special_instructions?: string;
    }): Promise<{
        success: boolean;
        order: {
            id: string;
            order_number: string;
            status: import("./entities/order.entity").OrderStatus;
            total_amount: number;
            payment_status: string;
            created_at: Date;
        };
    }>;
}

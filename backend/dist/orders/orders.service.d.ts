import { Repository } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { UsageService } from '../usage/usage.service';
export declare class OrdersService {
    private ordersRepository;
    private orderItemsRepository;
    private usageService;
    constructor(ordersRepository: Repository<Order>, orderItemsRepository: Repository<OrderItem>, usageService: UsageService);
    create(tenantId: string, orderData: {
        customer_name?: string;
        customer_email?: string;
        customer_phone?: string;
        order_type: string;
        items: Array<{
            menu_item_id?: string;
            item_name: string;
            item_price: number;
            quantity: number;
            special_instructions?: string;
        }>;
        special_instructions?: string;
    }): Promise<Order>;
    findAll(tenantId: string): Promise<Order[]>;
    findOne(tenantId: string, id: string): Promise<Order>;
    updateStatus(tenantId: string, id: string, status: OrderStatus): Promise<Order>;
    private generateOrderNumber;
}

import { OrdersService } from './orders.service';
import { OrderStatus } from './entities/order.entity';
export declare class OrdersController {
    private ordersService;
    constructor(ordersService: OrdersService);
    createOrder(tenant: any, orderData: any): Promise<import("./entities/order.entity").Order>;
    getOrders(tenant: any): Promise<import("./entities/order.entity").Order[]>;
    getOrder(tenant: any, id: string): Promise<import("./entities/order.entity").Order>;
    updateOrderStatus(tenant: any, id: string, body: {
        status: OrderStatus;
    }): Promise<import("./entities/order.entity").Order>;
}

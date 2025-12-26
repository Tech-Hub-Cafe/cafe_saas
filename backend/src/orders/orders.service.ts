import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { UsageService } from '../usage/usage.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemsRepository: Repository<OrderItem>,
    private usageService: UsageService,
  ) {}

  async create(
    tenantId: string,
    orderData: {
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
    },
  ): Promise<Order> {
    // Generate order number
    const orderNumber = await this.generateOrderNumber(tenantId);

    // Calculate total
    const totalAmount = orderData.items.reduce(
      (sum, item) => sum + item.item_price * item.quantity,
      0,
    );

    // Create order
    const order = this.ordersRepository.create({
      order_number: orderNumber,
      customer_name: orderData.customer_name,
      customer_email: orderData.customer_email,
      customer_phone: orderData.customer_phone,
      order_type: orderData.order_type as any,
      total_amount: totalAmount,
      special_instructions: orderData.special_instructions,
      status: OrderStatus.PENDING,
    });
    (order as any).tenant_id = tenantId;

    const savedOrder = await this.ordersRepository.save(order);

    // Create order items
    const items = orderData.items.map((item) =>
      this.orderItemsRepository.create({
        tenant_id: tenantId,
        order_id: savedOrder.id,
        menu_item_id: item.menu_item_id,
        item_name: item.item_name,
        item_price: item.item_price,
        quantity: item.quantity,
        special_instructions: item.special_instructions,
      }),
    );

    await this.orderItemsRepository.save(items);

    // Track usage
    await this.usageService.trackOrderCreated(tenantId);

    return this.findOne(tenantId, savedOrder.id);
  }

  async findAll(tenantId: string): Promise<Order[]> {
    return this.ordersRepository.find({
      where: { tenant_id: tenantId },
      relations: ['items'],
      order: { created_at: 'DESC' },
    });
  }

  async findOne(tenantId: string, id: string): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ['items'],
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  async updateStatus(
    tenantId: string,
    id: string,
    status: OrderStatus,
  ): Promise<Order> {
    const order = await this.findOne(tenantId, id);
    
    const updateData: any = { status };
    if (status === OrderStatus.COMPLETED) {
      updateData.completed_at = new Date();
    }

    await this.ordersRepository.update(id, updateData);
    return this.findOne(tenantId, id);
  }

  private async generateOrderNumber(tenantId: string): Promise<string> {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
    
    // Count orders today for this tenant
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);
    
    const count = await this.ordersRepository
      .createQueryBuilder('order')
      .where('order.tenant_id = :tenantId', { tenantId })
      .andWhere('order.created_at >= :startOfDay', { startOfDay })
      .getCount();

    const sequence = (count + 1).toString().padStart(4, '0');
    return `${dateStr}-${sequence}`;
  }
}


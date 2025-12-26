import {
  Controller,
  Post,
  Param,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { TenantsService } from '../tenants/tenants.service';
import { MenuService } from '../menu/menu.service';

@Controller('orders/public')
export class OrdersPublicController {
  constructor(
    private ordersService: OrdersService,
    private tenantsService: TenantsService,
    private menuService: MenuService,
  ) {}

  @Post(':tenantSlug')
  async createPublicOrder(
    @Param('tenantSlug') tenantSlug: string,
    @Body() orderData: {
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
    },
  ) {
    // Get tenant by slug
    const tenant = await this.tenantsService.findBySlug(tenantSlug);

    // Validate tenant is active
    if (tenant.status === 'suspended') {
      throw new BadRequestException('This cafe is currently unavailable');
    }

    if (tenant.status === 'trial' && tenant.isTrialExpired()) {
      throw new BadRequestException('This cafe trial has expired');
    }

    // Validate required fields
    if (!orderData.items || orderData.items.length === 0) {
      throw new BadRequestException('Order must contain at least one item');
    }

    if (!orderData.order_type || !['pickup', 'dine_in', 'delivery'].includes(orderData.order_type)) {
      throw new BadRequestException('Invalid order type');
    }

    // Validate menu items exist and are available
    const orderItems = [];
    for (const item of orderData.items) {
      try {
        const menuItem = await this.menuService.getItem(tenant.id, item.menu_item_id);
        
        if (!menuItem.is_available) {
          throw new BadRequestException(`Item "${menuItem.name}" is not available`);
        }

        orderItems.push({
          menu_item_id: item.menu_item_id,
          item_name: menuItem.name,
          item_price: Number(menuItem.price),
          quantity: item.quantity,
          special_instructions: item.special_instructions,
        });
      } catch (error) {
        throw new BadRequestException(`Menu item "${item.menu_item_id}" not found`);
      }
    }

    // Create order
    const order = await this.ordersService.create(tenant.id, {
      customer_name: orderData.customer_name,
      customer_email: orderData.customer_email,
      customer_phone: orderData.customer_phone,
      order_type: orderData.order_type,
      items: orderItems,
      special_instructions: orderData.special_instructions,
    });

    return {
      success: true,
      order: {
        id: order.id,
        order_number: order.order_number,
        status: order.status,
        total_amount: order.total_amount,
        payment_status: order.payment_status || 'unpaid',
        created_at: order.created_at,
      },
    };
  }
}


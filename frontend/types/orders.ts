export enum OrderStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  PREPARING = 'preparing',
  READY = 'ready',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum OrderType {
  PICKUP = 'pickup',
  DINE_IN = 'dine_in',
  DELIVERY = 'delivery',
}

export interface OrderItem {
  id: string;
  menu_item_id?: string;
  item_name: string;
  item_price: number;
  quantity: number;
  special_instructions?: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  order_type: OrderType;
  status: OrderStatus;
  total_amount: number;
  payment_status?: string;
  special_instructions?: string;
  created_at: string;
  updated_at?: string;
  completed_at?: string;
  items: OrderItem[];
}


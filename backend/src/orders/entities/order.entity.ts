import { Entity, Column, OneToMany } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/base.entity';
import { OrderItem } from './order-item.entity';

export enum OrderType {
  PICKUP = 'pickup',
  DINE_IN = 'dine_in',
  DELIVERY = 'delivery',
}

export enum OrderStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  PREPARING = 'preparing',
  READY = 'ready',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('orders')
export class Order extends TenantBaseEntity {
  @Column({ type: 'varchar', length: 50 })
  order_number: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  customer_name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  customer_email: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  customer_phone: string;

  @Column({ type: 'varchar', length: 50 })
  order_type: OrderType;

  @Column({ type: 'varchar', length: 50, default: OrderStatus.PENDING })
  status: OrderStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total_amount: number;

  @Column({ type: 'text', nullable: true })
  special_instructions: string;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date;

  @Column({ type: 'varchar', length: 50, default: 'unpaid' })
  payment_status: string; // unpaid, pending, paid, failed, refunded

  @Column({ type: 'varchar', length: 255, nullable: true })
  stripe_payment_intent_id: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  stripe_client_secret: string;

  @Column({ type: 'timestamp', nullable: true })
  paid_at: Date;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];
}


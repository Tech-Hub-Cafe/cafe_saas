import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

@Entity('subscription_plans')
export class SubscriptionPlan extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price_monthly: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price_yearly: number;

  @Column({ type: 'jsonb' })
  features: any; // Feature configuration

  @Column({ type: 'boolean', default: true })
  is_active: boolean;
}


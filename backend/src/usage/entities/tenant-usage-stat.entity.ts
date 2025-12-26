import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/base.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';

@Entity('tenant_usage_stats')
export class TenantUsageStat extends TenantBaseEntity {
  @ManyToOne(() => Tenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'varchar', length: 100 })
  stat_type: string; // orders_count, staff_count, orders_monthly, etc.

  @Column({ type: 'int' })
  stat_value: number;

  @Column({ type: 'date', nullable: true })
  period_start: Date;

  @Column({ type: 'date', nullable: true })
  period_end: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  recorded_at: Date;
}


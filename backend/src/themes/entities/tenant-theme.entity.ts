import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/base.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';

@Entity('tenant_themes')
export class TenantTheme extends TenantBaseEntity {
  @ManyToOne(() => Tenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'varchar', length: 50, default: 'minimal' })
  template_id: string;

  @Column({ type: 'jsonb', nullable: true })
  custom_colors: any;

  @Column({ type: 'jsonb', nullable: true })
  custom_fonts: any;

  @Column({ type: 'varchar', length: 500, nullable: true })
  custom_logo_url: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  custom_favicon_url: string;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;
}



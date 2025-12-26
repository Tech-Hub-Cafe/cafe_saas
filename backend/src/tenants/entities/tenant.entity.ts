import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

@Entity('tenants')
export class Tenant extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 255 })
  owner_email: string;

  @Column({ type: 'varchar', length: 50, default: 'trial' })
  status: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  trial_start_date: Date;

  @Column({ type: 'timestamp', nullable: true })
  trial_end_date: Date;

  @Column({ type: 'int', default: 7 })
  trial_days: number;

  @Column({ type: 'varchar', length: 50, default: 'trial' })
  plan: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  billing_cycle: string;

  @OneToMany(() => User, (user) => user.tenant)
  users: User[];

  // Helper method to check if trial is active
  isTrialActive(): boolean {
    if (this.status !== 'trial') return false;
    if (!this.trial_end_date) return true;
    return new Date() <= this.trial_end_date;
  }

  // Helper method to check if trial is expired
  isTrialExpired(): boolean {
    if (this.status !== 'trial') return false;
    if (!this.trial_end_date) return false;
    return new Date() > this.trial_end_date;
  }
}


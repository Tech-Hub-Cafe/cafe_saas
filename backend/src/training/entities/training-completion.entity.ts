import { Entity, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { TrainingModule } from './training-module.entity';

@Entity('training_completions')
@Unique(['tenant_id', 'module_id', 'user_id'])
export class TrainingCompletion extends TenantBaseEntity {
  @Column({ type: 'uuid' })
  module_id: string;

  @ManyToOne(() => TrainingModule, (module) => module.completions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'module_id' })
  module: TrainingModule;

  @Column({ type: 'uuid' })
  user_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  completed_at: Date;

  @Column({ type: 'jsonb', nullable: true })
  acknowledgment_data: any; // Signature, checkbox data, etc.

  @Column({ type: 'text', nullable: true })
  notes: string;
}


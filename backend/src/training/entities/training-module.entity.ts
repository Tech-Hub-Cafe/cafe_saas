import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { TrainingCompletion } from './training-completion.entity';

export enum ContentType {
  TEXT = 'text',
  IMAGE = 'image',
  VIDEO = 'video',
  MIXED = 'mixed',
}

@Entity('training_modules')
export class TrainingModule extends TenantBaseEntity {
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 50, default: ContentType.TEXT })
  content_type: ContentType;

  @Column({ type: 'jsonb', nullable: true })
  content: any; // Flexible content structure

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string; // opening, closing, cleaning, drinks, food, etc.

  @Column({ type: 'int', nullable: true })
  estimated_duration: number; // minutes

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'int', default: 0 })
  display_order: number;

  @Column({ type: 'uuid', nullable: true })
  created_by: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @OneToMany(() => TrainingCompletion, (completion) => completion.module)
  completions: TrainingCompletion[];
}


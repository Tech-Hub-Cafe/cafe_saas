import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

@Entity('staff_attendance')
export class StaffAttendance extends TenantBaseEntity {
  @Column({ type: 'uuid' })
  user_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'timestamp' })
  clock_in: Date;

  @Column({ type: 'timestamp', nullable: true })
  clock_out: Date;

  @Column({ type: 'timestamp', nullable: true })
  break_start: Date;

  @Column({ type: 'timestamp', nullable: true })
  break_end: Date;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  total_hours: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  // Helper method to calculate total hours
  calculateHours(): number {
    if (!this.clock_out) return 0;
    
    const clockInTime = new Date(this.clock_in).getTime();
    const clockOutTime = new Date(this.clock_out).getTime();
    let totalMs = clockOutTime - clockInTime;

    // Subtract break time if exists
    if (this.break_start && this.break_end) {
      const breakStart = new Date(this.break_start).getTime();
      const breakEnd = new Date(this.break_end).getTime();
      totalMs -= (breakEnd - breakStart);
    }

    return Math.round((totalMs / (1000 * 60 * 60)) * 100) / 100; // Round to 2 decimals
  }
}


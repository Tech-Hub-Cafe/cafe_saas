import { TenantBaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
export declare class StaffAttendance extends TenantBaseEntity {
    user_id: string;
    user: User;
    clock_in: Date;
    clock_out: Date;
    break_start: Date;
    break_end: Date;
    total_hours: number;
    notes: string;
    calculateHours(): number;
}

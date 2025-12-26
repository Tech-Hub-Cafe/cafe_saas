import { TenantBaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
export declare enum TimeOffStatus {
    PENDING = "pending",
    APPROVED = "approved",
    REJECTED = "rejected"
}
export declare class TimeOffRequest extends TenantBaseEntity {
    user_id: string;
    user: User;
    start_date: Date;
    end_date: Date;
    reason: string;
    status: TimeOffStatus;
    reviewed_by: string;
    reviewer: User;
    reviewed_at: Date;
}

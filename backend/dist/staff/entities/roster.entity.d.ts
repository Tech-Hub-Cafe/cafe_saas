import { TenantBaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
export declare class Roster extends TenantBaseEntity {
    user_id: string;
    user: User;
    shift_date: Date;
    start_time: string;
    end_time: string;
    role: string;
    notes: string;
    created_by: string;
    creator: User;
}

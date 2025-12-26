import { BaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
export declare class Tenant extends BaseEntity {
    name: string;
    slug: string;
    owner_email: string;
    status: string;
    trial_start_date: Date;
    trial_end_date: Date;
    trial_days: number;
    plan: string;
    billing_cycle: string;
    users: User[];
    isTrialActive(): boolean;
    isTrialExpired(): boolean;
}

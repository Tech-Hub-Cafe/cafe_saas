import { TenantBaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { TrainingModule } from './training-module.entity';
export declare class TrainingCompletion extends TenantBaseEntity {
    module_id: string;
    module: TrainingModule;
    user_id: string;
    user: User;
    completed_at: Date;
    acknowledgment_data: any;
    notes: string;
}

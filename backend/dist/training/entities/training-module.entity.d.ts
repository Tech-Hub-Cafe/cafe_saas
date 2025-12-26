import { TenantBaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { TrainingCompletion } from './training-completion.entity';
export declare enum ContentType {
    TEXT = "text",
    IMAGE = "image",
    VIDEO = "video",
    MIXED = "mixed"
}
export declare class TrainingModule extends TenantBaseEntity {
    title: string;
    description: string;
    content_type: ContentType;
    content: any;
    category: string;
    estimated_duration: number;
    is_active: boolean;
    display_order: number;
    created_by: string;
    creator: User;
    completions: TrainingCompletion[];
}

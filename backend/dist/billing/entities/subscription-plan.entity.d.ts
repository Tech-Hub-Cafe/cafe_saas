import { BaseEntity } from '../../common/entities/base.entity';
export declare class SubscriptionPlan extends BaseEntity {
    name: string;
    price_monthly: number;
    price_yearly: number;
    features: any;
    is_active: boolean;
}

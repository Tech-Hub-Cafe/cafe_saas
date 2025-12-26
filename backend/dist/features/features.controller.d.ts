import { FeaturesService } from './features.service';
export declare class FeaturesController {
    private featuresService;
    constructor(featuresService: FeaturesService);
    getTenantFeatures(tenant: any): Promise<import("./entities/tenant-feature.entity").TenantFeature[]>;
}

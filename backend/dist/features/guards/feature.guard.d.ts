import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FeaturesService } from '../features.service';
export declare const FEATURE_KEY = "feature";
export declare class FeatureGuard implements CanActivate {
    private reflector;
    private featuresService;
    constructor(reflector: Reflector, featuresService: FeaturesService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}

import { SetMetadata } from '@nestjs/common';
import { FEATURE_KEY } from '../guards/feature.guard';

export const FeatureRequired = (feature: string) => SetMetadata(FEATURE_KEY, feature);


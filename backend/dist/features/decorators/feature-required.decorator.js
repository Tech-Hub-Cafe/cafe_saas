"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeatureRequired = void 0;
const common_1 = require("@nestjs/common");
const feature_guard_1 = require("../guards/feature.guard");
const FeatureRequired = (feature) => (0, common_1.SetMetadata)(feature_guard_1.FEATURE_KEY, feature);
exports.FeatureRequired = FeatureRequired;
//# sourceMappingURL=feature-required.decorator.js.map
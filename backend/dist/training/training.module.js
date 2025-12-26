"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrainingModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const training_service_1 = require("./training.service");
const training_controller_1 = require("./training.controller");
const training_module_entity_1 = require("./entities/training-module.entity");
const training_completion_entity_1 = require("./entities/training-completion.entity");
const users_module_1 = require("../users/users.module");
let TrainingModule = class TrainingModule {
};
exports.TrainingModule = TrainingModule;
exports.TrainingModule = TrainingModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([training_module_entity_1.TrainingModule, training_completion_entity_1.TrainingCompletion]),
            users_module_1.UsersModule,
        ],
        providers: [training_service_1.TrainingService],
        controllers: [training_controller_1.TrainingController],
        exports: [training_service_1.TrainingService],
    })
], TrainingModule);
//# sourceMappingURL=training.module.js.map
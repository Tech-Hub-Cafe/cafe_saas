import { TrainingService } from './training.service';
import { User } from '../users/entities/user.entity';
export declare class TrainingController {
    private trainingService;
    constructor(trainingService: TrainingService);
    createModule(tenant: any, user: User, data: any): Promise<import("./entities/training-module.entity").TrainingModule>;
    getModules(tenant: any, category?: string, activeOnly?: string): Promise<import("./entities/training-module.entity").TrainingModule[]>;
    getCategories(tenant: any): Promise<string[]>;
    getModule(tenant: any, id: string): Promise<import("./entities/training-module.entity").TrainingModule>;
    updateModule(tenant: any, id: string, data: any): Promise<import("./entities/training-module.entity").TrainingModule>;
    deleteModule(tenant: any, id: string): Promise<{
        message: string;
    }>;
    completeModule(tenant: any, user: User, moduleId: string, data?: any): Promise<import("./entities/training-completion.entity").TrainingCompletion>;
    getCompletions(tenant: any, userId?: string, moduleId?: string): Promise<import("./entities/training-completion.entity").TrainingCompletion[]>;
    getCompletion(tenant: any, userId: string, moduleId: string): Promise<import("./entities/training-completion.entity").TrainingCompletion>;
    deleteCompletion(tenant: any, userId: string, moduleId: string): Promise<{
        message: string;
    }>;
    getUserProgress(tenant: any, user: User): Promise<any>;
    getUserProgressById(tenant: any, userId: string): Promise<any>;
    getModuleStats(tenant: any, moduleId: string): Promise<any>;
}

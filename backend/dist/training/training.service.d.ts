import { Repository } from 'typeorm';
import { TrainingModule, ContentType } from './entities/training-module.entity';
import { TrainingCompletion } from './entities/training-completion.entity';
import { UsersService } from '../users/users.service';
export declare class TrainingService {
    private modulesRepository;
    private completionsRepository;
    private usersService;
    constructor(modulesRepository: Repository<TrainingModule>, completionsRepository: Repository<TrainingCompletion>, usersService: UsersService);
    createModule(tenantId: string, data: {
        title: string;
        description?: string;
        content_type?: ContentType;
        content?: any;
        category?: string;
        estimated_duration?: number;
        display_order?: number;
    }, createdBy: string): Promise<TrainingModule>;
    getModules(tenantId: string, category?: string, activeOnly?: boolean): Promise<TrainingModule[]>;
    getModule(tenantId: string, id: string): Promise<TrainingModule>;
    updateModule(tenantId: string, id: string, data: Partial<TrainingModule>): Promise<TrainingModule>;
    deleteModule(tenantId: string, id: string): Promise<void>;
    getCategories(tenantId: string): Promise<string[]>;
    completeModule(tenantId: string, userId: string, moduleId: string, data?: {
        acknowledgment_data?: any;
        notes?: string;
    }): Promise<TrainingCompletion>;
    getCompletions(tenantId: string, userId?: string, moduleId?: string): Promise<TrainingCompletion[]>;
    getCompletion(tenantId: string, userId: string, moduleId: string): Promise<TrainingCompletion | null>;
    getUserProgress(tenantId: string, userId: string): Promise<any>;
    getModuleStats(tenantId: string, moduleId: string): Promise<any>;
    deleteCompletion(tenantId: string, userId: string, moduleId: string): Promise<void>;
}

"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./entities/user.entity");
const usage_service_1 = require("../usage/usage.service");
let UsersService = class UsersService {
    constructor(usersRepository, usageService) {
        this.usersRepository = usersRepository;
        this.usageService = usageService;
    }
    async create(data) {
        const user = this.usersRepository.create(data);
        const savedUser = await this.usersRepository.save(user);
        if (savedUser.tenant_id && this.usageService) {
            const count = await this.countByTenant(savedUser.tenant_id);
            await this.usageService.trackStaffCount(savedUser.tenant_id, count);
        }
        return savedUser;
    }
    async findOne(id) {
        const user = await this.usersRepository.findOne({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async findByEmail(email, tenantId) {
        const where = { email };
        if (tenantId !== undefined) {
            where.tenant_id = tenantId;
        }
        return this.usersRepository.findOne({ where, relations: ['tenant'] });
    }
    async findByTenant(tenantId) {
        return this.usersRepository.find({
            where: { tenant_id: tenantId },
            relations: ['tenant'],
        });
    }
    async update(id, data) {
        await this.usersRepository.update(id, data);
        return this.findOne(id);
    }
    async updateLastLogin(id) {
        await this.usersRepository.update(id, { last_login: new Date() });
    }
    async delete(id) {
        const user = await this.findOne(id);
        const tenantId = user.tenant_id;
        await this.usersRepository.delete(id);
        if (tenantId && this.usageService) {
            const count = await this.countByTenant(tenantId);
            await this.usageService.trackStaffCount(tenantId, count);
        }
    }
    async countByTenant(tenantId) {
        return this.usersRepository.count({ where: { tenant_id: tenantId } });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, common_1.Optional)()),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => usage_service_1.UsageService))),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        usage_service_1.UsageService])
], UsersService);
//# sourceMappingURL=users.service.js.map
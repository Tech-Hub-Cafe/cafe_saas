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
exports.UsageService = exports.StatType = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const tenant_usage_stat_entity_1 = require("./entities/tenant-usage-stat.entity");
var StatType;
(function (StatType) {
    StatType["ORDERS_COUNT"] = "orders_count";
    StatType["ORDERS_MONTHLY"] = "orders_monthly";
    StatType["STAFF_COUNT"] = "staff_count";
    StatType["TRAINING_COMPLETIONS"] = "training_completions";
})(StatType || (exports.StatType = StatType = {}));
let UsageService = class UsageService {
    constructor(usageRepository) {
        this.usageRepository = usageRepository;
    }
    async incrementStat(tenantId, statType, amount = 1, periodStart) {
        const now = new Date();
        const period = periodStart || new Date(now.getFullYear(), now.getMonth(), 1);
        let stat = await this.usageRepository.findOne({
            where: {
                tenant_id: tenantId,
                stat_type: statType,
                period_start: period,
            },
        });
        if (stat) {
            stat.stat_value += amount;
            stat.recorded_at = now;
        }
        else {
            stat = this.usageRepository.create({
                tenant_id: tenantId,
                stat_type: statType,
                stat_value: amount,
                period_start: period,
                period_end: this.getPeriodEnd(period),
                recorded_at: now,
            });
        }
        return this.usageRepository.save(stat);
    }
    async setStat(tenantId, statType, value, periodStart) {
        const now = new Date();
        const period = periodStart || new Date(now.getFullYear(), now.getMonth(), 1);
        let stat = await this.usageRepository.findOne({
            where: {
                tenant_id: tenantId,
                stat_type: statType,
                period_start: period,
            },
        });
        if (stat) {
            stat.stat_value = value;
            stat.recorded_at = now;
        }
        else {
            stat = this.usageRepository.create({
                tenant_id: tenantId,
                stat_type: statType,
                stat_value: value,
                period_start: period,
                period_end: this.getPeriodEnd(period),
                recorded_at: now,
            });
        }
        return this.usageRepository.save(stat);
    }
    async getStat(tenantId, statType, periodStart) {
        const now = new Date();
        const period = periodStart || new Date(now.getFullYear(), now.getMonth(), 1);
        const stat = await this.usageRepository.findOne({
            where: {
                tenant_id: tenantId,
                stat_type: statType,
                period_start: period,
            },
        });
        return stat?.stat_value || 0;
    }
    async getTenantStats(tenantId, startDate, endDate) {
        const query = this.usageRepository
            .createQueryBuilder('stat')
            .where('stat.tenant_id = :tenantId', { tenantId })
            .orderBy('stat.period_start', 'DESC')
            .addOrderBy('stat.stat_type', 'ASC');
        if (startDate && endDate) {
            query.andWhere('stat.period_start BETWEEN :startDate AND :endDate', {
                startDate,
                endDate,
            });
        }
        return query.getMany();
    }
    async getStatsByType(tenantId, statType, startDate, endDate) {
        const where = {
            tenant_id: tenantId,
            stat_type: statType,
        };
        if (startDate && endDate) {
            return this.usageRepository.find({
                where: {
                    ...where,
                    period_start: (0, typeorm_2.Between)(startDate, endDate),
                },
                order: { period_start: 'DESC' },
            });
        }
        return this.usageRepository.find({
            where,
            order: { period_start: 'DESC' },
        });
    }
    async resetMonthlyStats(tenantId) {
        const now = new Date();
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    }
    getPeriodEnd(periodStart) {
        const end = new Date(periodStart);
        end.setMonth(end.getMonth() + 1);
        end.setDate(0);
        return end;
    }
    async trackOrderCreated(tenantId) {
        await this.incrementStat(tenantId, StatType.ORDERS_COUNT);
        await this.incrementStat(tenantId, StatType.ORDERS_MONTHLY);
    }
    async trackStaffCount(tenantId, count) {
        await this.setStat(tenantId, StatType.STAFF_COUNT, count);
    }
    async trackTrainingCompletion(tenantId) {
        await this.incrementStat(tenantId, StatType.TRAINING_COMPLETIONS);
    }
};
exports.UsageService = UsageService;
exports.UsageService = UsageService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(tenant_usage_stat_entity_1.TenantUsageStat)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UsageService);
//# sourceMappingURL=usage.service.js.map
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { TenantUsageStat } from './entities/tenant-usage-stat.entity';

export enum StatType {
  ORDERS_COUNT = 'orders_count',
  ORDERS_MONTHLY = 'orders_monthly',
  STAFF_COUNT = 'staff_count',
  TRAINING_COMPLETIONS = 'training_completions',
}

@Injectable()
export class UsageService {
  constructor(
    @InjectRepository(TenantUsageStat)
    private usageRepository: Repository<TenantUsageStat>,
  ) {}

  /**
   * Increment a usage stat
   */
  async incrementStat(
    tenantId: string,
    statType: StatType | string,
    amount: number = 1,
    periodStart?: Date,
  ): Promise<TenantUsageStat> {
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
    } else {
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

  /**
   * Set a usage stat value
   */
  async setStat(
    tenantId: string,
    statType: StatType | string,
    value: number,
    periodStart?: Date,
  ): Promise<TenantUsageStat> {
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
    } else {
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

  /**
   * Get current stat value
   */
  async getStat(
    tenantId: string,
    statType: StatType | string,
    periodStart?: Date,
  ): Promise<number> {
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

  /**
   * Get all stats for a tenant
   */
  async getTenantStats(tenantId: string, startDate?: Date, endDate?: Date): Promise<TenantUsageStat[]> {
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

  /**
   * Get stats by type for a tenant
   */
  async getStatsByType(
    tenantId: string,
    statType: StatType | string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<TenantUsageStat[]> {
    const where: any = {
      tenant_id: tenantId,
      stat_type: statType,
    };

    if (startDate && endDate) {
      return this.usageRepository.find({
        where: {
          ...where,
          period_start: Between(startDate, endDate),
        },
        order: { period_start: 'DESC' },
      });
    }

    return this.usageRepository.find({
      where,
      order: { period_start: 'DESC' },
    });
  }

  /**
   * Reset monthly stats (call at start of new month)
   */
  async resetMonthlyStats(tenantId: string): Promise<void> {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    // This would typically be called by a scheduled job
    // For now, we just ensure current month stats exist
  }

  /**
   * Get period end date from period start
   */
  private getPeriodEnd(periodStart: Date): Date {
    const end = new Date(periodStart);
    end.setMonth(end.getMonth() + 1);
    end.setDate(0); // Last day of month
    return end;
  }

  /**
   * Track order created
   */
  async trackOrderCreated(tenantId: string): Promise<void> {
    await this.incrementStat(tenantId, StatType.ORDERS_COUNT);
    await this.incrementStat(tenantId, StatType.ORDERS_MONTHLY);
  }

  /**
   * Track staff count change
   */
  async trackStaffCount(tenantId: string, count: number): Promise<void> {
    await this.setStat(tenantId, StatType.STAFF_COUNT, count);
  }

  /**
   * Track training completion
   */
  async trackTrainingCompletion(tenantId: string): Promise<void> {
    await this.incrementStat(tenantId, StatType.TRAINING_COMPLETIONS);
  }
}


import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { StaffAttendance } from './entities/staff-attendance.entity';
import { Roster } from './entities/roster.entity';
import { TimeOffRequest, TimeOffStatus } from './entities/time-off-request.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class StaffService {
  constructor(
    @InjectRepository(StaffAttendance)
    private attendanceRepository: Repository<StaffAttendance>,
    @InjectRepository(Roster)
    private rosterRepository: Repository<Roster>,
    @InjectRepository(TimeOffRequest)
    private timeOffRepository: Repository<TimeOffRequest>,
    private usersService: UsersService,
  ) {}

  // ==================== ATTENDANCE (Clock In/Out) ====================

  async clockIn(tenantId: string, userId: string, notes?: string): Promise<StaffAttendance> {
    // Check if user already has an active clock-in
    const activeAttendance = await this.attendanceRepository.findOne({
      where: {
        tenant_id: tenantId,
        user_id: userId,
        clock_out: null,
      },
      order: { clock_in: 'DESC' },
    });

    if (activeAttendance) {
      throw new BadRequestException('You are already clocked in');
    }

    const attendance = this.attendanceRepository.create({
      tenant_id: tenantId,
      user_id: userId,
      clock_in: new Date(),
      notes,
    });

    return this.attendanceRepository.save(attendance);
  }

  async clockOut(tenantId: string, userId: string, notes?: string): Promise<StaffAttendance> {
    const attendance = await this.attendanceRepository.findOne({
      where: {
        tenant_id: tenantId,
        user_id: userId,
        clock_out: null,
      },
      order: { clock_in: 'DESC' },
    });

    if (!attendance) {
      throw new BadRequestException('No active clock-in found');
    }

    attendance.clock_out = new Date();
    attendance.total_hours = attendance.calculateHours();
    if (notes) {
      attendance.notes = attendance.notes 
        ? `${attendance.notes}\n${notes}` 
        : notes;
    }

    return this.attendanceRepository.save(attendance);
  }

  async startBreak(tenantId: string, userId: string): Promise<StaffAttendance> {
    const attendance = await this.attendanceRepository.findOne({
      where: {
        tenant_id: tenantId,
        user_id: userId,
        clock_out: null,
      },
      order: { clock_in: 'DESC' },
    });

    if (!attendance) {
      throw new BadRequestException('No active clock-in found');
    }

    if (attendance.break_start && !attendance.break_end) {
      throw new BadRequestException('Break already started');
    }

    attendance.break_start = new Date();
    return this.attendanceRepository.save(attendance);
  }

  async endBreak(tenantId: string, userId: string): Promise<StaffAttendance> {
    const attendance = await this.attendanceRepository.findOne({
      where: {
        tenant_id: tenantId,
        user_id: userId,
        clock_out: null,
      },
      order: { clock_in: 'DESC' },
    });

    if (!attendance) {
      throw new BadRequestException('No active clock-in found');
    }

    if (!attendance.break_start || attendance.break_end) {
      throw new BadRequestException('No active break to end');
    }

    attendance.break_end = new Date();
    return this.attendanceRepository.save(attendance);
  }

  async getAttendanceHistory(
    tenantId: string,
    userId?: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<StaffAttendance[]> {
    const where: any = { tenant_id: tenantId };
    
    if (userId) {
      where.user_id = userId;
    }

    const query = this.attendanceRepository
      .createQueryBuilder('attendance')
      .where('attendance.tenant_id = :tenantId', { tenantId })
      .leftJoinAndSelect('attendance.user', 'user');

    if (userId) {
      query.andWhere('attendance.user_id = :userId', { userId });
    }

    if (startDate && endDate) {
      query.andWhere('attendance.clock_in BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    return query.orderBy('attendance.clock_in', 'DESC').getMany();
  }

  async getCurrentAttendance(tenantId: string, userId: string): Promise<StaffAttendance | null> {
    return this.attendanceRepository.findOne({
      where: {
        tenant_id: tenantId,
        user_id: userId,
        clock_out: null,
      },
      relations: ['user'],
      order: { clock_in: 'DESC' },
    });
  }

  // ==================== ROSTERS ====================

  async createRoster(
    tenantId: string,
    data: {
      user_id: string;
      shift_date: Date;
      start_time: string;
      end_time: string;
      role?: string;
      notes?: string;
    },
    createdBy: string,
  ): Promise<Roster> {
    // Verify user belongs to tenant
    await this.usersService.findOne(data.user_id);

    const roster = this.rosterRepository.create({
      tenant_id: tenantId,
      ...data,
      created_by: createdBy,
    });

    return this.rosterRepository.save(roster);
  }

  async getRosters(
    tenantId: string,
    userId?: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<Roster[]> {
    const query = this.rosterRepository
      .createQueryBuilder('roster')
      .where('roster.tenant_id = :tenantId', { tenantId })
      .leftJoinAndSelect('roster.user', 'user')
      .leftJoinAndSelect('roster.creator', 'creator');

    if (userId) {
      query.andWhere('roster.user_id = :userId', { userId });
    }

    if (startDate && endDate) {
      query.andWhere('roster.shift_date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    return query.orderBy('roster.shift_date', 'ASC').addOrderBy('roster.start_time', 'ASC').getMany();
  }

  async getRoster(tenantId: string, id: string): Promise<Roster> {
    const roster = await this.rosterRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ['user', 'creator'],
    });

    if (!roster) {
      throw new NotFoundException('Roster not found');
    }

    return roster;
  }

  async updateRoster(
    tenantId: string,
    id: string,
    data: Partial<Roster>,
  ): Promise<Roster> {
    await this.rosterRepository.update({ id, tenant_id: tenantId }, data);
    return this.getRoster(tenantId, id);
  }

  async deleteRoster(tenantId: string, id: string): Promise<void> {
    await this.rosterRepository.delete({ id, tenant_id: tenantId });
  }

  // ==================== TIME OFF REQUESTS ====================

  async createTimeOffRequest(
    tenantId: string,
    userId: string,
    data: {
      start_date: Date;
      end_date: Date;
      reason?: string;
    },
  ): Promise<TimeOffRequest> {
    if (data.start_date > data.end_date) {
      throw new BadRequestException('Start date must be before end date');
    }

    const request = this.timeOffRepository.create({
      tenant_id: tenantId,
      user_id: userId,
      ...data,
      status: TimeOffStatus.PENDING,
    });

    return this.timeOffRepository.save(request);
  }

  async getTimeOffRequests(
    tenantId: string,
    userId?: string,
    status?: TimeOffStatus,
  ): Promise<TimeOffRequest[]> {
    const where: any = { tenant_id: tenantId };

    if (userId) {
      where.user_id = userId;
    }

    if (status) {
      where.status = status;
    }

    return this.timeOffRepository.find({
      where,
      relations: ['user', 'reviewer'],
      order: { created_at: 'DESC' },
    });
  }

  async getTimeOffRequest(tenantId: string, id: string): Promise<TimeOffRequest> {
    const request = await this.timeOffRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ['user', 'reviewer'],
    });

    if (!request) {
      throw new NotFoundException('Time off request not found');
    }

    return request;
  }

  async reviewTimeOffRequest(
    tenantId: string,
    id: string,
    reviewerId: string,
    status: TimeOffStatus,
  ): Promise<TimeOffRequest> {
    const request = await this.getTimeOffRequest(tenantId, id);

    if (request.status !== TimeOffStatus.PENDING) {
      throw new BadRequestException('Request has already been reviewed');
    }

    request.status = status;
    request.reviewed_by = reviewerId;
    request.reviewed_at = new Date();

    return this.timeOffRepository.save(request);
  }

  async deleteTimeOffRequest(tenantId: string, id: string): Promise<void> {
    await this.timeOffRepository.delete({ id, tenant_id: tenantId });
  }

  // ==================== REPORTS ====================

  async getTimesheet(
    tenantId: string,
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<any> {
    const attendance = await this.getAttendanceHistory(tenantId, userId, startDate, endDate);
    
    const totalHours = attendance.reduce((sum, record) => {
      return sum + (record.total_hours || 0);
    }, 0);

    return {
      user_id: userId,
      period_start: startDate,
      period_end: endDate,
      records: attendance,
      total_hours: Math.round(totalHours * 100) / 100,
      record_count: attendance.length,
    };
  }
}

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
exports.StaffService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const staff_attendance_entity_1 = require("./entities/staff-attendance.entity");
const roster_entity_1 = require("./entities/roster.entity");
const time_off_request_entity_1 = require("./entities/time-off-request.entity");
const users_service_1 = require("../users/users.service");
let StaffService = class StaffService {
    constructor(attendanceRepository, rosterRepository, timeOffRepository, usersService) {
        this.attendanceRepository = attendanceRepository;
        this.rosterRepository = rosterRepository;
        this.timeOffRepository = timeOffRepository;
        this.usersService = usersService;
    }
    async clockIn(tenantId, userId, notes) {
        const activeAttendance = await this.attendanceRepository.findOne({
            where: {
                tenant_id: tenantId,
                user_id: userId,
                clock_out: null,
            },
            order: { clock_in: 'DESC' },
        });
        if (activeAttendance) {
            throw new common_1.BadRequestException('You are already clocked in');
        }
        const attendance = this.attendanceRepository.create({
            tenant_id: tenantId,
            user_id: userId,
            clock_in: new Date(),
            notes,
        });
        return this.attendanceRepository.save(attendance);
    }
    async clockOut(tenantId, userId, notes) {
        const attendance = await this.attendanceRepository.findOne({
            where: {
                tenant_id: tenantId,
                user_id: userId,
                clock_out: null,
            },
            order: { clock_in: 'DESC' },
        });
        if (!attendance) {
            throw new common_1.BadRequestException('No active clock-in found');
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
    async startBreak(tenantId, userId) {
        const attendance = await this.attendanceRepository.findOne({
            where: {
                tenant_id: tenantId,
                user_id: userId,
                clock_out: null,
            },
            order: { clock_in: 'DESC' },
        });
        if (!attendance) {
            throw new common_1.BadRequestException('No active clock-in found');
        }
        if (attendance.break_start && !attendance.break_end) {
            throw new common_1.BadRequestException('Break already started');
        }
        attendance.break_start = new Date();
        return this.attendanceRepository.save(attendance);
    }
    async endBreak(tenantId, userId) {
        const attendance = await this.attendanceRepository.findOne({
            where: {
                tenant_id: tenantId,
                user_id: userId,
                clock_out: null,
            },
            order: { clock_in: 'DESC' },
        });
        if (!attendance) {
            throw new common_1.BadRequestException('No active clock-in found');
        }
        if (!attendance.break_start || attendance.break_end) {
            throw new common_1.BadRequestException('No active break to end');
        }
        attendance.break_end = new Date();
        return this.attendanceRepository.save(attendance);
    }
    async getAttendanceHistory(tenantId, userId, startDate, endDate) {
        const where = { tenant_id: tenantId };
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
    async getCurrentAttendance(tenantId, userId) {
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
    async createRoster(tenantId, data, createdBy) {
        await this.usersService.findOne(data.user_id);
        const roster = this.rosterRepository.create({
            tenant_id: tenantId,
            ...data,
            created_by: createdBy,
        });
        return this.rosterRepository.save(roster);
    }
    async getRosters(tenantId, userId, startDate, endDate) {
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
    async getRoster(tenantId, id) {
        const roster = await this.rosterRepository.findOne({
            where: { id, tenant_id: tenantId },
            relations: ['user', 'creator'],
        });
        if (!roster) {
            throw new common_1.NotFoundException('Roster not found');
        }
        return roster;
    }
    async updateRoster(tenantId, id, data) {
        await this.rosterRepository.update({ id, tenant_id: tenantId }, data);
        return this.getRoster(tenantId, id);
    }
    async deleteRoster(tenantId, id) {
        await this.rosterRepository.delete({ id, tenant_id: tenantId });
    }
    async createTimeOffRequest(tenantId, userId, data) {
        if (data.start_date > data.end_date) {
            throw new common_1.BadRequestException('Start date must be before end date');
        }
        const request = this.timeOffRepository.create({
            tenant_id: tenantId,
            user_id: userId,
            ...data,
            status: time_off_request_entity_1.TimeOffStatus.PENDING,
        });
        return this.timeOffRepository.save(request);
    }
    async getTimeOffRequests(tenantId, userId, status) {
        const where = { tenant_id: tenantId };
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
    async getTimeOffRequest(tenantId, id) {
        const request = await this.timeOffRepository.findOne({
            where: { id, tenant_id: tenantId },
            relations: ['user', 'reviewer'],
        });
        if (!request) {
            throw new common_1.NotFoundException('Time off request not found');
        }
        return request;
    }
    async reviewTimeOffRequest(tenantId, id, reviewerId, status) {
        const request = await this.getTimeOffRequest(tenantId, id);
        if (request.status !== time_off_request_entity_1.TimeOffStatus.PENDING) {
            throw new common_1.BadRequestException('Request has already been reviewed');
        }
        request.status = status;
        request.reviewed_by = reviewerId;
        request.reviewed_at = new Date();
        return this.timeOffRepository.save(request);
    }
    async deleteTimeOffRequest(tenantId, id) {
        await this.timeOffRepository.delete({ id, tenant_id: tenantId });
    }
    async getTimesheet(tenantId, userId, startDate, endDate) {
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
};
exports.StaffService = StaffService;
exports.StaffService = StaffService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(staff_attendance_entity_1.StaffAttendance)),
    __param(1, (0, typeorm_1.InjectRepository)(roster_entity_1.Roster)),
    __param(2, (0, typeorm_1.InjectRepository)(time_off_request_entity_1.TimeOffRequest)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        users_service_1.UsersService])
], StaffService);
//# sourceMappingURL=staff.service.js.map
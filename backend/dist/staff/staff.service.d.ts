import { Repository } from 'typeorm';
import { StaffAttendance } from './entities/staff-attendance.entity';
import { Roster } from './entities/roster.entity';
import { TimeOffRequest, TimeOffStatus } from './entities/time-off-request.entity';
import { UsersService } from '../users/users.service';
export declare class StaffService {
    private attendanceRepository;
    private rosterRepository;
    private timeOffRepository;
    private usersService;
    constructor(attendanceRepository: Repository<StaffAttendance>, rosterRepository: Repository<Roster>, timeOffRepository: Repository<TimeOffRequest>, usersService: UsersService);
    clockIn(tenantId: string, userId: string, notes?: string): Promise<StaffAttendance>;
    clockOut(tenantId: string, userId: string, notes?: string): Promise<StaffAttendance>;
    startBreak(tenantId: string, userId: string): Promise<StaffAttendance>;
    endBreak(tenantId: string, userId: string): Promise<StaffAttendance>;
    getAttendanceHistory(tenantId: string, userId?: string, startDate?: Date, endDate?: Date): Promise<StaffAttendance[]>;
    getCurrentAttendance(tenantId: string, userId: string): Promise<StaffAttendance | null>;
    createRoster(tenantId: string, data: {
        user_id: string;
        shift_date: Date;
        start_time: string;
        end_time: string;
        role?: string;
        notes?: string;
    }, createdBy: string): Promise<Roster>;
    getRosters(tenantId: string, userId?: string, startDate?: Date, endDate?: Date): Promise<Roster[]>;
    getRoster(tenantId: string, id: string): Promise<Roster>;
    updateRoster(tenantId: string, id: string, data: Partial<Roster>): Promise<Roster>;
    deleteRoster(tenantId: string, id: string): Promise<void>;
    createTimeOffRequest(tenantId: string, userId: string, data: {
        start_date: Date;
        end_date: Date;
        reason?: string;
    }): Promise<TimeOffRequest>;
    getTimeOffRequests(tenantId: string, userId?: string, status?: TimeOffStatus): Promise<TimeOffRequest[]>;
    getTimeOffRequest(tenantId: string, id: string): Promise<TimeOffRequest>;
    reviewTimeOffRequest(tenantId: string, id: string, reviewerId: string, status: TimeOffStatus): Promise<TimeOffRequest>;
    deleteTimeOffRequest(tenantId: string, id: string): Promise<void>;
    getTimesheet(tenantId: string, userId: string, startDate: Date, endDate: Date): Promise<any>;
}

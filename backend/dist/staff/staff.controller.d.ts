import { StaffService } from './staff.service';
import { User } from '../users/entities/user.entity';
import { TimeOffStatus } from './entities/time-off-request.entity';
export declare class StaffController {
    private staffService;
    constructor(staffService: StaffService);
    clockIn(tenant: any, user: User, body: {
        notes?: string;
    }): Promise<import("./entities/staff-attendance.entity").StaffAttendance>;
    clockOut(tenant: any, user: User, body: {
        notes?: string;
    }): Promise<import("./entities/staff-attendance.entity").StaffAttendance>;
    startBreak(tenant: any, user: User): Promise<import("./entities/staff-attendance.entity").StaffAttendance>;
    endBreak(tenant: any, user: User): Promise<import("./entities/staff-attendance.entity").StaffAttendance>;
    getCurrentAttendance(tenant: any, user: User): Promise<import("./entities/staff-attendance.entity").StaffAttendance>;
    getAttendanceHistory(tenant: any, userId?: string, startDate?: string, endDate?: string): Promise<import("./entities/staff-attendance.entity").StaffAttendance[]>;
    getUserAttendance(tenant: any, userId: string, startDate?: string, endDate?: string): Promise<import("./entities/staff-attendance.entity").StaffAttendance[]>;
    createRoster(tenant: any, user: User, data: any): Promise<import("./entities/roster.entity").Roster>;
    getRosters(tenant: any, userId?: string, startDate?: string, endDate?: string): Promise<import("./entities/roster.entity").Roster[]>;
    getRoster(tenant: any, id: string): Promise<import("./entities/roster.entity").Roster>;
    updateRoster(tenant: any, id: string, data: any): Promise<import("./entities/roster.entity").Roster>;
    deleteRoster(tenant: any, id: string): Promise<{
        message: string;
    }>;
    createTimeOffRequest(tenant: any, user: User, data: any): Promise<import("./entities/time-off-request.entity").TimeOffRequest>;
    getTimeOffRequests(tenant: any, userId?: string, status?: TimeOffStatus): Promise<import("./entities/time-off-request.entity").TimeOffRequest[]>;
    getTimeOffRequest(tenant: any, id: string): Promise<import("./entities/time-off-request.entity").TimeOffRequest>;
    reviewTimeOffRequest(tenant: any, id: string, user: User, body: {
        status: TimeOffStatus;
    }): Promise<import("./entities/time-off-request.entity").TimeOffRequest>;
    deleteTimeOffRequest(tenant: any, id: string, user: User): Promise<{
        message: string;
    }>;
    getTimesheet(tenant: any, userId: string, startDate: string, endDate: string): Promise<any>;
}

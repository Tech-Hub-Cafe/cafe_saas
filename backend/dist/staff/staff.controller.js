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
exports.StaffController = void 0;
const common_1 = require("@nestjs/common");
const staff_service_1 = require("./staff.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const tenant_guard_1 = require("../common/guards/tenant.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const tenant_decorator_1 = require("../common/decorators/tenant.decorator");
const user_decorator_1 = require("../common/decorators/user.decorator");
const user_entity_1 = require("../users/entities/user.entity");
const time_off_request_entity_1 = require("./entities/time-off-request.entity");
let StaffController = class StaffController {
    constructor(staffService) {
        this.staffService = staffService;
    }
    async clockIn(tenant, user, body) {
        return this.staffService.clockIn(tenant.id, user.id, body.notes);
    }
    async clockOut(tenant, user, body) {
        return this.staffService.clockOut(tenant.id, user.id, body.notes);
    }
    async startBreak(tenant, user) {
        return this.staffService.startBreak(tenant.id, user.id);
    }
    async endBreak(tenant, user) {
        return this.staffService.endBreak(tenant.id, user.id);
    }
    async getCurrentAttendance(tenant, user) {
        return this.staffService.getCurrentAttendance(tenant.id, user.id);
    }
    async getAttendanceHistory(tenant, userId, startDate, endDate) {
        const start = startDate ? new Date(startDate) : undefined;
        const end = endDate ? new Date(endDate) : undefined;
        return this.staffService.getAttendanceHistory(tenant.id, userId, start, end);
    }
    async getUserAttendance(tenant, userId, startDate, endDate) {
        const start = startDate ? new Date(startDate) : undefined;
        const end = endDate ? new Date(endDate) : undefined;
        return this.staffService.getAttendanceHistory(tenant.id, userId, start, end);
    }
    async createRoster(tenant, user, data) {
        return this.staffService.createRoster(tenant.id, data, user.id);
    }
    async getRosters(tenant, userId, startDate, endDate) {
        const start = startDate ? new Date(startDate) : undefined;
        const end = endDate ? new Date(endDate) : undefined;
        return this.staffService.getRosters(tenant.id, userId, start, end);
    }
    async getRoster(tenant, id) {
        return this.staffService.getRoster(tenant.id, id);
    }
    async updateRoster(tenant, id, data) {
        return this.staffService.updateRoster(tenant.id, id, data);
    }
    async deleteRoster(tenant, id) {
        await this.staffService.deleteRoster(tenant.id, id);
        return { message: 'Roster deleted' };
    }
    async createTimeOffRequest(tenant, user, data) {
        return this.staffService.createTimeOffRequest(tenant.id, user.id, {
            start_date: new Date(data.start_date),
            end_date: new Date(data.end_date),
            reason: data.reason,
        });
    }
    async getTimeOffRequests(tenant, userId, status) {
        return this.staffService.getTimeOffRequests(tenant.id, userId, status);
    }
    async getTimeOffRequest(tenant, id) {
        return this.staffService.getTimeOffRequest(tenant.id, id);
    }
    async reviewTimeOffRequest(tenant, id, user, body) {
        return this.staffService.reviewTimeOffRequest(tenant.id, id, user.id, body.status);
    }
    async deleteTimeOffRequest(tenant, id, user) {
        const request = await this.staffService.getTimeOffRequest(tenant.id, id);
        if (request.user_id !== user.id && user.role !== user_entity_1.UserRole.OWNER && user.role !== user_entity_1.UserRole.MANAGER) {
            throw new Error('Unauthorized');
        }
        await this.staffService.deleteTimeOffRequest(tenant.id, id);
        return { message: 'Time off request deleted' };
    }
    async getTimesheet(tenant, userId, startDate, endDate) {
        return this.staffService.getTimesheet(tenant.id, userId, new Date(startDate), new Date(endDate));
    }
};
exports.StaffController = StaffController;
__decorate([
    (0, common_1.Post)('clock-in'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, user_entity_1.User, Object]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "clockIn", null);
__decorate([
    (0, common_1.Post)('clock-out'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, user_entity_1.User, Object]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "clockOut", null);
__decorate([
    (0, common_1.Post)('break/start'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, user_entity_1.User]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "startBreak", null);
__decorate([
    (0, common_1.Post)('break/end'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, user_entity_1.User]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "endBreak", null);
__decorate([
    (0, common_1.Get)('attendance/current'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, user_entity_1.User]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "getCurrentAttendance", null);
__decorate([
    (0, common_1.Get)('attendance'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Query)('user_id')),
    __param(2, (0, common_1.Query)('start_date')),
    __param(3, (0, common_1.Query)('end_date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "getAttendanceHistory", null);
__decorate([
    (0, common_1.Get)('attendance/:userId'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('userId')),
    __param(2, (0, common_1.Query)('start_date')),
    __param(3, (0, common_1.Query)('end_date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "getUserAttendance", null);
__decorate([
    (0, common_1.Post)('rosters'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.OWNER, user_entity_1.UserRole.MANAGER),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, user_entity_1.User, Object]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "createRoster", null);
__decorate([
    (0, common_1.Get)('rosters'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Query)('user_id')),
    __param(2, (0, common_1.Query)('start_date')),
    __param(3, (0, common_1.Query)('end_date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "getRosters", null);
__decorate([
    (0, common_1.Get)('rosters/:id'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "getRoster", null);
__decorate([
    (0, common_1.Put)('rosters/:id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.OWNER, user_entity_1.UserRole.MANAGER),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "updateRoster", null);
__decorate([
    (0, common_1.Delete)('rosters/:id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.OWNER, user_entity_1.UserRole.MANAGER),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "deleteRoster", null);
__decorate([
    (0, common_1.Post)('time-off'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, user_entity_1.User, Object]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "createTimeOffRequest", null);
__decorate([
    (0, common_1.Get)('time-off'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Query)('user_id')),
    __param(2, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "getTimeOffRequests", null);
__decorate([
    (0, common_1.Get)('time-off/:id'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "getTimeOffRequest", null);
__decorate([
    (0, common_1.Put)('time-off/:id/review'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.OWNER, user_entity_1.UserRole.MANAGER),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, user_decorator_1.CurrentUser)()),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, user_entity_1.User, Object]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "reviewTimeOffRequest", null);
__decorate([
    (0, common_1.Delete)('time-off/:id'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, user_entity_1.User]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "deleteTimeOffRequest", null);
__decorate([
    (0, common_1.Get)('timesheet/:userId'),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __param(1, (0, common_1.Param)('userId')),
    __param(2, (0, common_1.Query)('start_date')),
    __param(3, (0, common_1.Query)('end_date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], StaffController.prototype, "getTimesheet", null);
exports.StaffController = StaffController = __decorate([
    (0, common_1.Controller)('staff'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, tenant_guard_1.TenantGuard),
    __metadata("design:paramtypes", [staff_service_1.StaffService])
], StaffController);
//# sourceMappingURL=staff.controller.js.map
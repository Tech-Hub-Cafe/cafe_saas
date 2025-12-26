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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffAttendance = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../common/entities/base.entity");
const user_entity_1 = require("../../users/entities/user.entity");
let StaffAttendance = class StaffAttendance extends base_entity_1.TenantBaseEntity {
    calculateHours() {
        if (!this.clock_out)
            return 0;
        const clockInTime = new Date(this.clock_in).getTime();
        const clockOutTime = new Date(this.clock_out).getTime();
        let totalMs = clockOutTime - clockInTime;
        if (this.break_start && this.break_end) {
            const breakStart = new Date(this.break_start).getTime();
            const breakEnd = new Date(this.break_end).getTime();
            totalMs -= (breakEnd - breakStart);
        }
        return Math.round((totalMs / (1000 * 60 * 60)) * 100) / 100;
    }
};
exports.StaffAttendance = StaffAttendance;
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], StaffAttendance.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], StaffAttendance.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp' }),
    __metadata("design:type", Date)
], StaffAttendance.prototype, "clock_in", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], StaffAttendance.prototype, "clock_out", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], StaffAttendance.prototype, "break_start", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], StaffAttendance.prototype, "break_end", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], StaffAttendance.prototype, "total_hours", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], StaffAttendance.prototype, "notes", void 0);
exports.StaffAttendance = StaffAttendance = __decorate([
    (0, typeorm_1.Entity)('staff_attendance')
], StaffAttendance);
//# sourceMappingURL=staff-attendance.entity.js.map
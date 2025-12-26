import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StaffService } from './staff.service';
import { StaffController } from './staff.controller';
import { StaffAttendance } from './entities/staff-attendance.entity';
import { Roster } from './entities/roster.entity';
import { TimeOffRequest } from './entities/time-off-request.entity';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([StaffAttendance, Roster, TimeOffRequest]),
    UsersModule,
  ],
  providers: [StaffService],
  controllers: [StaffController],
  exports: [StaffService],
})
export class StaffModule {}

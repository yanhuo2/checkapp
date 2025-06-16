import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinRecord } from './entities/checkin-record.entity';
import { CheckinRecordController } from './checkin_record.controller';
import { CheckinRecordService } from './checkin_record.service';
import { CheckinRecordRepository } from './entities/checkin-record.repository';
import { UserModule } from '../user/user.module';
import { CheckinGoalModule } from '../checkin-goal/checkin-goal.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CheckinRecordRepository, CheckinRecord]),
    UserModule,
    CheckinGoalModule,
  ],
  controllers: [CheckinRecordController],
  providers: [CheckinRecordService, CheckinRecordRepository],
  exports: [CheckinRecordService, CheckinRecordRepository],
})
export class CheckinRecordModule {}

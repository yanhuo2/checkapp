import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FollowupRecordService } from './followup-record.service';
import { FollowupRecordController } from './followup-record.controller';
import { FollowupRecord } from './entities/followup-record.entity';
import { FollowupRecordFile } from './entities/followup-record-file.entity';
import { TelRecord } from './entities/tel-record.entity';
import { Customer } from '../customer/entities/customer.entity';
import { FollowupTask } from '../followup-task/entities/followup-task.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FollowupRecord, FollowupRecordFile, TelRecord, Customer, FollowupTask])],
  controllers: [FollowupRecordController],
  providers: [FollowupRecordService],
  exports: [FollowupRecordService],
})
export class FollowupRecordModule {}

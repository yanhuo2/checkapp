import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FollowupRecordService } from './followup-record.service';
import { FollowupRecordController } from './followup-record.controller';
import { FollowupRecord } from './entities/followup-record.entity';
import { FollowupRecordFile } from './entities/followup-record-file.entity';
import { TelRecord } from './entities/tel-record.entity';
import { Customer, CustomerPhone } from '../customer/entities/customer.entity';
import { FollowupTask } from '../followup-task/entities/followup-task.entity';
import { FollowupQuickOptionModule } from '../followup-quick-option/followup-quick-option.module';
import { FollowupRecordSessionSyncScheduler } from './schedulers/followup-record-session-sync.scheduler';

@Module({
  imports: [
    TypeOrmModule.forFeature([FollowupRecord, FollowupRecordFile, TelRecord, Customer, CustomerPhone, FollowupTask]),
    FollowupQuickOptionModule,
  ],
  controllers: [FollowupRecordController],
  providers: [FollowupRecordService, FollowupRecordSessionSyncScheduler],
  exports: [FollowupRecordService],
})
export class FollowupRecordModule {}

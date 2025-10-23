import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FollowupRecordService } from './followup-record.service';
import { FollowupRecordController } from './followup-record.controller';
import { FollowupRecord } from './entities/followup-record.entity';
import { FollowupRecordFile } from './entities/followup-record-file.entity';
import { TelRecord } from './entities/tel-record.entity';
import { Customer } from '../customer/entities/customer.entity';
import { FollowupTask } from '../followup-task/entities/followup-task.entity';
import { FollowupQuickOptionModule } from '../followup-quick-option/followup-quick-option.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([FollowupRecord, FollowupRecordFile, TelRecord, Customer, FollowupTask]),
    FollowupQuickOptionModule,
  ],
  controllers: [FollowupRecordController],
  providers: [FollowupRecordService],
  exports: [FollowupRecordService],
})
export class FollowupRecordModule {}

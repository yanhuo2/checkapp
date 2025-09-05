import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FollowupRecordService } from './followup-record.service';
import { FollowupRecordController } from './followup-record.controller';
import { FollowupRecord } from './entities/followup-record.entity';
import { TelRecord } from './entities/tel-record.entity';
import { Customer } from '../customer/entities/customer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FollowupRecord, TelRecord, Customer])],
  controllers: [FollowupRecordController],
  providers: [FollowupRecordService],
  exports: [FollowupRecordService],
})
export class FollowupRecordModule {}

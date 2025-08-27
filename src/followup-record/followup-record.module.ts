import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FollowupRecordService } from './followup-record.service';
import { FollowupRecordController } from './followup-record.controller';
import { FollowupRecord } from './entities/followup-record.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FollowupRecord])],
  controllers: [FollowupRecordController],
  providers: [FollowupRecordService],
  exports: [FollowupRecordService],
})
export class FollowupRecordModule {}

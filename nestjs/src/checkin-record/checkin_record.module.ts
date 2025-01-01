import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinRecord } from './entities/checkin-record.entity';
import { CheckinRecordController } from './checkin_record.controller';
import { CheckinRecordService } from './checkin_record.service';

@Module({
  imports: [TypeOrmModule.forFeature([CheckinRecord])],
  controllers: [CheckinRecordController],
  providers: [CheckinRecordService],
})
export class CheckinRecordModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TelRecordService } from './tel-record.service';
import { TelRecordController } from './tel-record.controller';
import { TelRecord } from './entities/tel-record.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TelRecord])],
  controllers: [TelRecordController],
  providers: [TelRecordService],
  exports: [TelRecordService],
})
export class TelRecordModule {}

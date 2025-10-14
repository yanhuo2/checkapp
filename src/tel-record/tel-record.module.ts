import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TelRecordService } from './tel-record.service';
import { TelRecordController } from './tel-record.controller';
import { TelRecord } from './entities/tel-record.entity';
import { TelStatusDictModule } from '../tel-status-dict/tel-status-dict.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TelRecord]),
    TelStatusDictModule,
  ],
  controllers: [TelRecordController],
  providers: [TelRecordService],
  exports: [TelRecordService],
})
export class TelRecordModule {}

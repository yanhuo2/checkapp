import { Module } from '@nestjs/common';
import { SystemConfigModule } from '../system-config/system-config.module';
import { TcccGetRecordService } from './tccc-get-record.service';

@Module({
  imports: [SystemConfigModule],
  providers: [TcccGetRecordService],
  exports: [TcccGetRecordService],
})
export class TcccGetRecordModule {}

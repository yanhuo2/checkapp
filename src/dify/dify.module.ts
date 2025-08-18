import { Module } from '@nestjs/common';
import { DifyApiService } from './dify-api.service';

/**
 * Dify服务模块
 */
@Module({
  providers: [DifyApiService],
  exports: [DifyApiService],
})
export class DifyModule {}


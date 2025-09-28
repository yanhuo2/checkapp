import { Module } from '@nestjs/common';
import { TestApiController } from './test-api.controller';
import { TestApiService } from './test-api.service';

/**
 * 测试API模块
 * 提供第三方调用测试接口，记录和保存所有请求参数
 */
@Module({
  controllers: [TestApiController],
  providers: [TestApiService],
  exports: [TestApiService],
})
export class TestApiModule {}

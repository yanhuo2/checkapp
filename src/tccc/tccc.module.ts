import { Module } from '@nestjs/common';
import { TcccController } from './tccc.controller';
import { TcccService } from './tccc.service';
import { UserModule } from '../user/user.module';

/**
 * 腾讯云呼叫中心模块
 * 提供外呼系统的后端支持
 */
@Module({
  imports: [UserModule],
  controllers: [TcccController],
  providers: [TcccService],
  exports: [TcccService],
})
export class TcccModule {}

import { Module } from '@nestjs/common';
import { WechatSessionController } from './wechat-session.controller';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  controllers: [WechatSessionController],
})
export class WechatSessionModule {}

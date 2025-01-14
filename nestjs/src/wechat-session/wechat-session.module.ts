import { Module } from '@nestjs/common';
import { WechatSessionController } from './wechat-session.controller';

@Module({
  controllers: [WechatSessionController],
  providers: [],
})
export class WechatSessionModule {}

import { Module } from '@nestjs/common';
import { WechatMotionController } from './wechat-motion.controller';

@Module({
  controllers: [WechatMotionController],
  providers: [],
})
export class WechatMotionModule {}

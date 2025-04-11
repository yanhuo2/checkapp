import { Module } from '@nestjs/common';
import { WxBizDataCryptService } from './wx-biz-data-crypt.service';

@Module({
  providers: [WxBizDataCryptService],
  exports: [WxBizDataCryptService],
})
export class WxBizDataCryptModule {}

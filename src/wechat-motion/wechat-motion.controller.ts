import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import WXBizDataCrypt from '../../utils/WXBizDataCrypt';

@Controller('api/wechat-motion')
export class WechatMotionController {
  @Post('motion')
  async receiveWechatMotionData(
    @Body() body: { sessionKey: string; encryptedData: string; iv: string },
  ) {
    const { sessionKey, encryptedData, iv } = body;

    try {
      const pc = new WXBizDataCrypt('wxb4cb5e415a5c2957', sessionKey);
      const motionData = pc.decryptData(encryptedData, iv);

      return motionData;
    } catch (err) {
      console.error('Error decrypting data:', err.message);
      throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}

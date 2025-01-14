import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import axios from 'axios';

@Controller('api/wechat-session')
export class WechatSessionController {
  private readonly appId = 'wxb4cb5e415a5c2957';
  private readonly secret = 'b835be0c2da517cb345e23ef48c3bfad';

  @Post('session')
  async receiveWechatSessionData(@Body() body: { code: string }) {
    const { code } = body;

    try {
      const sessionRes = await axios.get(
        `https://api.weixin.qq.com/sns/jscode2session?appid=${this.appId}&secret=${this.secret}&js_code=${code}&grant_type=authorization_code`,
      );

      return sessionRes.data;
    } catch (err) {
      console.error('Error getting session:', err.message);
      throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}

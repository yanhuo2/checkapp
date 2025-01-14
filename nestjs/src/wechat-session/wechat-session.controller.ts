import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Controller('api/wechat-session')
export class WechatSessionController {
  private readonly logger = new Logger(WechatSessionController.name);
  private readonly appId = 'wxb4cb5e415a5c2957';
  private readonly secret = 'b835be0c2da517cb345e23ef48c3bfad';

  constructor(private readonly httpService: HttpService) {}

  @Post('session')
  async receiveWechatSessionData(@Body() body: { code: string }) {
    const { code } = body;
    this.logger.debug(`Received code: ${code}`);

    try {
      const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${this.appId}&secret=${this.secret}&js_code=${code}&grant_type=authorization_code`;
      this.logger.debug(`Making request to: ${url}`);

      const response = await firstValueFrom(
        this.httpService.get(url)
      );

      this.logger.debug('WeChat API response:', response.data);
      return response.data;
    } catch (err) {
      this.logger.error('Error getting session:', err.message);
      throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}

import { Injectable } from '@nestjs/common';
import WXBizDataCrypt from './WXBizDataCrypt';

@Injectable()
export class WxBizDataCryptService {
  private readonly appId = 'wxb4cb5e415a5c2957';

  decryptData(sessionKey: string, encryptedData: string, iv: string) {
    const pc = new WXBizDataCrypt(this.appId, sessionKey);
    return pc.decryptData(encryptedData, iv);
  }
}

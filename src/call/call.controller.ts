import { Controller, Get } from "@nestjs/common";
import { CallService } from "./call.service";
import { ccc } from "tencentcloud-sdk-nodejs";

@Controller("call")
export class CallController {
  // private config = {
  //   // 腾讯云呼叫配置 - 从环境变量读取
  //   sdkAppId: process.env.TENCENT_CALL_SDK_APP_ID,
  //   userId: process.env.TENCENT_CALL_USER_ID,
  //   secretId: process.env.TENCENT_CALL_SECRET_ID,
  //   secretKey: process.env.TENCENT_CALL_SECRET_KEY,
  // };

  config = {
    // 请预先确认是否已经创建过云呼叫中心实例(应用)，创建成功后在接到的短信中可以看到SDKAppID
    sdkAppId: '1400802616',
    // 此即购买的(赠送的)座席账号
    userId: '846120131@qq.com',
    // secretId及secretKey在访问管理页面获取：https://console.cloud.tencent.com/cam/capi
    secretId: 'AKID9UaR8WKmfKnzvboPghU5QUR9k54ndcle',
    secretKey: 'lGVcaKo9FSP9TXLs87jmY7P2PVAajcDY'
  }
  constructor(private readonly callService: CallService) {}

  private iniCheck = () =>
    this.config.sdkAppId &&
    this.config.userId &&
    this.config.secretId &&
    this.config.secretKey;

  @Get("loginTCCC")
  loginTCCC() {
    const { sdkAppId, userId, secretId, secretKey } = this.config;
    const CccClient = ccc.v20200210.Client;
    const clientConfig = {
      credential: {
        secretId,
        secretKey,
      },
      region: "",
      profile: {
        httpProfile: {
          endpoint: "ccc.tencentcloudapi.com",
        },
      },
    };
    const client = new CccClient(clientConfig);
    const params = {
      SdkAppId: +sdkAppId,
      SeatUserId: userId,
    };
    return client.CreateSDKLoginToken(params).then(
      (data) => {
        console.log(data,'datata')
        return {
          token: data.Token,
          sdkUrl: data.SdkURL,
          sdkAppId,
          userId,
        };
      },
      (err) => {
        console.log("\x1b[41m 获取Token失败：", err);
        if (this.iniCheck()) {
          return {
            errMsg: err.message,
            code: err.code,
          };
        } else {
          return {
            errMsg: "初始化失败",
            code: err.code,
            type: "NotInitialized",
          };
        }
      }
    );
  }
}

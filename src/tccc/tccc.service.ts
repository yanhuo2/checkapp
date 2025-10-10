import { Injectable, Logger } from '@nestjs/common';
import * as tencentcloud from 'tencentcloud-sdk-nodejs';

/**
 * 腾讯云呼叫中心配置接口
 */
export interface TcccConfig {
  sdkAppId: string;
  secretId: string;
  secretKey: string;
  region?: string;
}

/**
 * 创建 SDK 登录 Token 的响应接口
 */
export interface CreateSDKLoginTokenResponse {
  token: string;
  sdkUrl: string;
  sdkAppId: string;
  userId: string;
}

/**
 * 腾讯云呼叫中心服务
 * 提供 TCCC SDK 集成功能
 */
@Injectable()
export class TcccService {
  private readonly logger = new Logger(TcccService.name);
  
  private readonly config: TcccConfig = {
    // 从环境变量读取配置，如果没有则使用默认值
    sdkAppId: process.env.TCCC_SDK_APP_ID ,
    secretId: process.env.TCCC_SECRET_ID ,
    secretKey: process.env.TCCC_SECRET_KEY ,
    region: process.env.TCCC_REGION ,
  };

  /**
   * 创建腾讯云呼叫中心客户端
   */
  private createCccClient(): any {
    const CccClient = tencentcloud.ccc.v20200210.Client;
    const clientConfig = {
      credential: {
        secretId: this.config.secretId,
        secretKey: this.config.secretKey,
      },
      region: this.config.region,
      profile: {
        httpProfile: {
          endpoint: 'ccc.tencentcloudapi.com',
        },
      },
    };
    return new CccClient(clientConfig);
  }

  /**
   * 为指定用户创建 SDK 登录 Token
   * @param userId 座席用户ID（通常为邮箱格式）
   * @returns 包含 token 和 SDK URL 的响应对象
   */
  async createSDKLoginToken(userId: string): Promise<CreateSDKLoginTokenResponse> {
    try {
      if (!userId) {
        throw new Error('座席用户ID不能为空');
      }

      const client = this.createCccClient();
      const params = {
        SdkAppId: +this.config.sdkAppId,
        SeatUserId: userId,
      };

      this.logger.log(`为用户 ${userId} 创建 TCCC SDK 登录 Token`);
      
      const data = await client.CreateSDKLoginToken(params);
      
      if (!data || !data.Token) {
        throw new Error('TCCC API返回的Token为空，请检查座席ID是否正确');
      }
      
      const response: CreateSDKLoginTokenResponse = {
        token: data.Token,
        sdkUrl: data.SdkURL,
        sdkAppId: this.config.sdkAppId,
        userId,
      };

      this.logger.log(`成功为用户 ${userId} 创建 TCCC SDK Token`);
      return response;
    } catch (error) {
      this.logger.error(`创建 TCCC SDK Token 失败: ${error.message}`, error.stack);
      
      // 提供更详细的错误信息
      let errorMessage = `创建 TCCC SDK Token 失败: ${error.message}`;
      
      // 检查是否是腾讯云API错误
      if (error.code) {
        errorMessage += ` (错误代码: ${error.code})`;
      }
      
      if (error.message && error.message.includes('座席不存在')) {
        errorMessage = `座席ID "${userId}" 不存在，请检查用户配置或联系管理员`;
      } else if (error.message && error.message.includes('SdkAppId')) {
        errorMessage = 'TCCC应用ID配置错误，请检查系统配置';
      } else if (error.message && error.message.includes('SecretId')) {
        errorMessage = 'TCCC密钥配置错误，请检查系统配置';
      }
      
      const newError = new Error(errorMessage);
      (newError as any).code = error.code;
      throw newError;
    }
  }

  /**
   * 让座席下线
   * @param userId 座席用户ID
   */
  async stopStaffStatus(userId: string): Promise<void> {
    try {
      if (!userId) {
        throw new Error('座席用户ID不能为空');
      }

      const client = this.createCccClient();
      const params = {
        SdkAppId: +this.config.sdkAppId,
        SeatUserId: userId,
      };

      this.logger.log(`让座席 ${userId} 下线`);
      
      await client.StopStaffStatusSession(params);
      
      this.logger.log(`座席 ${userId} 已成功下线`);
    } catch (error) {
      this.logger.error(`座席 ${userId} 下线失败: ${error.message}`, error.stack);
      // 不抛出错误，避免影响座席释放流程
      // 因为即使 TCCC API 调用失败，我们仍需要释放座席池中的资源
    }
  }

  /**
   * 验证 TCCC 配置是否完整
   */
  validateConfig(): boolean {
    this.logger.log(`验证 TCCC 配置: ${JSON.stringify(this.config)}`);
    const { sdkAppId, secretId, secretKey } = this.config;
    return !!(sdkAppId && secretId && secretKey);
  }

  /**
   * 获取当前配置信息（去除敏感信息）
   */
  getConfigInfo(): Partial<TcccConfig> {
    return {
      sdkAppId: this.config.sdkAppId,
      region: this.config.region,
      // 不返回敏感的 secretId 和 secretKey
    };
  }

  /**
   * 更新配置信息
   * @param newConfig 新的配置信息
   */
  updateConfig(newConfig: Partial<TcccConfig>): void {
    Object.assign(this.config, newConfig);
    this.logger.log('TCCC 配置已更新');
  }
}

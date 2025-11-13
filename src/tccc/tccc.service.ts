import { Injectable, Logger } from "@nestjs/common";
import * as tencentcloud from "tencentcloud-sdk-nodejs";
import {
  TcccConfig,
  CreateSDKLoginTokenResponse,
  CreateAutoCalloutTaskRequest,
  CreateAutoCalloutTaskResponse,
  DescribeNumbersResponse,
  NumberInfo,
  DescribeAutoCalloutTaskResponse,
} from "./interfaces/tccc.interfaces";
import { SystemConfigService } from '../system-config/system-config.service';

/**
 * 腾讯云呼叫中心服务
 * 提供 TCCC SDK 集成功能
 */
@Injectable()
export class TcccService {
  private readonly logger = new Logger(TcccService.name);

  constructor(
    private readonly systemConfigService: SystemConfigService,
  ) {}

  private readonly config: TcccConfig = {
    // 从环境变量读取配置，如果没有则使用默认值
    sdkAppId: process.env.TCCC_SDK_APP_ID,
    secretId: process.env.TCCC_SECRET_ID,
    secretKey: process.env.TCCC_SECRET_KEY,
    region: process.env.TCCC_REGION,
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
          endpoint: "ccc.tencentcloudapi.com",
        },
      },
    };

    return new CccClient(clientConfig);
  }

  /**
   * 验证配置是否完整
   */
  validateConfig(): boolean {
    return !!(
      this.config.sdkAppId &&
      this.config.secretId &&
      this.config.secretKey
    );
  }

  /**
   * 获取配置信息（隐藏敏感信息）
   */
  getConfigInfo() {
    return {
      sdkAppId: this.config.sdkAppId,
      region: this.config.region,
      secretId: this.config.secretId
        ? this.maskString(this.config.secretId)
        : undefined,
      secretKey: this.config.secretKey
        ? this.maskString(this.config.secretKey)
        : undefined,
    };
  }

  /**
   * 为指定用户创建 SDK 登录 Token
   * @param userId 座席用户ID（通常为邮箱格式）
   * @returns 包含 token 和 SDK URL 的响应对象
   */
  async createSDKLoginToken(
    userId: string
  ): Promise<CreateSDKLoginTokenResponse> {
    try {
      if (!userId) {
        throw new Error("座席用户ID不能为空");
      }

      const client = this.createCccClient();
      const params = {
        SdkAppId: +this.config.sdkAppId,
        SeatUserId: userId,
      };

      this.logger.log(`为用户 ${userId} 创建 TCCC SDK 登录 Token`);

      const data = await client.CreateSDKLoginToken(params);

      if (!data || !data.Token) {
        throw new Error("TCCC API返回的Token为空，请检查座席ID是否正确");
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
      this.logger.error(
        `创建 TCCC SDK Token 失败: ${error.message}`,
        error.stack
      );

      // 提供更详细的错误信息
      let errorMessage = `创建 TCCC SDK Token 失败: ${error.message}`;

      // 检查是否是腾讯云API错误
      if (error.code) {
        errorMessage += ` (错误代码: ${error.code})`;
      }

      if (error.message && error.message.includes("座席不存在")) {
        errorMessage = `座席ID "${userId}" 不存在，请检查用户配置或联系管理员`;
      } else if (error.message && error.message.includes("SdkAppId")) {
        errorMessage = "TCCC应用ID配置错误，请检查系统配置";
      } else if (error.message && error.message.includes("SecretId")) {
        errorMessage = "TCCC密钥配置错误，请检查系统配置";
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
   * 创建自动外呼任务
   */
  async createAutoCalloutTask(
    request: Omit<CreateAutoCalloutTaskRequest, "SdkAppId">
  ): Promise<CreateAutoCalloutTaskResponse> {
    try {
      this.logger.log("开始创建自动外呼任务");

      const client = this.createCccClient();
      const params = {
        SdkAppId: parseInt(this.config.sdkAppId),
        ...request,
      };

      this.logger.debug(
        `调用 CreateAutoCalloutTask，参数: ${JSON.stringify(params, null, 2)}`
      );

      const response = await client.CreateAutoCalloutTask(params);
      this.logger.log(`自动外呼任务创建成功，TaskId: ${response.TaskId}`);

      return response;
    } catch (error) {
      this.logger.error(`创建自动外呼任务失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 查询号码列表
   */
  async describeNumbers(
    pageNumber: number = 0,
    pageSize: number = 100
  ): Promise<DescribeNumbersResponse> {
    try {
      this.logger.log("开始查询号码列表");

      const client = this.createCccClient();
      const params = {
        SdkAppId: parseInt(this.config.sdkAppId),
        PageNumber: pageNumber,
        PageSize: pageSize,
      };

      this.logger.debug(
        `调用 DescribeNumbers，参数: ${JSON.stringify(params)}`
      );

      const response = await client.DescribeNumbers(params);
      this.logger.log(`号码列表查询成功，总数量: ${response.TotalCount}`);

      return response;
    } catch (error) {
      this.logger.error(`查询号码列表失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取所有可用的主叫号码
   * 优先从系统配置读取（tccc.callers），失败时回退到TCCC API
   */
  async getAvailableCallers(): Promise<NumberInfo[]> {
    try {
      // 优先从系统配置获取号码列表
      const configCallers = await this.getCallersFromSystemConfig();
      if (configCallers && configCallers.length > 0) {
        this.logger.log(`从系统配置获取到 ${configCallers.length} 个主叫号码`);
        return configCallers;
      }

      // 如果系统配置中没有号码，回退到TCCC API
      this.logger.warn('系统配置中未找到主叫号码，回退到TCCC API查询');
      return await this.getCallersFromTcccApi();
    } catch (error) {
      this.logger.error(`获取可用号码失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 从系统配置获取主叫号码列表
   */
  private async getCallersFromSystemConfig(): Promise<NumberInfo[] | null> {
    try {
      const callers = await this.systemConfigService.getConfigValue('tccc.callers');
      
      if (!callers || !Array.isArray(callers) || callers.length === 0) {
        this.logger.warn('系统配置tccc.callers为空或格式不正确');
        return null;
      }

      // 将号码字符串数组转换为NumberInfo对象数组
      const numberInfoList: NumberInfo[] = callers.map((number: string) => ({
        Number: number,
        State: 1, // 配置的号码默认为可用状态
        CallOutSkillGroupIds: [], // 系统配置中的号码默认无技能组限制
      }));

      this.logger.log(`从系统配置解析到 ${numberInfoList.length} 个号码: ${callers.join(', ')}`);
      return numberInfoList;
    } catch (error) {
      this.logger.warn(`从系统配置获取号码失败: ${error.message}`);
      return null;
    }
  }

  /**
   * 从TCCC API获取主叫号码列表（原有方法）
   */
  private async getCallersFromTcccApi(): Promise<NumberInfo[]> {
    try {
      const response = await this.describeNumbers(0, 100);

      // 过滤状态为1（可用）的号码
      const availableNumbers = response.Numbers.filter(
        (number) => number.State === 1
      );

      this.logger.log(`从TCCC API获取到 ${availableNumbers.length} 个可用号码`);
      return availableNumbers;
    } catch (error) {
      this.logger.error(`从TCCC API获取号码失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 查询自动外呼任务详情
   */
  async describeAutoCalloutTask(
    taskId: number
  ): Promise<DescribeAutoCalloutTaskResponse> {
    try {
      this.logger.log(`开始查询自动外呼任务详情，TaskId: ${taskId}`);

      const client = this.createCccClient();
      const params = {
        SdkAppId: parseInt(this.config.sdkAppId),
        TaskId: taskId,
      };

      this.logger.debug(
        `调用 DescribeAutoCalloutTask，参数: ${JSON.stringify(params)}`
      );

      const response = await client.DescribeAutoCalloutTask(params);
      this.logger.log(`自动外呼任务详情查询成功，TaskId: ${taskId}`);

      return response;
    } catch (error) {
      this.logger.error(
        `查询自动外呼任务详情失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 工具方法：掩码字符串（隐藏敏感信息）
   */
  private maskString(str: string): string {
    if (!str || str.length <= 8) {
      return "***";
    }
    return (
      str.substring(0, 4) +
      "*".repeat(str.length - 8) +
      str.substring(str.length - 4)
    );
  }
}

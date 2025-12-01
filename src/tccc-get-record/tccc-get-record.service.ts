import { Injectable, Logger } from "@nestjs/common";
import axios, { AxiosInstance } from "axios";
import { SystemConfigService } from "../system-config/system-config.service";
import { TcccGetRecordRequest } from "./dto/tccc-get-record-request.dto";
import { TcccGetRecordResponse } from "./dto/tccc-get-record-response.dto";

@Injectable()
export class TcccGetRecordService {
  private readonly logger = new Logger(TcccGetRecordService.name);
  private readonly httpClient: AxiosInstance;
  // 路径暂时使用常量固定
  private readonly Cdr_Transcribe_Sessions_Path =
    "/api/v1/cdr/transcribe-sessions";

  constructor(private readonly systemConfigService: SystemConfigService) {
    this.httpClient = axios.create({
      timeout: 3000000, // 3000秒超时，因为转写可能需要时间
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  /**
   * 获取通话记录转写结果
   * @param params 请求参数
   * @returns 转写结果
   */
  async getRecord(
    params: TcccGetRecordRequest
  ): Promise<TcccGetRecordResponse> {
    this.logger.log(`开始请求通话记录转写: ${JSON.stringify(params)}`);

    try {
      // 从系统配置获取基础URL
      const baseUrl = await this.systemConfigService.getConfigValue(
        "tccc.record_get_url"
      );

      if (!baseUrl) {
        throw new Error("未配置通话记录转写服务地址 (tccc.record_get_url)");
      }

      // 拼接完整URL，处理可能存在的尾部斜杠
      const targetUrl = `${baseUrl.replace(/\/$/, "")}${this.Cdr_Transcribe_Sessions_Path}`;
      this.logger.log(`请求URL: ${targetUrl}`);

      const response = await this.httpClient.post<TcccGetRecordResponse>(
        targetUrl,
        params
      );

      if (response.data && response.data.success) {
        this.logger.log(
          `通话记录转写请求成功, requestId: ${response.data.data?.requestId}`
        );
      } else {
        this.logger.warn(
          `通话记录转写请求返回非成功状态: ${JSON.stringify(response.data)}`
        );
      }

      return response.data;
    } catch (error) {
      this.logger.error(`获取通话记录失败: ${error.message}`, error.stack);
      if (error.response) {
        this.logger.error(`错误响应: ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }
}

import { Injectable, Logger, HttpException, HttpStatus } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";
import FormData = require("form-data");
import { retry, RETRY_CONFIGS } from "../common/utils/retry.util";

/**
 * Dify API调用服务
 */
@Injectable()
export class DifyApiService {
  private readonly logger = new Logger(DifyApiService.name);
  private readonly httpClient: AxiosInstance;

  constructor(private readonly configService: ConfigService) {
    this.httpClient = axios.create({
      timeout: 1000 * 60 * 15, // 15分钟超时
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  /**
   * 上传文件到Dify，实现无文件落地上传（支持3次重试）
   * @param jsonData 要上传的JSON数据
   * @param filename 文件名（可选，默认为health-record.json）
   * @param apiKey API密钥
   * @returns 文件ID
   */
  async uploadFile(
    jsonData: any,
    filename: string = "health-record.json",
    apiKey?: string
  ): Promise<string> {
    this.logger.log(`开始上传文件到Dify: ${filename}`);

    return retry(
      async () => {
        return this.performFileUpload(jsonData, filename, apiKey);
      },
      RETRY_CONFIGS.FILE_UPLOAD,
      this.logger,
      `上传文件 ${filename}`
    );
  }

  /**
   * 执行实际的文件上传操作
   * @param jsonData 要上传的JSON数据
   * @param filename 文件名
   * @param apiKey API密钥
   * @returns 文件ID
   */
  private async performFileUpload(
    jsonData: any,
    filename: string,
    apiKey?: string
  ): Promise<string> {
    try {
      // 将JSON数据转换为Buffer
      const jsonBuffer = Buffer.from(
        JSON.stringify(jsonData, null, 2),
        "utf-8"
      );

      // 创建FormData
      const formData = new FormData();
      formData.append("file", jsonBuffer, {
        filename,
        contentType: "application/json",
      });
      formData.append("user", "system"); // 默认用户

      const uploadUrl = this.configService.get(
        "DIFY_UPLOAD_URL",
        "https://api.dify.ai/v1/files/upload"
      );

      const effectiveApiKey = apiKey;
      const response = await this.httpClient.post(uploadUrl, formData, {
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${effectiveApiKey}`,
        },
      });

      if (response.data && response.data.id) {
        this.logger.log(`文件上传成功，文件ID: ${response.data.id}`);
        return response.data.id;
      } else {
        throw new Error("上传响应中没有文件ID");
      }
    } catch (error) {
      this.logger.error(`上传文件失败: ${error.message}`);
      if (error.response) {
        this.logger.error(
          `Dify API响应: ${JSON.stringify(error.response.data)}`
        );
      }
      
      // 重新抛出错误，让重试机制处理
      throw error;
    }
  }

  /**
   * 执行Dify工作流（外部传入完整inputs与API Key）
   * @param inputs 已拼接好的工作流输入
   * @param apiKey Dify工作流对应的API Key
   * @returns 工作流执行结果
   */
  async runWorkflow(inputs: Record<string, any>, apiKey: string): Promise<any> {
    try {
      const resolvedWorkflowUrl = this.configService.get(
        "DIFY_WORKFLOW_URL",
        "https://api.dify.ai/v1/workflows/run"
      );

      this.logger.log(`开始执行Dify工作流，URL: ${resolvedWorkflowUrl}`);

      const requestData = {
        inputs,
        response_mode: "blocking",
        user: "system",
      };

      const response = await this.httpClient.post(
        resolvedWorkflowUrl,
        requestData,
        {
          headers: { Authorization: `Bearer ${apiKey}` },
        }
      );

      if (response.data) {
        this.logger.log(`工作流执行完成`);

        // 尝试解析返回的数据
        let result = response.data;

        
        //返回输出参数
        return result.data.outputs;
      } else {
        throw new Error("工作流执行响应为空");
      }
    } catch (error) {
      this.logger.error(`执行Dify工作流失败: ${error.message}`, error.stack);
      if (error.response) {
        this.logger.error(
          `Dify API响应: ${JSON.stringify(error.response.data)}`
        );
      }
      throw new HttpException(
        `工作流执行失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 处理健康记录数据并生成AI分析
   * @param healthRecordData 健康记录数据
   * @param orderId 订单ID
   * @returns AI分析结果
   */
  async processHealthRecord(
    healthRecordData: any,
    orderId: string,
    options?: {
      extraInputs?: Record<string, any>;
    }
  ): Promise<any> {
    try {
      this.logger.log(`开始处理订单 ${orderId} 的健康记录数据`);

      // 1. 上传健康记录数据
      const effectiveApiKey = this.configService.get(
        "DIFY_API_KEY_Summary_AiDify",
        ""
      );
      const fileId = await this.uploadFile(
        healthRecordData,
        `health-record-${orderId}.json`,
        effectiveApiKey
      );

      // 2. 执行工作流
      const inputs = {
        // 由调用方可完全覆盖/传入，但此处提供常用文件输入封装
        customerFileJson: {
          transfer_method: "local_file",
          upload_file_id: fileId,
          type: "custom",
        },
        order_id: orderId,
        ...(options?.extraInputs || {}),
      };
      //工作流输出参数
      const workflowResult = await this.runWorkflow(inputs, effectiveApiKey);

      // 3. 解析结果
      let analysisResult = workflowResult?.text;

      // 4. 如果结果是字符串，尝试解析为JSON
      if (typeof analysisResult === "string") {
        try {
          analysisResult = JSON.parse(analysisResult);
        } catch (parseError) {
          this.logger.warn("无法解析工作流结果为JSON，保持原始格式");
        }
      }

      this.logger.log(`订单 ${orderId} 的健康记录处理完成`);
      return analysisResult;
    } catch (error) {
      this.logger.error(
        `处理订单 ${orderId} 的健康记录失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }
}

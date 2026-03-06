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
      timeout: 1000 * 60 * 20, // 20分钟超时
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
   * 上传PDF文件到Dify（支持3次重试）
   * @param pdfBuffer PDF文件的Buffer
   * @param filename 文件名（可选，默认为document.pdf）
   * @param apiKey API密钥
   * @returns 文件ID
   */
  async uploadPdfFile(
    pdfBuffer: Buffer,
    filename: string = "document.pdf",
    apiKey?: string
  ): Promise<string> {
    this.logger.log(`开始上传PDF文件到Dify: ${filename}`);

    return retry(
      async () => {
        return this.performPdfFileUpload(pdfBuffer, filename, apiKey);
      },
      RETRY_CONFIGS.FILE_UPLOAD,
      this.logger,
      `上传PDF文件 ${filename}`
    );
  }

  /**
   * 执行实际的PDF文件上传操作
   * @param pdfBuffer PDF文件的Buffer
   * @param filename 文件名
   * @param apiKey API密钥
   * @returns 文件ID
   */
  private async performPdfFileUpload(
    pdfBuffer: Buffer,
    filename: string,
    apiKey?: string
  ): Promise<string> {
    try {
      // 创建FormData
      const formData = new FormData();
      formData.append("file", pdfBuffer, {
        filename,
        contentType: "application/pdf",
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
        this.logger.log(`PDF文件上传成功，文件ID: ${response.data.id}`);
        return response.data.id;
      } else {
        throw new Error("上传响应中没有文件ID");
      }
    } catch (error) {
      this.logger.error(`上传PDF文件失败: ${error.message}`);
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
   * 执行Dify工作流（外部传入完整inputs与API Key），支持重试机制
   * @param inputs 已拼接好的工作流输入
   * @param apiKey Dify工作流对应的API Key
   * @returns 工作流执行结果
   */
  async runWorkflow(inputs: Record<string, any>, apiKey: string): Promise<any> {
    this.logger.log(`开始执行Dify工作流`);

    return retry(
      async () => {
        return this.performWorkflowRun(inputs, apiKey);
      },
      RETRY_CONFIGS.API_CALL,
      this.logger,
      `执行Dify工作流`
    );
  }

  /**
   * 执行实际的工作流运行操作
   * @param inputs 已拼接好的工作流输入
   * @param apiKey Dify工作流对应的API Key
   * @returns 工作流执行结果
   */
  private async performWorkflowRun(inputs: Record<string, any>, apiKey: string): Promise<any> {
    try {
      const resolvedWorkflowUrl = this.configService.get(
        "DIFY_WORKFLOW_URL",
        "https://api.dify.ai/v1/workflows/run"
      );

      this.logger.log(`执行Dify工作流，URL: ${resolvedWorkflowUrl}`);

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
        // 尝试解析返回的数据
        let result = response.data;

        // 检查工作流执行状态
        if (result.data && result.data.status === 'failed') {
          const errorMsg = result.data.error || '工作流执行失败，未返回错误信息';
          this.logger.error(`Dify工作流执行失败: ${errorMsg}`);
          throw new Error(`Dify工作流执行失败: ${errorMsg}`);
        }

        // 检查是否成功完成
        if (result.data && result.data.status === 'succeeded') {
          this.logger.log(`工作流执行成功`);
          //返回输出参数
          return result.data.outputs;
        }

        // 其他状态视为异常
        const status = result.data?.status || 'unknown';
        this.logger.error(`Dify工作流返回异常状态: ${status}, 完整响应: ${JSON.stringify(result)}`);
        throw new Error(`Dify工作流返回异常状态: ${status}`);
      } else {
        throw new Error("工作流执行响应为空");
      }
    } catch (error) {
      this.logger.error(`执行Dify工作流失败: ${error.message}`);
      if (error.response) {
        this.logger.error(
          `Dify API响应: ${JSON.stringify(error.response.data)}`
        );
      }

      // 重新抛出错误，让重试机制处理
      throw error;
    }
  }
}

import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DifyApiService {
  private readonly logger = new Logger(DifyApiService.name);
  private readonly apiKey: string;
  private readonly apiBaseUrl: string;
  private readonly httpClient: any;

  constructor(private readonly configService: ConfigService) {
    this.httpClient = axios.create({
      timeout: 280000, // 280秒超时
      headers: {
        "Content-Type": "application/json",
      },
    });
    
    this.apiKey = this.configService.get<string>('DIFY_API_KEY');
    this.apiBaseUrl = this.configService.get<string>('DIFY_API_URL');
  }

  /**
   * 处理健康档案并生成AI分析
   * @param healthRecordData 健康档案数据
   * @param orderId 订单ID
   * @returns AI分析结果
   */
  async processHealthRecord(healthRecordData: any, orderId: string): Promise<any> {
    try {
      this.logger.log(`开始处理订单 ${orderId} 的健康档案数据`);

      if (!this.apiKey || !this.apiBaseUrl) {
        throw new Error('Dify API配置缺失，请检查环境变量');
      }

      // 准备请求数据
      const requestData = {
        inputs: {
          healthRecord: JSON.stringify(healthRecordData)
        },
        query: "请分析这份健康档案并生成健康建议",
        response_mode: "blocking",
        user: `order_${orderId}`
      };

      // 调用Dify API
      const response = await this.httpClient.post(
        `${this.apiBaseUrl}/chat-messages`,
        requestData,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // 处理响应
      if (response.status !== 200) {
        throw new Error(`Dify API请求失败: ${response.status} ${response.statusText}`);
      }

      const result = response.data;
      this.logger.log(`订单 ${orderId} 的健康档案处理完成`);

      return result;
    } catch (error) {
      this.logger.error(`处理健康档案失败: ${error.message}`, error.stack);
      throw error;
    }
  }
} 
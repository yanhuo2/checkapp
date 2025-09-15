import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import * as dotenv from 'dotenv';
import axios from 'axios';

dotenv.config({ path: './.env' });

@Injectable()
export class WebService {
  private openai: OpenAI;
  private readonly logger = new Logger(WebService.name);
  private readonly maxRetries = 3;
  private readonly retryDelay = 2000; // 2秒

  constructor() {
    // 从 .env 文件中获取 API 密钥
    const apiKey = process.env.DASHSCOPE_API_KEY;
    
    // 确保 OpenAI 客户端可以找到 API 密钥
    if (!process.env.OPENAI_API_KEY && apiKey) {
      process.env.OPENAI_API_KEY = apiKey;
    }
    
    // 使用显式提供的 API 密钥初始化 OpenAI 客户端
    this.openai = new OpenAI({
      apiKey: apiKey,
      baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      timeout: 150000, // 增加超时时间到150秒（2分半）
      httpAgent: undefined, // 确保不使用代理
      defaultHeaders: {
        'Content-Type': 'application/json',
      },
    });
    
    // 添加日志以检查 API 密钥是否正确加载
    this.logger.log(`API 密钥已加载: ${apiKey ? '是' : '否'}`);
  }

  // 添加重试机制
  private async retryOperation<T>(
    operation: () => Promise<T>,
    retries = 0,
  ): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (retries < this.maxRetries) {
        this.logger.warn(
          `操作失败，${this.retryDelay / 1000}秒后重试 (${retries + 1}/${this.maxRetries})...`,
        );
        await new Promise((resolve) => setTimeout(resolve, this.retryDelay));
        return this.retryOperation(operation, retries + 1);
      }
      throw error;
    }
  }

  async AI_query(
    Prompt_System: string,
    Prompt_User: string,
    AdviceTypeID: string,
    model?: string,
  ) {
    this.logger.log(`开始处理AI查询，建议类型ID: ${AdviceTypeID}，模型: ${model || 'qwen-plus'}`);
    this.logger.debug(`系统提示: ${Prompt_System.substring(0, 100)}...`);
    this.logger.debug(`用户提示: ${Prompt_User.substring(0, 100)}...`);

    // 验证模型是否可用
    const availableModels = ['qwen-plus', 'qwen-turbo', 'deepseek-r1'];
    const selectedModel = model && availableModels.includes(model) ? model : 'qwen-plus';
    
    this.logger.log(`使用AI模型: ${selectedModel}`);

    try {
      // 使用重试机制
      const response = await this.retryOperation(async () => {
        return this.openai.chat.completions.create({
          model: selectedModel,
          temperature: 0.1,
          messages: [
            { role: 'system', content: Prompt_System },
            { role: 'user', content: Prompt_User },
          ],
        });
      });

      this.logger.log(
        `AI查询成功完成，输出令牌数: ${response.usage.completion_tokens}`,
      );

      return {
        Result: response.choices[0].message.content,
        Token_Input: response.usage.prompt_tokens,
        Token_Output: response.usage.completion_tokens,
        Token_Total: response.usage.total_tokens,
        AdviceTypeID: AdviceTypeID, // 添加到返回结果中
      };
    } catch (error) {
      this.logger.error(`AI查询失败: ${error.message}`);
      if (error.response) {
        this.logger.error(`响应状态: ${error.response.status}`);
        this.logger.error(`响应数据: ${JSON.stringify(error.response.data)}`);
      }

      // 返回更友好的错误信息
      return {
        error: true,
        message: `AI服务暂时不可用，请稍后重试。错误: ${error.message}`,
        AdviceTypeID: AdviceTypeID,
      };
    }
  }
}

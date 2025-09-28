import { Injectable, Logger } from '@nestjs/common';
import { Request } from 'express';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

/**
 * 测试API服务
 * 用于记录和保存第三方调用的请求参数
 */
@Injectable()
export class TestApiService {
  private readonly logger = new Logger(TestApiService.name);
  private readonly logDir = join(process.cwd(), 'logs', 'test-api');

  constructor() {
    this.ensureLogDirectory();
  }

  /**
   * 确保日志目录存在
   */
  private ensureLogDirectory(): void {
    if (!existsSync(this.logDir)) {
      mkdirSync(this.logDir, { recursive: true });
    }
  }

  /**
   * 记录请求信息并保存到文件
   */
  logRequest(req: Request): void {
    const timestamp = new Date().toISOString();
    const requestInfo = {
      timestamp,
      method: req.method,
      url: req.url,
      headers: req.headers,
      query: req.query,
      body: req.body,
      params: req.params,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    };

    // 打印到控制台
    this.logger.log(`[${timestamp}] ${req.method} ${req.url}`);
    this.logger.log('Request Details:', JSON.stringify(requestInfo, null, 2));

    // 保存到文件
    this.saveToFile(requestInfo);
  }

  /**
   * 保存请求信息到文件
   */
  private saveToFile(requestInfo: any): void {
    try {
      const fileName = `test-api-${new Date().toISOString().split('T')[0]}.log`;
      const filePath = join(this.logDir, fileName);
      const logEntry = JSON.stringify(requestInfo, null, 2) + '\n' + '-'.repeat(80) + '\n';
      
      writeFileSync(filePath, logEntry, { flag: 'a' });
      this.logger.log(`Request logged to file: ${filePath}`);
    } catch (error) {
      this.logger.error('Failed to save request to file:', error);
    }
  }

  /**
   * 生成响应数据
   */
  generateResponse(req: Request): any {
    return {
      success: true,
      message: '请求已记录',
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      received: {
        query: req.query,
        body: req.body,
        params: req.params,
      },
    };
  }
}

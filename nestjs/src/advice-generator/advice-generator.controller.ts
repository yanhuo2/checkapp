import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { AdviceGeneratorService } from './advice-generator.service';
import { Request } from 'express';

@ApiTags('advice-generator')
@Controller('api/advice-generator')
export class AdviceGeneratorController {
  private readonly logger = new Logger(AdviceGeneratorController.name);

  constructor(
    private readonly adviceGeneratorService: AdviceGeneratorService,
  ) {}

  @Get('generate/pending')
  @ApiOperation({ summary: 'Generate AI advice for all pending orders' })
  @ApiResponse({ status: 200, description: 'AI advice generated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async generateAllPendingAdvice() {
    try {
      // 设置超时处理
      const timeout = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('AI建议生成请求超时')), 150000); // 150秒超时（2.5分钟）
      });

      // 使用Promise.race来处理超时
      const result = await Promise.race([
        this.adviceGeneratorService.generateAllPendingAdvice(),
        timeout,
      ]);

      return result;
    } catch (error) {
      this.logger.error(`生成所有待处理建议时出错: ${error.message}`);
      if (error.message.includes('not found')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      if (error.message.includes('超时')) {
        throw new HttpException(
          '请求处理超时，请稍后重试',
          HttpStatus.GATEWAY_TIMEOUT,
        );
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('generate/:orderID')
  @ApiOperation({ summary: 'Generate AI advice for an order' })
  @ApiParam({
    name: 'orderID',
    description: 'Order ID to generate advice for',
    required: true,
  })
  @ApiResponse({ status: 200, description: 'AI advice generated successfully' })
  @ApiResponse({
    status: 404,
    description: 'Order not found or no prompts available',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async generateAIAdvice(@Param('orderID') orderID: string) {
    try {
      // 设置超时处理
      const timeout = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('AI建议生成请求超时')), 150000); // 150秒超时（2.5分钟）
      });

      // 使用Promise.race来处理超时
      const result = await Promise.race([
        this.adviceGeneratorService.generateAIAdvice(orderID),
        timeout,
      ]);

      return result;
    } catch (error) {
      this.logger.error(`为订单 ${orderID} 生成建议时出错: ${error.message}`);
      if (error.message.includes('not found')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      if (error.message.includes('超时')) {
        throw new HttpException(
          '请求处理超时，请稍后重试',
          HttpStatus.GATEWAY_TIMEOUT,
        );
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('customer-info/:orderID')
  @ApiOperation({ summary: '获取订单客户信息' })
  @ApiParam({ name: 'orderID', description: '订单ID', required: true })
  @ApiResponse({ status: 200, description: '成功获取客户信息' })
  @ApiResponse({ status: 404, description: '未找到订单或客户信息' })
  @ApiResponse({ status: 500, description: '服务器错误' })
  async getCustomerInfo(@Param('orderID') orderID: string) {
    try {
      this.logger.log(`开始获取订单 ${orderID} 的客户信息`);
      const result = await this.adviceGeneratorService.getCustomerInfo(orderID);
      this.logger.log(`成功获取订单 ${orderID} 的客户信息`);
      return result;
    } catch (error) {
      this.logger.error(`获取订单 ${orderID} 客户信息时出错: ${error.message}`);
      this.logger.error(`错误堆栈: ${error.stack}`);
      
      if (error.message.includes('not found')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      
      // 增强错误信息，帮助排查问题
      let errorMessage = error.message;
      if (error.message.includes('Unknown column')) {
        errorMessage = `数据库字段错误: ${error.message}. 请联系管理员检查数据库表结构。`;
      }
      
      throw new HttpException(errorMessage, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('ai-models')
  @ApiOperation({ summary: '获取可用的AI模型列表' })
  @ApiResponse({ status: 200, description: '成功获取AI模型列表' })
  @ApiResponse({ status: 500, description: '服务器错误' })
  async getAIModels() {
    try {
      const result = await this.adviceGeneratorService.getAIModels();
      return result;
    } catch (error) {
      this.logger.error(`获取AI模型列表时出错: ${error.message}`);
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('generate-with-prompt')
  @ApiOperation({ summary: '使用自定义提示词生成AI建议' })
  @ApiBody({
    description: '生成建议的参数',
    schema: {
      type: 'object',
      properties: {
        orderID: { type: 'string', description: '订单ID' },
        adviceID: { type: 'number', description: '建议ID' },
        customPrompt: { type: 'string', description: '自定义提示词' },
        aiModel: { type: 'string', description: 'AI模型标识' },
        customerInfo: { type: 'string', description: '客户信息' },
      },
      required: ['orderID', 'adviceID', 'aiModel'],
    },
  })
  @ApiResponse({ status: 200, description: 'AI建议生成成功' })
  @ApiResponse({ status: 404, description: '未找到订单或建议' })
  @ApiResponse({ status: 500, description: '服务器错误' })
  async generateWithPrompt(
    @Body()
    data: {
      orderID: string;
      adviceID: number;
      customPrompt?: string;
      aiModel: string;
      customerInfo?: string;
    },
  ) {
    try {
      this.logger.log(`开始使用自定义提示词生成建议: ${JSON.stringify(data)}`);
      
      // 设置超时处理
      const timeout = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('AI建议生成请求超时')), 150000); // 150秒超时（2.5分钟）
      });

      // 使用Promise.race来处理超时
      const result = await Promise.race([
        this.adviceGeneratorService.generateWithPrompt(
          data.orderID,
          data.adviceID,
          data.customPrompt,
          data.aiModel,
          data.customerInfo,
        ),
        timeout,
      ]);

      this.logger.log(`成功生成建议`);
      return result;
    } catch (error) {
      this.logger.error(`使用自定义提示词生成建议时出错: ${error.message}`);
      this.logger.error(`错误堆栈: ${error.stack}`);
      
      if (error.message.includes('not found')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      if (error.message.includes('超时')) {
        throw new HttpException(
          '请求处理超时，请稍后重试',
          HttpStatus.GATEWAY_TIMEOUT,
        );
      }
      
      // 增强错误信息，帮助排查问题
      let errorMessage = error.message;
      if (error.message.includes('Unknown column')) {
        errorMessage = `数据库字段错误: ${error.message}. 请联系管理员检查数据库表结构。`;
      }
      
      throw new HttpException(errorMessage, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}

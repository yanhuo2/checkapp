import { Controller, Get, Param, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { AdviceGeneratorService } from './advice-generator.service';

@ApiTags('advice-generator')
@Controller('api/advice-generator')
export class AdviceGeneratorController {
  private readonly logger = new Logger(AdviceGeneratorController.name);
  
  constructor(private readonly adviceGeneratorService: AdviceGeneratorService) {}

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
        timeout
      ]);
      
      return result;
    } catch (error) {
      this.logger.error(`生成所有待处理建议时出错: ${error.message}`);
      if (error.message.includes('not found')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      if (error.message.includes('超时')) {
        throw new HttpException('请求处理超时，请稍后重试', HttpStatus.GATEWAY_TIMEOUT);
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('generate/:orderID')
  @ApiOperation({ summary: 'Generate AI advice for an order' })
  @ApiParam({ name: 'orderID', description: 'Order ID to generate advice for', required: true })
  @ApiResponse({ status: 200, description: 'AI advice generated successfully' })
  @ApiResponse({ status: 404, description: 'Order not found or no prompts available' })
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
        timeout
      ]);
      
      return result;
    } catch (error) {
      this.logger.error(`为订单 ${orderID} 生成建议时出错: ${error.message}`);
      if (error.message.includes('not found')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      if (error.message.includes('超时')) {
        throw new HttpException('请求处理超时，请稍后重试', HttpStatus.GATEWAY_TIMEOUT);
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
} 
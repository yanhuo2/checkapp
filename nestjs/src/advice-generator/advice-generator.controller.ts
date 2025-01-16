import { Controller, Get, Param, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { AdviceGeneratorService } from './advice-generator.service';

@ApiTags('advice-generator')
@Controller('api/advice-generator')
export class AdviceGeneratorController {
  constructor(private readonly adviceGeneratorService: AdviceGeneratorService) {}

  @Get('generate/pending')
  @ApiOperation({ summary: 'Generate AI advice for all pending orders' })
  @ApiResponse({ status: 200, description: 'AI advice generated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async generateAllPendingAdvice() {
    try {
      const result = await this.adviceGeneratorService.generateAllPendingAdvice();
      return result;
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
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
      const result = await this.adviceGeneratorService.generateAIAdvice(orderID);
      return result;
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
} 
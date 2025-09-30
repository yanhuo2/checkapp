import { Controller, Post, Body, Get, Logger } from '@nestjs/common';
import { ContentFormatConversionService } from '../services/content-format-conversion.service';

/**
 * 转换请求DTO
 */
export class ConvertContentDto {
  limit?: number = 5;
}

/**
 * AI话术内容格式转换控制器
 */
@Controller('ai-script/conversion')
export class ContentFormatConversionController {
  private readonly logger = new Logger(ContentFormatConversionController.name);

  constructor(
    private readonly conversionService: ContentFormatConversionService,
  ) {}

  /**
   * 执行内容格式转换
   */
  @Post('convert')
  async convertContent(@Body() dto: ConvertContentDto) {
    this.logger.log(`收到转换请求，处理数量: ${dto.limit}`);
    
    try {
      const result = await this.conversionService.convertMarkdownToHtml(dto.limit);
      
      return {
        success: true,
        message: '转换完成',
        data: result,
      };
    } catch (error) {
      this.logger.error('转换失败:', error);
      
      return {
        success: false,
        message: '转换失败',
        error: error.message,
      };
    }
  }

  /**
   * 获取转换统计信息
   */
  @Get('statistics')
  async getStatistics() {
    try {
      const stats = await this.conversionService.getConversionStatistics();
      
      return {
        success: true,
        message: '获取统计信息成功',
        data: stats,
      };
    } catch (error) {
      this.logger.error('获取统计信息失败:', error);
      
      return {
        success: false,
        message: '获取统计信息失败',
        error: error.message,
      };
    }
  }
}

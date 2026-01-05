import {
  Controller,
  Get,
  Render,
  Req,
  Logger,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

/**
 * 移动端统计控制器
 * 负责处理移动端统计报表相关功能
 */
@ApiTags('statistics-mobile')
@Controller('statistics')
export class MobileStatisticsController {
  private readonly logger = new Logger(MobileStatisticsController.name);

  /**
   * 渲染移动端统计报表入口页面
   */
  @Get('index')
  @Render('statistics/mobile-statistics-index')
  async renderStatisticsIndexPage(@Req() req) {
    this.logger.log('Rendering statistics index page');
    return { session: req.session };
  }
}


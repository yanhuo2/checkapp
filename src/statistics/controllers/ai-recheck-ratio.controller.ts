import {
  Controller,
  Get,
  Logger,
  Query,
  Render,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/auth.guard';
import { AiRecheckRatioService } from '../services/ai-recheck-ratio.service';

@ApiTags('statistics-ai-recheck-ratio')
@Controller('statistics')
export class AiRecheckRatioController {
  private readonly logger = new Logger(AiRecheckRatioController.name);

  constructor(
    private readonly aiRecheckRatioService: AiRecheckRatioService,
  ) {}

  @Get('ai-recheck-ratio')
  @UseGuards(AuthGuard)
  @Render('statistics/ai-recheck-ratio')
  async renderPage(@Req() req) {
    this.logger.log('Rendering ai-recheck-ratio page');
    return {
      session: req.session,
      user: {
        id: req.session?.userId,
        name: req.session?.userName || '管理员',
        role: req.session?.userRole || '系统管理员',
      },
      currentPage: 'statistics',
    };
  }

  @Get('ai-recheck-ratio/summary')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取AI复查占比汇总数据' })
  @ApiQuery({ name: 'timeRange', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  async getSummary(
    @Query('timeRange') timeRange?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    try {
      const data = await this.aiRecheckRatioService.getSummary({
        timeRange,
        startDate,
        endDate,
      });
      return { code: 200, message: '获取成功', data };
    } catch (error) {
      this.logger.error(`获取AI复查占比汇总失败: ${error.message}`, error.stack);
      return { code: 500, message: '获取失败', error: error.message };
    }
  }

  @Get('ai-recheck-ratio/detail')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取AI复查占比明细数据' })
  @ApiQuery({ name: 'timeRange', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'pageSize', required: false })
  async getDetail(
    @Query('timeRange') timeRange?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    try {
      const data = await this.aiRecheckRatioService.getDetail({
        timeRange,
        startDate,
        endDate,
        page,
        pageSize,
      });
      return { code: 200, message: '获取成功', data };
    } catch (error) {
      this.logger.error(`获取AI复查占比明细失败: ${error.message}`, error.stack);
      return { code: 500, message: '获取失败', error: error.message };
    }
  }
}

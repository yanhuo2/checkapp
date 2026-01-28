import {
  Controller,
  Get,
  Query,
  Render,
  Req,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/auth.guard';
import { ReexamDetailService } from '../services/reexam-detail.service';

/**
 * 复查情况明细控制器
 */
@ApiTags('statistics-reexam-detail')
@Controller('statistics')
export class ReexamDetailController {
  private readonly logger = new Logger(ReexamDetailController.name);

  constructor(private readonly reexamDetailService: ReexamDetailService) {}

  /**
   * 渲染复查情况明细页面
   */
  @Get('reexam-detail')
  @UseGuards(AuthGuard)
  @Render('statistics/reexam-detail')
  async renderReexamDetailPage(@Req() req) {
    this.logger.log('Rendering reexam-detail page');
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

  /**
   * 获取复查明细数据
   */
  @Get('reexam-detail/data')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取复查明细数据' })
  @ApiQuery({ name: 'timeRange', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'staffId', required: false })
  @ApiQuery({ name: 'staffIds', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'pageSize', required: false })
  async getReexamDetailData(
    @Query('timeRange') timeRange?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffId') staffId?: string,
    @Query('staffIds') staffIds?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    try {
      const data = await this.reexamDetailService.getReexamDetails({
        timeRange,
        startDate,
        endDate,
        staffId,
        staffIds,
        page,
        pageSize,
      });
      return { code: 200, message: '获取成功', data };
    } catch (error) {
      this.logger.error(`获取复查明细数据失败: ${error.message}`, error.stack);
      return { code: 500, message: '获取失败', error: error.message };
    }
  }
}

import {
  Controller,
  Get,
  Query,
  Render,
  Req,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/auth.guard';
import { FollowupDetailService } from '../services/followup-detail.service';
import { FollowupDetailQueryDto } from '../dto/followup-detail-query.dto';

/**
 * 随访统计明细控制器
 */
@ApiTags('随访统计明细')
@Controller('statistics/followup-detail')
export class FollowupDetailController {
  private readonly logger = new Logger(FollowupDetailController.name);

  constructor(private readonly followupDetailService: FollowupDetailService) {}

  /**
   * 渲染随访统计明细页面
   */
  @Get()
  @UseGuards(AuthGuard)
  @Render('statistics/followup-detail')
  async renderFollowupDetailPage(@Req() req, @Query() query: FollowupDetailQueryDto) {
    return {
      session: req.session,
      user: req.user,
      currentPage: 'statistics',
    };
  }

  /**
   * 获取随访明细数据API
   */
  @Get('data')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取随访明细数据' })
  async getFollowupDetailData(@Query() query: FollowupDetailQueryDto) {
    try {
      const data = await this.followupDetailService.getFollowupDetails(query);
      return { code: 200, message: '获取成功', data };
    } catch (error) {
      this.logger.error(`获取随访明细数据失败: ${error.message}`, error.stack);
      return { code: 500, message: '获取失败', error: error.message };
    }
  }

  /**
   * 获取客服列表
   */
  @Get('staff-list')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取客服列表' })
  async getStaffList() {
    try {
      const staff = await this.followupDetailService.getStaffList();
      return { code: 200, message: '获取成功', data: staff };
    } catch (error) {
      this.logger.error(`获取客服列表失败: ${error.message}`, error.stack);
      return { code: 500, message: '获取失败', error: error.message };
    }
  }

  /**
   * 获取任务类型列表
   */
  @Get('task-types')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取任务类型列表' })
  async getTaskTypes() {
    try {
      const taskTypes = await this.followupDetailService.getTaskTypes();
      return { code: 200, message: '获取成功', data: taskTypes };
    } catch (error) {
      this.logger.error(`获取任务类型列表失败: ${error.message}`, error.stack);
      return { code: 500, message: '获取失败', error: error.message };
    }
  }

  /**
   * 获取录音转录
   */
  @Get('transcription')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取录音转录' })
  async getTranscription(@Query('recordId') recordId: string) {
    try {
      // TODO: 对接实际的转录服务
      this.logger.log(`获取录音转录，recordId: ${recordId}`);
      return {
        code: 200,
        message: '获取成功',
        data: {
          transcription: '【转录功能】此功能需要对接录音转录服务。请联系技术团队配置转录API。',
        },
      };
    } catch (error) {
      this.logger.error(`获取转录失败: ${error.message}`, error.stack);
      return {
        code: 500,
        message: '获取转录失败',
        data: null,
      };
    }
  }
}

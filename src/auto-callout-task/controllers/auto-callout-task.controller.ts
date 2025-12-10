import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseIntPipe,
  ValidationPipe,
  Render,
  Req,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { AutoCalloutTaskService } from '../services/auto-callout-task.service';
import { CreateAutoCalloutTaskDto, QueryAutoCalloutTaskDto } from '../dto';
import { TcccGetRecordService } from '../../tccc-get-record/tccc-get-record.service';
import { TcccService } from '../../tccc/tccc.service';

/**
 * 自动外呼任务控制器
 * 提供自动外呼任务的创建和查询功能
 */
@Controller('auto-callout-tasks')
export class AutoCalloutTaskController {
  constructor(
    private readonly autoCalloutTaskService: AutoCalloutTaskService,
    private readonly tcccGetRecordService: TcccGetRecordService,
    private readonly tcccService: TcccService,
  ) {}

  /**
   * 批量同步录音/转写记录
   */
  @Post('api/sync-records')
  async syncRecords(@Body() body: { sessionIds: string[] }): Promise<any> {
    try {
      const { sessionIds } = body;
      if (!sessionIds || !Array.isArray(sessionIds) || sessionIds.length === 0) {
        throw new HttpException(
          {
            success: false,
            message: '会话ID列表不能为空',
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      // 从TcccService获取AI自动外呼专用的SDKAppID
      const sdkAppId = this.tcccService.getAiSdkAppId();
      if (!sdkAppId) {
        throw new HttpException(
          {
            success: false,
            message: '未配置 TCCC_SDK_APP_ID_AI 环境变量',
          },
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      const result = await this.tcccGetRecordService.getRecord({
        sdkAppId,
        sessionIds,
      });

      return {
        success: true,
        message: '同步请求已发送',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '同步录音记录失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 渲染自动外呼任务列表页面
   */
  @Get()
  @Render('auto-callout-tasks')
  async renderListPage(@Req() req: any): Promise<any> {
    return {
      session: req.session,
      path: '/auto-callout-tasks',
    };
  }

  /**
   * 渲染创建自动外呼任务页面
   */
  @Get('create')
  @Render('auto-callout-tasks-create')
  async renderCreatePage(@Req() req: any): Promise<any> {
    return {
      session: req.session,
      path: '/auto-callout-tasks/create',
    };
  }

  /**
   * 渲染重播任务页面
   */
  @Get('replay')
  @Render('auto-callout-tasks-replay')
  async renderReplayPage(@Req() req: any): Promise<any> {
    return {
      session: req.session,
      path: '/auto-callout-tasks/replay',
    };
  }

  /**
   * 查询自动外呼任务列表（API）
   */
  @Get('api')
  async getTaskList(@Query(ValidationPipe) queryDto: QueryAutoCalloutTaskDto): Promise<any> {
    try {
      const result = await this.autoCalloutTaskService.findAll(queryDto);
      
      // 获取包含统计信息的任务列表
      const tasksWithStats = await this.autoCalloutTaskService.getTasksWithStatistics(result.data);
      
      return {
        success: true,
        data: tasksWithStats,
        total: result.total,
        page: queryDto.page || 1,
        pageSize: queryDto.pageSize || 10,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '查询自动外呼任务列表失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 根据ID查询自动外呼任务（API）
   */
  @Get('api/:id')
  async getTaskById(@Param('id', ParseIntPipe) id: number): Promise<any> {
    try {
      const task = await this.autoCalloutTaskService.findOne(id);
      return {
        success: true,
        data: task,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '查询自动外呼任务失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 创建自动外呼任务（API）
   */
  @Post('api')
  async createTask(@Body(ValidationPipe) createDto: CreateAutoCalloutTaskDto): Promise<any> {
    try {
      const task = await this.autoCalloutTaskService.create(createDto);
      return {
        success: true,
        message: '创建自动外呼任务成功',
        data: task,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '创建自动外呼任务失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取任务的详情映射（包括手机号和姓名）（API）
   */
  @Get('api/:id/details-map')
  async getTaskDetailsMap(@Param('id', ParseIntPipe) id: number): Promise<any> {
    try {
      const detailsMap = await this.autoCalloutTaskService.getTaskDetailsMap(id);
      return {
        success: true,
        data: detailsMap,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '获取任务详情映射失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取任务的非接通号码列表（API）
   */
  @Get('api/:id/unconnected-callees')
  async getUnconnectedCallees(@Param('id', ParseIntPipe) id: number): Promise<any> {
    try {
      const result = await this.autoCalloutTaskService.getUnconnectedCallees(id);
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '获取非接通号码列表失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 批量获取多个任务的非接通号码列表（API）
   */
  @Post('api/unconnected-callees/batch')
  async getUnconnectedCalleesFromMultipleTasks(@Body('taskIds') taskIds: number[]): Promise<any> {
    try {
      if (!taskIds || !Array.isArray(taskIds) || taskIds.length === 0) {
        throw new HttpException(
          {
            success: false,
            message: '任务ID列表不能为空',
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      const result = await this.autoCalloutTaskService.getUnconnectedCalleesFromMultipleTasks(taskIds);
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '批量获取非接通号码列表失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 为没有子表数据的主表记录生成子表数据（API）
   */
  @Post('api/generate-missing-details')
  async generateMissingDetails(): Promise<any> {
    try {
      const result = await this.autoCalloutTaskService.generateMissingTaskDetails();
      return {
        success: true,
        message: '子表数据生成完成',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '生成子表数据失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 合并多个任务的统计数据（API）
   */
  @Post('api/merge-statistics')
  async getMergedStatistics(@Body('taskIds') taskIds: number[]): Promise<any> {
    try {
      if (!taskIds || !Array.isArray(taskIds) || taskIds.length === 0) {
        throw new HttpException(
          {
            success: false,
            message: '任务ID列表不能为空',
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      const result = await this.autoCalloutTaskService.getMergedTaskStatistics(taskIds);
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '合并任务统计数据失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 检查任务是否有子任务（API）
   */
  @Get('api/:id/has-child-tasks')
  async hasChildTasks(@Param('id', ParseIntPipe) id: number): Promise<any> {
    try {
      const hasChild = await this.autoCalloutTaskService.hasChildTasks(id);
      return {
        success: true,
        data: { hasChildTasks: hasChild },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '检查任务是否有子任务失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 暂停自动外呼任务（API）
   */
  @Post('api/:id/pause')
  async pauseTask(@Param('id', ParseIntPipe) id: number): Promise<any> {
    try {
      // 获取任务信息以获取TCCC的TaskId
      const task = await this.autoCalloutTaskService.findOne(id);
      const result = await this.tcccService.pauseAutoCalloutTask(task.taskId);
      return {
        success: true,
        message: '任务已暂停',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '暂停任务失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 恢复暂停的自动外呼任务（API）
   */
  @Post('api/:id/resume')
  async resumeTask(@Param('id', ParseIntPipe) id: number): Promise<any> {
    try {
      // 获取任务信息以获取TCCC的TaskId
      const task = await this.autoCalloutTaskService.findOne(id);
      const result = await this.tcccService.resumeAutoCalloutTask(task.taskId);
      return {
        success: true,
        message: '任务已恢复',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '恢复任务失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 停止自动外呼任务（API）
   */
  @Post('api/:id/stop')
  async stopTask(@Param('id', ParseIntPipe) id: number): Promise<any> {
    try {
      // 获取任务信息以获取TCCC的TaskId
      const task = await this.autoCalloutTaskService.findOne(id);
      const result = await this.tcccService.stopAutoCalloutTask(task.taskId);
      return {
        success: true,
        message: '任务已停止',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '停止任务失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取重播任务的完整溯源链路（API）
   */
  @Get('api/:id/replay-chain')
  async getReplayChain(@Param('id', ParseIntPipe) id: number): Promise<any> {
    try {
      const result = await this.autoCalloutTaskService.getTaskReplayChain(id);
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || '获取重播任务链路失败',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 渲染自动外呼任务详情页面
   * 注意：此路由必须放在最后，因为 :id 会匹配任何路径
   */
  @Get(':id')
  @Render('auto-callout-task-detail')
  async renderTaskDetailPage(@Param('id', ParseIntPipe) id: number, @Req() req: any): Promise<any> {
    return {
      session: req.session,
      path: '/auto-callout-tasks',
      taskId: id,
    };
  }
}


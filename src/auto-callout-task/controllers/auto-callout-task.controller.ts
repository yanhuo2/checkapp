import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  Req,
  HttpException,
  HttpStatus,
  Logger,
  ParseIntPipe,
} from '@nestjs/common';
import { AutoCalloutTaskService } from '../services/auto-callout-task.service';
import { TcccService } from '../../tccc/tccc.service';
import { CreateAutoCalloutTaskDto, QueryAutoCalloutTaskDto } from '../dto';
import { CreateAutoCalloutTaskRequest } from '../../tccc/interfaces/tccc.interfaces';

/**
 * 自动外呼任务控制器
 * 提供任务的创建、查询、删除等接口
 */
@Controller('auto-callout-tasks')
export class AutoCalloutTaskController {
  private readonly logger = new Logger(AutoCalloutTaskController.name);

  constructor(
    private readonly autoCalloutTaskService: AutoCalloutTaskService,
    private readonly tcccService: TcccService,
  ) {}

  /**
   * 创建自动外呼任务
   * 调用TCCC服务创建任务，并保存任务信息到数据库
   */
  @Post()
  async createTask(@Body() createTaskDto: CreateAutoCalloutTaskDto, @Req() req: any) {
    try {
      // 检查用户登录状态
      const userId = req.session?.userId;
      if (!userId) {
        throw new HttpException('用户未登录', HttpStatus.UNAUTHORIZED);
      }

      const { callees, callers, ivrId, aiAgentId, ...restParams } = createTaskDto;

      // 参数验证
      if (!callees || callees.length === 0) {
        throw new HttpException('被叫号码列表不能为空', HttpStatus.BAD_REQUEST);
      }

      if (!callers || callers.length === 0) {
        throw new HttpException('主叫号码列表不能为空', HttpStatus.BAD_REQUEST);
      }

      if (!ivrId && !aiAgentId) {
        throw new HttpException('IvrId 或 AIAgentId 必须提供其中一个', HttpStatus.BAD_REQUEST);
      }

      // 构造TCCC请求参数
      const tcccRequest: Omit<CreateAutoCalloutTaskRequest, 'SdkAppId'> = {
        Callees: callees,
        Callers: callers,
        IvrId: ivrId,
        AIAgentId: aiAgentId,
        Name: restParams.name,
        Description: restParams.description,
        NotBefore: restParams.notBefore || Math.floor(Date.now() / 1000),
        NotAfter: restParams.notAfter,
        Tries: restParams.tries || 1,
        Variables: restParams.variables,
        UUI: restParams.uui,
        CalleeAttributes: restParams.calleeAttributes,
        TimeZone: restParams.timeZone,
        AvailableTime: restParams.availableTime,
      };

      this.logger.log(`用户 ${userId} 开始创建自动外呼任务: ${restParams.name}`);

      // 调用TCCC服务创建任务
      const tcccResponse = await this.tcccService.createAutoCalloutTask(tcccRequest);

      // 保存任务到数据库
      const savedTask = await this.autoCalloutTaskService.saveTask(
        createTaskDto,
        tcccResponse,
        userId,
      );

      this.logger.log(`自动外呼任务创建成功，任务ID: ${savedTask.id}, TCCC任务ID: ${tcccResponse.TaskId}`);

      return {
        success: true,
        message: '自动外呼任务创建成功',
        data: {
          taskId: savedTask.id,
          tcccTaskId: tcccResponse.TaskId,
          taskName: savedTask.taskName,
          createdAt: savedTask.createdAt,
        },
        tcccResponse,
      };
    } catch (error) {
      this.logger.error(`创建自动外呼任务失败: ${error.message}`, error.stack);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          success: false,
          message: error.message || '创建自动外呼任务失败',
          code: error.code || 'INTERNAL_ERROR',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 查询任务列表（分页）
   */
  @Get()
  async getTasks(@Query() queryDto: QueryAutoCalloutTaskDto, @Req() req: any) {
    try {
      // 检查用户登录状态
      const userId = req.session?.userId;
      if (!userId) {
        throw new HttpException('用户未登录', HttpStatus.UNAUTHORIZED);
      }

      // 如果没有指定创建人，则只查询当前用户的任务
      if (!queryDto.createdBy) {
        queryDto.createdBy = userId;
      }

      const result = await this.autoCalloutTaskService.findTasksWithPagination(queryDto);

      return {
        success: true,
        message: '查询任务列表成功',
        ...result,
      };
    } catch (error) {
      this.logger.error(`查询任务列表失败: ${error.message}`, error.stack);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          success: false,
          message: error.message || '查询任务列表失败',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 根据ID查询单个任务
   */
  @Get(':id')
  async getTaskById(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    try {
      // 检查用户登录状态
      const userId = req.session?.userId;
      if (!userId) {
        throw new HttpException('用户未登录', HttpStatus.UNAUTHORIZED);
      }

      const task = await this.autoCalloutTaskService.findTaskById(id);

      // 检查任务所有权
      if (task.createdBy !== userId) {
        throw new HttpException('无权访问该任务', HttpStatus.FORBIDDEN);
      }

      return {
        success: true,
        message: '查询任务成功',
        data: task,
      };
    } catch (error) {
      this.logger.error(`查询任务失败: ${error.message}`, error.stack);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          success: false,
          message: error.message || '查询任务失败',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 删除任务
   */
  @Delete(':id')
  async deleteTask(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    try {
      // 检查用户登录状态
      const userId = req.session?.userId;
      if (!userId) {
        throw new HttpException('用户未登录', HttpStatus.UNAUTHORIZED);
      }

      const task = await this.autoCalloutTaskService.findTaskById(id);

      // 检查任务所有权
      if (task.createdBy !== userId) {
        throw new HttpException('无权删除该任务', HttpStatus.FORBIDDEN);
      }

      await this.autoCalloutTaskService.deleteTask(id);

      return {
        success: true,
        message: '删除任务成功',
      };
    } catch (error) {
      this.logger.error(`删除任务失败: ${error.message}`, error.stack);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          success: false,
          message: error.message || '删除任务失败',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取当前用户的任务统计
   */
  @Get('stats/summary')
  async getTaskStats(@Req() req: any) {
    try {
      // 检查用户登录状态
      const userId = req.session?.userId;
      if (!userId) {
        throw new HttpException('用户未登录', HttpStatus.UNAUTHORIZED);
      }

      const stats = await this.autoCalloutTaskService.getTaskStatsByUser(userId);

      return {
        success: true,
        message: '获取任务统计成功',
        data: stats,
      };
    } catch (error) {
      this.logger.error(`获取任务统计失败: ${error.message}`, error.stack);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          success: false,
          message: error.message || '获取任务统计失败',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}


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

/**
 * 自动外呼任务控制器
 * 提供自动外呼任务的创建和查询功能
 */
@Controller('auto-callout-tasks')
export class AutoCalloutTaskController {
  constructor(private readonly autoCalloutTaskService: AutoCalloutTaskService) {}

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
   * 创建自动外呼任务
   */
  @Post('api')
  async create(@Body(ValidationPipe) createDto: CreateAutoCalloutTaskDto): Promise<any> {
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
   * 查询自动外呼任务列表
   */
  @Get('api')
  async findAll(@Query(ValidationPipe) queryDto: QueryAutoCalloutTaskDto): Promise<any> {
    try {
      const result = await this.autoCalloutTaskService.findAll(queryDto);
      return {
        success: true,
        data: result.data,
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
   * 根据ID查询自动外呼任务
   */
  @Get('api/:id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<any> {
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
}


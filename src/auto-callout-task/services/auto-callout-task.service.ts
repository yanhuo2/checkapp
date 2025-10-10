import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { AutoCalloutTask } from '../entities/auto-callout-task.entity';
import { CreateAutoCalloutTaskDto, QueryAutoCalloutTaskDto } from '../dto';

/**
 * 自动外呼任务服务
 * 提供任务的增删改查等业务逻辑
 */
@Injectable()
export class AutoCalloutTaskService {
  private readonly logger = new Logger(AutoCalloutTaskService.name);

  constructor(
    @InjectRepository(AutoCalloutTask)
    private readonly autoCalloutTaskRepository: Repository<AutoCalloutTask>,
  ) {}

  /**
   * 保存自动外呼任务
   * 在调用TCCC接口创建任务成功后保存任务信息
   */
  async saveTask(
    createTaskDto: CreateAutoCalloutTaskDto,
    tcccResponse: any,
    userId: number,
  ): Promise<AutoCalloutTask> {
    try {
      const task = this.autoCalloutTaskRepository.create({
        tcccTaskId: tcccResponse.TaskId,
        taskName: createTaskDto.name,
        taskDescription: createTaskDto.description,
        callees: createTaskDto.callees,
        callers: createTaskDto.callers,
        aiAgentId: createTaskDto.aiAgentId,
        ivrId: createTaskDto.ivrId,
        tries: createTaskDto.tries,
        notBefore: createTaskDto.notBefore,
        notAfter: createTaskDto.notAfter,
        timeZone: createTaskDto.timeZone || 'Asia/Shanghai',
        calleeAttributes: createTaskDto.calleeAttributes,
        variables: createTaskDto.variables,
        uui: createTaskDto.uui,
        availableTime: createTaskDto.availableTime,
        createdBy: userId,
        status: 'created',
        tcccResponse: tcccResponse,
      });

      const savedTask = await this.autoCalloutTaskRepository.save(task);
      this.logger.log(`自动外呼任务已保存，ID: ${savedTask.id}, TCCC任务ID: ${savedTask.tcccTaskId}`);

      return savedTask;
    } catch (error) {
      this.logger.error(`保存自动外呼任务失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 查询任务列表（分页）
   */
  async findTasksWithPagination(queryDto: QueryAutoCalloutTaskDto): Promise<{
    data: AutoCalloutTask[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    try {
      const { page = 1, pageSize = 10, taskName, status, createdBy } = queryDto;

      const queryBuilder = this.autoCalloutTaskRepository.createQueryBuilder('task');

      // 条件筛选
      if (taskName) {
        queryBuilder.andWhere('task.task_name LIKE :taskName', { taskName: `%${taskName}%` });
      }

      if (status) {
        queryBuilder.andWhere('task.status = :status', { status });
      }

      if (createdBy) {
        queryBuilder.andWhere('task.created_by = :createdBy', { createdBy });
      }

      // 排序：最新创建的在前
      queryBuilder.orderBy('task.created_at', 'DESC');

      // 分页
      const skip = (page - 1) * pageSize;
      queryBuilder.skip(skip).take(pageSize);

      // 执行查询
      const [data, total] = await queryBuilder.getManyAndCount();

      const totalPages = Math.ceil(total / pageSize);

      this.logger.log(`查询任务列表成功，共 ${total} 条记录，当前第 ${page} 页`);

      return {
        data,
        total,
        page,
        pageSize,
        totalPages,
      };
    } catch (error) {
      this.logger.error(`查询任务列表失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 根据ID查询单个任务
   */
  async findTaskById(id: number): Promise<AutoCalloutTask> {
    try {
      const task = await this.autoCalloutTaskRepository.findOne({
        where: { id },
      });

      if (!task) {
        throw new NotFoundException(`任务ID ${id} 不存在`);
      }

      return task;
    } catch (error) {
      this.logger.error(`查询任务失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 根据TCCC任务ID查询任务
   */
  async findTaskByTcccTaskId(tcccTaskId: number): Promise<AutoCalloutTask> {
    try {
      const task = await this.autoCalloutTaskRepository.findOne({
        where: { tcccTaskId },
      });

      if (!task) {
        throw new NotFoundException(`TCCC任务ID ${tcccTaskId} 不存在`);
      }

      return task;
    } catch (error) {
      this.logger.error(`查询任务失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 更新任务状态
   */
  async updateTaskStatus(id: number, status: string): Promise<AutoCalloutTask> {
    try {
      const task = await this.findTaskById(id);
      task.status = status;
      
      const updatedTask = await this.autoCalloutTaskRepository.save(task);
      this.logger.log(`任务 ${id} 状态已更新为: ${status}`);

      return updatedTask;
    } catch (error) {
      this.logger.error(`更新任务状态失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 删除任务
   */
  async deleteTask(id: number): Promise<void> {
    try {
      const task = await this.findTaskById(id);
      await this.autoCalloutTaskRepository.remove(task);
      this.logger.log(`任务 ${id} 已删除`);
    } catch (error) {
      this.logger.error(`删除任务失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取用户创建的任务统计
   */
  async getTaskStatsByUser(userId: number): Promise<{
    total: number;
    byStatus: { status: string; count: number }[];
  }> {
    try {
      // 获取总数
      const total = await this.autoCalloutTaskRepository.count({
        where: { createdBy: userId },
      });

      // 按状态统计
      const statusStats = await this.autoCalloutTaskRepository
        .createQueryBuilder('task')
        .select('task.status', 'status')
        .addSelect('COUNT(*)', 'count')
        .where('task.created_by = :userId', { userId })
        .groupBy('task.status')
        .getRawMany();

      return {
        total,
        byStatus: statusStats.map(stat => ({
          status: stat.status,
          count: parseInt(stat.count, 10),
        })),
      };
    } catch (error) {
      this.logger.error(`获取任务统计失败: ${error.message}`, error.stack);
      throw error;
    }
  }
}


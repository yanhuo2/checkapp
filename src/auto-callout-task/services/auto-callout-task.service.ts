import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AutoCalloutTask } from '../entities/auto-callout-task.entity';
import { CreateAutoCalloutTaskDto, QueryAutoCalloutTaskDto } from '../dto';
import { TcccService } from '../../tccc/tccc.service';
import { AiAgentConfigService } from '../../ai-agent-config/ai-agent-config.service';

/**
 * 自动外呼任务服务
 * 负责管理自动外呼任务的创建和查询
 */
@Injectable()
export class AutoCalloutTaskService {
  private readonly logger = new Logger(AutoCalloutTaskService.name);

  constructor(
    @InjectRepository(AutoCalloutTask)
    private readonly autoCalloutTaskRepository: Repository<AutoCalloutTask>,
    private readonly tcccService: TcccService,
    private readonly aiAgentConfigService: AiAgentConfigService,
  ) {}

  /**
   * 创建自动外呼任务
   * 调用TCCC服务创建任务，并将结果保存到数据库
   */
  async create(createDto: CreateAutoCalloutTaskDto): Promise<AutoCalloutTask> {
    try {
      this.logger.log('开始创建自动外呼任务');

      // 验证至少有一个IvrId或AIAgentId
      if (!createDto.ivrId && !createDto.aiAgentId) {
        throw new BadRequestException('必须提供IvrId或AIAgentId');
      }

      // 设置默认值
      const notBefore = createDto.notBefore || Math.floor(Date.now() / 1000);
      const tries = createDto.tries || 1;

      // 如果提供了aiAgentId但没有任务名称，获取智能体配置名称
      let taskName = createDto.name;
      if (createDto.aiAgentId && !taskName) {
        try {
          const aiAgentConfig = await this.aiAgentConfigService.findByAiAgentId(createDto.aiAgentId);
          if (aiAgentConfig) {
            taskName = `${aiAgentConfig.name}_${Date.now()}`;
          } else {
            taskName = `自动外呼任务_${Date.now()}`;
          }
        } catch (error) {
          this.logger.warn(`获取AI智能体配置失败: ${error.message}`);
          taskName = `自动外呼任务_${Date.now()}`;
        }
      } else if (!taskName) {
        taskName = `自动外呼任务_${Date.now()}`;
      }

      // 构造TCCC请求参数（移除时区字段）
      const tcccRequest: any = {
        NotBefore: notBefore,
        Callees: createDto.callees,
        Callers: createDto.callers,
        Tries: tries,
      };

      // 添加可选参数
      if (createDto.ivrId) {
        tcccRequest.IvrId = createDto.ivrId;
      }
      if (createDto.aiAgentId) {
        tcccRequest.AIAgentId = createDto.aiAgentId;
      }
      if (taskName) {
        tcccRequest.Name = taskName;
      }
      if (createDto.description) {
        tcccRequest.Description = createDto.description;
      }
      if (createDto.notAfter) {
        tcccRequest.NotAfter = createDto.notAfter;
      }
      if (createDto.variables && createDto.variables.length > 0) {
        tcccRequest.Variables = createDto.variables;
      }
      if (createDto.uui) {
        tcccRequest.UUI = createDto.uui;
      }
      if (createDto.calleeAttributes && createDto.calleeAttributes.length > 0) {
        tcccRequest.CalleeAttributes = createDto.calleeAttributes;
      }
      if (createDto.availableTime && createDto.availableTime.length > 0) {
        tcccRequest.AvailableTime = createDto.availableTime;
      }

      this.logger.debug(`TCCC请求参数: ${JSON.stringify(tcccRequest, null, 2)}`);

      // 调用TCCC服务创建任务
      const tcccResponse = await this.tcccService.createAutoCalloutTask(tcccRequest);

      this.logger.log(`TCCC任务创建成功，TaskId: ${tcccResponse.TaskId}`);

      // 保存任务信息到数据库
      const task = this.autoCalloutTaskRepository.create({
        taskId: tcccResponse.TaskId,
        name: taskName,
        description: createDto.description,
        callCount: createDto.callees.length,
        aiAgentId: createDto.aiAgentId,
        ivrId: createDto.ivrId,
        callees: JSON.stringify(createDto.callees),
        callers: JSON.stringify(createDto.callers),
        notBefore: notBefore,
        notAfter: createDto.notAfter,
        tries: tries,
        variables: createDto.variables ? JSON.stringify(createDto.variables) : null,
        uui: createDto.uui,
        calleeAttributes: createDto.calleeAttributes ? JSON.stringify(createDto.calleeAttributes) : null,
        availableTime: createDto.availableTime ? JSON.stringify(createDto.availableTime) : null,
        requestParams: JSON.stringify(tcccRequest),
        responseParams: JSON.stringify(tcccResponse),
        requestId: tcccResponse.RequestId,
      });

      const savedTask = await this.autoCalloutTaskRepository.save(task);

      this.logger.log(`自动外呼任务保存成功，ID: ${savedTask.id}`);

      return savedTask;
    } catch (error) {
      this.logger.error(`创建自动外呼任务失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 查询自动外呼任务列表
   */
  async findAll(queryDto: QueryAutoCalloutTaskDto): Promise<{ data: AutoCalloutTask[]; total: number }> {
    const { name, taskId, aiAgentId, page = 1, pageSize = 10 } = queryDto;

    const queryBuilder = this.autoCalloutTaskRepository.createQueryBuilder('task');

    // 条件查询
    if (name) {
      queryBuilder.andWhere('task.name LIKE :name', { name: `%${name}%` });
    }

    if (taskId) {
      queryBuilder.andWhere('task.taskId = :taskId', { taskId });
    }

    if (aiAgentId) {
      queryBuilder.andWhere('task.aiAgentId = :aiAgentId', { aiAgentId });
    }

    // 排序
    queryBuilder.orderBy('task.createdAt', 'DESC');

    // 分页
    const skip = (page - 1) * pageSize;
    queryBuilder.skip(skip).take(pageSize);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total };
  }

  /**
   * 根据ID查询自动外呼任务
   */
  async findOne(id: number): Promise<AutoCalloutTask> {
    const task = await this.autoCalloutTaskRepository.findOne({ where: { id } });

    if (!task) {
      throw new NotFoundException(`自动外呼任务ID ${id} 不存在`);
    }

    return task;
  }

  /**
   * 根据TCCC任务ID查询
   */
  async findByTaskId(taskId: number): Promise<AutoCalloutTask | null> {
    return await this.autoCalloutTaskRepository.findOne({ where: { taskId } });
  }
}


import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { AutoCalloutTask } from '../entities/auto-callout-task.entity';
import { AutoCalloutTaskDetail } from '../entities/auto-callout-task-detail.entity';
import { CreateAutoCalloutTaskDto, QueryAutoCalloutTaskDto } from '../dto';
import { TcccService } from '../../tccc/tccc.service';
import { AiAgentConfigService } from '../../ai-agent-config/ai-agent-config.service';

interface TaskStatisticsInfo {
  total: number;
  initial: number;
  connected: number;
  notConnected: number;
  calling: number;
  retry: number;
  connectRate: string;
}

interface FilteredStatisticsInfo {
  totalPhones: number;
  connected: number;
  notConnected: number;
  connectRate: string;
  isSupplemental?: boolean; // 标识是否为补充数据（新增号码）
  sourceType?: 'inherited' | 'supplemental'; // 来源类型：继承或补充
}

interface ReplayChainTaskInfo {
  id: number;
  taskId: number;
  name: string;
  createdAt: Date;
  sourceTaskIds: number[];
  statistics: TaskStatisticsInfo;
  filteredStatistics: FilteredStatisticsInfo;
  callOrder: number;
  isCurrent: boolean;
}

interface ReplayChainPathInfo {
  pathId: string;
  tasks: ReplayChainTaskInfo[];
}

interface ReplayChainResultInfo {
  currentTaskId: number;
  currentTaskName: string;
  paths: ReplayChainPathInfo[];
  totalPaths: number;
  totalTasks: number;
}

interface ReplayNodeInfo {
  id: number;
  entity: AutoCalloutTask;
  statistics: TaskStatisticsInfo;
  parents: number[];
  children: number[];
}

type AutoCalloutTaskWithRelations = AutoCalloutTask & {
  hasChildTasks: boolean;
};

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
    @InjectRepository(AutoCalloutTaskDetail)
    private readonly autoCalloutTaskDetailRepository: Repository<AutoCalloutTaskDetail>,
    private readonly tcccService: TcccService,
    private readonly aiAgentConfigService: AiAgentConfigService,
  ) {}

  /**
   * 创建自动外呼任务
   * 调用TCCC服务创建任务，并将结果保存到数据库
   * 使用事务确保数据一致性
   */
  async create(createDto: CreateAutoCalloutTaskDto): Promise<AutoCalloutTask> {
    // 使用事务确保操作的原子性
    return await this.autoCalloutTaskRepository.manager.transaction(async (transactionalEntityManager) => {
      try {
        this.logger.log('开始创建自动外呼任务（事务）');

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

        // 在事务中创建临时任务记录以获取数据库ID
        const tempTask = transactionalEntityManager.create(AutoCalloutTask, {
          taskId: 0, // 临时值，稍后更新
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
          sourceTaskIds: createDto.sourceTaskIds ? JSON.stringify(createDto.sourceTaskIds) : null,
          importSource: createDto.importSource || 'excel',
        });

        const savedTempTask = await transactionalEntityManager.save(AutoCalloutTask, tempTask);
        this.logger.log(`临时任务记录已创建（事务内），数据库ID: ${savedTempTask.id}`);

        // 使用数据库ID和特定标识作为UUI
        const uui = 'auto_task_'+ savedTempTask.id.toString();
        // 构造TCCC请求参数，使用数据库ID作为UUI
        const tcccRequest: any = {
          NotBefore: notBefore,
          Callees: createDto.callees,
          Callers: createDto.callers,
          Tries: tries,
          UUI: uui, 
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
        if (createDto.calleeAttributes && createDto.calleeAttributes.length > 0) {
          tcccRequest.CalleeAttributes = createDto.calleeAttributes;
        }
        if (createDto.availableTime && createDto.availableTime.length > 0) {
          tcccRequest.AvailableTime = createDto.availableTime;
        }

        this.logger.debug(`TCCC请求参数 (UUI=${savedTempTask.id}): ${JSON.stringify(tcccRequest, null, 2)}`);

        // 调用TCCC服务创建任务（如果失败，事务会自动回滚）
        const tcccResponse = await this.tcccService.createAutoCalloutTask(tcccRequest);

        this.logger.log(`TCCC任务创建成功，TaskId: ${tcccResponse.TaskId}, UUI: ${savedTempTask.id}`);

        // 在事务中更新任务记录，添加TCCC返回的信息
        savedTempTask.taskId = tcccResponse.TaskId;
        savedTempTask.uui = uui;
        savedTempTask.requestParams = JSON.stringify(tcccRequest);
        savedTempTask.responseParams = JSON.stringify(tcccResponse);
        savedTempTask.requestId = tcccResponse.RequestId;

        const savedTask = await transactionalEntityManager.save(AutoCalloutTask, savedTempTask);

        this.logger.log(`自动外呼任务更新成功（事务内），数据库ID: ${savedTask.id}, TCCC TaskId: ${savedTask.taskId}`);

        // 在事务中保存详情子表数据
        await this.saveTaskDetailsInTransaction(transactionalEntityManager, savedTask.id, createDto.calleeAttributes);

        this.logger.log(`事务提交成功，任务创建完成`);
        return savedTask;
      } catch (error) {
        this.logger.error(`创建自动外呼任务失败，事务将回滚: ${error.message}`, error.stack);
        // 事务会自动回滚，不需要手动处理
        throw error;
      }
    });
  }

  /**
   * 查询自动外呼任务列表
   */
  async findAll(queryDto: QueryAutoCalloutTaskDto): Promise<{ data: AutoCalloutTaskWithRelations[]; total: number }> {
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
    const dataWithRelations = await this.appendChildTaskFlag(data);
    return { data: dataWithRelations, total };
  }

  /**
   * 获取任务的统计信息
   * @param taskId - 腾讯云任务ID
   * @returns 统计信息对象
   */
  async getTaskStatistics(taskId: number): Promise<{
    total: number;
    initial: number;
    connected: number;
    notConnected: number;
    calling: number;
    retry: number;
    connectRate: string;
    taskState: number; // 任务状态：0-初始 1-运行中 2-已完成 3-结束中 4-已终止 5-已暂停
  }> {
    try {
      // 从腾讯API获取任务详情
      const tcccTaskDetail = await this.tcccService.describeAutoCalloutTask(taskId);

      // 统计各状态数量
      const stats = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
      tcccTaskDetail.Callees.forEach(callee => {
        stats[callee.State] = (stats[callee.State] || 0) + 1;
      });

      const total = tcccTaskDetail.Callees.length;
      const connected = stats[1]; // 已接听
      const notConnected = stats[2]; // 未接听
      const connectRate = total > 0 ? ((connected / total) * 100).toFixed(2) : '0.00';

      return {
        total,
        initial: stats[0], // 初始
        connected, // 已接听
        notConnected, // 未接听
        calling: stats[3], // 呼叫中
        retry: stats[4], // 待重试
        connectRate,
        taskState: tcccTaskDetail.State, // 任务状态
      };
    } catch (error) {
      this.logger.error(`获取任务 ${taskId} 统计信息失败: ${error.message}`);
      // 如果获取失败，返回空统计信息
      return {
        total: 0,
        initial: 0,
        connected: 0,
        notConnected: 0,
        calling: 0,
        retry: 0,
        connectRate: '0.00',
        taskState: -1, // 未知状态
      };
    }
  }

  /**
   * 批量获取多个任务的统计信息
   * @param tasks - 任务列表
   * @returns 包含统计信息的任务列表
   */
  async getTasksWithStatistics(tasks: AutoCalloutTask[]): Promise<Array<AutoCalloutTask & { statistics?: any }>> {
    const tasksWithStats = await Promise.all(
      tasks.map(async (task) => {
        try {
          const statistics = await this.getTaskStatistics(task.taskId);
          return { ...task, statistics };
        } catch (error) {
          this.logger.warn(`获取任务 ${task.taskId} 统计信息失败: ${error.message}`);
          return { 
            ...task, 
            statistics: {
              total: 0,
              initial: 0,
              connected: 0,
              notConnected: 0,
              calling: 0,
              retry: 0,
              connectRate: '0.00',
              taskState: -1, // 未知状态
            }
          };
        }
      })
    );

    return tasksWithStats;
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

  /**
   * 检查任务是否有子任务（即是否有其他任务基于这个任务创建）
   * @param taskId - 任务ID
   * @returns 是否有子任务
   */
  /**
   * 为任务列表附加子任务标记
   * @param tasks 任务列表
   * @returns 带有子任务标记的任务列表
   */
  private async appendChildTaskFlag(tasks: AutoCalloutTask[]): Promise<AutoCalloutTaskWithRelations[]> {
    if (!tasks || tasks.length === 0) {
      return [];
    }
    const results: AutoCalloutTaskWithRelations[] = [];
    for (const task of tasks) {
      const hasChild = await this.hasChildTasks(task.id);
      const taskWithFlag = task as AutoCalloutTaskWithRelations;
      taskWithFlag.hasChildTasks = hasChild;
      results.push(taskWithFlag);
    }
    return results;
  }

  async hasChildTasks(taskId: number): Promise<boolean> {
    try {
      // 使用数据库查询查找包含该任务ID作为来源任务的所有任务
      const tasks = await this.autoCalloutTaskRepository
        .createQueryBuilder('task')
        .where('task.sourceTaskIds IS NOT NULL')
        .andWhere('task.sourceTaskIds LIKE :taskId', { taskId: `%${taskId}%` })
        .getMany();

      for (const task of tasks) {
        if (task.sourceTaskIds) {
          try {
            const sourceTaskIds: number[] = JSON.parse(task.sourceTaskIds);
            if (sourceTaskIds.includes(taskId)) {
              return true;
            }
          } catch (error) {
            // 忽略解析错误
          }
        }
      }
      return false;
    } catch (error) {
      this.logger.error(`检查任务 ${taskId} 是否有子任务失败: ${error.message}`);
      return false;
    }
  }

  /**
   * 获取任务的详情数据（包括手机号和姓名映射）
   * @param id - 任务主键ID
   * @returns 手机号和姓名的映射对象
   */
  async getTaskDetailsMap(id: number): Promise<Record<string, { name: string; attributes: any }>> {
    // 查询任务详情
    const details = await this.autoCalloutTaskDetailRepository.find({
      where: { taskId: id },
    });

    // 构建映射对象
    const detailsMap: Record<string, { name: string; attributes: any }> = {};

    for (const detail of details) {
      // 处理可能的多种号码格式（0086开头、+86开头等）
      const phones = this.generatePhoneVariants(detail.phone);
      
      const info = {
        name: detail.name || '未知',
        attributes: detail.attributes ? JSON.parse(detail.attributes) : null,
      };

      // 为所有可能的号码格式都建立映射
      for (const phone of phones) {
        detailsMap[phone] = info;
      }
    }

    return detailsMap;
  }

  /**
   * 生成手机号的各种可能格式
   * 因为TCCC返回的号码可能包含0086前缀
   * @param phone - 原始手机号
   * @returns 手机号的各种格式数组
   */
  private generatePhoneVariants(phone: string): string[] {
    if (!phone) return [];

    const variants = [phone]; // 原始格式

    // 移除所有空格和短横线
    const cleaned = phone.replace(/[\s\-]/g, '');
    if (cleaned !== phone) {
      variants.push(cleaned);
    }

    // 尝试移除各种国际前缀
    const withoutPrefix = cleaned
      .replace(/^(0086|\+86|86)/, '')
      .replace(/^0+/, ''); // 移除前导0

    if (withoutPrefix && withoutPrefix !== cleaned) {
      variants.push(withoutPrefix);
    }

    // 添加带0086前缀的格式
    if (!cleaned.startsWith('0086') && !cleaned.startsWith('+86')) {
      variants.push(`0086${withoutPrefix}`);
      variants.push(`+86${withoutPrefix}`);
      variants.push(`86${withoutPrefix}`);
    }

    return [...new Set(variants)]; // 去重
  }

  /**
   * 在事务中保存任务详情到子表
   */
  private async saveTaskDetailsInTransaction(
    transactionalEntityManager: EntityManager,
    taskId: number,
    calleeAttributes: any[]
  ): Promise<void> {
    if (!calleeAttributes || calleeAttributes.length === 0) {
      this.logger.log('没有calleeAttributes数据，跳过详情保存');
      return;
    }

    const details: AutoCalloutTaskDetail[] = [];

    for (const attr of calleeAttributes) {
      const phone = attr.Callee;
      if (!phone) {
        this.logger.warn('跳过没有Callee的数据项');
        continue;
      }

      // 提取姓名和其他属性
      const { name, otherAttributes } = this.extractAttributes(attr.Variables || []);

      const detail = transactionalEntityManager.create(AutoCalloutTaskDetail, {
        taskId: taskId,
        phone: phone,
        name: name,
        attributes: otherAttributes.length > 0 ? JSON.stringify(otherAttributes) : null,
      });

      details.push(detail);
    }

    if (details.length > 0) {
      await transactionalEntityManager.save(AutoCalloutTaskDetail, details);
      this.logger.log(`成功保存 ${details.length} 条任务详情记录（事务内）`);
    }
  }

  /**
   * 保存任务详情到子表（非事务版本，用于兼容旧代码）
   */
  private async saveTaskDetails(taskId: number, calleeAttributes: any[]): Promise<void> {
    if (!calleeAttributes || calleeAttributes.length === 0) {
      this.logger.log('没有calleeAttributes数据，跳过详情保存');
      return;
    }

    try {
      const details: AutoCalloutTaskDetail[] = [];

      for (const attr of calleeAttributes) {
        const phone = attr.Callee;
        if (!phone) {
          this.logger.warn('跳过没有Callee的数据项');
          continue;
        }

        // 提取姓名和其他属性
        const { name, otherAttributes } = this.extractAttributes(attr.Variables || []);

        const detail = this.autoCalloutTaskDetailRepository.create({
          taskId: taskId,
          phone: phone,
          name: name,
          attributes: otherAttributes.length > 0 ? JSON.stringify(otherAttributes) : null,
        });

        details.push(detail);
      }

      if (details.length > 0) {
        await this.autoCalloutTaskDetailRepository.save(details);
        this.logger.log(`成功保存 ${details.length} 条任务详情记录`);
      }
    } catch (error) {
      this.logger.error(`保存任务详情失败: ${error.message}`, error.stack);
      // 不抛出异常，避免影响主任务创建
    }
  }

  /**
   * 从Variables中提取姓名和其他属性
   * @param variables - 变量数组 [{ Key: string, Value: string }]
   * @returns { name: string, otherAttributes: any[] }
   */
  private extractAttributes(variables: any[]): { name: string; otherAttributes: any[] } {
    let name: string = null;
    const otherAttributes: any[] = [];

    for (const variable of variables) {
      const key = variable.Key;
      const value = variable.Value;

      if (!key) {
        continue;
      }

      // 判断是否是姓名字段
      if (this.isNameField(key)) {
        name = value;
      } else if (!this.isPhoneField(key)) {
        // 不是电话字段，保存到其他属性中
        otherAttributes.push(variable);
      }
      // 电话字段已经在Callee中，不重复保存
    }

    return { name, otherAttributes };
  }

  /**
   * 判断字段名是否是姓名字段
   * @param fieldName - 字段名
   * @returns boolean
   */
  private isNameField(fieldName: string): boolean {
    if (!fieldName || typeof fieldName !== 'string') {
      return false;
    }

    const name = fieldName.trim();
    const lowerName = name.toLowerCase();

    // 精确匹配
    const exactMatches = ['姓名', '名字', '客户姓名', '联系人', 'name', 'username', 'fullname', 'contact_name'];

    if (exactMatches.some((match) => lowerName === match.toLowerCase())) {
      return true;
    }

    // 包含匹配（中文）
    const chineseIncludes = ['姓名', '名字'];
    if (chineseIncludes.some((keyword) => name.includes(keyword))) {
      return true;
    }

    // 包含匹配（英文，忽略大小写）
    const englishIncludes = ['name'];
    if (englishIncludes.some((keyword) => lowerName.includes(keyword) && !lowerName.includes('filename'))) {
      return true;
    }

    return false;
  }

  /**
   * 标准化电话号码格式
   * 移除国家代码前缀（0086、+86、86）
   * @param phone - 原始电话号码
   * @returns 标准化后的电话号码
   */
  private normalizePhoneNumber(phone: string): string {
    if (!phone) return '';
    
    // 移除所有空格、横线等分隔符
    let normalized = phone.replace(/[\s\-()]/g, '');
    
    // 移除国家代码前缀
    if (normalized.startsWith('0086')) {
      normalized = normalized.substring(4);
    } else if (normalized.startsWith('+86')) {
      normalized = normalized.substring(3);
    } else if (normalized.startsWith('86') && normalized.length > 11) {
      // 只有当号码长度超过11位时才移除86前缀（避免误移除以86开头的号码）
      normalized = normalized.substring(2);
    }
    
    return normalized;
  }

  /**
   * 判断字段名是否是电话号码字段
   * 参考前端 isPhoneColumn 方法的逻辑
   * @param fieldName - 字段名
   * @returns boolean
   */
  private isPhoneField(fieldName: string): boolean {
    if (!fieldName || typeof fieldName !== 'string') {
      return false;
    }

    const name = fieldName.trim();
    const lowerName = name.toLowerCase();

    // 精确匹配
    const exactMatches = [
      '被叫号码',
      '联系电话',
      '电话',
      '号码',
      '手机号',
      '手机',
      '移动电话',
      '联系方式',
      'phone',
      'mobile',
      'tel',
      'telephone',
      'contact',
      'cellphone',
      'cell',
    ];

    if (exactMatches.some((match) => lowerName === match.toLowerCase())) {
      return true;
    }

    // 包含匹配（中文）
    const chineseIncludes = ['电话', '号码', '手机'];
    if (chineseIncludes.some((keyword) => name.includes(keyword))) {
      return true;
    }

    // 包含匹配（英文，忽略大小写）
    const englishIncludes = ['phone', 'mobile', 'tel', 'contact', 'cell'];
    if (englishIncludes.some((keyword) => lowerName.includes(keyword))) {
      return true;
    }

    return false;
  }

  /**
   * 获取任务的非接通号码列表（从腾讯API）
   * @param taskId - 任务ID
   * @returns 非接通号码列表（包含姓名和其他属性）
   */
  async getUnconnectedCallees(taskId: number): Promise<{
    taskId: number;
    taskName: string;
    aiAgentId: number;
    callees: Array<{
      phone: string;
      name: string;
      state: number;
      stateText: string;
      attributes: any;
    }>;
  }> {
    try {
      this.logger.log(`获取任务 ${taskId} 的非接通号码列表`);

      // 获取本地任务信息（包含详情）
      const task = await this.autoCalloutTaskRepository.findOne({ 
        where: { id: taskId },
        relations: ['details']
      });
      if (!task) {
        throw new NotFoundException(`任务ID ${taskId} 不存在`);
      }

      // 从腾讯API获取任务详情
      const tcccTaskDetail = await this.tcccService.describeAutoCalloutTask(task.taskId);

      // 状态文本映射
      const stateMap: Record<number, string> = {
        0: '初始',
        1: '已接听',
        2: '未接听',
        3: '呼叫中',
        4: '待重试',
      };

      // 过滤非接通状态的号码（0: 初始, 2: 未接听, 4: 待重试）
      const unconnectedStates = [0, 2, 4];
      const unconnectedCallees = (tcccTaskDetail.Callees || [])
        .filter((callee: any) => unconnectedStates.includes(callee.State))
        .map((callee: any) => {
          // 标准化号码格式（移除0086前缀）
          const normalizedPhone = this.normalizePhoneNumber(callee.Callee);
          
          // 从本地数据库查找该号码的详细信息
          const detail = task.details?.find((d) => {
            const dbPhone = this.normalizePhoneNumber(d.phone);
            return dbPhone === normalizedPhone;
          });
          
          // 解析attributes
          let parsedAttributes = null;
          if (detail?.attributes) {
            try {
              parsedAttributes = typeof detail.attributes === 'string' 
                ? JSON.parse(detail.attributes) 
                : detail.attributes;
            } catch (error) {
              this.logger.warn(`解析attributes失败: ${error.message}, 原始数据: ${detail.attributes}`);
            }
          }
          
          return {
            phone: normalizedPhone, // 返回标准化后的号码
            name: detail?.name || '',
            state: callee.State,
            stateText: stateMap[callee.State] || '未知',
            attributes: parsedAttributes,
          };
        });

      this.logger.log(`任务 ${taskId} 共有 ${unconnectedCallees.length} 个非接通号码`);

      // 调试日志：输出第一个号码的详细信息
      if (unconnectedCallees.length > 0) {
        this.logger.debug(`第一个非接通号码详情: ${JSON.stringify(unconnectedCallees[0])}`);
        // 输出原始腾讯API号码和标准化后的号码对比
        if (tcccTaskDetail.Callees && tcccTaskDetail.Callees.length > 0) {
          const firstCallee = tcccTaskDetail.Callees[0];
          this.logger.debug(`腾讯API原始号码: ${firstCallee.Callee}, 标准化后: ${this.normalizePhoneNumber(firstCallee.Callee)}`);
        }
        // 输出数据库中的号码
        if (task.details && task.details.length > 0) {
          this.logger.debug(`数据库中前3个号码: ${task.details.slice(0, 3).map(d => d.phone).join(', ')}`);
        }
      }

      return {
        taskId: task.id,
        taskName: task.name,
        aiAgentId: task.aiAgentId,
        callees: unconnectedCallees,
      };
    } catch (error) {
      this.logger.error(`获取任务 ${taskId} 的非接通号码失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 批量获取多个任务的非接通号码列表
   * @param taskIds - 任务ID数组
   * @returns 合并后的非接通号码列表
   */
  async getUnconnectedCalleesFromMultipleTasks(taskIds: number[]): Promise<{
    tasks: Array<{
      taskId: number;
      taskName: string;
      aiAgentId: number;
    }>;
    callees: Array<{
      phone: string;
      name: string;
      state: number;
      stateText: string;
      attributes: any;
      sourceTaskId: number;
      sourceTaskName: string;
    }>;
  }> {
    try {
      this.logger.log(`批量获取 ${taskIds.length} 个任务的非接通号码列表`);

      // 验证所有任务是否属于同一个智能体
      const tasks = await this.autoCalloutTaskRepository.findByIds(taskIds);
      
      if (tasks.length !== taskIds.length) {
        throw new BadRequestException('部分任务不存在');
      }

      const aiAgentIds = [...new Set(tasks.map(t => t.aiAgentId))];
      if (aiAgentIds.length > 1) {
        throw new BadRequestException('只能选择同一个智能体的任务');
      }

      // 获取每个任务的非接通号码
      const allCallees: Array<{
        phone: string;
        name: string;
        state: number;
        stateText: string;
        attributes: any;
        sourceTaskId: number;
        sourceTaskName: string;
      }> = [];

      for (const taskId of taskIds) {
        try {
          const result = await this.getUnconnectedCallees(taskId);
          const calleesWithSource = result.callees.map(callee => ({
            ...callee,
            sourceTaskId: result.taskId,
            sourceTaskName: result.taskName,
          }));
          allCallees.push(...calleesWithSource);
        } catch (error) {
          this.logger.error(`获取任务 ${taskId} 的非接通号码失败: ${error.message}`);
          // 继续处理其他任务
        }
      }

      // 去重（基于电话号码）
      const uniqueCallees = new Map<string, typeof allCallees[0]>();
      for (const callee of allCallees) {
        if (!uniqueCallees.has(callee.phone)) {
          uniqueCallees.set(callee.phone, callee);
        }
      }

      this.logger.log(`共获取 ${uniqueCallees.size} 个唯一的非接通号码`);

      return {
        tasks: tasks.map(t => ({
          taskId: t.id,
          taskName: t.name,
          aiAgentId: t.aiAgentId,
        })),
        callees: Array.from(uniqueCallees.values()),
      };
    } catch (error) {
      this.logger.error(`批量获取非接通号码失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 为没有子表数据的主表记录生成子表数据
   * @returns 生成结果统计信息
   */
  async generateMissingTaskDetails(): Promise<{
    total: number;
    success: number;
    failed: number;
    details: Array<{ taskId: number; taskName: string; detailsCount: number; error?: string }>;
  }> {
    this.logger.log('开始为缺失子表数据的任务生成详情');

    const result = {
      total: 0,
      success: 0,
      failed: 0,
      details: [],
    };

    try {
      // 查询所有没有子表数据的主表记录
      const tasksWithoutDetails = await this.autoCalloutTaskRepository
        .createQueryBuilder('task')
        .leftJoinAndSelect('task.details', 'detail')
        .where('detail.id IS NULL')
        .orderBy('task.id', 'ASC')
        .getMany();

      result.total = tasksWithoutDetails.length;
      this.logger.log(`找到 ${result.total} 条缺失子表数据的任务`);

      if (result.total === 0) {
        return result;
      }

      // 为每条主表记录生成子表数据
      for (const task of tasksWithoutDetails) {
        try {
          this.logger.log(`处理任务 ID: ${task.id}, 名称: ${task.name}`);

          // 解析 calleeAttributes
          let calleeAttributes: any[] = [];
          if (task.calleeAttributes) {
            try {
              calleeAttributes = JSON.parse(task.calleeAttributes);
            } catch (parseError) {
              this.logger.error(`任务 ${task.id} 的 calleeAttributes 解析失败: ${parseError.message}`);
              result.failed++;
              result.details.push({
                taskId: task.id,
                taskName: task.name,
                detailsCount: 0,
                error: `calleeAttributes 解析失败: ${parseError.message}`,
              });
              continue;
            }
          }

          // 如果没有 calleeAttributes，尝试从 callees 生成基础数据
          if (!calleeAttributes || calleeAttributes.length === 0) {
            this.logger.warn(`任务 ${task.id} 没有 calleeAttributes，尝试从 callees 生成`);
            if (task.callees) {
              try {
                const callees = JSON.parse(task.callees);
                if (Array.isArray(callees) && callees.length > 0) {
                  calleeAttributes = callees.map((phone) => ({
                    Callee: phone,
                    Variables: [],
                  }));
                }
              } catch (parseError) {
                this.logger.error(`任务 ${task.id} 的 callees 解析失败: ${parseError.message}`);
              }
            }
          }

          // 生成子表数据
          if (calleeAttributes.length > 0) {
            const details: AutoCalloutTaskDetail[] = [];

            for (const attr of calleeAttributes) {
              const phone = attr.Callee;
              if (!phone) {
                this.logger.warn(`任务 ${task.id} 跳过没有 Callee 的数据项`);
                continue;
              }

              // 提取姓名和其他属性
              const { name, otherAttributes } = this.extractAttributes(attr.Variables || []);

              const detail = this.autoCalloutTaskDetailRepository.create({
                taskId: task.id,
                phone: phone,
                name: name,
                attributes: otherAttributes.length > 0 ? JSON.stringify(otherAttributes) : null,
              });

              details.push(detail);
            }

            if (details.length > 0) {
              await this.autoCalloutTaskDetailRepository.save(details);
              this.logger.log(`任务 ${task.id} 成功生成 ${details.length} 条详情记录`);
              result.success++;
              result.details.push({
                taskId: task.id,
                taskName: task.name,
                detailsCount: details.length,
              });
            } else {
              this.logger.warn(`任务 ${task.id} 没有有效的详情数据可生成`);
              result.failed++;
              result.details.push({
                taskId: task.id,
                taskName: task.name,
                detailsCount: 0,
                error: '没有有效的详情数据可生成',
              });
            }
          } else {
            this.logger.warn(`任务 ${task.id} 没有可用的被叫号码数据`);
            result.failed++;
            result.details.push({
              taskId: task.id,
              taskName: task.name,
              detailsCount: 0,
              error: '没有可用的被叫号码数据',
            });
          }
        } catch (error) {
          this.logger.error(`处理任务 ${task.id} 时发生错误: ${error.message}`, error.stack);
          result.failed++;
          result.details.push({
            taskId: task.id,
            taskName: task.name,
            detailsCount: 0,
            error: error.message,
          });
        }
      }

      this.logger.log(
        `子表数据生成完成，总计: ${result.total}, 成功: ${result.success}, 失败: ${result.failed}`,
      );

      return result;
    } catch (error) {
      this.logger.error(`生成子表数据时发生错误: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 合并多个任务的统计数据
   * @param taskIds - 任务ID数组
   * @returns 合并后的统计数据
   */
  async getMergedTaskStatistics(taskIds: number[]): Promise<{
    totalTasks: number;
    totalCallees: number;
    totalConnected: number;
    totalNotConnected: number;
    totalCalling: number;
    totalRetry: number;
    totalInitial: number;
    overallConnectRate: string;
    morningConnectRate: string;
    afternoonConnectRate: string;
    tasks: Array<{
      id: number;
      taskId: number;
      name: string;
      createdAt: Date;
      statistics: any;
    }>;
  }> {
    try {
      this.logger.log(`开始合并 ${taskIds.length} 个任务的统计数据`);

      const tasks = await Promise.all(
        taskIds.map(async (id) => {
          const task = await this.findOne(id);
          const statistics = await this.getTaskStatistics(task.taskId);
          return {
            id: task.id,
            taskId: task.taskId,
            name: task.name,
            createdAt: task.createdAt,
            statistics,
          };
        })
      );

      // 合并统计数据
      let totalCallees = 0;
      let totalConnected = 0;
      let totalNotConnected = 0;
      let totalCalling = 0;
      let totalRetry = 0;
      let totalInitial = 0;

      // 按时间段统计（上午：6:00-12:00，下午：12:00-18:00）
      let morningConnected = 0;
      let morningTotal = 0;
      let afternoonConnected = 0;
      let afternoonTotal = 0;

      for (const task of tasks) {
        const stats = task.statistics;
        totalCallees += stats.total;
        totalConnected += stats.connected;
        totalNotConnected += stats.notConnected;
        totalCalling += stats.calling;
        totalRetry += stats.retry;
        totalInitial += stats.initial;

        // 获取任务详情以进行时间段统计
        // 注意：时间段统计基于任务创建时间，如需更精确的统计需要查询通话记录表
        try {
          const tcccTaskDetail = await this.tcccService.describeAutoCalloutTask(task.taskId);
          const taskCreatedAt = new Date(task.createdAt);
          const taskHour = taskCreatedAt.getHours();

          for (const callee of tcccTaskDetail.Callees) {
            // 根据任务创建时间判断时间段（上午：6:00-12:00，下午：12:00-18:00）
            // 注意：这里使用任务创建时间作为时间段判断依据
            // 如需更精确的统计，应该查询通话记录表，根据实际通话时间进行统计
            if (taskHour >= 6 && taskHour < 12) {
              morningTotal++;
              if (callee.State === 1) {
                morningConnected++;
              }
            } else if (taskHour >= 12 && taskHour < 18) {
              afternoonTotal++;
              if (callee.State === 1) {
                afternoonConnected++;
              }
            }
          }
        } catch (error) {
          this.logger.warn(`获取任务 ${task.taskId} 详情失败，跳过时间段统计: ${error.message}`);
        }
      }

      const overallConnectRate = totalCallees > 0 
        ? ((totalConnected / totalCallees) * 100).toFixed(2) 
        : '0.00';
      
      const morningConnectRate = morningTotal > 0 
        ? ((morningConnected / morningTotal) * 100).toFixed(2) 
        : '0.00';
      
      const afternoonConnectRate = afternoonTotal > 0 
        ? ((afternoonConnected / afternoonTotal) * 100).toFixed(2) 
        : '0.00';

      return {
        totalTasks: tasks.length,
        totalCallees,
        totalConnected,
        totalNotConnected,
        totalCalling,
        totalRetry,
        totalInitial,
        overallConnectRate,
        morningConnectRate,
        afternoonConnectRate,
        tasks,
      };
    } catch (error) {
      this.logger.error(`合并任务统计数据失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取重播任务的完整溯源链路（支持多个来源任务和子任务）
   * 从当前任务向上溯源（父任务）或向下溯源（子任务），为每个来源任务构建独立的链路，基于号码进行过滤统计
   * @param taskId - 任务ID
   * @returns 多个任务链路（每个来源任务一个链路），包含基于号码过滤的统计信息，以及新号码统计和子任务信息
   */
  async getTaskReplayChain(taskId: number): Promise<ReplayChainResultInfo> {
    try {
      this.logger.log(`开始获取任务 ${taskId} 的重播链路（支持多个来源任务和子任务）`);
      const parseSourceTaskIds = (value: string | null): number[] => {
        if (!value) {
          return [];
        }
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed.filter((id: unknown) => typeof id === 'number') : [];
        } catch (error) {
          this.logger.warn(`解析来源任务失败: ${(error as Error).message}`);
          return [];
        }
      };
      const statisticsCache = new Map<number, TaskStatisticsInfo>();
      const entityCache = new Map<number, AutoCalloutTask>();
      const phoneStateCache = new Map<number, Map<string, number>>();
      const unconnectedCache = new Map<number, Set<string>>();
      const filteredCache = new Map<string, FilteredStatisticsInfo>();
      const childCache = new Map<number, number[]>();
      const nodes = new Map<number, ReplayNodeInfo>();
      const loadEntity = async (id: number): Promise<AutoCalloutTask> => {
        if (entityCache.has(id)) {
          return entityCache.get(id) as AutoCalloutTask;
        }
        const entity = await this.findOne(id);
        entityCache.set(id, entity);
        return entity;
      };
      const loadStatistics = async (id: number): Promise<TaskStatisticsInfo> => {
        if (statisticsCache.has(id)) {
          return statisticsCache.get(id) as TaskStatisticsInfo;
        }
        const entity = await loadEntity(id);
        const stats = await this.getTaskStatistics(entity.taskId);
        statisticsCache.set(id, stats as TaskStatisticsInfo);
        return stats as TaskStatisticsInfo;
      };
      const loadChildIds = async (id: number): Promise<number[]> => {
        if (childCache.has(id)) {
          return childCache.get(id) as number[];
        }
        const candidates = await this.autoCalloutTaskRepository.createQueryBuilder('task').where('task.sourceTaskIds IS NOT NULL').andWhere('task.sourceTaskIds LIKE :taskId', { taskId: `%${id}%` }).getMany();
        const childIds: number[] = [];
        for (const candidate of candidates) {
          const sources = parseSourceTaskIds(candidate.sourceTaskIds);
          if (sources.includes(id)) {
            childIds.push(candidate.id);
          }
        }
        childCache.set(id, childIds);
        return childIds;
      };
      const loadPhones = async (id: number): Promise<Map<string, number>> => {
        if (phoneStateCache.has(id)) {
          return phoneStateCache.get(id) as Map<string, number>;
        }
        const entity = await loadEntity(id);
        const detail = await this.tcccService.describeAutoCalloutTask(entity.taskId);
        const phoneStates = new Map<string, number>();
        for (const callee of detail.Callees || []) {
          const normalized = this.normalizePhoneNumber(callee.Callee);
          phoneStates.set(normalized, callee.State);
        }
        phoneStateCache.set(id, phoneStates);
        return phoneStates;
      };
      const loadUnconnectedPhones = async (id: number): Promise<Set<string>> => {
        if (unconnectedCache.has(id)) {
          return unconnectedCache.get(id) as Set<string>;
        }
        const result = await this.getUnconnectedCallees(id);
        const phones = new Set<string>(result.callees.map(item => this.normalizePhoneNumber(item.phone)));
        unconnectedCache.set(id, phones);
        return phones;
      };
      const convertStatistics = (statistics: TaskStatisticsInfo, sourceType: 'inherited' | 'supplemental' = 'inherited'): FilteredStatisticsInfo => {
        return {
          totalPhones: statistics.total,
          connected: statistics.connected,
          notConnected: statistics.notConnected,
          connectRate: statistics.connectRate,
          isSupplemental: sourceType === 'supplemental',
          sourceType,
        };
      };
      const computeFilteredStatistics = async (parentId: number, childId: number): Promise<FilteredStatisticsInfo> => {
        const cacheKey = `${parentId}-${childId}`;
        if (filteredCache.has(cacheKey)) {
          return filteredCache.get(cacheKey) as FilteredStatisticsInfo;
        }
        const parentPhones = await loadUnconnectedPhones(parentId);
        const childPhones = await loadPhones(childId);
        let matchedTotal = 0;
        let matchedConnected = 0;
        let matchedNotConnected = 0;
        parentPhones.forEach(phone => {
          if (childPhones.has(phone)) {
            matchedTotal += 1;
            const state = childPhones.get(phone);
            if (state === 1) {
              matchedConnected += 1;
            } else {
              matchedNotConnected += 1;
            }
          }
        });
        const filtered: FilteredStatisticsInfo = {
          totalPhones: parentPhones.size,
          connected: matchedConnected,
          notConnected: matchedNotConnected,
          connectRate: matchedTotal > 0 ? ((matchedConnected / matchedTotal) * 100).toFixed(2) : '0.00',
          isSupplemental: false,
          sourceType: 'inherited',
        };
        filteredCache.set(cacheKey, filtered);
        return filtered;
      };
      const computeSupplementalStatistics = async (childId: number, parentIds: number[]): Promise<FilteredStatisticsInfo | null> => {
        const cacheKey = `supplemental-${childId}-${parentIds.join(',')}`;
        if (filteredCache.has(cacheKey)) {
          return filteredCache.get(cacheKey) as FilteredStatisticsInfo;
        }
        const childPhones = await loadPhones(childId);
        const allParentPhones = new Set<string>();
        for (const parentId of parentIds) {
          const parentPhones = await loadPhones(parentId);
          parentPhones.forEach((_, phone) => allParentPhones.add(phone));
        }
        let supplementalTotal = 0;
        let supplementalConnected = 0;
        let supplementalNotConnected = 0;
        childPhones.forEach((state, phone) => {
          if (!allParentPhones.has(phone)) {
            supplementalTotal += 1;
            if (state === 1) {
              supplementalConnected += 1;
            } else {
              supplementalNotConnected += 1;
            }
          }
        });
        if (supplementalTotal === 0) {
          return null;
        }
        const filtered: FilteredStatisticsInfo = {
          totalPhones: supplementalTotal,
          connected: supplementalConnected,
          notConnected: supplementalNotConnected,
          connectRate: supplementalTotal > 0 ? ((supplementalConnected / supplementalTotal) * 100).toFixed(2) : '0.00',
          isSupplemental: true,
          sourceType: 'supplemental',
        };
        filteredCache.set(cacheKey, filtered);
        return filtered;
      };
      const visited = new Set<number>();
      const traverse = async (id: number): Promise<void> => {
        if (visited.has(id)) {
          return;
        }
        visited.add(id);
        const entity = await loadEntity(id);
        const statistics = await loadStatistics(id);
        const parents = parseSourceTaskIds(entity.sourceTaskIds);
        const node: ReplayNodeInfo = {
          id,
          entity,
          statistics,
          parents,
          children: [],
        };
        nodes.set(id, node);
        for (const parentId of parents) {
          await traverse(parentId);
        }
        const children = await loadChildIds(id);
        node.children = children;
        for (const childId of children) {
          await traverse(childId);
        }
      };
      await traverse(taskId);
      const currentNode = nodes.get(taskId);
      if (!currentNode) {
        throw new NotFoundException(`自动外呼任务ID ${taskId} 不存在`);
      }
      let rootIds = Array.from(nodes.values()).filter(node => node.parents.length === 0 || node.parents.every(parentId => !nodes.has(parentId))).map(node => node.id);
      if (rootIds.length === 0) {
        rootIds = [taskId];
      }
      const rawPaths: number[][] = [];
      const seenPaths = new Set<string>();
      const dfs = (id: number, path: number[], seen: Set<number>): void => {
        if (seen.has(id)) {
          return;
        }
        const nextPath = [...path, id];
        const nextSeen = new Set<number>(seen);
        nextSeen.add(id);
        const node = nodes.get(id);
        if (!node) {
          return;
        }
        if (node.children.length === 0) {
          if (nextPath.includes(taskId)) {
            const key = nextPath.join('-');
            if (!seenPaths.has(key)) {
              rawPaths.push(nextPath);
              seenPaths.add(key);
            }
          }
          return;
        }
        let extended = false;
        for (const childId of node.children) {
          if (!nodes.has(childId)) {
            continue;
          }
          extended = true;
          dfs(childId, nextPath, nextSeen);
        }
        if (!extended && nextPath.includes(taskId)) {
          const key = nextPath.join('-');
          if (!seenPaths.has(key)) {
            rawPaths.push(nextPath);
            seenPaths.add(key);
          }
        }
      };
      for (const rootId of rootIds) {
        dfs(rootId, [], new Set<number>());
      }
      if (rawPaths.length === 0) {
        rawPaths.push([taskId]);
      }
      const buildPath = async (sequence: number[], index: number): Promise<ReplayChainPathInfo> => {
        const tasks: ReplayChainTaskInfo[] = [];
        for (let i = 0; i < sequence.length; i += 1) {
          const nodeId = sequence[i];
          const node = nodes.get(nodeId);
          if (!node) {
            continue;
          }
          const filteredStatistics = i === 0 ? convertStatistics(node.statistics, 'inherited') : await computeFilteredStatistics(sequence[i - 1], nodeId);
          tasks.push({
            id: node.entity.id,
            taskId: node.entity.taskId,
            name: node.entity.name,
            createdAt: node.entity.createdAt,
            sourceTaskIds: node.parents,
            statistics: node.statistics,
            filteredStatistics,
            callOrder: i + 1,
            isCurrent: nodeId === taskId,
          });
        }
        return {
          pathId: `${index + 1}`,
          tasks,
        };
      };
      const buildSupplementalPath = async (nodeId: number, parentIds: number[], index: number): Promise<ReplayChainPathInfo | null> => {
        const node = nodes.get(nodeId);
        if (!node) {
          return null;
        }
        const supplementalStats = await computeSupplementalStatistics(nodeId, parentIds);
        if (!supplementalStats) {
          return null;
        }
        const task: ReplayChainTaskInfo = {
          id: node.entity.id,
          taskId: node.entity.taskId,
          name: `${node.entity.name} (补充数据)`,
          createdAt: node.entity.createdAt,
          sourceTaskIds: [],
          statistics: node.statistics,
          filteredStatistics: supplementalStats,
          callOrder: 1,
          isCurrent: nodeId === taskId,
        };
        return {
          pathId: `supplemental-${index}`,
          tasks: [task],
        };
      };
      const paths = await Promise.all(rawPaths.map((sequence, index) => buildPath(sequence, index)));
      const validPaths = paths.filter(path => path.tasks.some(task => task.id === currentNode.id));
      const uniquePathMap = new Map<string, ReplayChainPathInfo>();
      for (const path of validPaths) {
        const key = path.tasks.map(item => item.id).join('-');
        if (!uniquePathMap.has(key)) {
          uniquePathMap.set(key, path);
        }
      }
      const tasksWithParents = Array.from(nodes.values()).filter(node => node.parents.length > 0);
      const supplementalPaths: ReplayChainPathInfo[] = [];
      for (const node of tasksWithParents) {
        const supplementalPath = await buildSupplementalPath(node.id, node.parents, supplementalPaths.length);
        if (supplementalPath) {
          supplementalPaths.push(supplementalPath);
        }
      }
      const allPaths = [...Array.from(uniquePathMap.values()), ...supplementalPaths];
      const normalizedPaths = allPaths.map(path => {
        const currentIndex = path.tasks.findIndex(task => task.id === currentNode.id);
        if (currentIndex < 0) {
          return path;
        }
        for (let i = 0; i < path.tasks.length; i += 1) {
          path.tasks[i].callOrder = i + 1;
        }
        return path;
      });
      normalizedPaths.sort((a, b) => {
        if (a.tasks.length === 0 || b.tasks.length === 0) {
          return a.tasks.length - b.tasks.length;
        }
        const aCreated = a.tasks[0].createdAt.getTime();
        const bCreated = b.tasks[0].createdAt.getTime();
        if (aCreated === bCreated) {
          return a.tasks.length - b.tasks.length;
        }
        return aCreated - bCreated;
      });
      const relatedTaskIds = new Set<number>();
      normalizedPaths.forEach(path => {
        path.tasks.forEach(task => {
          relatedTaskIds.add(task.id);
        });
      });
      return {
        currentTaskId: currentNode.id,
        currentTaskName: currentNode.entity.name,
        paths: normalizedPaths,
        totalPaths: normalizedPaths.length,
        totalTasks: relatedTaskIds.size,
      };
    } catch (error) {
      this.logger.error(`获取任务重播链路失败: ${error.message}`, error.stack);
      throw error;
    }
  }
}


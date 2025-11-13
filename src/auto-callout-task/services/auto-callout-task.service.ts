import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AutoCalloutTask } from '../entities/auto-callout-task.entity';
import { AutoCalloutTaskDetail } from '../entities/auto-callout-task-detail.entity';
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
    @InjectRepository(AutoCalloutTaskDetail)
    private readonly autoCalloutTaskDetailRepository: Repository<AutoCalloutTaskDetail>,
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
        sourceTaskIds: createDto.sourceTaskIds ? JSON.stringify(createDto.sourceTaskIds) : null,
        importSource: createDto.importSource || 'excel',
      });

      const savedTask = await this.autoCalloutTaskRepository.save(task);

      this.logger.log(`自动外呼任务保存成功，ID: ${savedTask.id}`);

      // 保存详情子表数据
      await this.saveTaskDetails(savedTask.id, createDto.calleeAttributes);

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
   * 保存任务详情到子表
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
}


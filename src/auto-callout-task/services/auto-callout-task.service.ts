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
   * 检查任务是否有子任务（即是否有其他任务基于这个任务创建）
   * @param taskId - 任务ID
   * @returns 是否有子任务
   */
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
  async getTaskReplayChain(taskId: number): Promise<{
    chains: Array<{
      sourceTaskId: number; // 来源任务ID
      sourceTaskName: string; // 来源任务名称
      chain: Array<{
        id: number;
        taskId: number;
        name: string;
        createdAt: Date;
        sourceTaskIds: number[];
        statistics: any; // 完整任务统计
        filteredStatistics: { // 基于号码过滤的统计
          totalPhones: number; // 从来源任务继承的号码数
          connected: number; // 这些号码中接通的数量
          notConnected: number; // 这些号码中未接通的数量
          connectRate: string; // 基于号码过滤的接通率
        };
        callOrder: number; // 第几次拨打（1=第一次，2=第二次，以此类推）
        connectRate: string; // 本次拨打接通率（完整任务）
      }>;
      totalCalls: number; // 该链路的总拨打次数
    }>;
    newPhonesStatistics: { // 新号码统计（不在任何来源任务中的号码）
      total: number;
      connected: number;
      notConnected: number;
      connectRate: string;
    };
    childChains: Array<{ // 子任务完整链路（递归显示所有子任务）
      chain: Array<{
        id: number;
        taskId: number;
        name: string;
        createdAt: Date;
        sourceTaskIds: number[];
        statistics: any;
        filteredStatistics: {
          totalPhones: number;
          connected: number;
          notConnected: number;
          connectRate: string;
        };
        callOrder: number; // 从当前任务开始的拨打顺序（当前任务为1，第一个子任务为2，以此类推）
        connectRate: string;
      }>;
      totalCalls: number;
    }>;
    childTasks: Array<{ // 子任务列表（基于当前任务创建的重播任务）- 保留用于兼容
      id: number;
      taskId: number;
      name: string;
      createdAt: Date;
      statistics: any;
    }>;
  }> {
    try {
      this.logger.log(`开始获取任务 ${taskId} 的重播链路（支持多个来源任务和子任务）`);

      const currentTask = await this.findOne(taskId);
      const currentTaskStatistics = await this.getTaskStatistics(currentTask.taskId);
      const sourceTaskIds: number[] = currentTask.sourceTaskIds 
        ? JSON.parse(currentTask.sourceTaskIds) 
        : [];

      // 查找子任务（基于当前任务创建的重播任务）
      const childTasks: Array<{
        id: number;
        taskId: number;
        name: string;
        createdAt: Date;
        statistics: any;
      }> = [];

      try {
        const allTasks = await this.autoCalloutTaskRepository
          .createQueryBuilder('task')
          .where('task.sourceTaskIds IS NOT NULL')
          .andWhere('task.sourceTaskIds LIKE :taskId', { taskId: `%${taskId}%` })
          .getMany();

        for (const task of allTasks) {
          if (task.sourceTaskIds) {
            try {
              const taskSourceIds: number[] = JSON.parse(task.sourceTaskIds);
              if (taskSourceIds.includes(taskId)) {
                const statistics = await this.getTaskStatistics(task.taskId);
                childTasks.push({
                  id: task.id,
                  taskId: task.taskId,
                  name: task.name,
                  createdAt: task.createdAt,
                  statistics,
                });
              }
            } catch (error) {
              // 忽略解析错误
            }
          }
        }
      } catch (error) {
        this.logger.warn(`查找任务 ${taskId} 的子任务失败: ${error.message}`);
      }

      // 获取当前任务的所有被叫号码及其状态（提前获取，供子任务链路使用）
      const tcccTaskDetail = await this.tcccService.describeAutoCalloutTask(currentTask.taskId);
      const currentTaskPhones = new Map<string, number>(); // phone -> state
      for (const callee of tcccTaskDetail.Callees || []) {
        const normalizedPhone = this.normalizePhoneNumber(callee.Callee);
        currentTaskPhones.set(normalizedPhone, callee.State);
      }

      // 递归构建子任务完整链路
      const buildChildChains = async (parentTaskId: number, parentTaskPhones: Set<string>, callOrder: number, parentChain: Array<any> = []): Promise<Array<{
        chain: Array<any>;
        totalCalls: number;
      }>> => {
        const childChains: Array<{
          chain: Array<any>;
          totalCalls: number;
        }> = [];

        // 查找所有直接子任务
        const directChildTasks = await this.autoCalloutTaskRepository
          .createQueryBuilder('task')
          .where('task.sourceTaskIds IS NOT NULL')
          .andWhere('task.sourceTaskIds LIKE :taskId', { taskId: `%${parentTaskId}%` })
          .getMany();

        for (const childTask of directChildTasks) {
          if (!childTask.sourceTaskIds) continue;
          
          try {
            const childSourceTaskIds: number[] = JSON.parse(childTask.sourceTaskIds);
            if (!childSourceTaskIds.includes(parentTaskId)) continue;

            const childStatistics = await this.getTaskStatistics(childTask.taskId);
            
            // 获取子任务的号码列表
            const childTcccDetail = await this.tcccService.describeAutoCalloutTask(childTask.taskId);
            const childTaskPhones = new Map<string, number>();
            for (const callee of childTcccDetail.Callees || []) {
              const normalizedPhone = this.normalizePhoneNumber(callee.Callee);
              childTaskPhones.set(normalizedPhone, callee.State);
            }

            // 计算基于父任务非接通号码的过滤统计
            const parentUnconnectedCallees = await this.getUnconnectedCallees(parentTaskId);
            const parentUnconnectedPhones = new Set(
              parentUnconnectedCallees.callees.map(c => this.normalizePhoneNumber(c.phone))
            );

            let matchedConnected = 0;
            let matchedNotConnected = 0;
            let matchedTotal = 0;

            for (const phone of parentUnconnectedPhones) {
              if (childTaskPhones.has(phone)) {
                matchedTotal++;
                const state = childTaskPhones.get(phone);
                if (state === 1) {
                  matchedConnected++;
                } else {
                  matchedNotConnected++;
                }
              }
            }

            const filteredStatistics = {
              totalPhones: parentUnconnectedPhones.size,
              connected: matchedConnected,
              notConnected: matchedNotConnected,
              connectRate: matchedTotal > 0 
                ? ((matchedConnected / matchedTotal) * 100).toFixed(2) 
                : '0.00',
            };

            // 构建当前链路（包含父链路 + 当前子任务）
            const chain = [...parentChain];
            
            // 添加子任务
            chain.push({
              id: childTask.id,
              taskId: childTask.taskId,
              name: childTask.name,
              createdAt: childTask.createdAt,
              sourceTaskIds: childSourceTaskIds,
              statistics: childStatistics,
              filteredStatistics,
              callOrder: callOrder,
              connectRate: childStatistics.connectRate,
            });

            // 递归查找子任务的子任务
            const childUnconnectedPhones = new Set<string>();
            for (const [phone, state] of childTaskPhones.entries()) {
              if (state !== 1) {
                childUnconnectedPhones.add(phone);
              }
            }

            const grandChildChains = await buildChildChains(childTask.id, childUnconnectedPhones, callOrder + 1, chain);
            
            if (grandChildChains.length > 0) {
              // 如果有子任务的子任务，使用递归返回的链路
              childChains.push(...grandChildChains);
            } else {
              // 如果没有子任务的子任务，直接添加当前链路
              childChains.push({
                chain,
                totalCalls: chain.length,
              });
            }
          } catch (error) {
            this.logger.warn(`构建子任务 ${childTask.id} 的链路失败: ${error.message}`);
          }
        }

        return childChains;
      };

      // 构建子任务完整链路（从当前任务开始）
      const currentTaskUnconnectedPhones = new Set<string>();
      for (const [phone, state] of currentTaskPhones.entries()) {
        if (state !== 1) {
          currentTaskUnconnectedPhones.add(phone);
        }
      }
      
      // 构建初始链路（包含当前任务）
      const initialChain: Array<any> = [{
        id: currentTask.id,
        taskId: currentTask.taskId,
        name: currentTask.name,
        createdAt: currentTask.createdAt,
        sourceTaskIds: sourceTaskIds,
        statistics: currentTaskStatistics,
        filteredStatistics: {
          totalPhones: currentTaskStatistics.total,
          connected: currentTaskStatistics.connected,
          notConnected: currentTaskStatistics.notConnected,
          connectRate: currentTaskStatistics.connectRate,
        },
        callOrder: 1,
        connectRate: currentTaskStatistics.connectRate,
      }];
      
      const childChains = await buildChildChains(taskId, currentTaskUnconnectedPhones, 2, initialChain);

      // 如果没有来源任务，但有子任务，返回子任务链路信息
      if (sourceTaskIds.length === 0) {
        return {
          chains: [],
          newPhonesStatistics: {
            total: currentTaskStatistics.total,
            connected: currentTaskStatistics.connected,
            notConnected: currentTaskStatistics.notConnected,
            connectRate: currentTaskStatistics.connectRate,
          },
          childChains,
          childTasks,
        };
      }


      // 为每个来源任务构建独立的链路
      const chains: Array<{
        sourceTaskId: number;
        sourceTaskName: string;
        chain: Array<any>;
        totalCalls: number;
      }> = [];

      // 收集所有来源任务的号码（用于识别新号码）
      const allSourcePhones = new Set<string>();

      for (const sourceTaskId of sourceTaskIds) {
        const chain: Array<{
          id: number;
          taskId: number;
          name: string;
          createdAt: Date;
          sourceTaskIds: number[];
          statistics: any;
          filteredStatistics: {
            totalPhones: number;
            connected: number;
            notConnected: number;
            connectRate: string;
          };
          callOrder: number;
          connectRate: string;
        }> = [];

        // 递归构建该来源任务的链路
        const visited = new Set<number>();
        const buildChain = async (taskId: number) => {
          if (visited.has(taskId)) {
            this.logger.warn(`检测到循环引用，任务ID: ${taskId}`);
            return;
          }
          visited.add(taskId);

          const task = await this.findOne(taskId);
          const statistics = await this.getTaskStatistics(task.taskId);
          const taskSourceTaskIds: number[] = task.sourceTaskIds 
            ? JSON.parse(task.sourceTaskIds) 
            : [];

          // 先递归查找来源任务
          if (taskSourceTaskIds.length > 0) {
            await buildChain(taskSourceTaskIds[0]);
          }

          // 计算基于号码过滤的统计信息
          let filteredStatistics = {
            totalPhones: 0,
            connected: 0,
            notConnected: 0,
            connectRate: '0.00',
          };

          if (taskSourceTaskIds.length > 0) {
            try {
              // 获取第一个来源任务的非接通号码列表
              const sourceUnconnectedCallees = await this.getUnconnectedCallees(taskSourceTaskIds[0]);
              const sourcePhones = new Set(
                sourceUnconnectedCallees.callees.map(c => this.normalizePhoneNumber(c.phone))
              );

              // 注意：buildChain从sourceTaskId开始递归，不会包含currentTask
              // 获取该任务的任务详情进行匹配
              const taskTcccDetail = await this.tcccService.describeAutoCalloutTask(task.taskId);
              const taskPhones = new Map<string, number>();
              for (const callee of taskTcccDetail.Callees || []) {
                const normalizedPhone = this.normalizePhoneNumber(callee.Callee);
                taskPhones.set(normalizedPhone, callee.State);
              }

              let matchedConnected = 0;
              let matchedNotConnected = 0;
              let matchedTotal = 0;

              for (const phone of sourcePhones) {
                if (taskPhones.has(phone)) {
                  matchedTotal++;
                  const state = taskPhones.get(phone);
                  if (state === 1) {
                    matchedConnected++;
                  } else {
                    matchedNotConnected++;
                  }
                }
              }

              filteredStatistics = {
                totalPhones: sourcePhones.size,
                connected: matchedConnected,
                notConnected: matchedNotConnected,
                connectRate: matchedTotal > 0 
                  ? ((matchedConnected / matchedTotal) * 100).toFixed(2) 
                  : '0.00',
              };
            } catch (error) {
              this.logger.warn(`获取任务 ${task.id} 的过滤统计失败: ${error.message}`);
              filteredStatistics = {
                totalPhones: statistics.total,
                connected: statistics.connected,
                notConnected: statistics.notConnected,
                connectRate: statistics.connectRate,
              };
            }
          } else {
            // 原始任务
            filteredStatistics = {
              totalPhones: statistics.total,
              connected: statistics.connected,
              notConnected: statistics.notConnected,
              connectRate: statistics.connectRate,
            };
          }

          chain.push({
            id: task.id,
            taskId: task.taskId,
            name: task.name,
            createdAt: task.createdAt,
            sourceTaskIds: taskSourceTaskIds,
            statistics,
            filteredStatistics,
            callOrder: 0,
            connectRate: statistics.connectRate,
          });
        };

        await buildChain(sourceTaskId);

        // 获取来源任务的非接通号码列表，用于计算当前任务的过滤统计
        const sourceTask = await this.findOne(sourceTaskId);
        const sourceUnconnectedCallees = await this.getUnconnectedCallees(sourceTaskId);
        const sourcePhones = new Set(
          sourceUnconnectedCallees.callees.map(c => this.normalizePhoneNumber(c.phone))
        );
        
        // 添加到所有来源号码集合
        sourcePhones.forEach(phone => allSourcePhones.add(phone));

        // 计算当前任务基于该来源任务的过滤统计
        let currentTaskFilteredStats = {
          totalPhones: 0,
          connected: 0,
          notConnected: 0,
          connectRate: '0.00',
        };

        if (sourcePhones.size > 0) {
          let matchedConnected = 0;
          let matchedNotConnected = 0;
          let matchedTotal = 0;

          for (const phone of sourcePhones) {
            if (currentTaskPhones.has(phone)) {
              matchedTotal++;
              const state = currentTaskPhones.get(phone);
              if (state === 1) {
                matchedConnected++;
              } else {
                matchedNotConnected++;
              }
            }
          }

          currentTaskFilteredStats = {
            totalPhones: sourcePhones.size,
            connected: matchedConnected,
            notConnected: matchedNotConnected,
            connectRate: matchedTotal > 0 
              ? ((matchedConnected / matchedTotal) * 100).toFixed(2) 
              : '0.00',
          };
        }

        // 将当前任务添加到链路的末尾
        chain.push({
          id: currentTask.id,
          taskId: currentTask.taskId,
          name: currentTask.name,
          createdAt: currentTask.createdAt,
          sourceTaskIds: sourceTaskIds,
          statistics: currentTaskStatistics,
          filteredStatistics: currentTaskFilteredStats,
          callOrder: 0, // 稍后设置
          connectRate: currentTaskStatistics.connectRate,
        });

        // 设置拨打顺序
        chain.forEach((task, index) => {
          task.callOrder = index + 1;
        });

        chains.push({
          sourceTaskId: sourceTask.id,
          sourceTaskName: sourceTask.name,
          chain,
          totalCalls: chain.length,
        });
      }

      // 统计新号码（不在任何来源任务中的号码）
      let newPhonesTotal = 0;
      let newPhonesConnected = 0;
      let newPhonesNotConnected = 0;

      for (const [phone, state] of currentTaskPhones.entries()) {
        if (!allSourcePhones.has(phone)) {
          newPhonesTotal++;
          if (state === 1) {
            newPhonesConnected++;
          } else {
            newPhonesNotConnected++;
          }
        }
      }

      const newPhonesStatistics = {
        total: newPhonesTotal,
        connected: newPhonesConnected,
        notConnected: newPhonesNotConnected,
        connectRate: newPhonesTotal > 0 
          ? ((newPhonesConnected / newPhonesTotal) * 100).toFixed(2) 
          : '0.00',
      };

      return {
        chains,
        newPhonesStatistics,
        childChains,
        childTasks,
      };
    } catch (error) {
      this.logger.error(`获取任务重播链路失败: ${error.message}`, error.stack);
      throw error;
    }
  }
}


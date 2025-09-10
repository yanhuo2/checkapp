import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { FollowupTask } from "../entities/followup-task.entity";
import { FollowupTaskDict } from "../entities/followup-task-dict.entity";
import { FollowupTaskGenerateLog } from "../entities/followup-task-generate-log.entity";
import { Summary } from "src/summary/entities/summary.entity";
import { HospitalSystemApi } from "src/hospital/entities/hospital-system-api.entity";
import { Order } from "src/order/entities/order.entity";
import { OrderSummary } from "src/summary/entities/order-summary.entity";
import { OrderHashMapping } from "src/order/entities/order_hash_mapping.entity";
import {
  GenerateResult,
  GenerateTaskOptions,
  TaskTypeDecision,
  LogGenerationOptions,
  GenerateStatus,
} from "../types/followup-task-generator.types";

/**
 * 随访任务生成器服务
 * 专门负责随访任务的自动生成逻辑
 */
@Injectable()
export class FollowupTaskGeneratorService {
  private readonly logger = new Logger(FollowupTaskGeneratorService.name);

  // 任务类型配置
  private readonly TASK_TYPES = {
    MAJOR_POSITIVE: "重大阳性检后随访任务",
    NORMAL_POST_CHECK: "普通检后随访任务",
  } as const;

  // 费用阈值配置
  private readonly POST_CHECK_THRESHOLD = 500;

  constructor(
    @InjectRepository(FollowupTask)
    private readonly followupTaskRepository: Repository<FollowupTask>,
    @InjectRepository(FollowupTaskDict)
    private readonly followupTaskDictRepository: Repository<FollowupTaskDict>,
    @InjectRepository(FollowupTaskGenerateLog)
    private readonly followupTaskGenerateLogRepository: Repository<FollowupTaskGenerateLog>,
    @InjectRepository(OrderHashMapping)
    private readonly orderHashMappingRepository: Repository<OrderHashMapping>,
    private readonly dataSource: DataSource
  ) {}

  /**
   * 为订单生成随访任务
   *
   * @param options 任务生成选项
   * @param apiConfig API配置信息
   * @returns 生成结果
   */
  async generateTasksForOrder(
    options: GenerateTaskOptions,
    apiConfig: HospitalSystemApi
  ): Promise<GenerateResult> {
    const { orderInternalId, isUpdate = false } = options;
    const createdTaskIds: number[] = [];

    try {
      // 获取订单信息
      const orderRow = await this.getOrderWithLock(orderInternalId);
      if (!orderRow) {
        throw new Error(`未找到订单: ${orderInternalId}`);
      }

      const orderCode = orderRow.orderCode || orderInternalId.toString();

      // 处理已存在的任务
      const existingTasksResult = await this.handleExistingTasks(
        orderInternalId,
        orderCode,
        isUpdate
      );

      if (existingTasksResult.shouldSkip) {
        return existingTasksResult.result;
      }

      // 判定任务类型
      const taskDecision = await this.determineTaskType(
        orderInternalId,
        orderRow,
        apiConfig
      );

      if (!taskDecision.selectedTaskType) {
        const reason = `订单${orderCode}不满足生成任务条件，无需处理`;
        this.logger.warn(`[随访任务] ${reason}`);
        return { skipped: true, reason };
      }

      // 创建任务
      const taskId = await this.createTask(
        orderInternalId,
        orderRow,
        taskDecision.selectedTaskType,
        apiConfig
      );

      if (taskId) {
        createdTaskIds.push(taskId);
        await this.recordLog({
          title: `订单${orderCode}随访任务生成${isUpdate ? "(更新)" : ""}`,
          count: 1,
          status: "completed",
          username: "system",
          mark: `成功创建${taskDecision.selectedTaskType}任务 | 任务ID: ${taskId} | 生成时间: ${new Date().toISOString()}`,
        });
      }

      return { created_task_ids: createdTaskIds };
    } catch (error) {
      return await this.handleGenerationError(error, orderInternalId);
    }
  }

  /**
   * 使用悲观锁获取订单信息
   */
  private async getOrderWithLock(
    orderInternalId: number
  ): Promise<Order | null> {
    return await this.dataSource.transaction(async (manager) => {
      return await manager.findOne(Order, {
        where: { ID: orderInternalId },
        lock: { mode: "pessimistic_write" },
      });
    });
  }

  /**
   * 处理已存在的任务
   */
  private async handleExistingTasks(
    orderInternalId: number,
    orderCode: string,
    isUpdate: boolean
  ): Promise<{ shouldSkip: boolean; result?: GenerateResult }> {
    const existingTasks = await this.followupTaskRepository.find({
      where: { order_id: orderInternalId },
    });

    if (isUpdate) {
      return await this.handleUpdateMode(
        existingTasks,
        orderInternalId,
        orderCode
      );
    } else {
      return this.handleCreateMode(existingTasks, orderCode);
    }
  }

  /**
   * 处理更新模式下的已存在任务
   */
  private async handleUpdateMode(
    existingTasks: FollowupTask[],
    orderInternalId: number,
    orderCode: string
  ): Promise<{ shouldSkip: boolean; result?: GenerateResult }> {
    if (existingTasks.length === 0) {
      return { shouldSkip: false };
    }

    // 检查是否有已开始的任务
    const startedTasks = existingTasks.filter(
      (task) => (task.status || "pending") !== "pending"
    );

    if (startedTasks.length > 0) {
      const firstStartedTask = startedTasks[0];
      const reason = `存在已开始任务(ID=${firstStartedTask.id} status=${firstStartedTask.status})，跳过变更`;

      await this.recordLog({
        title: `订单${orderCode}随访任务生成(更新)`,
        count: 0,
        status: "skipped",
        username: "system",
        mark: `跳过原因: ${reason} | 检查时间: ${new Date().toISOString()}`,
      });

      this.logger.log(`[随访任务] 订单${orderCode}存在已开始任务，跳过变更`);
      return {
        shouldSkip: true,
        result: { skipped: true, reason: "task_in_progress_or_completed" },
      };
    }

    // 删除所有待处理任务，准备重建
    await this.followupTaskRepository.delete({ order_id: orderInternalId });
    this.logger.log(`[随访任务] 订单${orderCode} 删除原有未开始任务后重建`);
    return { shouldSkip: false };
  }

  /**
   * 处理创建模式下的已存在任务
   */
  private handleCreateMode(
    existingTasks: FollowupTask[],
    orderCode: string
  ): { shouldSkip: boolean; result?: GenerateResult } {
    if (existingTasks.length > 0) {
      const reason = `订单${orderCode}已存在任务，跳过创建`;
      return {
        shouldSkip: true,
        result: { skipped: true, reason },
      };
    }
    return { shouldSkip: false };
  }

  /**
   * 判定任务类型
   */
  private async determineTaskType(
    orderInternalId: number,
    orderRow: Order,
    apiConfig: HospitalSystemApi
  ): Promise<TaskTypeDecision> {
    const hasMajorPositive = await this.checkMajorPositive(
      orderInternalId,
      apiConfig
    );
    const needPostCheck = this.checkPostCheckRequired(orderRow);

    let selectedTaskType: string | null = null;

    // 优先级：重大阳性 > 普通检后随访
    if (hasMajorPositive) {
      selectedTaskType = this.TASK_TYPES.MAJOR_POSITIVE;
    } else if (needPostCheck) {
      selectedTaskType = this.TASK_TYPES.NORMAL_POST_CHECK;
    }

    return {
      hasMajorPositive,
      needPostCheck,
      selectedTaskType,
    };
  }

  /**
   * 检查是否为重大阳性
   */
  private async checkMajorPositive(
    orderInternalId: number,
    apiConfig: HospitalSystemApi
  ): Promise<boolean> {
    try {
      const result = await this.dataSource
        .createQueryBuilder()
        .select("COUNT(*)", "count")
        .from(OrderSummary, "os")
        .innerJoin(Summary, "s", "s.ID = os.SummaryID")
        .where("os.OrderID = :orderId", { orderId: orderInternalId })
        .andWhere("os.hospital_id = :hospitalId", {
          hospitalId: apiConfig.hospitalId,
        })
        .andWhere("os.system_id = :systemId", { systemId: apiConfig.systemId })
        .andWhere("os.api_id = :apiId", { apiId: apiConfig.ID })
        .andWhere("s.isCritical = 1")
        .getRawOne();

      return parseInt(result?.count || "0") > 0;
    } catch (error) {
      this.logger.warn(
        `[随访任务] 判定重大阳性失败，将按无重大阳性处理: ${error.message}`
      );
      return false;
    }
  }

  /**
   * 检查是否需要检后随访
   */
  private checkPostCheckRequired(orderRow: Order): boolean {
    if (orderRow.charge === undefined || orderRow.charge === null) {
      // 若缺少费用字段，保守生成检后随访
      return true;
    }

    const charge = parseFloat(orderRow.charge.toString());
    return !isNaN(charge) && charge > this.POST_CHECK_THRESHOLD;
  }

  /**
   * 创建随访任务
   */
  private async createTask(
    orderInternalId: number,
    orderRow: Order,
    dictName: string,
    apiConfig: HospitalSystemApi
  ): Promise<number | null> {
    // 查找对应的任务字典
    const dict = await this.followupTaskDictRepository.findOne({
      where: {
        name: dictName,
        isAuto: true,
        isActive: true,
      },
    });

    const dictId = dict?.id || null;

    if (!dictId) {
      this.logger.warn(
        `[随访任务] 未找到字典：${dictName}，将继续创建任务但不绑定dict_id`
      );
    }

    const now = new Date();

    // 获取订单完成时间，优先从OrderHashMapping中获取
    let startDateTime: Date = now; // 默认使用当前时间

    try {
      const orderHashMapping = await this.orderHashMappingRepository.findOne({
        where: {
          orderId: orderInternalId,
          hospitalId: apiConfig.hospitalId,
          systemId: apiConfig.systemId,
          apiId: apiConfig.ID,
        },
      });

      if (orderHashMapping?.completedDateTime) {
        startDateTime = orderHashMapping.completedDateTime;
        this.logger.log(
          `[随访任务] 订单${orderInternalId}使用完成时间作为开始时间: ${startDateTime.toISOString()}`
        );
      } else {
        this.logger.warn(
          `[随访任务] 订单${orderInternalId}未找到完成时间，使用当前时间作为开始时间`
        );
      }
    } catch (error) {
      this.logger.error(
        `[随访任务] 获取订单${orderInternalId}完成时间失败: ${error.message}，使用当前时间`
      );
    }

    // 构建任务数据
    const followupTaskData = {
      order_id: orderInternalId,
      customer_id: orderRow.userId,
      dict_id: dictId,
      status: "pending",
      startDateTime: startDateTime,
      group_id: apiConfig.hospitalId || null,
      create_time: now,
      update_time: now,
    };

    // 创建并保存任务
    const task = this.followupTaskRepository.create(followupTaskData);
    const savedTask = await this.followupTaskRepository.save(task);

    this.logger.log(
      `[随访任务] 成功创建任务 ID=${savedTask.id}, 类型=${dictName}, 订单=${orderInternalId}`
    );

    return savedTask.id;
  }

  /**
   * 记录任务生成日志
   */
  private async recordLog(options: LogGenerationOptions): Promise<void> {
    try {
      const logData = {
        title: options.title,
        count: options.count,
        status: options.status,
        username: options.username,
        mark: options.mark,
      };

      const log = this.followupTaskGenerateLogRepository.create(logData);
      await this.followupTaskGenerateLogRepository.save(log);
    } catch (error) {
      this.logger.error(`[随访任务] 记录日志失败: ${error.message}`);
    }
  }

  /**
   * 处理生成任务过程中的错误
   */
  private async handleGenerationError(
    error: Error,
    orderInternalId: number
  ): Promise<GenerateResult> {
    const orderCode = orderInternalId.toString();

    // 记录错误日志
    await this.recordLog({
      title: `订单${orderCode}随访任务生成失败`,
      count: 0,
      status: "failed",
      username: "system",
      mark: `错误详情: ${error.message} | 失败时间: ${new Date().toISOString()} | 堆栈: ${error.stack?.substring(0, 200)}`,
    }).catch(() => {
      // 忽略日志记录失败
    });

    this.logger.error(`[随访任务] 生成失败: ${error.message}`, {
      order_id: orderInternalId,
      stack: error.stack,
    });

    return { error: error.message };
  }
}

import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { FollowupTask } from "../entities/followup-task.entity";
import { FollowupTaskDict } from "../../followup-task-dict/entities/followup-task-dict.entity";
import { FollowupTaskGenerateLog } from "../entities/followup-task-generate-log.entity";
import { Order } from "src/order/entities/order.entity";
import { HospitalSystemApi } from "src/hospital/entities/hospital-system-api.entity";
import { OrderHashMapping } from "src/order/entities/order_hash_mapping.entity";

/**
 * 随访任务公共服务
 * 提供随访任务生成过程中的通用功能
 */
@Injectable()
export class FollowupTaskCommonService {
  private readonly logger = new Logger(FollowupTaskCommonService.name);

  constructor(
    @InjectRepository(FollowupTask)
    private readonly followupTaskRepository: Repository<FollowupTask>,
    @InjectRepository(FollowupTaskDict)
    private readonly followupTaskDictRepository: Repository<FollowupTaskDict>,
    @InjectRepository(FollowupTaskGenerateLog)
    private readonly followupTaskGenerateLogRepository: Repository<FollowupTaskGenerateLog>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderHashMapping)
    private readonly orderHashMappingRepository: Repository<OrderHashMapping>
  ) {}

  /**
   * 记录任务生成日志
   * @param options 日志选项
   */
  async recordLog(options: {
    title: string;
    count: number;
    status: "completed" | "failed" | "cancelled";
    username: string;
    mark: string;
  }): Promise<void> {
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
      this.logger.error(`[随访任务公共] 记录日志失败: ${error.message}`);
    }
  }

  /**
   * 根据任务类型名称获取对应的任务类型ID数组
   * @param taskTypes 任务类型名称数组
   * @param orderCode 订单编码（用于日志）
   * @param logPrefix 日志前缀
   * @returns 任务类型ID数组
   */
  async getTaskTypeIds(
    taskTypes: string[],
    orderCode: string,
    logPrefix: string = "[随访任务公共]"
  ): Promise<number[]> {
    if (taskTypes.length === 0) {
      this.logger.warn(`${logPrefix} 订单${orderCode}没有确定的任务类型`);
      return [];
    }

    const taskTypeIds: number[] = [];

    for (const taskType of taskTypes) {
      try {
        const taskDicts = await this.followupTaskDictRepository.find({
          where: {
            name: taskType,
            is_auto: true,
            is_active: true,
          },
        });

        if (!taskDicts || taskDicts.length === 0) {
          this.logger.warn(
            `${logPrefix} 订单${orderCode}未找到任务类型「${taskType}」对应的有效任务字典记录`
          );
          continue;
        }

        const typeIds = taskDicts.map((dict) => dict.id);
        taskTypeIds.push(...typeIds);

        this.logger.log(
          `${logPrefix} 订单${orderCode}任务类型「${taskType}」获取到${typeIds.length}个字典ID: [${typeIds.join(", ")}]`
        );
      } catch (error) {
        this.logger.error(
          `${logPrefix} 订单${orderCode}获取任务类型「${taskType}」的字典ID失败: ${error.message}`
        );
      }
    }

    if (taskTypeIds.length === 0) {
      this.logger.warn(
        `${logPrefix} 订单${orderCode}所有任务类型[${taskTypes.join(", ")}]都未找到有效的字典记录`
      );
    }

    return taskTypeIds;
  }

  /**
   * 获取订单完成时间
   * @param orderInternalId 订单内部ID
   * @param orderCode 订单编码
   * @param apiConfig API配置
   * @param logPrefix 日志前缀
   * @returns 完成时间
   */
  async getOrderCompletedDateTime(
    orderInternalId: number,
    orderCode: string,
    apiConfig: HospitalSystemApi,
    logPrefix: string = "[随访任务公共]"
  ): Promise<Date> {
    try {
      // 先尝试从OrderHashMapping中获取completedDateTime
      const orderHashMapping = await this.orderHashMappingRepository.findOne({
        where: {
          orderId: orderInternalId,
          hospitalId: apiConfig.hospitalId,
          systemId: apiConfig.systemId,
          apiId: apiConfig.ID,
        },
      });

      if (orderHashMapping?.completedDateTime) {
        this.logger.debug(
          `${logPrefix} 订单${orderCode}从OrderHashMapping获取完成时间: ${orderHashMapping.completedDateTime}`
        );
        return orderHashMapping.completedDateTime;
      }

      // 如果OrderHashMapping中没有completedDateTime，则使用订单原有的orderTime
      const orderRow = await this.orderRepository.findOne({
        where: { ID: orderInternalId },
      });

      if (orderRow?.orderTime) {
        this.logger.debug(
          `${logPrefix} 订单${orderCode}从Order实体获取完成时间: ${orderRow.orderTime}`
        );
        return orderRow.orderTime;
      }

      this.logger.warn(
        `${logPrefix} 订单${orderCode}缺少完成时间，使用当前时间作为基准`
      );
      return new Date();
    } catch (error) {
      this.logger.error(
        `${logPrefix} 获取订单${orderCode}完成时间失败: ${error.message}，使用当前时间`
      );
      return new Date();
    }
  }

  /**
   * 处理已存在的任务（任务状态保护机制）
   * @param orderInternalId 订单内部ID
   * @param taskTypeIds 任务类型ID数组
   * @param orderCode 订单编码
   * @param logPrefix 日志前缀
   * @param isUpdate 是否为更新模式
   * @returns 处理结果 { shouldSkip: boolean, deletedTaskIds: number[] }
   */
  async handleExistingTasks(
    orderInternalId: number,
    taskTypeIds: number[],
    orderCode: string,
    logPrefix: string = "[随访任务公共]",
    isUpdate: boolean = false
  ): Promise<{ shouldSkip: boolean; deletedTaskIds: number[] }> {
    if (taskTypeIds.length === 0) {
      return { shouldSkip: true, deletedTaskIds: [] };
    }

    try {
      // 查询当前订单下相同类型ID的任务
      const existingTasks = await this.followupTaskRepository.find({
        where: {
          order_id: orderInternalId,
          dict_id: In(taskTypeIds),
        },
      });

      if (existingTasks.length === 0) {
        this.logger.log(
          `${logPrefix} 订单${orderCode}在任务类型[${taskTypeIds.join(", ")}]下没有已存在的任务，可以继续创建`
        );
        return { shouldSkip: false, deletedTaskIds: [] };
      }

      // 检查是否有非pending状态的任务
      const nonPendingTasks = existingTasks.filter(
        (task) => (task.status || "pending") !== "pending"
      );

      if (nonPendingTasks.length > 0) {
        const taskDetails = nonPendingTasks
          .map(
            (t) =>
              `ID=${t.id}(status=${t.status || "pending"})，dict_id=${t.dict_id}`
          )
          .join(", ");

        this.logger.log(
          `${logPrefix} 订单${orderCode}存在非pending状态的任务[${taskDetails}]，跳过处理`
        );
        return { shouldSkip: true, deletedTaskIds: [] };
      }

      // 删除所有pending状态的任务
      const pendingTasks = existingTasks.filter(
        (task) => (task.status || "pending") === "pending"
      );
      const pendingTaskIds = pendingTasks.map((task) => task.id);

      if (pendingTaskIds.length > 0) {
        // 记录取消任务的日志
        await this.recordLog({
          title: `订单${orderCode}随访任务取消${isUpdate ? "(更新)" : ""}`,
          count: pendingTaskIds.length,
          status: "cancelled",
          username: "system",
          mark: `取消原因: 任务重建 | 原任务ID: ${pendingTaskIds.join(", ")} | 取消时间: ${new Date().toISOString()}`,
        });

        await this.followupTaskRepository.delete({
          id: In(pendingTaskIds),
        });

        this.logger.log(
          `${logPrefix} 订单${orderCode}删除${pendingTaskIds.length}个pending状态任务（ID=[${pendingTaskIds.join(", ")}]），准备重建`
        );
      }

      return { shouldSkip: false, deletedTaskIds: pendingTaskIds };
    } catch (error) {
      this.logger.error(
        `${logPrefix} 订单${orderCode}处理已存在任务失败: ${error.message}`
      );
      return { shouldSkip: true, deletedTaskIds: [] };
    }
  }

  /**
   * 记录任务生成失败日志
   * @param orderCode 订单编码
   * @param errorMessage 错误信息
   * @param taskType 任务类型（可选）
   */
  async recordFailureLog(
    orderCode: string,
    errorMessage: string,
    taskType: string = "随访任务"
  ): Promise<void> {
    try {
      const failureLogData = {
        title: `订单${orderCode}${taskType}生成失败`,
        count: 0,
        status: "failed" as const,
        username: "system",
        mark: `错误详情: ${errorMessage} | 失败时间: ${new Date().toISOString()}`,
      };

      await this.recordLog(failureLogData);
    } catch (error) {
      this.logger.error(`[随访任务公共] 记录失败日志失败: ${error.message}`);
    }
  }

  /**
   * 根据任务ID记录任务创建日志
   * @param orderCode 订单编码
   * @param taskId 任务ID
   * @param taskTypeName 任务类型名称（可选）
   * @param additionalInfo 附加信息（可选）
   */
  async recordTaskCreationLog(
    orderCode: string,
    taskId: number,
    taskTypeName?: string,
    additionalInfo?: string
  ): Promise<void> {
    try {
      // 获取任务详情
      const task = await this.followupTaskRepository.findOne({
        where: { id: taskId },
      });

      if (!task) {
        this.logger.warn(
          `[随访任务公共] 任务ID ${taskId} 不存在，无法记录日志`
        );
        return;
      }

      // 获取任务字典信息
      let finalTaskTypeName = taskTypeName;
      if (!finalTaskTypeName) {
        const taskDict = await this.followupTaskDictRepository.findOne({
          where: { id: task.dict_id },
        });
        finalTaskTypeName = taskDict?.name || "未知类型";
      }

      this.logger.log(
        `[随访任务公共] 订单${orderCode}创建${finalTaskTypeName}，任务ID: ${taskId}`
      );

      // 记录任务生成日志
      const taskGenerationLogData = {
        title: `订单${orderCode}${finalTaskTypeName}生成`,
        count: 1,
        status: "completed" as const,
        username: "system",
        mark: `任务详情: 类型: ${finalTaskTypeName} | 任务ID: ${taskId}${additionalInfo ? ` | ${additionalInfo}` : ""}`,
      };

      await this.recordLog(taskGenerationLogData);
    } catch (error) {
      this.logger.error(
        `[随访任务公共] 记录任务${taskId}创建日志失败: ${error.message}`
      );
    }
  }

  /**
   * 获取订单基本信息
   * @param orderInternalId 订单内部ID
   * @returns 订单信息
   */
  async getOrderInfo(orderInternalId: number): Promise<Order | null> {
    try {
      return await this.orderRepository.findOne({
        where: { ID: orderInternalId },
      });
    } catch (error) {
      this.logger.error(
        `[随访任务公共] 获取订单${orderInternalId}信息失败: ${error.message}`
      );
      return null;
    }
  }

  /**
   * 创建基础随访任务数据对象
   * @param orderInternalId 订单内部ID
   * @param orderRow 订单数据
   * @param taskTypeId 任务类型ID
   * @param startDateTime 开始时间
   * @param apiConfig API配置
   * @param additionalData 附加数据（可选）
   * @returns 任务数据对象
   */
  createBaseFollowupTaskData(
    orderInternalId: number,
    orderRow: Order,
    taskTypeId: number,
    startDateTime: Date,
    apiConfig: HospitalSystemApi,
    additionalData?: Partial<FollowupTask>
  ): Partial<FollowupTask> {
    const now = new Date();

    const baseData = {
      order_id: orderInternalId,
      customer_id: orderRow.userId,
      dict_id: taskTypeId,
      status: "pending",
      startDateTime: startDateTime,
      group_id: apiConfig.hospitalId || null,
      create_time: now,
      update_time: now,
    };

    return { ...baseData, ...additionalData };
  }
}

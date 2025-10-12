import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository, In } from "typeorm";
import { FollowupTask } from "../entities/followup-task.entity";
import { FollowupTaskDict } from "../../followup-task-dict/entities/followup-task-dict.entity";
import { FollowupTaskGenerateLog } from "../entities/followup-task-generate-log.entity";
import { Summary } from "src/summary/entities/summary.entity";
import { HospitalSystemApi } from "src/hospital/entities/hospital-system-api.entity";
import { Order } from "src/order/entities/order.entity";
import { OrderSummary } from "src/summary/entities/order-summary.entity";
import { OrderHashMapping } from "src/order/entities/order_hash_mapping.entity";
import { FollowupTaskCommonService } from "./followup-task-common.service";
import {
  GenerateResult,
  GenerateTaskOptions,
  LogGenerationOptions,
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
    VIP_POST_CHECK: "VIP检后随访任务",
  } as const;

  // 费用阈值配置
  private readonly POST_CHECK_THRESHOLD = 500;
  private readonly VIP_THRESHOLD = 2500;

  constructor(
    @InjectRepository(FollowupTask)
    private readonly followupTaskRepository: Repository<FollowupTask>,
    @InjectRepository(FollowupTaskDict)
    private readonly followupTaskDictRepository: Repository<FollowupTaskDict>,
    @InjectRepository(FollowupTaskGenerateLog)
    private readonly followupTaskGenerateLogRepository: Repository<FollowupTaskGenerateLog>,
    @InjectRepository(OrderHashMapping)
    private readonly orderHashMappingRepository: Repository<OrderHashMapping>,
    @InjectRepository(OrderSummary)
    private readonly orderSummaryRepository: Repository<OrderSummary>,
    @InjectRepository(Summary)
    private readonly summaryRepository: Repository<Summary>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly followupTaskCommonService: FollowupTaskCommonService
  ) {}

  /**
   * 为订单生成随访任务 - 整合版本
   * 集成了所有业务逻辑：获取订单信息、判定任务类型、处理已存在任务、创建新任务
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
      // 步骤1: 获取订单信息
      const orderRow = await this.orderRepository.findOne({
        where: { ID: orderInternalId },
      });
      if (!orderRow) {
        throw new Error(`未找到订单: ${orderInternalId}`);
      }

      const orderCode = orderRow.orderCode || orderInternalId.toString();
      this.logger.log(`[随访任务] 开始处理订单${orderCode}的随访任务生成`);
      console.log(orderCode, "orderCode");
      // 步骤2: 判定任务类型并获取任务类型ID数组
      const hasMajorPositive = await this.checkMajorPositive(
        orderInternalId,
        apiConfig
      );
      const isVip = await this.checkVip(orderRow);
      const needPostCheck = this.checkPostCheckRequired(orderRow);

      let selectedTaskType: string | null = null;
      if (hasMajorPositive) {
        selectedTaskType = this.TASK_TYPES.MAJOR_POSITIVE;
      } else if (isVip) {
        selectedTaskType = this.TASK_TYPES.VIP_POST_CHECK;
      } else if (needPostCheck) {
        selectedTaskType = this.TASK_TYPES.NORMAL_POST_CHECK;
      }

      if (!selectedTaskType) {
        const reason = `订单${orderCode}不满足生成任务条件，无需处理`;
        this.logger.warn(`[随访任务] ${reason}`);
        return { skipped: true, reason };
      }

      // 步骤3: 查找对应的任务字典ID
      const taskDicts = await this.followupTaskDictRepository.find({
        where: {
          name: selectedTaskType,
          is_auto: true,
          is_active: true,
        },
      });

      if (!taskDicts || taskDicts.length === 0) {
        const reason = `未找到任务类型「${selectedTaskType}」对应的有效任务字典记录`;
        this.logger.warn(`[随访任务] ${reason}`);
        return { skipped: true, reason };
      }

      const taskTypeIds = taskDicts.map((dict) => dict.id);
      this.logger.log(
        `[随访任务] 订单${orderInternalId}匹配任务类型「${selectedTaskType}」，获取到${taskTypeIds.length}个任务字典ID: [${taskTypeIds.join(", ")}]`
      );

      // 步骤4: 处理已存在的任务（任务状态保护机制）
      let deletedTaskIds: number[] = [];
      if (taskTypeIds.length > 0) {
        const handleResult =
          await this.followupTaskCommonService.handleExistingTasks(
            orderInternalId,
            taskTypeIds,
            orderCode,
            "[随访任务]",
            isUpdate
          );

        if (handleResult.shouldSkip) {
          // 记录跳过日志
          if (handleResult.deletedTaskIds.length === 0) {
            await this.followupTaskCommonService.recordLog({
              title: `订单${orderCode}随访任务生成`,
              count: 0,
              status: "cancelled",
              username: "system",
              mark: `跳过原因: 存在已开始任务，无法处理 | 检查时间: ${new Date().toISOString()}`,
            });
          }
          return { skipped: true, reason: "task_in_progress_or_completed" };
        }

        deletedTaskIds = handleResult.deletedTaskIds;
      }

      // 步骤5: 获取订单完成时间
      const startDateTime =
        await this.followupTaskCommonService.getOrderCompletedDateTime(
          orderInternalId,
          orderCode,
          apiConfig,
          "[随访任务]"
        );

      // 步骤6: 批量创建随访任务
      const now = new Date();
      for (const taskTypeId of taskTypeIds) {
        const followupTaskData =
          this.followupTaskCommonService.createBaseFollowupTaskData(
            orderInternalId,
            orderRow,
            taskTypeId,
            startDateTime,
            apiConfig
          );

        const task = this.followupTaskRepository.create(followupTaskData);
        const savedTask = await this.followupTaskRepository.save(task);

        createdTaskIds.push(savedTask.id);
        this.logger.log(
          `[随访任务] 成功创建任务 ID=${savedTask.id}, 任务类型ID=${taskTypeId}, 订单=${orderInternalId}`
        );
      }

      // 步骤7: 记录成功日志
      if (createdTaskIds.length > 0) {
        const isTaskRebuilt = deletedTaskIds.length > 0;
        const markDetails = [
          `成功创建${selectedTaskType}任务`,
          `任务ID: ${createdTaskIds.join(", ")}`,
          isTaskRebuilt
            ? `任务重建: 删除了${deletedTaskIds.length}个pending任务 [${deletedTaskIds.join(", ")}]`
            : "新建任务",
          `生成时间: ${new Date().toISOString()}`,
        ];

        await this.followupTaskCommonService.recordLog({
          title: `订单${orderCode}随访任务生成${isTaskRebuilt ? "(重建)" : ""}`,
          count: createdTaskIds.length,
          status: "completed",
          username: "system",
          mark: markDetails.join(" | "),
        });
      }

      return { created_task_ids: createdTaskIds };
    } catch (error) {
      return await this.handleGenerationError(error, orderInternalId);
    }
  }

  /**
   * 检查是否为重大阳性
   */
  private async checkMajorPositive(
    orderInternalId: number,
    apiConfig: HospitalSystemApi
  ): Promise<boolean> {
    try {
      // 使用实体仓储查询替代SQL查询
      const orderSummaries = await this.orderSummaryRepository.find({
        where: {
          orderId: orderInternalId,
          hospitalId: apiConfig.hospitalId,
          systemId: apiConfig.systemId,
          apiId: apiConfig.ID,
        },
      });
      // 是否存在阳性小结
      if (orderSummaries.length === 0) {
        return false;
      }

      // 手动查询Summary实体检查是否有重大阳性

      // 小结报告标题包含"★"符号：sumReport.Title.Contains("★")
      // 小结报告严重等级大于0：sumReport.Level > 0  暂时用IsCritical判断
      // -----
      const summaryIds = orderSummaries.map((os) => os.summaryId);
      const criticalSummarieCount = await this.summaryRepository
        .createQueryBuilder("summary")
        .where("summary.ID IN (:...summaryIds)", { summaryIds })
        .orWhere("summary.isCritical = 1")
        .orWhere("summary.diagnosisName LIKE :star", { star: "%★%" })
        .getCount();

      return criticalSummarieCount > 0;
    } catch (error) {
      this.logger.warn(
        `[随访任务] 判定重大阳性失败，将按无重大阳性处理: ${error.message}`
      );
      return false;
    }
  }

  /**
   * 检查是否为VIP
   * 客户是VIP / 金额 >= 2500
   */
  private async checkVip(orderRow: Order) {
    if (orderRow.isVip) {
      return true;
    }
    if (orderRow.charge === undefined || orderRow.charge === null) {
      return false;
    }
    const charge = parseFloat(orderRow.charge.toString());
    return !isNaN(charge) && charge > this.VIP_THRESHOLD;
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
   * 处理生成任务过程中的错误
   */
  private async handleGenerationError(
    error: Error,
    orderInternalId: number
  ): Promise<GenerateResult> {
    const orderCode = orderInternalId.toString();

    // 记录错误日志
    await this.followupTaskCommonService.recordFailureLog(
      orderCode,
      error.message,
      "随访任务"
    );

    this.logger.error(`[随访任务] 生成失败: ${error.message}`, {
      order_id: orderInternalId,
      stack: error.stack,
    });

    return { error: error.message };
  }
}

import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource, In } from "typeorm";
import { FollowupTask } from "../entities/followup-task.entity";
import { FollowupTaskDict } from "../entities/followup-task-dict.entity";
import { FollowupTaskGenerateLog } from "../entities/followup-task-generate-log.entity";
import { OrderSummary } from "src/summary/entities/order-summary.entity";
import { SummaryRecheck } from "src/summary/entities/summary_recheck.entity";
import { Summary } from "src/summary/entities/summary.entity";
import { Order } from "src/order/entities/order.entity";
import { HospitalSystemApi } from "src/hospital/entities/hospital-system-api.entity";
import { SummaryAiDify } from "src/order/entities/summary_aidify.entity";
import { SummaryAiDifyRecheck } from "src/order/entities/summary_aidify_recheck.entity";
import { OrderHashMapping } from "src/order/entities/order_hash_mapping.entity";
import { FollowupTaskCommonService } from "./followup-task-common.service";

export interface RecheckGroup {
  months: number;
  isCritical: number;
  records: any[];
}

@Injectable()
export class RecheckFollowupTaskService {
  private readonly logger = new Logger(RecheckFollowupTaskService.name);

  // 任务类型配置
  private readonly TASK_TYPES = {
    MAJOR_RECHECK_POSITIVE: "重大阳性复查随访任务",
    NORMAL_RECHECK_POST_CHECK: "普通检后复查随访任务",
  } as const;

  constructor(
    @InjectRepository(FollowupTask)
    private followupTaskRepository: Repository<FollowupTask>,
    @InjectRepository(FollowupTaskDict)
    private followupTaskDictRepository: Repository<FollowupTaskDict>,
    @InjectRepository(FollowupTaskGenerateLog)
    private followupTaskGenerateLogRepository: Repository<FollowupTaskGenerateLog>,
    @InjectRepository(OrderSummary)
    private orderSummaryRepository: Repository<OrderSummary>,
    @InjectRepository(SummaryRecheck)
    private summaryRecheckRepository: Repository<SummaryRecheck>,
    @InjectRepository(Summary)
    private summaryRepository: Repository<Summary>,
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(HospitalSystemApi)
    private hospitalSystemApiRepository: Repository<HospitalSystemApi>,
    @InjectRepository(SummaryAiDify)
    private summaryAiDifyRepository: Repository<SummaryAiDify>,
    @InjectRepository(SummaryAiDifyRecheck)
    private summaryAiDifyRecheckRepository: Repository<SummaryAiDifyRecheck>,
    @InjectRepository(OrderHashMapping)
    private orderHashMappingRepository: Repository<OrderHashMapping>,
    private dataSource: DataSource,
    private readonly followupTaskCommonService: FollowupTaskCommonService
  ) {}

  /**
   * 生成复查随访任务（基于SummaryRecheck数据）
   * 新业务流程：
   * 1. 根据任务类型获取对应的任务类型ID数组
   * 2. 查询当前订单下相同类型ID的数据，处理任务状态
   * 3. 创建当前任务类型的随访任务
   *
   * @param orderInternalId 订单内部ID
   * @returns 创建的任务ID数组
   */
  async generateRecheckFollowupTasks(
    orderInternalId: number
  ): Promise<number[]> {
    const createdTaskIds: number[] = [];
    let orderCode = "";

    try {
      // 1. 通过订单ID查询订单数据
      const orderRow = await this.ordersRepository.findOne({
        where: { ID: orderInternalId },
      });

      if (!orderRow) {
        this.logger.error(
          `[复查随访任务] 未找到订单ID为${orderInternalId}的订单`
        );
        return [];
      }

      orderCode = orderRow.orderCode;

      // 2. 通过订单中的API信息查询Hospital System API配置
      const apiConfig = await this.hospitalSystemApiRepository.findOne({
        where: {
          ID: orderRow.apiId,
          hospitalId: orderRow.hospitalId,
          systemId: orderRow.systemId,
        },
      });

      if (!apiConfig) {
        this.logger.error(
          `[复查随访任务] 未找到订单${orderCode}对应的API配置 (apiId: ${orderRow.apiId}, hospitalId: ${orderRow.hospitalId}, systemId: ${orderRow.systemId})`
        );
        return [];
      }

      // 3. 获取复查任务相关数据并判定需要生成的任务类型
      const taskTypeInfo = await this.getTaskTypeInfo(
        orderInternalId,
        orderCode,
        apiConfig
      );

      if (!taskTypeInfo.hasRecheckData) {
        this.logger.log(`[复查随访任务] 订单${orderCode}没有需要复查的数据`);
        return [];
      }

      // 4. 根据任务类型获取对应的任务类型ID数组
      const taskTypeIds = await this.followupTaskCommonService.getTaskTypeIds(
        taskTypeInfo.taskTypes,
        orderCode,
        "[复查随访任务]"
      );

      if (taskTypeIds.length === 0) {
        this.logger.warn(
          `[复查随访任务] 订单${orderCode}未找到有效的任务类型ID`
        );
        return [];
      }

      // 5. 处理当前订单下相同类型ID的已存在任务
      const handleResult =
        await this.followupTaskCommonService.handleExistingTasks(
          orderInternalId,
          taskTypeIds,
          orderCode,
          "[复查随访任务]"
        );

      if (handleResult.shouldSkip) {
        return [];
      }

      // 6. 创建复查随访任务
      const taskCreationResults = await this.createRecheckTasksByTypeIds(
        taskTypeIds,
        orderInternalId,
        orderRow,
        taskTypeInfo.completedDateTime,
        apiConfig,
        taskTypeInfo.summaryBasedRecheckData
      );

      createdTaskIds.push(...taskCreationResults);

      // 7. 记录任务创建日志
      for (const taskId of taskCreationResults) {
        await this.logTaskCreationById(
          orderCode,
          taskId,
          taskTypeInfo.summaryBasedRecheckData
        );
      }

      return createdTaskIds;
    } catch (error) {
      this.logger.error("[复查随访任务] 生成失败: " + error.message, {
        order_id: orderInternalId,
        order_code: orderCode,
        stack: error.stack,
      });

      // 记录失败日志
      try {
        await this.followupTaskCommonService.recordFailureLog(
          orderCode,
          error.message,
          "复查随访任务"
        );
      } catch (ignored) {
        // 忽略日志记录失败
      }

      throw error;
    }
  }

  /**
   * 获取任务类型相关信息
   * @param orderInternalId 订单内部ID
   * @param orderCode 订单编码
   * @param apiConfig API配置
   * @returns 任务类型信息
   */
  private async getTaskTypeInfo(
    orderInternalId: number,
    orderCode: string,
    apiConfig: HospitalSystemApi
  ): Promise<{
    hasRecheckData: boolean;
    taskTypes: string[];
    completedDateTime: Date;
    summaryBasedRecheckData: any[];
  }> {
    // 获取OrderSummary数据
    const orderSummaries = await this.orderSummaryRepository.find({
      where: {
        orderId: orderInternalId,
        hospitalId: apiConfig.hospitalId,
        systemId: apiConfig.systemId,
        apiId: apiConfig.ID,
      },
    });

    if (!orderSummaries || orderSummaries.length === 0) {
      return {
        hasRecheckData: false,
        taskTypes: [],
        completedDateTime: new Date(),
        summaryBasedRecheckData: [],
      };
    }

    const summaryIds = orderSummaries.map((os) => os.summaryId);

    // 获取Summary数据
    const summaries = await this.summaryRepository.find({
      where: {
        ID: In(summaryIds),
      },
    });

    // 获取SummaryRecheck数据
    const summaryRechecks = await this.summaryRecheckRepository.find({
      where: {
        summaryId: In(summaryIds),
      },
    });

    // 过滤months > 0的记录
    const validSummaryRechecks = summaryRechecks.filter((sr) => {
      const monthsNum = parseInt(sr.months) || 0;
      return monthsNum > 0;
    });

    // 获取SummaryAiDify数据
    const summaryAiDifies = await this.summaryAiDifyRepository.find({
      where: {
        summaryId: In(summaryIds),
      },
    });

    // 获取SummaryAiDifyRecheck数据
    const aiDifyIds = summaryAiDifies.map((ai) => ai.id);
    let aiDifyRechecks: SummaryAiDifyRecheck[] = [];
    if (aiDifyIds.length > 0) {
      aiDifyRechecks = await this.summaryAiDifyRecheckRepository.find({
        where: {
          SummaryAiDifyID: In(aiDifyIds),
        },
      });
    }

    // 检查是否有复查数据
    const hasRecheckData =
      validSummaryRechecks.length > 0 || aiDifyRechecks.length > 0;

    if (!hasRecheckData) {
      return {
        hasRecheckData: false,
        taskTypes: [],
        completedDateTime: new Date(),
        summaryBasedRecheckData: [],
      };
    }

    // 获取订单完成时间
    const completedDateTime =
      await this.followupTaskCommonService.getOrderCompletedDateTime(
        orderInternalId,
        orderCode,
        apiConfig,
        "[复查随访任务]"
      );

    // 整合所有复查数据
    const summaryBasedRecheckData = this.mergeRecheckData(
      summaries,
      validSummaryRechecks,
      summaryAiDifies,
      aiDifyRechecks
    );

    // 判定需要生成的任务类型
    const taskTypes = this.determineTaskTypes(summaryBasedRecheckData);

    return {
      hasRecheckData: true,
      taskTypes,
      completedDateTime,
      summaryBasedRecheckData,
    };
  }

  /**
   * 获取订单完成时间
   * @param orderInternalId 订单内部ID
   * @param orderCode 订单编码
   * @param apiConfig API配置
   * @returns 完成时间
   */
  private async getOrderCompletedDateTime(
    orderInternalId: number,
    orderCode: string,
    apiConfig: HospitalSystemApi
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
          `[复查随访任务] 订单${orderCode}从OrderHashMapping获取完成时间: ${orderHashMapping.completedDateTime}`
        );
        return orderHashMapping.completedDateTime;
      }

      // 如果OrderHashMapping中没有completedDateTime，则使用订单原有的orderTime
      const orderRow = await this.ordersRepository.findOne({
        where: { ID: orderInternalId },
      });

      if (orderRow?.orderTime) {
        this.logger.debug(
          `[复查随访任务] 订单${orderCode}从Order实体获取完成时间: ${orderRow.orderTime}`
        );
        return orderRow.orderTime;
      }

      this.logger.warn(
        `[复查随访任务] 订单${orderCode}缺少完成时间，使用当前时间作为基准`
      );
      return new Date();
    } catch (error) {
      this.logger.error(
        `[复查随访任务] 获取订单${orderCode}完成时间失败: ${error.message}，使用当前时间`
      );
      return new Date();
    }
  }

  /**
   * 判定需要生成的任务类型
   * @param summaryBasedRecheckData 复查数据
   * @returns 任务类型数组
   */
  private determineTaskTypes(summaryBasedRecheckData: any[]): string[] {
    const taskTypes = new Set<string>();

    for (const summaryRecord of summaryBasedRecheckData) {
      const { isCritical } = summaryRecord;

      if (isCritical === 1) {
        taskTypes.add(this.TASK_TYPES.MAJOR_RECHECK_POSITIVE);
      } else {
        taskTypes.add(this.TASK_TYPES.NORMAL_RECHECK_POST_CHECK);
      }
    }

    return Array.from(taskTypes);
  }

  /**
   * 根据任务类型获取对应的任务类型ID数组
   * @param taskTypes 任务类型名称数组
   * @param orderCode 订单编码（用于日志）
   * @returns 任务类型ID数组
   */
  private async getTaskTypeIds(
    taskTypes: string[],
    orderCode: string
  ): Promise<number[]> {
    if (taskTypes.length === 0) {
      this.logger.warn(`[复查随访任务] 订单${orderCode}没有确定的任务类型`);
      return [];
    }

    const taskTypeIds: number[] = [];

    for (const taskType of taskTypes) {
      try {
        const taskDicts = await this.followupTaskDictRepository.find({
          where: {
            name: taskType,
            isAuto: true,
            isActive: true,
          },
        });

        if (!taskDicts || taskDicts.length === 0) {
          this.logger.warn(
            `[复查随访任务] 订单${orderCode}未找到任务类型「${taskType}」对应的有效任务字典记录`
          );
          continue;
        }

        const typeIds = taskDicts.map((dict) => dict.id);
        taskTypeIds.push(...typeIds);

        this.logger.log(
          `[复查随访任务] 订单${orderCode}任务类型「${taskType}」获取到${typeIds.length}个字典ID: [${typeIds.join(", ")}]`
        );
      } catch (error) {
        this.logger.error(
          `[复查随访任务] 订单${orderCode}获取任务类型「${taskType}」的字典ID失败: ${error.message}`
        );
      }
    }

    if (taskTypeIds.length === 0) {
      this.logger.warn(
        `[复查随访任务] 订单${orderCode}所有任务类型[${taskTypes.join(", ")}]都未找到有效的字典记录`
      );
    }

    return taskTypeIds;
  }

  /**
   * 处理当前订单下相同类型ID的已存在任务
   * @param orderInternalId 订单内部ID
   * @param taskTypeIds 任务类型ID数组
   * @param orderCode 订单编码
   * @returns 是否应该跳过任务创建
   */
  private async handleExistingTasksByTypeIds(
    orderInternalId: number,
    taskTypeIds: number[],
    orderCode: string
  ): Promise<boolean> {
    if (taskTypeIds.length === 0) {
      return true;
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
          `[复查随访任务] 订单${orderCode}在任务类型[${taskTypeIds.join(", ")}]下没有已存在的任务，可以继续创建`
        );
        return false;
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
          `[复查随访任务] 订单${orderCode}存在非pending状态的任务[${taskDetails}]，跳过处理`
        );
        return true;
      }

      // 删除所有pending状态的任务
      const pendingTasks = existingTasks.filter(
        (task) => (task.status || "pending") === "pending"
      );
      const pendingTaskIds = pendingTasks.map((task) => task.id);

      if (pendingTaskIds.length > 0) {
        await this.followupTaskRepository.delete({
          id: In(pendingTaskIds),
        });

        this.logger.log(
          `[复查随访任务] 订单${orderCode}删除${pendingTaskIds.length}个pending状态任务（ID=[${pendingTaskIds.join(", ")}]），准备重建`
        );
      }

      return false;
    } catch (error) {
      this.logger.error(
        `[复查随访任务] 订单${orderCode}处理已存在任务失败: ${error.message}`
      );
      return true;
    }
  }

  /**
   * 根据任务类型ID数组创建复查随访任务
   * @param taskTypeIds 任务类型ID数组
   * @param orderInternalId 订单内部ID
   * @param orderRow 订单数据
   * @param completedDateTime 完成时间
   * @param apiConfig API配置
   * @param summaryBasedRecheckData 复查数据
   * @returns 创建的任务ID数组
   */
  private async createRecheckTasksByTypeIds(
    taskTypeIds: number[],
    orderInternalId: number,
    orderRow: Order,
    completedDateTime: Date,
    apiConfig: HospitalSystemApi,
    summaryBasedRecheckData: any[]
  ): Promise<number[]> {
    const createdTaskIds: number[] = [];
    const now = new Date();

    // 按复查时间months和任务类型isCritical进行分组
    const groupedRecheckData = this.groupRecheckData(summaryBasedRecheckData);

    // 为每个分组创建一个合并任务，但只创建对应taskTypeIds的任务
    for (const recheckGroup of Object.values(groupedRecheckData)) {
      const { isCritical } = recheckGroup;

      // 根据isCritical字段选择字典名称
      const recheckDictName =
        isCritical === 1
          ? this.TASK_TYPES.MAJOR_RECHECK_POSITIVE
          : this.TASK_TYPES.NORMAL_RECHECK_POST_CHECK;

      // 获取对应的复查随访任务字典ID
      const recheckDict = await this.followupTaskDictRepository.findOne({
        where: {
          name: recheckDictName,
          isAuto: true,
          isActive: true,
        },
      });

      if (!recheckDict || !taskTypeIds.includes(recheckDict.id)) {
        continue; // 跳过不在目标任务类型列表中的任务
      }

      const taskId = await this.createRecheckTask(
        recheckGroup,
        orderInternalId,
        orderRow,
        completedDateTime,
        now,
        apiConfig,
        summaryBasedRecheckData
      );

      if (taskId) {
        createdTaskIds.push(taskId);
      }
    }

    return createdTaskIds;
  }

  /**
   * 根据任务ID记录任务创建日志
   * @param orderCode 订单编码
   * @param taskId 任务ID
   * @param summaryBasedRecheckData 复查数据
   */
  private async logTaskCreationById(
    orderCode: string,
    taskId: number,
    summaryBasedRecheckData: any[]
  ): Promise<void> {
    try {
      // 获取任务详情
      const task = await this.followupTaskRepository.findOne({
        where: { id: taskId },
      });

      if (!task) {
        this.logger.warn(
          `[复查随访任务] 任务ID ${taskId} 不存在，无法记录日志`
        );
        return;
      }

      // 获取任务字典信息
      const taskDict = await this.followupTaskDictRepository.findOne({
        where: { id: task.dict_id },
      });

      const taskTypeName = taskDict?.name || "未知类型";
      const summaryRecordCount = summaryBasedRecheckData.length;
      const summaryIds = summaryBasedRecheckData
        .map((summaryRecord) => summaryRecord.ID)
        .filter((id) => id);

      this.logger.log(
        `[复查随访任务] 订单${orderCode}创建${taskTypeName}，任务ID: ${taskId}，合并${summaryRecordCount}条复查记录`
      );

      // 记录任务生成日志
      const taskGenerationLogData = {
        title: `订单${orderCode}${taskTypeName}生成`,
        count: 1,
        status: "completed" as const,
        username: "system",
        mark: `任务详情: 合并${summaryRecordCount}条记录 | 摘要IDs: ${summaryIds.join(", ")} | 类型: ${taskTypeName} | 任务ID: ${taskId}`,
      };

      const taskGenerationLog = this.followupTaskGenerateLogRepository.create(
        taskGenerationLogData
      );
      await this.followupTaskGenerateLogRepository.save(taskGenerationLog);
    } catch (error) {
      this.logger.error(
        `[复查随访任务] 记录任务${taskId}创建日志失败: ${error.message}`
      );
    }
  }

  /**
   * 整合所有复查数据
   * @param summaryRechecks SummaryRecheck数据
   * @param summaryAiDifies SummaryAiDify数据
   * @param aiDifyRechecks SummaryAiDifyRecheck数据
   * @returns 以Summary为主体的合并数据
   */
  private mergeRecheckData(
    summaries: Summary[],
    summaryRechecks: SummaryRecheck[],
    summaryAiDifies: SummaryAiDify[],
    aiDifyRechecks: SummaryAiDifyRecheck[]
  ): any[] {
    const summaryBasedData: any[] = [];

    // 创建映射以便快速查找
    const summaryToRecheckMap = new Map<number, SummaryRecheck[]>();
    const summaryToAiDifyMap = new Map<number, SummaryAiDify[]>();
    const aiDifyToRecheckMap = new Map<number, SummaryAiDifyRecheck[]>();

    // 按summaryId分组SummaryRecheck数据
    summaryRechecks.forEach((recheckRecord) => {
      const summaryId = recheckRecord.summaryId;
      if (!summaryToRecheckMap.has(summaryId)) {
        summaryToRecheckMap.set(summaryId, []);
      }
      // 只包含months > 0的复查数据
      const monthsNum = parseInt(recheckRecord.months) || 0;
      if (monthsNum > 0) {
        summaryToRecheckMap.get(summaryId).push(recheckRecord);
      }
    });

    // 按summaryId分组SummaryAiDify数据
    summaryAiDifies.forEach((aiDifyRecord) => {
      const summaryId = aiDifyRecord.summaryId;
      if (!summaryToAiDifyMap.has(summaryId)) {
        summaryToAiDifyMap.set(summaryId, []);
      }
      summaryToAiDifyMap.get(summaryId).push(aiDifyRecord);
    });

    // 按SummaryAiDifyID分组SummaryAiDifyRecheck数据
    aiDifyRechecks.forEach((aiDifyRecheckRecord) => {
      const aiDifyId = aiDifyRecheckRecord.SummaryAiDifyID;
      if (!aiDifyToRecheckMap.has(aiDifyId)) {
        aiDifyToRecheckMap.set(aiDifyId, []);
      }
      aiDifyToRecheckMap.get(aiDifyId).push(aiDifyRecheckRecord);
    });

    // 循环summary数组，构建以Summary为主体的数据结构
    summaries.forEach((summaryRecord) => {
      const summaryId = summaryRecord.ID;

      // 获取该Summary关联的复查数据
      const summaryRecheckList = summaryToRecheckMap.get(summaryId) || [];

      // 获取该Summary关联的AiDify数据
      const summaryAiDifyList = summaryToAiDifyMap.get(summaryId) || [];

      // 构建summaryAiDify结构，包含其复查数据
      const enrichedAiDifyData = summaryAiDifyList.map((aiDifyRecord) => {
        const currentAiDifyRechecks =
          aiDifyToRecheckMap.get(aiDifyRecord.id) || [];
        return {
          ...aiDifyRecord,
          airecheck: currentAiDifyRechecks,
        };
      });

      // 构建以Summary为主体的数据结构
      // 只有当Summary有复查数据时才加入结果集
      if (summaryRecheckList.length > 0) {
        summaryBasedData.push({
          ...summaryRecord,
          recheck: summaryRecheckList,
          summaryAiDify: enrichedAiDifyData,
        });
      }
    });

    return summaryBasedData;
  }

  /**
   * 对复查数据进行分组
   *
   * @param summaryBasedRecheckData 以Summary为主体的复查数据
   * @returns 分组后的数据
   */
  private groupRecheckData(
    summaryBasedRecheckData: any[]
  ): Record<string, RecheckGroup> {
    const recheckGroupsByKey: Record<string, RecheckGroup> = {};

    // 遍历每个Summary对象
    for (const summaryRecord of summaryBasedRecheckData) {
      const { recheck, isCritical } = summaryRecord;

      // 遍历每个Summary的复查数据
      for (const recheckRecord of recheck) {
        const months = parseInt(recheckRecord.months) || 0;
        const groupKey = `${months}_${isCritical}`;

        if (!recheckGroupsByKey[groupKey]) {
          recheckGroupsByKey[groupKey] = {
            months,
            isCritical,
            records: [],
          };
        }

        // 将整个Summary对象加入分组，并标记当前的复查项
        recheckGroupsByKey[groupKey].records.push({
          ...summaryRecord,
          currentRecheck: recheckRecord, // 标记当前引起分组的复查项
        });
      }
    }

    return recheckGroupsByKey;
  }

  /**
   * 创建复查任务
   *
   * @param recheckGroup 分组数据
   * @param orderInternalId 订单内部ID
   * @param orderRow 订单数据
   * @param completedDateTime 完成时间
   * @param now 当前时间
   * @param apiConfig API配置
   * @param completeSummaryData 所有复查数据
   * @returns 任务ID
   */
  private async createRecheckTask(
    recheckGroup: RecheckGroup,
    orderInternalId: number,
    orderRow: Order,
    completedDateTime: Date,
    now: Date,
    apiConfig: HospitalSystemApi,
    completeSummaryData: any[]
  ): Promise<number | null> {
    const { months, isCritical, records: summaryRecords } = recheckGroup;

    // 根据isCritical字段选择字典名称
    const recheckDictName =
      isCritical === 1
        ? this.TASK_TYPES.MAJOR_RECHECK_POSITIVE
        : this.TASK_TYPES.NORMAL_RECHECK_POST_CHECK;

    // 获取对应的复查随访任务字典
    const recheckDict = await this.followupTaskDictRepository.findOne({
      where: {
        name: recheckDictName,
        isAuto: true,
        isActive: true,
      },
    });

    const recheckDictId = recheckDict?.id || 0;

    if (!recheckDict) {
      this.logger.warn(
        `[复查随访任务] 未找到字典：${recheckDictName}，使用默认dict_id=0`
      );
    }

    // 计算任务起始时间：订单完成时间 + months月
    const startDateTime = new Date(completedDateTime);
    startDateTime.setMonth(startDateTime.getMonth() + months);

    // 构建HTML格式的备注信息
    const taskNotesHtml = this.generateGroupedRecheckHtml(
      completeSummaryData,
      completedDateTime
    );

    const followupTaskData = {
      order_id: orderInternalId,
      customer_id: orderRow.userId,
      dict_id: recheckDictId,
      status: "pending",
      // priority: isCritical === 1 ? "high" : "normal",
      // contact_method: "phone",
      notes: taskNotesHtml,
      startDateTime: startDateTime,
      group_id: apiConfig.hospitalId || null,
      create_time: now,
      update_time: now,
    };

    const followupTask = this.followupTaskRepository.create(followupTaskData);
    const createdFollowupTask =
      await this.followupTaskRepository.save(followupTask);

    return createdFollowupTask.id;
  }

  /**
   * 记录复查任务创建日志
   *
   * @param orderCode 订单编码
   * @param recheckGroup 分组数据
   * @param taskId 任务ID
   */
  private async logRecheckTaskCreation(
    orderCode: string,
    recheckGroup: RecheckGroup,
    taskId: number
  ): Promise<void> {
    const { months, isCritical, records: summaryRecords } = recheckGroup;

    const recheckDictName =
      isCritical === 1
        ? this.TASK_TYPES.MAJOR_RECHECK_POSITIVE
        : this.TASK_TYPES.NORMAL_RECHECK_POST_CHECK;

    const summaryRecordCount = summaryRecords.length;

    this.logger.log(
      `[复查随访任务] 订单${orderCode}创建${recheckDictName}，${months}月后执行，合并${summaryRecordCount}条复查记录，任务ID: ${taskId}`
    );

    // 记录任务生成日志，包含合并的摘要信息
    // 现在summaryRecord包含整个Summary对象，使用ID字段
    const summaryIds = summaryRecords
      .map((summaryRecord) => summaryRecord.ID)
      .filter((id) => id);

    const startDateTime = new Date();
    startDateTime.setMonth(startDateTime.getMonth() + months);

    const taskGenerationLogData = {
      title: `订单${orderCode}${recheckDictName}生成`,
      count: 1,
      status: "completed" as const,
      username: "system",
      mark: `任务详情: ${months}月后执行，合并${summaryRecordCount}条记录 | 摘要IDs: ${summaryIds.join(", ")} | 起始时间: ${startDateTime.toISOString()} | 类型: ${recheckDictName} | 任务ID: ${taskId}`,
    };

    const taskGenerationLog = this.followupTaskGenerateLogRepository.create(
      taskGenerationLogData
    );
    await this.followupTaskGenerateLogRepository.save(taskGenerationLog);
  }

  /**
   * 生成按月份分组的复查任务HTML格式内容
   *
   * @param summaryBasedData 以Summary为主体的复查数据
   * @param baseDateTime 基准时间
   * @returns HTML格式字符串
   */
  private generateGroupedRecheckHtml(
    summaryBasedData: any[],
    baseDateTime: Date
  ): string {
    if (!summaryBasedData.length) {
      return "";
    }

    // 按复查月份分组
    const recheckMonthGroups = new Map<number, any[]>();

    // 遍历每个Summary，提取其复查数据按月份分组
    summaryBasedData.forEach((summaryRecord) => {
      const { recheck } = summaryRecord;

      recheck.forEach((recheckRecord) => {
        const months = parseInt(recheckRecord.months) || 3; // 默认3个月
        if (!recheckMonthGroups.has(months)) {
          recheckMonthGroups.set(months, []);
        }

        // 构建用于HTML显示的记录
        recheckMonthGroups.get(months).push({
          diagnosisName: summaryRecord.diagnosisName || "未知病症",
          summaryAdvise: summaryRecord.summaryAdvise || "",
          checkItem:
            recheckRecord.unionNames ||
            summaryRecord.summaryAdvise ||
            "定期检查",
          departments: "专科门诊", // SummaryRecheck没有科室信息，使用默认值
          summaryId: summaryRecord.ID,
        });
      });
    });

    // 按月份排序
    const sortedRecheckMonths = Array.from(recheckMonthGroups.keys()).sort(
      (a, b) => a - b
    );

    let generatedHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>随访任务安排</title>
</head>
<body>
  <article>`;

    // 为每个月份生成一个section
    sortedRecheckMonths.forEach((months) => {
      const recheckRecords = recheckMonthGroups.get(months);
      const recheckDate = new Date(baseDateTime);
      recheckDate.setMonth(recheckDate.getMonth() + months);

      const formattedDate = recheckDate.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      generatedHtml += `
    <section>
      <h3>${months}个月后复查（${formattedDate}）</h3>
      <ul>`;

      // 按病症分组处理记录
      recheckRecords.forEach((recheckDisplayRecord, index) => {
        const diagnosisName = recheckDisplayRecord.diagnosisName;
        const checkItem = recheckDisplayRecord.checkItem;
        const departments = recheckDisplayRecord.departments;

        if (recheckRecords.length === 1) {
          // 只有一个病症时
          generatedHtml += `
        <li><strong>病症：</strong>${diagnosisName}</li>
        <li><strong>复查项目：</strong>${checkItem}</li>
        <li><strong>推荐科室：</strong>${departments}</li>`;
        } else {
          // 多个病症时
          generatedHtml += `
        <li><strong>病症${index + 1}：</strong>${diagnosisName}
          <ul>
            <li><strong>复查项目：</strong>${checkItem}</li>
            <li><strong>推荐科室：</strong>${departments}</li>
          </ul>
        </li>`;
        }
      });

      generatedHtml += `
      </ul>
    </section>`;
    });

    generatedHtml += `
  </article>
</body>
</html>`;

    return generatedHtml;
  }
}

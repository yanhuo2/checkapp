import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { FollowupTask } from "../entities/followup-task.entity";
import { FollowupTaskDict } from "../../followup-task-dict/entities/followup-task-dict.entity";
import { OrderSummary } from "src/summary/entities/order-summary.entity";
import { SummaryRecheck } from "src/summary/entities/summary_recheck.entity";
import { Summary } from "src/summary/entities/summary.entity";
import { Order } from "src/order/entities/order.entity";
import { HospitalSystemApi } from "src/hospital/entities/hospital-system-api.entity";
import { FollowupTaskCommonService } from "./followup-task-common.service";

export interface RecheckGroup {
  months: number;
  isCritical: number;
  records: any[];
  taskType: string; // 任务类型名称
  weightScore: number; // 任务权重分值
}

export interface TaskTypeWithWeight {
  name: string;
  weightScore: number;
}

@Injectable()
export class RecheckFollowupTaskService {
  private readonly logger = new Logger(RecheckFollowupTaskService.name);

  // 任务类型配置
  private readonly TASK_TYPES = {
    MAJOR_RECHECK_POSITIVE: "重大阳性复查随访任务",
    NORMAL_RECHECK_POST_CHECK: "普通检后复查随访任务",
  } as const;

  // 任务字典缓存
  private taskDictCache: Map<string, FollowupTaskDict> = new Map();

  constructor(
    @InjectRepository(FollowupTask)
    private followupTaskRepository: Repository<FollowupTask>,
    @InjectRepository(FollowupTaskDict)
    private followupTaskDictRepository: Repository<FollowupTaskDict>,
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
    private readonly followupTaskCommonService: FollowupTaskCommonService
  ) {}

  /**
   * 初始化任务字典缓存
   * 一次性查询所有可能需要的任务字典
   */
  private async initializeTaskDictCache(): Promise<void> {
    // 清空缓存
    this.taskDictCache.clear();

    // 查询所有复查相关的任务字典
    const taskTypes = Object.values(this.TASK_TYPES);
    const taskDicts = await this.followupTaskDictRepository.find({
      where: {
        name: In(taskTypes),
        is_auto: true,
        is_active: true,
      },
    });

    // 存储到缓存中
    taskDicts.forEach((dict) => {
      this.taskDictCache.set(dict.name, dict);
    });
  }

  /**
   * 生成复查随访任务
   *
   * 核心逻辑：按权重合并相同时间的不同任务类型，保留高权重任务并合并复查项目
   *
   * @param orderInternalId 订单内部ID
   * @returns 创建的任务ID数组
   */
  async generateRecheckFollowupTasks(
    orderInternalId: number
  ): Promise<number[]> {
    let orderCode = "";

    try {
      // 获取订单和API配置
      const orderRow = await this.ordersRepository.findOne({
        where: { ID: orderInternalId },
      });

      if (!orderRow) {
        throw new Error(`未找到订单ID为${orderInternalId}的订单`);
      }

      orderCode = orderRow.orderCode;

      const apiConfig = await this.hospitalSystemApiRepository.findOne({
        where: {
          ID: orderRow.apiId,
          hospitalId: orderRow.hospitalId,
          systemId: orderRow.systemId,
        },
      });

      if (!apiConfig) {
        throw new Error(
          `未找到订单${orderCode}对应的API配置 (apiId: ${orderRow.apiId}, hospitalId: ${orderRow.hospitalId}, systemId: ${orderRow.systemId})`
        );
      }

      // 初始化任务字典缓存
      await this.initializeTaskDictCache();

      // 获取复查数据和任务类型
      const recheckData = await this.getRecheckData(
        orderInternalId,
        orderCode,
        apiConfig
      );
      if (!recheckData.hasData) {
        this.logger.log(`[复查随访任务] 订单${orderCode}没有需要复查的数据`);
        return [];
      }

      // 处理任务类型和已存在的任务
      const taskTypeNames = recheckData.taskTypesWithWeight.map((t) => t.name);
      const taskTypeIds = await this.followupTaskCommonService.getTaskTypeIds(
        taskTypeNames,
        orderCode,
        "[复查随访任务]"
      );

      if (taskTypeIds.length === 0) {
        this.logger.warn(
          `[复查随访任务] 订单${orderCode}未找到有效的任务类型ID`
        );
        return [];
      }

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

      // 创建任务
      const createdTaskIds = await this.createTasksAndRecordLogs(
        taskTypeIds,
        orderInternalId,
        orderRow,
        recheckData,
        apiConfig,
        handleResult.deletedTaskIds
      );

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
   * 获取复查数据和任务类型信息
   * @param orderInternalId 订单内部ID
   * @param orderCode 订单编码
   * @param apiConfig API配置
   * @returns 复查数据信息
   */
  private async getRecheckData(
    orderInternalId: number,
    orderCode: string,
    apiConfig: HospitalSystemApi
  ): Promise<{
    hasData: boolean;
    taskTypesWithWeight: TaskTypeWithWeight[];
    completedDateTime: Date;
    summaryData: any[];
  }> {
    // 获取订单摘要数据
    const orderSummaries = await this.orderSummaryRepository.find({
      where: {
        orderId: orderInternalId,
        hospitalId: apiConfig.hospitalId,
        systemId: apiConfig.systemId,
        apiId: apiConfig.ID,
      },
    });

    if (!orderSummaries?.length) {
      return {
        hasData: false,
        taskTypesWithWeight: [],
        completedDateTime: new Date(),
        summaryData: [],
      };
    }

    const summaryIds = orderSummaries.map((os) => os.summaryId);

    // 并行获取相关数据
    const [summaries, summaryRechecks] = await Promise.all([
      this.summaryRepository.find({ where: { ID: In(summaryIds) } }),
      this.summaryRecheckRepository.find({
        where: { summaryId: In(summaryIds) },
      }),
    ]);

    // 过滤有效的复查数据（months > 0）
    const validSummaryRechecks = summaryRechecks.filter(
      (sr) => (sr.months || 0) > 0
    );

    if (!validSummaryRechecks.length) {
      return {
        hasData: false,
        taskTypesWithWeight: [],
        completedDateTime: new Date(),
        summaryData: [],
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

    // 整合复查数据
    const summaryData = this.mergeRecheckData(summaries, validSummaryRechecks);

    // 判定任务类型（包含权重信息）
    const taskTypeNames = new Set<string>();
    for (const summaryRecord of summaryData) {
      const { isCritical } = summaryRecord;
      if (isCritical === 1) {
        taskTypeNames.add(this.TASK_TYPES.MAJOR_RECHECK_POSITIVE);
      } else {
        taskTypeNames.add(this.TASK_TYPES.NORMAL_RECHECK_POST_CHECK);
      }
    }

    // 从缓存获取任务类型的权重信息
    const taskTypesWithWeight: TaskTypeWithWeight[] = [];
    for (const taskTypeName of taskTypeNames) {
      const taskDict = this.taskDictCache.get(taskTypeName);

      if (taskDict) {
        taskTypesWithWeight.push({
          name: taskTypeName,
          weightScore: taskDict.weight_score || 0,
        });
      }
    }

    return {
      hasData: true,
      taskTypesWithWeight,
      completedDateTime,
      summaryData,
    };
  }

  /**
   * 创建任务并记录日志
   * @param taskTypeIds 任务类型ID数组
   * @param orderInternalId 订单内部ID
   * @param orderRow 订单数据
   * @param recheckData 复查数据
   * @param apiConfig API配置
   * @param deletedTaskIds 删除的任务ID数组（可选）
   * @returns 创建的任务ID数组
   */
  private async createTasksAndRecordLogs(
    taskTypeIds: number[],
    orderInternalId: number,
    orderRow: Order,
    recheckData: {
      completedDateTime: Date;
      summaryData: any[];
      taskTypesWithWeight: TaskTypeWithWeight[];
    },
    apiConfig: HospitalSystemApi,
    deletedTaskIds: number[] = []
  ): Promise<number[]> {
    const createdTaskIds: number[] = [];
    const now = new Date();

    // 按复查时间和任务类型分组（按权重合并）
    const groupedData = this.groupRecheckData(
      recheckData.summaryData,
      recheckData.taskTypesWithWeight
    );

    this.logger.log(
      `[复查随访任务] 订单${orderRow.orderCode}分组结果: 共${Object.keys(groupedData).length}个分组 - ${Object.keys(groupedData).join(", ")}`
    );

    // 为每个分组创建任务
    for (const recheckGroup of Object.values(groupedData)) {
      const { taskType, months } = recheckGroup;

      this.logger.log(
        `[复查随访任务] 订单${orderRow.orderCode}处理分组: ${months}个月复查，任务类型: ${taskType}`
      );

      // 从缓存获取任务字典
      const recheckDict = this.taskDictCache.get(taskType);

      if (!recheckDict || !taskTypeIds.includes(recheckDict.id)) {
        this.logger.warn(
          `[复查随访任务] 订单${orderRow.orderCode}跳过分组 ${months}个月: ` +
            `任务字典不存在或任务类型ID不匹配 (字典存在: ${!!recheckDict}, ID匹配: ${recheckDict ? taskTypeIds.includes(recheckDict.id) : false})`
        );
        continue;
      }

      // 创建任务
      const taskId = await this.createSingleTask(
        recheckGroup,
        orderInternalId,
        orderRow,
        recheckData.completedDateTime,
        now,
        apiConfig,
        recheckData.summaryData
      );

      if (taskId) {
        createdTaskIds.push(taskId);

        this.logger.log(
          `[复查随访任务] 订单${orderRow.orderCode}成功创建任务: ${months}个月复查，任务ID: ${taskId}`
        );

        // 记录创建日志
        const summaryRecordCount = recheckData.summaryData.length;
        const summaryIds = recheckData.summaryData
          .map((record) => record.ID)
          .filter((id) => id);

        const isRebuild = deletedTaskIds.length > 0;
        const additionalInfo = `合并${summaryRecordCount}条记录 | 摘要IDs: ${summaryIds.join(", ")}${
          isRebuild ? ` | 任务重建(原任务ID: ${deletedTaskIds.join(", ")})` : ""
        }`;

        await this.followupTaskCommonService.recordTaskCreationLog(
          orderRow.orderCode,
          taskId,
          undefined, // taskTypeName 将由公共服务自动获取
          additionalInfo
        );
      } else {
        this.logger.warn(
          `[复查随访任务] 订单${orderRow.orderCode}创建任务失败: ${months}个月复查，任务类型: ${taskType}`
        );
      }
    }

    return createdTaskIds;
  }

  /**
   * 整合复查数据，以Summary为主体关联复查记录
   * @param summaries Summary数据
   * @param summaryRechecks SummaryRecheck数据
   * @returns 以Summary为主体的合并数据
   */
  private mergeRecheckData(
    summaries: Summary[],
    summaryRechecks: SummaryRecheck[]
  ): any[] {
    // 按summaryId分组复查数据
    const recheckMap = new Map<number, SummaryRecheck[]>();

    summaryRechecks.forEach((recheck) => {
      if (!recheckMap.has(recheck.summaryId)) {
        recheckMap.set(recheck.summaryId, []);
      }
      recheckMap.get(recheck.summaryId)!.push(recheck);
    });

    // 合并Summary和复查数据
    const mergedData: any[] = [];
    summaries.forEach((summary) => {
      const recheckList = recheckMap.get(summary.ID) || [];
      if (recheckList.length > 0) {
        mergedData.push({
          ...summary,
          recheck: recheckList,
        });
      }
    });

    return mergedData;
  }

  /**
   * 按权重合并相同时间的不同任务类型
   * @param summaryData 以Summary为主体的复查数据
   * @param taskTypesWithWeight 带权重的任务类型信息
   * @returns 分组后的数据
   */
  private groupRecheckData(
    summaryData: any[],
    taskTypesWithWeight: TaskTypeWithWeight[]
  ): Record<string, RecheckGroup> {
    // 创建权重映射 (isCritical值 -> 权重分值)
    const weightMap = new Map<string, number>();
    for (const taskType of taskTypesWithWeight) {
      if (taskType.name === this.TASK_TYPES.MAJOR_RECHECK_POSITIVE) {
        weightMap.set("1", taskType.weightScore);
      } else if (taskType.name === this.TASK_TYPES.NORMAL_RECHECK_POST_CHECK) {
        weightMap.set("0", taskType.weightScore);
      }
    }

    // 按时间分组
    const groupsByMonth: Record<
      number,
      Record<
        string,
        {
          isCritical: number;
          taskType: string;
          weightScore: number;
          records: any[];
        }
      >
    > = {};

    // 遍历每个Summary对象，按复查时间分组
    for (const summary of summaryData) {
      const { recheck, isCritical } = summary;

      for (const recheckItem of recheck) {
        const months = parseInt(recheckItem.months) || 0;

        // 跳过 months <= 0 的无效数据
        if (months <= 0) {
          this.logger.debug(
            `[复查随访任务] 跳过无效复查月份: ${recheckItem.months}，摘要ID: ${summary.ID}`
          );
          continue;
        }

        const taskType =
          isCritical === 1
            ? this.TASK_TYPES.MAJOR_RECHECK_POSITIVE
            : this.TASK_TYPES.NORMAL_RECHECK_POST_CHECK;
        const weightScore = weightMap.get(isCritical.toString()) || 0;

        if (!groupsByMonth[months]) {
          groupsByMonth[months] = {};
          this.logger.debug(`[复查随访任务] 创建新月份分组: ${months}个月`);
        }

        const criticalKey = isCritical.toString();
        if (!groupsByMonth[months][criticalKey]) {
          groupsByMonth[months][criticalKey] = {
            isCritical,
            taskType,
            weightScore,
            records: [],
          };
          this.logger.debug(
            `[复查随访任务] 在${months}个月分组中创建新任务类型: ${taskType} (isCritical: ${isCritical})`
          );
        }

        groupsByMonth[months][criticalKey].records.push({
          ...summary,
          currentRecheck: recheckItem,
        });
      }
    }

    // 按权重合并相同时间的不同任务类型
    const finalGroups: Record<string, RecheckGroup> = {};

    this.logger.debug(
      `[复查随访任务] 开始构建最终分组，原始分组数: ${Object.keys(groupsByMonth).length}`
    );

    for (const [monthsStr, monthGroups] of Object.entries(groupsByMonth)) {
      const months = parseInt(monthsStr);
      const groups = Object.values(monthGroups);

      this.logger.debug(
        `[复查随访任务] 处理${months}个月分组，包含${groups.length}种任务类型`
      );

      if (groups.length === 1) {
        // 只有一种任务类型，直接使用
        const group = groups[0];
        const groupKey = `${months}_${group.isCritical}`;
        finalGroups[groupKey] = {
          months,
          isCritical: group.isCritical,
          taskType: group.taskType,
          weightScore: group.weightScore,
          records: group.records,
        };
        this.logger.debug(
          `[复查随访任务] ${months}个月复查任务单一类型: "${group.taskType}"，记录数: ${group.records.length}`
        );
      } else {
        // 多种任务类型，按权重保留最高的
        const sortedGroups = groups.sort(
          (a, b) => b.weightScore - a.weightScore
        );
        const winner = sortedGroups[0];

        // 合并所有记录
        const allRecords: any[] = [];
        groups.forEach((group) => allRecords.push(...group.records));

        const groupKey = `${months}_${winner.isCritical}`;
        finalGroups[groupKey] = {
          months,
          isCritical: winner.isCritical,
          taskType: winner.taskType,
          weightScore: winner.weightScore,
          records: allRecords,
        };

        this.logger.log(
          `[复查随访任务] ${months}个月复查任务权重合并: ` +
            `保留"${winner.taskType}"(权重${winner.weightScore}), ` +
            `合并了${groups.length}种任务类型的${allRecords.length}条记录`
        );
      }
    }

    this.logger.debug(
      `[复查随访任务] 最终分组构建完成，分组数: ${Object.keys(finalGroups).length}，分组键: [${Object.keys(finalGroups).join(", ")}]`
    );

    return finalGroups;
  }

  /**
   * 创建单个复查任务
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
  private async createSingleTask(
    recheckGroup: RecheckGroup,
    orderInternalId: number,
    orderRow: Order,
    completedDateTime: Date,
    now: Date,
    apiConfig: HospitalSystemApi,
    completeSummaryData: any[]
  ): Promise<number | null> {
    const { months, taskType } = recheckGroup;

    // 从缓存获取任务字典
    const recheckDict = this.taskDictCache.get(taskType);

    const dictId = recheckDict?.id || 0;
    if (!recheckDict) {
      this.logger.warn(
        `[复查随访任务] 未找到字典：${taskType}，使用默认dict_id=0`
      );
    }

    // 计算任务开始时间
    const startDateTime = new Date(completedDateTime);
    startDateTime.setMonth(startDateTime.getMonth() + months);

    // 生成任务备注HTML（仅包含当前分组的数据）
    const taskNotesHtml = this.generateTaskSpecificRecheckHtml(
      recheckGroup,
      completedDateTime,
      dictId
    );

    // 创建任务数据
    const taskData = {
      order_id: orderInternalId,
      customer_id: orderRow.userId,
      dict_id: dictId,
      status: "pending",
      notes: taskNotesHtml,
      startDateTime: startDateTime,
      group_id: apiConfig.hospitalId || null,
      create_time: now,
      update_time: now,
    };

    const followupTask = this.followupTaskRepository.create(taskData);
    const createdTask = await this.followupTaskRepository.save(followupTask);

    return createdTask.id;
  }

  /**
   * 生成特定任务分组的复查HTML格式内容
   * 根据相同时间（months）和任务类型ID（dictId）进行分组渲染
   *
   * @param recheckGroup 当前任务分组数据
   * @param baseDateTime 基准时间
   * @param dictId 任务类型ID
   * @returns HTML格式字符串
   */
  private generateTaskSpecificRecheckHtml(
    recheckGroup: RecheckGroup,
    baseDateTime: Date,
    dictId: number
  ): string {
    const { months, isCritical, taskType, records } = recheckGroup;

    if (!records.length) {
      return "";
    }

    // 计算复查时间
    const recheckDate = new Date(baseDateTime);
    recheckDate.setMonth(recheckDate.getMonth() + months);

    const formattedDate = recheckDate.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // 任务类型标识（使用实际的任务类型名称）
    const taskTypeName = taskType.includes("重大阳性")
      ? "重大阳性复查"
      : "普通检后复查";

    // 构建HTML内容
    let generatedHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>${taskTypeName}随访任务</title>
  <style>
    body { font-family: 'Microsoft YaHei', sans-serif; line-height: 1.6; margin: 20px; }
    .task-header { background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
    .task-info { color: #6c757d; font-size: 14px; }
    .diagnosis-item { margin-bottom: 15px; padding: 10px; border-left: 4px solid ${isCritical === 1 ? "#dc3545" : "#007bff"}; background-color: #f8f9fa; }
    .diagnosis-name { font-weight: bold; color: #495057; font-size: 16px; }
    .check-details { margin-top: 8px; }
    .check-item, .department { margin: 5px 0; color: #6c757d; }
    .summary-id { font-size: 12px; color: #adb5bd; }
  </style>
</head>
<body>
  <div class="task-header">
    <div class="task-info">
      <p><strong>复查时间：</strong>${formattedDate}（${months}个月后）</p>
    </div>
  </div>
  
  <div class="content">`;

    // 遍历当前分组的记录
    records.forEach((record, index) => {
      const { diagnosisName, currentRecheck, ID, isCritical } = record;
      const checkItem = currentRecheck?.unionNames || "定期检查";
      const departments = currentRecheck?.recommendedDepartments || "专科门诊";

      // 判断当前记录是否为重大阳性（需要标红）
      const isCurrentRecordCritical = isCritical === 1;
      const criticalStyle = isCurrentRecordCritical
        ? "color: #dc3545; font-weight: bold;"
        : "";

      generatedHtml += `
    <div class="diagnosis-item">
      <div class="diagnosis-name" style="${criticalStyle}">${diagnosisName}</div>
      <div class="check-details">
        <div class="check-item" style="${criticalStyle}"><strong>复查项目：</strong>${checkItem}</div>
        <div class="department"><strong>推荐科室：</strong>${departments}</div>
      </div>
    </div>`;
    });

    generatedHtml += `
  </div>
</body>
</html>`;

    return generatedHtml;
  }
}
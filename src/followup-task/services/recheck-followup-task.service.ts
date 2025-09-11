import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { FollowupTask } from "../entities/followup-task.entity";
import { FollowupTaskDict } from "../entities/followup-task-dict.entity";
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
   * 生成复查随访任务（基于SummaryRecheck数据）
   *
   * 业务流程：
   * 1. 获取并验证订单和API配置信息
   * 2. 获取复查数据并判定任务类型
   * 3. 获取任务类型ID并处理已存在任务
   * 4. 创建任务并记录日志
   *
   * @param orderInternalId 订单内部ID
   * @returns 创建的任务ID数组
   */
  async generateRecheckFollowupTasks(
    orderInternalId: number
  ): Promise<number[]> {
    let orderCode = "";

    try {
      // 1. 获取并验证订单信息
      const { orderRow, apiConfig } =
        await this.getOrderAndApiConfig(orderInternalId);
      orderCode = orderRow.orderCode;

      // 2. 获取复查数据和任务类型信息
      const recheckData = await this.getRecheckData(
        orderInternalId,
        orderCode,
        apiConfig
      );
      if (!recheckData.hasData) {
        this.logger.log(`[复查随访任务] 订单${orderCode}没有需要复查的数据`);
        return [];
      }

      // 3. 获取任务类型ID并处理已存在任务
      const taskTypeIds = await this.followupTaskCommonService.getTaskTypeIds(
        recheckData.taskTypes,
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

      // 4. 创建任务并记录日志
      const createdTaskIds = await this.createTasksAndRecordLogs(
        taskTypeIds,
        orderInternalId,
        orderRow,
        recheckData,
        apiConfig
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
   * 获取并验证订单和API配置信息
   * @param orderInternalId 订单内部ID
   * @returns 订单和API配置信息
   */
  private async getOrderAndApiConfig(orderInternalId: number): Promise<{
    orderRow: Order;
    apiConfig: HospitalSystemApi;
  }> {
    const orderRow = await this.ordersRepository.findOne({
      where: { ID: orderInternalId },
    });

    if (!orderRow) {
      throw new Error(`未找到订单ID为${orderInternalId}的订单`);
    }

    const apiConfig = await this.hospitalSystemApiRepository.findOne({
      where: {
        ID: orderRow.apiId,
        hospitalId: orderRow.hospitalId,
        systemId: orderRow.systemId,
      },
    });

    if (!apiConfig) {
      throw new Error(
        `未找到订单${orderRow.orderCode}对应的API配置 (apiId: ${orderRow.apiId}, hospitalId: ${orderRow.hospitalId}, systemId: ${orderRow.systemId})`
      );
    }

    return { orderRow, apiConfig };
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
    taskTypes: string[];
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
        taskTypes: [],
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
        taskTypes: [],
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

    // 判定任务类型
    const taskTypes = this.determineTaskTypes(summaryData);

    return {
      hasData: true,
      taskTypes,
      completedDateTime,
      summaryData,
    };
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
   * 创建任务并记录日志
   * @param taskTypeIds 任务类型ID数组
   * @param orderInternalId 订单内部ID
   * @param orderRow 订单数据
   * @param recheckData 复查数据
   * @param apiConfig API配置
   * @returns 创建的任务ID数组
   */
  private async createTasksAndRecordLogs(
    taskTypeIds: number[],
    orderInternalId: number,
    orderRow: Order,
    recheckData: { completedDateTime: Date; summaryData: any[] },
    apiConfig: HospitalSystemApi
  ): Promise<number[]> {
    const createdTaskIds: number[] = [];
    const now = new Date();

    // 按复查时间和任务类型分组
    const groupedData = this.groupRecheckData(recheckData.summaryData);

    // 为每个分组创建任务
    for (const recheckGroup of Object.values(groupedData)) {
      const { isCritical } = recheckGroup;

      // 获取任务字典
      const dictName =
        isCritical === 1
          ? this.TASK_TYPES.MAJOR_RECHECK_POSITIVE
          : this.TASK_TYPES.NORMAL_RECHECK_POST_CHECK;

      const recheckDict = await this.followupTaskDictRepository.findOne({
        where: { name: dictName, isAuto: true, isActive: true },
      });

      if (!recheckDict || !taskTypeIds.includes(recheckDict.id)) {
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

        // 记录创建日志
        await this.recordTaskCreationLog(
          orderRow.orderCode,
          taskId,
          recheckData.summaryData
        );
      }
    }

    return createdTaskIds;
  }

  /**
   * 记录任务创建日志
   * @param orderCode 订单编码
   * @param taskId 任务ID
   * @param summaryData 复查数据
   */
  private async recordTaskCreationLog(
    orderCode: string,
    taskId: number,
    summaryData: any[]
  ): Promise<void> {
    const summaryRecordCount = summaryData.length;
    const summaryIds = summaryData
      .map((record) => record.ID)
      .filter((id) => id);

    const additionalInfo = `合并${summaryRecordCount}条记录 | 摘要IDs: ${summaryIds.join(", ")}`;

    await this.followupTaskCommonService.recordTaskCreationLog(
      orderCode,
      taskId,
      undefined, // taskTypeName 将由公共服务自动获取
      additionalInfo
    );
  }

  /**
   * 整合所有复查数据
   * @param summaryRechecks SummaryRecheck数据
   * @param aiDifyRechecks SummaryAiDifyRecheck数据
   * @returns 以Summary为主体的合并数据
   */
  private mergeRecheckData(
    summaries: Summary[],
    summaryRechecks: SummaryRecheck[]
  ): any[] {
    const summaryBasedData: any[] = [];

    // 创建映射以便快速查找
    const summaryToRecheckMap = new Map<number, SummaryRecheck[]>();

    // 按summaryId分组SummaryRecheck数据
    summaryRechecks.forEach((recheckRecord) => {
      const summaryId = recheckRecord.summaryId;
      if (!summaryToRecheckMap.has(summaryId)) {
        summaryToRecheckMap.set(summaryId, []);
      }
      // 只包含months > 0的复查数据
      const monthsNum = recheckRecord.months || 0;
      if (monthsNum > 0) {
        summaryToRecheckMap.get(summaryId).push(recheckRecord);
      }
    });

    // 循环summary数组，构建以Summary为主体的数据结构
    summaries.forEach((summaryRecord) => {
      const summaryId = summaryRecord.ID;

      // 获取该Summary关联的复查数据
      const summaryRecheckList = summaryToRecheckMap.get(summaryId) || [];

      // 构建以Summary为主体的数据结构
      // 只有当Summary有复查数据时才加入结果集
      if (summaryRecheckList.length > 0) {
        summaryBasedData.push({
          ...summaryRecord,
          recheck: summaryRecheckList,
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
    const { months, isCritical } = recheckGroup;

    // 根据isCritical字段选择字典名称
    const dictName =
      isCritical === 1
        ? this.TASK_TYPES.MAJOR_RECHECK_POSITIVE
        : this.TASK_TYPES.NORMAL_RECHECK_POST_CHECK;

    // 获取任务字典
    const recheckDict = await this.followupTaskDictRepository.findOne({
      where: { name: dictName, isAuto: true, isActive: true },
    });

    const dictId = recheckDict?.id || 0;
    if (!recheckDict) {
      this.logger.warn(
        `[复查随访任务] 未找到字典：${dictName}，使用默认dict_id=0`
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
    const { months, isCritical, records } = recheckGroup;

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

    // 任务类型标识
    const taskTypeName = isCritical === 1 ? "重大阳性复查" : "普通检后复查";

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
    <h2>${taskTypeName}随访任务</h2>
    <div class="task-info">
      <p><strong>复查时间：</strong>${formattedDate}（${months}个月后）</p>
      <p><strong>任务类型ID：</strong>${dictId}</p>
      <p><strong>记录数量：</strong>${records.length}条</p>
    </div>
  </div>
  
  <div class="content">`;

    // 遍历当前分组的记录
    records.forEach((record, index) => {
      const { diagnosisName, currentRecheck, ID } = record;
      const checkItem = currentRecheck?.unionNames || "定期检查";
      const departments = currentRecheck?.recommendedDepartments || "专科门诊";

      generatedHtml += `
    <div class="diagnosis-item">
      <div class="diagnosis-name">${diagnosisName || `诊断项目${index + 1}`}</div>
      <div class="check-details">
        <div class="check-item"><strong>复查项目：</strong>${checkItem}</div>
        <div class="department"><strong>推荐科室：</strong>${departments}</div>
        <div class="summary-id">摘要ID: ${ID}</div>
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

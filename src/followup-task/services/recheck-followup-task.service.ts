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
    private dataSource: DataSource
  ) {}

  /**
   * 生成复查随访任务（基于SummaryRecheck数据）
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

      orderCode = orderRow.orderCode || "";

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

      // 3. 检查是否已存在非pending状态的复查随访任务
      const existingTasks = await this.followupTaskRepository.find({
        where: {
          order_id: orderInternalId,
          status: "pending", // 这个查询反向查找，如果没有pending任务则说明有非pending任务
        },
      });

      // 获取所有该订单的任务
      const allTasks = await this.followupTaskRepository.find({
        where: { order_id: orderInternalId },
      });

      // 如果存在任务但没有pending状态的任务，说明有非pending状态任务
      if (allTasks.length > 0 && existingTasks.length === 0) {
        this.logger.log(
          `[复查随访任务] 订单${orderCode}已存在非pending状态的随访任务，跳过生成`
        );
        return [];
      }

      // 4. 获取OrderSummary数据
      const orderSummaries = await this.orderSummaryRepository.find({
        where: {
          orderId: orderInternalId,
          hospitalId: apiConfig.hospitalId,
          systemId: apiConfig.systemId,
          apiId: apiConfig.ID,
        },
      });

      if (!orderSummaries || orderSummaries.length === 0) {
        this.logger.log(`[复查随访任务] 订单${orderCode}没有关联的摘要数据`);
        return [];
      }

      const summaryIds = orderSummaries.map((os) => os.summaryId);

      // 5. 获取Summary数据
      const summaries = await this.summaryRepository.find({
        where: {
          ID: In(summaryIds),
        },
      });

      // 6. 获取SummaryRecheck数据
      const summaryRechecks = await this.summaryRecheckRepository.find({
        where: {
          summaryId: In(summaryIds),
        },
      });

      // 过滤months > 0的记录（因为months是string类型）
      const validSummaryRechecks = summaryRechecks.filter((sr) => {
        const monthsNum = parseInt(sr.months) || 0;
        return monthsNum > 0;
      });

      // 7. 获取SummaryAiDify数据
      const summaryAiDifies = await this.summaryAiDifyRepository.find({
        where: {
          summaryId: In(summaryIds),
        },
      });

      // 8. 获取SummaryAiDifyRecheck数据
      const aiDifyIds = summaryAiDifies.map((ai) => ai.id);
      let aiDifyRechecks: SummaryAiDifyRecheck[] = [];
      if (aiDifyIds.length > 0) {
        aiDifyRechecks = await this.summaryAiDifyRecheckRepository.find({
          where: {
            SummaryAiDifyID: In(aiDifyIds),
          },
        });
      }

      if (validSummaryRechecks.length === 0 && aiDifyRechecks.length === 0) {
        this.logger.log(`[复查随访任务] 订单${orderCode}没有需要复查的数据`);
        return [];
      }

      // 9. 获取订单完成时间，优先从OrderHashMapping中获取
      let completedDateTime: Date | null = null;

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
        completedDateTime = orderHashMapping.completedDateTime;
        this.logger.debug(
          `[复查随访任务] 订单${orderCode}从OrderHashMapping获取完成时间: ${completedDateTime}`
        );
      } else {
        // 如果OrderHashMapping中没有completedDateTime，则使用订单原有的orderTime
        completedDateTime = orderRow.orderTime;
        if (!completedDateTime) {
          this.logger.warn(
            `[复查随访任务] 订单${orderCode}缺少完成时间，使用当前时间作为基准`
          );
          completedDateTime = new Date();
        } else {
          this.logger.debug(
            `[复查随访任务] 订单${orderCode}从Order实体获取完成时间: ${completedDateTime}`
          );
        }
      }

      const now = new Date();

      // 10. 整合所有复查数据
      const summaryBasedRecheckData = this.mergeRecheckData(
        summaries,
        validSummaryRechecks,
        summaryAiDifies,
        aiDifyRechecks
      );

      // 9. 按复查时间months和任务类型isCritical进行分组
      const groupedRecheckData = this.groupRecheckData(summaryBasedRecheckData);

      // 10. 为每个分组创建一个合并任务
      for (const recheckGroup of Object.values(groupedRecheckData)) {
        const taskId = await this.createRecheckTask(
          recheckGroup,
          orderInternalId,
          orderRow,
          completedDateTime,
          now,
          apiConfig,
          summaryBasedRecheckData // 传递所有复查数据用于生成完整HTML
        );
        if (taskId) {
          createdTaskIds.push(taskId);
          await this.logRecheckTaskCreation(orderCode, recheckGroup, taskId);
        }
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
        await this.logGenerationFailure(orderCode, error.message);
      } catch (ignored) {
        // 忽略日志记录失败
      }

      throw error;
    }
  }

  /**
   * 整合所有复查数据
   *
   * @param summaries Summary数据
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

  /**
   * 记录生成失败日志
   */
  private async logGenerationFailure(
    orderCode: string,
    errorMessage: string
  ): Promise<void> {
    const failureLogData = {
      title: `订单${orderCode}复查随访任务生成失败`,
      count: 0,
      status: "failed" as const,
      username: "system",
      mark: `错误详情: ${errorMessage} | 失败时间: ${new Date().toISOString()}`,
    };

    const failureLog =
      this.followupTaskGenerateLogRepository.create(failureLogData);
    await this.followupTaskGenerateLogRepository.save(failureLog);
  }
}

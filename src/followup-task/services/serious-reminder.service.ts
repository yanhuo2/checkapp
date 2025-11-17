import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { FollowupTask } from "../entities/followup-task.entity";
import { FollowupTaskGenerateLog } from "../entities/followup-task-generate-log.entity";
import { FollowupTaskDict } from "../../followup-task-dict/entities/followup-task-dict.entity";
import { Order } from "../../order/entities/order.entity";
import { Customer } from "../../customer/entities/customer.entity";
import { Summary } from "../../summary/entities/summary.entity";
import { SummaryRecheck } from "../../summary/entities/summary_recheck.entity";
import { ReviewSummary } from "../../review-summary/entities/review-summary.entity";
import { Review } from "../../review/entities/review.entity";
import { TaskGenerateLogParams } from "../types/followup-task-generator.types";
import { SystemConfigService } from "src/system-config/system-config.service";

/**
 * 重大阳性复查提醒任务生成服务
 *
 * 生成规则:
 * - 时间范围：查前一天（北京时间）基于 Orders.Order_Time
 * - 条件：存在重大阳性 Summary (isCritical = 1) 且存在 Summary_Recheck.months 不为空
 * - 若一个 Summary 存在多个 Recheck 记录，则对 months 去重；相同 months 不重复创建，不同 months 需可区分
 * - 同一客户同一天只生成一次"重大阳性复查随访任务"；若存在非 pending 状态，跳过
 * - 任务开始时间：startDateTime = order.Order_Time + months(月)
 */
@Injectable()
export class SeriousReminderService {
  private readonly logger = new Logger(SeriousReminderService.name);

  constructor(
    @InjectRepository(FollowupTask)
    private readonly followupTaskRepository: Repository<FollowupTask>,
    @InjectRepository(FollowupTaskGenerateLog)
    private readonly generateLogRepository: Repository<FollowupTaskGenerateLog>,
    @InjectRepository(FollowupTaskDict)
    private readonly taskDictRepository: Repository<FollowupTaskDict>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(Summary)
    private readonly summaryRepository: Repository<Summary>,
    @InjectRepository(SummaryRecheck)
    private readonly summaryRecheckRepository: Repository<SummaryRecheck>,
    @InjectRepository(ReviewSummary)
    private readonly reviewSummaryRepository: Repository<ReviewSummary>,
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    private readonly systemConfigService: SystemConfigService
  ) {}

  /**
   * 生成重大阳性复查提醒任务
   * @param username 操作人
   * @returns 生成的任务数量
   */
  async generateSeriousReminderTasks(
    username: string = "system"
  ): Promise<number> {
    try {
      this.logger.log("开始生成重大阳性复查随访任务（前一天窗口）");

      // 计算北京时间“昨天”的 00:00:00 ~ 23:59:59 对应的 UTC 时间范围
      const now = new Date();
      const beijingOffsetMs = 8 * 60 * 60 * 1000; // UTC+8
      const nowBj = new Date(now.getTime() + beijingOffsetMs);
      const yesterdayBj = new Date(nowBj);
      yesterdayBj.setDate(yesterdayBj.getDate() - 1);
      const dayStartBj = new Date(
        Date.UTC(
          yesterdayBj.getUTCFullYear(),
          yesterdayBj.getUTCMonth(),
          yesterdayBj.getUTCDate(),
          0,
          0,
          0,
          0
        )
      );
      const dayEndBj = new Date(
        Date.UTC(
          yesterdayBj.getUTCFullYear(),
          yesterdayBj.getUTCMonth(),
          yesterdayBj.getUTCDate(),
          23,
          59,
          59,
          999
        )
      );
      const startDate = new Date(dayStartBj.getTime() - beijingOffsetMs);
      const endDate = new Date(dayEndBj.getTime() - beijingOffsetMs);
      const HospitalConfig =
        await this.systemConfigService.findByKey("org.hospital_name");

      this.logger.log(
        `查找时间范围（北京时间昨日）: ${startDate.toISOString()} 至 ${endDate.toISOString()}`
      );

      // 查找在时间范围内，存在重大阳性且有 Summary_Recheck.months 的订单记录（含复查间隔）
      const orderIntervalRows = await this.findCriticalOrdersWithIntervals(
        startDate,
        endDate
      );

      this.logger.log(`匹配到${orderIntervalRows.length}条订单-复查间隔记录`);

      // 一天内同一客户仅生成一个任务：预查询当天已存在任务
      const taskDict = await this.taskDictRepository.findOne({
        where: { code: "after_recheck_critical", is_active: true },
      });
      const dayStart = startDate;
      const dayEnd = endDate;
      const customerIds = Array.from(
        new Set(orderIntervalRows.map((r) => r.customerId))
      );
      const existedCustomersToday: Set<number> = new Set();
      if (taskDict && customerIds.length > 0) {
        const rows = await this.followupTaskRepository
          .createQueryBuilder("task")
          .select(["task.customer_id AS customer_id"])
          .where("task.dict_id = :dictId", { dictId: taskDict.id })
          .andWhere(
            "task.create_time >= :dayStart AND task.create_time <= :dayEnd",
            { dayStart, dayEnd }
          )
          .andWhere("task.customer_id IN (:...customerIds)", { customerIds })
          .groupBy("task.customer_id")
          .getRawMany<{ customer_id: number }>();
        rows.forEach((r) => existedCustomersToday.add(r.customer_id));
      }

      let successCount = 0;
      let skipCount = 0;

      // 将同一订单的多条复查间隔进行去重与汇总
      const orderIdToInfo = new Map<
        number,
        {
          orderId: number;
          customerId: number;
          orderTime: Date;
          hospitalId?: number;
          intervals: number[];
          diagnosisNames: string[];
          recheckItems: string[];
          bizType: string;
          subBizType: string;
        }
      >();
      for (const row of orderIntervalRows) {
        const key = row.orderId;
        const existing = orderIdToInfo.get(key);
        const intervalVal = row.months || 0;
        if (!existing) {
          orderIdToInfo.set(key, {
            orderId: row.orderId,
            customerId: row.customerId,
            orderTime: row.orderTime,
            hospitalId: row.hospitalId,
            intervals: intervalVal != null ? [intervalVal] : [],
            diagnosisNames: row.diagnosisName ? [row.diagnosisName] : [],
            recheckItems: row.unionNames ? [row.unionNames] : [],
            bizType: row.bizType,
            subBizType: row.subBizType,
          });
        } else {
          if (
            intervalVal != null &&
            !existing.intervals.includes(intervalVal)
          ) {
            existing.intervals.push(intervalVal);
          }
          if (
            row.diagnosisName &&
            !existing.diagnosisNames.includes(row.diagnosisName)
          ) {
            existing.diagnosisNames.push(row.diagnosisName);
          }
          if (
            row.unionNames &&
            !existing.recheckItems.includes(row.unionNames)
          ) {
            existing.recheckItems.push(row.unionNames);
          }
        }
      }

      // 逐个处理订单（按客户当天只生成一次，选择最小间隔优先）
      for (const info of orderIdToInfo.values()) {
        try {
          // 如果是中心医院，需要剔除职业体检和入职体检的数据
          if (HospitalConfig?.configValue === "黄冈市中心医院") {
            if (info.bizType === "职业体检" || info.subBizType === "入职体检") {
              this.logger.log(
                `订单${info.orderId}是职业体检或入职体检，跳过（中心医院规则）`
              );
              skipCount++;
              continue;
            }
          }
          // 当天同一客户仅生成一个任务：若已存在则跳过
          if (existedCustomersToday.has(info.customerId)) {
            this.logger.log(
              `客户${info.customerId}当天已存在重大阳性复查任务，跳过订单${info.orderId}`
            );
            skipCount++;
            continue;
          }

          // 判断是否已复查（在当天窗口之后是否有新订单）
          const hasReviewed = await this.hasReviewed(info.customerId, dayEnd);

          if (hasReviewed) {
            this.logger.log(
              `客户${info.customerId}已复查，跳过订单${info.orderId}`
            );
            skipCount++;
            continue;
          }

          // 选择该订单的最小间隔（按月）
          const intervals =
            info.intervals && info.intervals.length > 0
              ? info.intervals.slice().sort((a, b) => a - b)
              : [];
          if (intervals.length === 0) {
            skipCount++;
            continue;
          }

          const chosenInterval = intervals[0];

          // 生成复查提醒任务（包含复查间隔、诊断和复查项目信息）
          const created = await this.createReminderTaskWithInterval(
            info.orderId,
            info.customerId,
            info.hospitalId || 0,
            info.orderTime,
            chosenInterval,
            info.diagnosisNames.join("、"),
            info.recheckItems.join("、"),
            username
          );

          if (created) {
            successCount++;
            existedCustomersToday.add(info.customerId);
          }
        } catch (error) {
          this.logger.error(
            `处理订单${info.orderId}时发生错误: ${error.message}`,
            error.stack
          );
        }
      }

      // 记录生成日志
      await this.logTaskGeneration({
        title: "重大阳性复查提醒任务批量生成",
        count: successCount,
        status: "completed",
        username,
        mark: `处理订单数:${orderIdToInfo.size}，成功生成${successCount}个任务，跳过${skipCount}个客户`,
      });

      this.logger.log(
        `重大阳性复查提醒任务生成完成: 成功${successCount}个，跳过${skipCount}个`
      );

      return successCount;
    } catch (error) {
      this.logger.error(
        `生成重大阳性复查提醒任务时发生错误: ${error.message}`,
        error.stack
      );

      await this.logTaskGeneration({
        title: "重大阳性复查提醒任务批量生成",
        count: 0,
        status: "failed",
        username,
        mark: `错误: ${error.message}`,
      });

      return 0;
    }
  }

  /**
   * 查找重大阳性订单及其复查信息
   * @param startDate 开始日期
   * @param endDate 结束日期
   * @returns 订单列表
   */
  private async findCriticalOrdersWithIntervals(
    startDate: Date,
    endDate: Date
  ): Promise<
    Array<{
      orderId: number;
      customerId: number;
      orderTime: Date;
      hospitalId?: number;
      months: number | null;
      diagnosisName: string;
      unionNames: string;
      bizType: string;
      subBizType: string;
    }>
  > {
    // 通过 Order_Summary -> Summary (isCritical=1) -> Summary_Recheck (months not null)
    const query = `
      SELECT 
        o.\`ID\` AS orderId,
        o.\`Customer_ID\` AS customerId,
        o.\`Order_Time\` AS orderTime,
        o.\`hospital_id\` AS hospitalId,
        sr.\`months\` AS months,
        sr.\`union_name\` AS unionNames,
        s.\`diagnosisName\` AS diagnosisName,
        o.\`bizType\` AS bizType,
        o.\`subBizType\` AS subBizType
      FROM \`Orders\` o
      INNER JOIN \`Order_Summary\` os ON o.\`ID\` = os.\`OrderID\`
      INNER JOIN \`Summary\` s ON os.\`SummaryID\` = s.\`ID\`
      INNER JOIN \`Summary_Recheck\` sr ON sr.\`summary_id\` = s.\`ID\`
      WHERE o.\`Order_Time\` >= ?
        AND o.\`Order_Time\` <= ?
        AND s.\`isCritical\` = 1
        AND sr.\`months\` IS NOT NULL
      ORDER BY o.\`Order_Time\` ASC
    `;
    const rows = await this.orderRepository.query(query, [startDate, endDate]);
    return rows as Array<{
      orderId: number;
      customerId: number;
      orderTime: Date;
      hospitalId?: number;
      months: number | null;
      diagnosisName: string;
      unionNames: string;
      bizType: string;
      subBizType: string;
    }>;
  }

  /**
   * 判断客户是否已复查
   * @param customerId 客户ID
   * @param afterDateTime 在此时间之后
   * @returns 是否已复查
   */
  private async hasReviewed(
    customerId: number,
    afterDateTime: Date
  ): Promise<boolean> {
    const count = await this.orderRepository
      .createQueryBuilder("order")
      .where("order.Customer_ID = :customerId", { customerId })
      .andWhere("order.Order_Time > :afterDateTime", { afterDateTime })
      .getCount();

    return count > 0;
  }

  /**
   * 创建复查提醒任务
   * @param orderId 订单ID
   * @param customerId 客户ID
   * @param hospitalId 医院ID
   * @param orderTime 订单时间
   * @param intervalMonths 复查间隔（月）
   * @param diagnosisNames 诊断名称
   * @param recheckItems 复查项目
   * @param username 操作人
   * @returns 是否成功创建
   */
  private async createReminderTaskWithInterval(
    orderId: number,
    customerId: number,
    hospitalId: number,
    orderTime: Date,
    intervalMonths: number,
    diagnosisNames: string,
    recheckItems: string,
    username: string
  ): Promise<boolean> {
    try {
      // 查询任务类型字典
      const taskDict = await this.taskDictRepository.findOne({
        where: { code: "after_recheck_critical", is_active: true },
      });

      if (!taskDict) {
        this.logger.warn(
          "任务类型[after_recheck_critical]不存在或未启用，跳过任务创建"
        );
        return false;
      }

      // 查询客户信息
      const customer = await this.customerRepository.findOne({
        where: { ID: customerId },
      });
      if (!customer) {
        this.logger.warn(`订单${orderId}的客户不存在，跳过任务创建`);
        return false;
      }

      // 生成该任务的筛选标记（用于区分不同 interval）
      const filterJson = JSON.stringify({ intervalMonths });

      // 检查是否已存在该类型且相同 interval 的任务（允许同一订单不同 interval 并行存在）
      const existingSameInterval = await this.followupTaskRepository
        .createQueryBuilder("task")
        .where("task.customer_id = :customerId", { customerId: customer.ID })
        .andWhere("task.dict_id = :dictId", { dictId: taskDict.id })
        .andWhere("task.order_id = :orderId", { orderId })
        .andWhere("task.filter_json = :filterJson", { filterJson })
        .getOne();

      if (existingSameInterval) {
        if (existingSameInterval.status !== "pending") {
          // 已存在非pending同interval任务，按规则跳过
          this.logger.warn(
            `客户${customer.ID}已存在非pending同间隔任务[ID:${existingSameInterval.id}]，跳过创建`
          );
          return false;
        }
        // 已存在pending同interval任务，删除并重建
        await this.followupTaskRepository.remove(existingSameInterval);
      }

      // 创建新任务
      const now = new Date();
      const startDateTime = this.addMonths(orderTime, intervalMonths);

      // 构建任务备注，包含诊断名称和复查项目
      let notes = `重大阳性发现: ${diagnosisNames}；间隔${intervalMonths}月复查`;
      if (recheckItems) {
        notes += `；复查项目: ${recheckItems}`;
      }

      const task = this.followupTaskRepository.create({
        dict_id: taskDict.id,
        customer_id: customer.ID,
        staff_id: 0,
        status: "pending",
        priority: "high",
        contact_method: "phone",
        notes,
        weight_score: taskDict.weight_score || 0,
        order_id: orderId,
        create_time: now,
        update_time: now,
        startDateTime,
        endDateTime: this.getEndOfDay(now),
        group_id: hospitalId || 0,
        filter_json: filterJson,
      });

      await this.followupTaskRepository.save(task);

      this.logger.log(
        `成功为客户${customer.name}(ID:${customer.ID})创建重大阳性复查任务[ID:${task.id}]，开始时间: ${startDateTime.toISOString()}`
      );

      // 记录生成日志
      await this.logTaskGeneration({
        title: `订单${orderId}的重大阳性复查任务生成`,
        count: 1,
        status: "completed",
        username,
        mark: `创建新任务[ID:${task.id}]，客户:${customer.name}(ID:${customer.ID})，间隔:${intervalMonths}月，复查项目:${recheckItems || "无"}`,
      });

      return true;
    } catch (error) {
      this.logger.error(
        `创建复查提醒任务时发生错误: ${error.message}`,
        error.stack
      );
      return false;
    }
  }

  private addMonths(date: Date, months: number): Date {
    const d = new Date(date);
    const day = d.getDate();
    d.setMonth(d.getMonth() + months);
    // 处理月底溢出
    if (d.getDate() < day) {
      d.setDate(0);
    }
    return d;
  }

  /**
   * 获取当天的结束时间（23:59:59.999）
   * @param date 基准日期
   * @returns 当天结束时间
   */
  private getEndOfDay(date: Date): Date {
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    return endOfDay;
  }

  /**
   * 记录任务生成日志
   * @param params 日志参数
   */
  private async logTaskGeneration(
    params: TaskGenerateLogParams
  ): Promise<void> {
    try {
      const log = this.generateLogRepository.create({
        ...params,
        createTime: new Date(),
        updateTime: new Date(),
      });
      await this.generateLogRepository.save(log);
    } catch (error) {
      this.logger.error(
        `记录任务生成日志时发生错误: ${error.message}`,
        error.stack
      );
    }
  }
}

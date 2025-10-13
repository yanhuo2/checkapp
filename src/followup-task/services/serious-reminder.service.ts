import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { FollowupTask } from "../entities/followup-task.entity";
import { FollowupTaskGenerateLog } from "../entities/followup-task-generate-log.entity";
import { FollowupTaskDict } from "../../followup-task-dict/entities/followup-task-dict.entity";
import { Order } from "../../order/entities/order.entity";
import { Customer } from "../../customer/entities/customer.entity";
import { Summary } from "../../summary/entities/summary.entity";
import { ReviewSummary } from "../../review-summary/entities/review-summary.entity";
import { Review } from "../../review/entities/review.entity";
import { TaskGenerateLogParams } from "../types/followup-task-generator.types";

/**
 * 重大阳性复查提醒任务生成服务
 *
 * 生成规则:
 * - 查找4个月前的重大阳性订单
 * - 判断客户是否已复查（在4个月内是否有新订单）
 * - 如果未复查，生成复查提醒任务
 */
@Injectable()
export class SeriousReminderService {
  private readonly logger = new Logger(SeriousReminderService.name);

  // 复查提醒时间间隔（月）
  private readonly REVIEW_INTERVAL_MONTHS = 4;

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
    @InjectRepository(ReviewSummary)
    private readonly reviewSummaryRepository: Repository<ReviewSummary>,
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>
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
      this.logger.log("开始生成重大阳性复查提醒任务");

      // 计算4个月前的日期范围
      const now = new Date();
      const fourMonthsAgo = new Date(now);
      fourMonthsAgo.setMonth(fourMonthsAgo.getMonth() - this.REVIEW_INTERVAL_MONTHS);
      
      const startDate = new Date(fourMonthsAgo);
      startDate.setHours(0, 0, 0, 0);
      
      const endDate = new Date(fourMonthsAgo);
      endDate.setHours(23, 59, 59, 999);

      this.logger.log(
        `查找时间范围: ${startDate.toISOString()} 至 ${endDate.toISOString()}`
      );

      // 查找4个月前有重大阳性发现的订单
      const criticalOrders = await this.findCriticalOrders(startDate, endDate);

      this.logger.log(`找到${criticalOrders.length}个重大阳性订单`);

      // 一天内同一客户仅生成一个任务：预查询当天已存在任务
      const taskDict = await this.taskDictRepository.findOne({
        where: { code: "after_recheck_critical", is_active: true },
      });
      const dayStart = new Date(startDate);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(startDate);
      dayEnd.setHours(23, 59, 59, 999);
      const customerIds = Array.from(
        new Set(criticalOrders.map((o) => o.userId))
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

      // 逐个处理订单
      for (const order of criticalOrders) {
        try {
          // 当天同一客户仅生成一个任务：若已存在则跳过
          if (existedCustomersToday.has(order.userId)) {
            this.logger.log(
              `客户${order.ID}当天已存在复查提醒任务，跳过订单${order.ID}`
            );
            skipCount++;
            continue;
          }

          // 判断是否已复查
          const hasReviewed = await this.hasReviewed(order.userId, endDate);

          if (hasReviewed) {
            this.logger.log(`客户${order.userId}已复查，跳过订单${order.ID}`);
            skipCount++;
            continue;
          }

          // 生成复查提醒任务
          const created = await this.createReminderTask(order, username);

          if (created) {
            successCount++;
            // 标记该客户当天已创建，避免本批次后续重复创建
            existedCustomersToday.add(order.userId);
          }
        } catch (error) {
          this.logger.error(
            `处理订单${order.ID}时发生错误: ${error.message}`,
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
        mark: `查找到${criticalOrders.length}个重大阳性订单，成功生成${successCount}个任务，跳过${skipCount}个已复查客户`,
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
   * 查找重大阳性订单
   * @param startDate 开始日期
   * @param endDate 结束日期
   * @returns 订单列表
   */
  private async findCriticalOrders(
    startDate: Date,
    endDate: Date
  ): Promise<Order[]> {
    // 使用原生SQL查询，通过Order_Summary关联Summary表判断是否有重大阳性
    const query = `
      SELECT DISTINCT o.*
      FROM Orders o
      INNER JOIN Order_Summary os ON o.ID = os.OrderID
      INNER JOIN Summary s ON os.SummaryID = s.ID
      WHERE o.Order_Time >= ?
        AND o.Order_Time <= ?
        AND s.isCritical = 1
      ORDER BY o.Order_Time ASC
    `;

    const results = await this.orderRepository.query(query, [
      startDate,
      endDate,
    ]);

    return results;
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
   * @param order 订单
   * @param username 操作人
   * @returns 是否成功创建
   */
  private async createReminderTask(
    order: Order,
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
        where: { ID: order.userId },
      });

      if (!customer) {
        this.logger.warn(`订单${order.ID}的客户不存在，跳过任务创建`);
        return false;
      }

      // 检查是否已存在该类型的任务
      const existingTask = await this.followupTaskRepository.findOne({
        where: {
          customer_id: customer.ID,
          dict_id: taskDict.id,
          order_id: order.ID,
        },
      });

      let logDetail = "";

      // 如果存在pending状态的任务，先删除
      if (existingTask) {
        if (existingTask.status === "pending") {
          this.logger.log(
            `删除客户${customer.ID}的已存在pending任务[ID:${existingTask.id}]`
          );
          await this.followupTaskRepository.remove(existingTask);
          logDetail = `删除原有任务[ID:${existingTask.id}]并重新创建`;
        } else {
          this.logger.warn(
            `客户${customer.ID}已存在非pending状态的复查提醒任务，跳过创建`
          );
          return false;
        }
      }

      // 创建新任务
      const now = new Date();
      const task = this.followupTaskRepository.create({
        dict_id: taskDict.id,
        customer_id: customer.ID,
        staff_id: 0,
        status: "pending",
        priority: "high",
        contact_method: "phone",
        notes: `4个月前有重大阳性发现，提醒复查`,
        weight_score: taskDict.weight_score || 0,
        order_id: order.ID,
        create_time: now,
        update_time: now,
        startDateTime: now,
        endDateTime: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        group_id: order.hospitalId || 0,
      });

      await this.followupTaskRepository.save(task);

      this.logger.log(
        `成功为客户${customer.name}(ID:${customer.ID})创建重大阳性复查提醒任务[ID:${task.id}]`
      );

      // 记录生成日志
      const finalLogDetail = logDetail || `创建新任务[ID:${task.id}]`;
      await this.logTaskGeneration({
        title: `订单${order.ID}的重大阳性复查提醒任务生成`,
        count: 1,
        status: "completed",
        username,
        mark: `${finalLogDetail}，客户:${customer.name}(ID:${customer.ID})`,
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

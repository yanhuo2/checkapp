import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { FollowupTask } from "../entities/followup-task.entity";
import { FollowupTaskGenerateLog } from "../entities/followup-task-generate-log.entity";
import { FollowupTaskDict } from "../../followup-task-dict/entities/followup-task-dict.entity";
import { Order } from "../../order/entities/order.entity";
import { Customer } from "../../customer/entities/customer.entity";
import { OrderExam } from "../../exam/entities/order-exam.entity";
import { TaskGenerateLogParams } from "../types/followup-task-generator.types";
import { SystemConfigService } from "src/system-config/system-config.service";

/**
 * 年度复查提醒任务生成服务
 *
 * 生成规则:
 * - 查找1年前（减去30天容差期）的订单
 * - 订单类型必须是"个检"
 * - 原始费用 >= 500元
 * - 检查项目数量 > 3项
 * - 判断客户是否已进行年度复查（检查项目数量>3的订单）
 * - 如果未复查，生成年度复查提醒任务
 */
@Injectable()
export class YearlyReminderService {
  private readonly logger = new Logger(YearlyReminderService.name);

  // 年度复查间隔（月）
  private readonly YEARLY_INTERVAL_MONTHS = 12;
  // 容差期（天）
  private readonly GRACE_PERIOD_DAYS = 30;
  // 最低费用阈值
  private readonly MIN_FEE = 500;
  // 最低项目数量
  private readonly MIN_EXAM_COUNT = 3;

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
    @InjectRepository(OrderExam)
    private readonly orderExamRepository: Repository<OrderExam>,
    private readonly systemConfigService: SystemConfigService
  ) {}

  /**
   * 生成年度复查提醒任务
   * @param username 操作人
   * @returns 生成的任务数量
   */
  async generateYearlyReminderTasks(
    username: string = "system"
  ): Promise<number> {
    try {
      this.logger.log("开始生成年度复查提醒任务");

      // 计算北京时间的“当前时间 - 1年 + 30天（容差期）”，并限定为该自然日的 00:00:00 ~ 23:59:59
      const now = new Date();
      const beijingOffsetMs = 8 * 60 * 60 * 1000; // UTC+8
      const nowBeijingMs = now.getTime() + beijingOffsetMs;
      const oneYearAgoPlusGraceMs = new Date(nowBeijingMs).setFullYear(
        new Date(nowBeijingMs).getFullYear() - 1
      );
      const targetBeijingMs =
        new Date(oneYearAgoPlusGraceMs).getTime() +
        this.GRACE_PERIOD_DAYS * 24 * 60 * 60 * 1000;
      const targetBeijingDate = new Date(targetBeijingMs);
      const dayStartBeijing = new Date(
        Date.UTC(
          targetBeijingDate.getUTCFullYear(),
          targetBeijingDate.getUTCMonth(),
          targetBeijingDate.getUTCDate(),
          0,
          0,
          0,
          0
        )
      );
      const dayEndBeijing = new Date(
        Date.UTC(
          targetBeijingDate.getUTCFullYear(),
          targetBeijingDate.getUTCMonth(),
          targetBeijingDate.getUTCDate(),
          23,
          59,
          59,
          999
        )
      );
      // 转回系统本地时区的实际时间点（以UTC存储/比较）
      const startDate = new Date(dayStartBeijing.getTime() - beijingOffsetMs);
      const endDate = new Date(dayEndBeijing.getTime() - beijingOffsetMs);

      this.logger.log(
        `查找时间范围（北京时间单日）: ${startDate.toISOString()} 至 ${endDate.toISOString()}`
      );

      // 获取医院配置
      const HospitalConfig =
        await this.systemConfigService.findByKey("org.hospital_name");

      // 查找符合条件的订单
      const eligibleOrders = await this.findEligibleOrders(startDate, endDate);

      this.logger.log(`找到${eligibleOrders.length}个符合条件的订单`);

      let successCount = 0;
      let skipCount = 0;

      // 运行日的去重窗口：保证同一客户同一天只生成一条年度复查任务
      const generatedTodayCustomerIds = new Set<number>();

      // 逐个处理订单
      for (const order of eligibleOrders) {
        try {
          // 如果是中心医院，需要剔除职业体检和入职体检的数据
          if (HospitalConfig?.configValue === "黄冈市中心医院") {
            if (
              order.bizType === "职业体检" ||
              order.subSizType === "入职体检"
            ) {
              this.logger.log(
                `订单${order.ID}是职业体检或入职体检，跳过（中心医院规则）`
              );
              skipCount++;
              continue;
            }
          }

          // 判断是否已进行年度复查
          const hasReviewed = await this.hasYearlyReviewed(
            order.userId,
            endDate
          );

          if (hasReviewed) {
            this.logger.log(
              `客户${order.userId}已进行年度复查，跳过订单${order.ID}`
            );
            skipCount++;
            continue;
          }

          // 同一客户当日仅生成一次
          if (generatedTodayCustomerIds.has(order.userId)) {
            this.logger.log(
              `客户${order.userId}当日已生成年度复查任务，跳过订单${order.ID}`
            );
            skipCount++;
            continue;
          }

          // 生成年度复查提醒任务（运行内去重）
          const created = await this.createReminderTask(order, username);

          if (created) {
            successCount++;
            generatedTodayCustomerIds.add(order.userId);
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
        title: "年度复查提醒任务批量生成",
        count: successCount,
        status: "completed",
        username,
        mark: `查找到${eligibleOrders.length}个符合条件的订单，成功生成${successCount}个任务，跳过${skipCount}个已复查客户`,
      });

      this.logger.log(
        `年度复查提醒任务生成完成: 成功${successCount}个，跳过${skipCount}个`
      );

      return successCount;
    } catch (error) {
      this.logger.error(
        `生成年度复查提醒任务时发生错误: ${error.message}`,
        error.stack
      );

      await this.logTaskGeneration({
        title: "年度复查提醒任务批量生成",
        count: 0,
        status: "failed",
        username,
        mark: `错误: ${error.message}`,
      });

      return 0;
    }
  }

  /**
   * 查找符合条件的订单
   * @param startDate 开始日期
   * @param endDate 结束日期
   * @returns 订单列表
   */
  private async findEligibleOrders(
    startDate: Date,
    endDate: Date
  ): Promise<Order[]> {
    // 查询符合条件的订单
    const orders = await this.orderRepository
      .createQueryBuilder("order")
      .where("order.Order_Time >= :startDate", { startDate })
      .andWhere("order.Order_Time <= :endDate", { endDate })
      .andWhere("order.Order_Type = :orderType", { orderType: "个检" })
      .andWhere("order.Cost >= :minFee", { minFee: this.MIN_FEE })
      .orderBy("order.Order_Time", "ASC")
      .getMany();

    // 过滤检查项目数量 > 3 的订单
    const eligibleOrders: Order[] = [];

    for (const order of orders) {
      const examCount = await this.orderExamRepository.count({
        where: { orderId: order.ID },
      });

      if (examCount > this.MIN_EXAM_COUNT) {
        eligibleOrders.push(order);
      }
    }

    return eligibleOrders;
  }

  /**
   * 判断客户是否已进行年度复查
   * @param customerId 客户ID
   * @param afterDateTime 在此时间之后
   * @returns 是否已复查
   */
  private async hasYearlyReviewed(
    customerId: number,
    afterDateTime: Date
  ): Promise<boolean> {
    // 查询在指定时间之后的订单
    const orders = await this.orderRepository
      .createQueryBuilder("order")
      .where("order.Customer_ID = :customerId", { customerId })
      .andWhere("order.Order_Time > :afterDateTime", { afterDateTime })
      .getMany();

    if (!orders || orders.length === 0) {
      return false;
    }

    // 检查是否有订单的检查项目数量 > 3
    for (const order of orders) {
      const examCount = await this.orderExamRepository.count({
        where: { orderId: order.ID },
      });

      if (examCount > this.MIN_EXAM_COUNT) {
        return true;
      }
    }

    return false;
  }

  /**
   * 创建年度复查提醒任务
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
        where: { code: "yearly_reminder", is_active: true },
      });

      if (!taskDict) {
        this.logger.warn(
          "任务类型[yearly_reminder]不存在或未启用，跳过任务创建"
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
            `客户${customer.ID}已存在非pending状态的年度复查提醒任务，跳过创建`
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
        priority: "normal",
        contact_method: "phone",
        notes: `年度体检到期，提醒复查`,
        weight_score: taskDict.weight_score || 0,
        order_id: order.ID,
        create_time: now,
        update_time: now,
        startDateTime: now,
        endDateTime: this.getEndOfDay(now),
        group_id: order.hospitalId || 0,
      });

      await this.followupTaskRepository.save(task);

      this.logger.log(
        `成功为客户${customer.name}(ID:${customer.ID})创建年度复查提醒任务[ID:${task.id}]`
      );

      // 记录生成日志
      const finalLogDetail = logDetail || `创建新任务[ID:${task.id}]`;
      await this.logTaskGeneration({
        title: `订单${order.ID}的年度复查提醒任务生成`,
        count: 1,
        status: "completed",
        username,
        mark: `${finalLogDetail}，客户:${customer.name}(ID:${customer.ID})`,
      });

      return true;
    } catch (error) {
      this.logger.error(
        `创建年度复查提醒任务时发生错误: ${error.message}`,
        error.stack
      );
      return false;
    }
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

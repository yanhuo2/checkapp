import { Injectable, Logger, Inject } from "@nestjs/common";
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
import { OrderExam } from "../../exam/entities/order-exam.entity";
import {
  FollowupHandlerContext,
  IFollowupTaskHandler,
  TaskGenerateLogParams,
} from "../types/followup-task-generator.types";
import { SeriousAbnormalFollowupHandler } from "./handlers/serious-abnormal-followup.handler";
import { VipFollowupHandler } from "./handlers/vip-followup.handler";
import { NormalFollowupHandler } from "./handlers/normal-followup.handler";
import { SystemConfigService } from "src/system-config/system-config.service";
import { RuleExecutorService } from "../../followup-task-rule/services/rule-executor.service";

/**
 * 随访任务生成器服务
 * 负责协调各种类型的随访任务生成
 *
 * @deprecated 传统Handler模式已废弃，现已完全使用规则引擎模式
 */
@Injectable()
export class FollowupTaskGeneratorService {
  private readonly logger = new Logger(FollowupTaskGeneratorService.name);
  // 保留handlers属性以便回退（已废弃）
  private readonly handlers: IFollowupTaskHandler[];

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
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(OrderExam)
    private readonly orderExamRepository: Repository<OrderExam>,
    // 保留Handler依赖注入以便回退（已废弃）
    private readonly seriousAbnormalHandler: SeriousAbnormalFollowupHandler,
    private readonly vipHandler: VipFollowupHandler,
    private readonly normalHandler: NormalFollowupHandler,
    private readonly systemConfigService: SystemConfigService,
    // 规则执行引擎（新模式）
    private readonly ruleExecutor: RuleExecutorService
  ) {
    // ========== 传统Handler初始化（已废弃，保留以便回退） ==========
    /*
    this.handlers = [
      this.seriousAbnormalHandler,
      this.vipHandler,
      this.normalHandler,
    ].sort((a, b) => a.sort - b.sort);

    this.logger.log(
      `随访任务Handler已初始化，顺序: ${this.handlers.map((h) => `${h.name}(Sort=${h.sort})`).join(" -> ")}`
    );
    */

    // 规则引擎模式初始化
    this.handlers = []; // 空数组，不再使用Handler
    this.logger.log("随访任务生成器已启用规则引擎模式");
  }

  /**
   * 为订单生成随访任务
   * @param orderId 订单ID
   * @param username 操作人
   * @returns 是否成功生成任务
   */
  async generateFollowupTask(
    orderId: number,
    username: string = "system"
  ): Promise<boolean> {
    try {
      // ========== 规则引擎模式（已完全替代传统Handler模式） ==========
      this.logger.log(`订单${orderId}开始执行规则引擎生成任务`);

      const ruleResults = await this.ruleExecutor.executeForOrderSync(
        orderId,
        username
      );

      if (ruleResults && ruleResults.length > 0) {
        const successCount = ruleResults.filter(
          (r) => r.matched && r.tasksGenerated > 0
        ).length;
        const totalTasks = ruleResults.reduce(
          (sum, r) => sum + r.tasksGenerated,
          0
        );

        if (totalTasks > 0) {
          this.logger.log(
            `订单${orderId}通过规则引擎成功生成${totalTasks}个任务（${successCount}条规则匹配）`
          );
          return true;
        }
      }

      this.logger.log(`订单${orderId}未匹配任何规则，跳过任务生成`);
      return false;

      /* ========== 传统Handler模式（已废弃，改用规则引擎） ==========
       * 如需临时回退到传统模式，可以取消下方注释
       *
       * 迁移说明：
       * 1. 重大阳性随访 (SeriousAbnormalFollowupHandler) -> 创建对应的ORDER_SYNC规则
       * 2. VIP随访 (VipFollowupHandler) -> 创建对应的ORDER_SYNC规则
       * 3. 普通随访 (NormalFollowupHandler) -> 创建对应的ORDER_SYNC规则
       *
       * 规则配置路径: /followup-task-rules
       */

      /*
      // 加载订单信息
      const order = await this.loadOrderWithRelations(orderId);
      if (!order) {
        this.logger.warn(`订单${orderId}不存在，跳过任务生成`);
        return false;
      }

      // 加载客户信息
      const customer = await this.customerRepository.findOne({
        where: { ID: order.userId },
      });
      if (!customer) {
        this.logger.warn(`订单${orderId}的客户不存在，跳过任务生成`);
        return false;
      }

      const HospitalConfig =
        await this.systemConfigService.findByKey("org.hospital_name");

      // 检查当天是否已为该客户生成过随访任务
      const today = new Date();
      const dayStart = new Date(today);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(today);
      dayEnd.setHours(23, 59, 59, 999);

      const existingTodayTask = await this.followupTaskRepository
        .createQueryBuilder("task")
        .leftJoin("task.dict", "dict")
        .where("task.customer_id = :customerId", { customerId: customer.ID })
        .andWhere(
          "task.create_time >= :dayStart AND task.create_time <= :dayEnd",
          {
            dayStart,
            dayEnd,
          }
        )
        .andWhere("dict.code IN (:...taskCodes)", {
          taskCodes: ["serious_abnormal", "vip_followup", "normal_followup"],
        })
        .getOne();

      if (existingTodayTask) {
        this.logger.log(
          `客户${customer.ID}当天已存在随访任务[ID:${existingTodayTask.id}]，跳过订单${orderId}的任务生成`
        );
        return false;
      }

      // 加载小结信息（阳性发现）
      const summaries = await this.loadOrderSummaries(orderId);

      // 查询检查项目数量
      const examCount = await this.orderExamRepository.count({
        where: { orderId: orderId },
      });

      // 创建Handler上下文
      const context: FollowupHandlerContext = {
        order,
        customer,
        summaries,
        examCount,
        handled: false,
        hospitalConfig: HospitalConfig,
      };

      // 责任链模式：依次执行Handler，直到某个Handler处理成功并创建任务
      for (const handler of this.handlers) {
        try {
          // 判断是否可以处理
          const canHandle = await handler.canHandle(context);
          if (canHandle) {
            this.logger.log(
              `Handler[${handler.name}]开始处理订单${orderId}的随访任务生成`
            );
            await handler.process(context);

            // 如果Handler成功处理了任务，立即创建任务并返回
            if (context.handled && context.taskTypeCode) {
              this.logger.log(
                `Handler[${handler.name}]成功处理订单${orderId}，任务类型：${context.taskTypeCode}`
              );

              const success = await this.createTask(
                order,
                customer,
                context.taskTypeCode,
                context.priority || "normal",
                context.notes || "",
                username
              );

              if (success) {
                this.logger.log(
                  `Handler[${handler.name}]成功为订单${orderId}创建随访任务，不再执行其他Handler`
                );
                return true;
              } else {
                this.logger.warn(
                  `Handler[${handler.name}]处理成功但任务创建失败，继续尝试其他Handler`
                );
                // 重置handled状态，允许其他Handler继续处理
                context.handled = false;
                context.taskTypeCode = undefined;
                context.priority = undefined;
                context.notes = undefined;
              }
            }
          }
        } catch (error) {
          this.logger.error(
            `Handler[${handler.name}]处理订单${orderId}时发生错误: ${error.message}`,
            error.stack
          );
          // 单个Handler失败不影响其他Handler
          continue;
        }
      }
      this.logger.log("不满足随访任务生成条件，跳过");

      return false;
      */
    } catch (error) {
      this.logger.error(
        `生成订单${orderId}的随访任务时发生错误: ${error.message}`,
        error.stack
      );
      return false;
    }
  }

  /**
   * 创建随访任务
   * @param order 订单
   * @param customer 客户
   * @param taskTypeCode 任务类型编码
   * @param priority 优先级
   * @param notes 备注
   * @param username 操作人
   * @returns 是否成功创建
   */
  private async createTask(
    order: Order,
    customer: Customer,
    taskTypeCode: string,
    priority: string,
    notes: string,
    username: string
  ): Promise<boolean> {
    try {
      // 查询任务类型字典
      const taskDict = await this.taskDictRepository.findOne({
        where: { code: taskTypeCode, is_active: true },
      });

      if (!taskDict) {
        this.logger.warn(
          `任务类型[${taskTypeCode}]不存在或未启用，跳过任务创建`
        );
        await this.logTaskGeneration({
          title: `订单${order.ID}的${taskTypeCode}任务生成`,
          count: 0,
          status: "failed",
          username,
          mark: `任务类型[${taskTypeCode}]不存在或未启用`,
        });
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
            `删除客户${customer.ID}的已存在pending任务[ID:${existingTask.id}, 类型:${taskDict.name}]`
          );
          await this.followupTaskRepository.remove(existingTask);
          logDetail = `删除原有任务[ID:${existingTask.id}]并重新创建`;
        } else {
          this.logger.warn(
            `客户${customer.ID}已存在非pending状态的${taskDict.name}任务，跳过创建`
          );
          await this.logTaskGeneration({
            title: `订单${order.ID}的${taskDict.name}任务生成`,
            count: 0,
            status: "cancelled",
            username,
            mark: `已存在非pending状态的任务[ID:${existingTask.id}]`,
          });
          return false;
        }
      }

      // 创建新任务
      const now = new Date();
      const task = this.followupTaskRepository.create({
        dict_id: taskDict.id,
        customer_id: customer.ID,
        staff_id: 0, // 暂不分配客服，后续手动分配
        status: "pending",
        priority,
        contact_method: "phone",
        notes,
        weight_score: taskDict.weight_score || 0,
        order_id: order.ID,
        create_time: now,
        update_time: now,
        startDateTime: this.getNextDayStart(order.orderTime),
        endDateTime: this.getNextDayEnd(order.orderTime), // 订单时间下一天的开始和结束时间
        group_id: order.hospitalId || 0,
      });

      await this.followupTaskRepository.save(task);

      this.logger.log(
        `成功为客户${customer.name}(ID:${customer.ID})创建${taskDict.name}任务[ID:${task.id}]`
      );

      // 记录生成日志
      const finalLogDetail = logDetail || `创建新任务[ID:${task.id}]`;
      await this.logTaskGeneration({
        title: `订单${order.ID}的${taskDict.name}任务生成`,
        count: 1,
        status: "completed",
        username,
        mark: `${finalLogDetail}，客户:${customer.name}(ID:${customer.ID})，订单:${order.orderCode}`,
      });

      return true;
    } catch (error) {
      this.logger.error(`创建任务时发生错误: ${error.message}`, error.stack);
      await this.logTaskGeneration({
        title: `订单${order.ID}的任务生成`,
        count: 0,
        status: "failed",
        username,
        mark: `错误: ${error.message}`,
      });
      return false;
    }
  }

  /**
   * 加载订单及其关联数据
   * @param orderId 订单ID
   * @returns 订单对象
   */
  private async loadOrderWithRelations(orderId: number): Promise<Order | null> {
    return await this.orderRepository
      .createQueryBuilder("order")
      .leftJoinAndSelect("order.customer", "customer")
      .where("order.ID = :orderId", { orderId })
      .getOne();
  }

  /**
   * 加载订单的小结信息
   * @param orderId 订单ID
   * @returns 小结列表
   */
  private async loadOrderSummaries(orderId: number): Promise<Summary[]> {
    try {
      // 使用原生SQL查询订单关联的小结
      const query = `
        SELECT DISTINCT s.*
        FROM Summary s
        INNER JOIN Order_Summary os ON s.ID = os.SummaryID
        WHERE os.OrderID = ?
      `;

      const summaries = await this.summaryRepository.query(query, [orderId]);
      return summaries || [];
    } catch (error) {
      this.logger.error(
        `加载订单${orderId}的小结信息时发生错误: ${error.message}`,
        error.stack
      );
      return [];
    }
  }

  /**
   * 记录任务生成日志
   * @param params 日志参数
   */
  async logTaskGeneration(params: TaskGenerateLogParams): Promise<void> {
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

  /**
   * 判断客户是否已复查（根据customer_id）
   * @param customerId 客户ID
   * @param afterDateTime 在此时间之后
   * @returns 复查判断结果
   */
  async hasReviewed(customerId: number, afterDateTime: Date): Promise<boolean> {
    const count = await this.orderRepository
      .createQueryBuilder("order")
      .where("order.Customer_ID = :customerId", { customerId })
      .andWhere("order.Order_Time > :afterDateTime", { afterDateTime })
      .getCount();

    return count > 0;
  }

  /**
   * 判断客户是否已进行年度复查（需要检查项目数量>3）
   * @param customerId 客户ID
   * @param afterDateTime 在此时间之后
   * @returns 复查判断结果
   */
  async hasYearlyReviewed(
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

      if (examCount > 3) {
        return true;
      }
    }

    return false;
  }

  /**
   * 获取下一天的开始时间（00:00:00.000）
   * @param date 基准日期
   * @returns 下一天开始时间
   */
  private getNextDayStart(date: Date): Date {
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    nextDay.setHours(0, 0, 0, 0);
    return nextDay;
  }

  /**
   * 获取下一天的结束时间（23:59:59.999）
   * @param date 基准日期
   * @returns 下一天结束时间
   */
  private getNextDayEnd(date: Date): Date {
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    nextDay.setHours(23, 59, 59, 999);
    return nextDay;
  }
}

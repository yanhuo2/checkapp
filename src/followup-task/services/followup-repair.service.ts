import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Order } from '../../order/entities/order.entity';
import { getQueueNames, JOB_TYPES, QUEUE_CONFIG } from '../../common/queue/queue.constants';
import { RuleExecutorService } from '../../followup-task-rule/services/rule-executor.service';
import { HealthRecordProcessJob } from '../../order/processors/health-record.processor';
import { FollowupTaskGenerationJob } from '../processors/followup-task-generation.processor';

/**
 * 订单修复状态
 */
interface OrderRepairStatus {
  order_id: number;
  customer_id: number;
  customer_name: string;
  order_time: Date;
  has_script: boolean;
  has_task: boolean;
}

/**
 * 修复统计结果
 */
export interface RepairStats {
  total: number;              // 总共查询到的订单数
  skipped: number;            // 跳过的订单数（规则不匹配）
  repairScript: number;       // 需要重新生成话术的订单数
  repairTask: number;         // 只需要生成任务的订单数
  abnormal: number;           // 异常状态（有任务无话术）
  details: {
    skippedOrders: number[];
    repairScriptOrders: number[];
    repairTaskOrders: number[];
    abnormalOrders: number[];
  };
}

/**
 * 随访任务修复服务
 * 用于修复话术生成失败或任务生成失败的订单
 */
@Injectable()
export class FollowupRepairService {
  private readonly logger = new Logger(FollowupRepairService.name);

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectQueue(getQueueNames().HEALTH_RECORD_PROCESSING)
    private readonly healthRecordQueue: Queue<HealthRecordProcessJob>,
    @InjectQueue(getQueueNames().FOLLOWUP_TASK_GENERATION)
    private readonly followupTaskGenerationQueue: Queue<FollowupTaskGenerationJob>,
    private readonly ruleExecutor: RuleExecutorService,
  ) { }

  /**
   * 查询需要修复的订单
   * @param days 查询最近N天的订单
   * @returns 订单修复状态列表
   */
  async findOrdersNeedRepair(days: number = 14): Promise<OrderRepairStatus[]> {
    this.logger.log(`开始查询最近${days}天需要修复的订单`);

    // 计算起始日期
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // 使用 TypeORM 查询构建器
    const results = await this.orderRepository
      .createQueryBuilder('o')
      .select([
        'o.ID as order_id',
        'o.Customer_ID as customer_id',
        'c.name as customer_name',
        'o.Order_Time as order_time',
        'CASE WHEN asr.id IS NOT NULL THEN 1 ELSE 0 END as has_script',
        'CASE WHEN ft.id IS NOT NULL THEN 1 ELSE 0 END as has_task'
      ])
      .leftJoin('Customer', 'c', 'o.Customer_ID = c.ID')
      .leftJoin(
        'Ai_Script_Records',
        'asr',
        'o.Customer_ID = asr.customer_id AND asr.generated_content IS NOT NULL AND asr.generated_content != :emptyString',
        { emptyString: '' }
      )
      .leftJoin('Followup_Task', 'ft', 'o.ID = ft.order_id')
      .where('o.Order_Time >= :startDate', { startDate })
      .andWhere(
        new Brackets((qb) => {
          qb.where('(asr.id IS NOT NULL AND ft.id IS NULL)') // 状态2: 有话术无任务
            .orWhere('(asr.id IS NULL AND ft.id IS NULL)') // 状态4: 都没有
            .orWhere('(asr.id IS NULL AND ft.id IS NOT NULL)'); // 状态3: 有任务无话术（异常）
        })
      )
      .orderBy('o.Order_Time', 'DESC')
      .getRawMany();

    this.logger.log(`查询到${results.length}个需要检查的订单`);

    return results.map((row: any) => ({
      order_id: row.order_id,
      customer_id: row.customer_id,
      customer_name: row.customer_name,
      order_time: row.order_time,
      has_script: Number(row.has_script) === 1,  // 先转数字
      has_task: Number(row.has_task) === 1,      // 先转数字
    }));
  }

  /**
   * 执行修复操作
   * @param days 查询最近N天的订单
   * @param dryRun 是否只查询不修复
   * @returns 修复统计结果
   */
  async repairOrders(days: number = 14, dryRun: boolean = false): Promise<RepairStats> {
    this.logger.log(`开始修复流程 (days=${days}, dryRun=${dryRun})`);

    // 1. 查询需要修复的订单
    const orders = await this.findOrdersNeedRepair(days);

    const stats: RepairStats = {
      total: orders.length,
      skipped: 0,
      repairScript: 0,
      repairTask: 0,
      abnormal: 0,
      details: {
        skippedOrders: [],
        repairScriptOrders: [],
        repairTaskOrders: [],
        abnormalOrders: [],
      },
    };

    // 2. 遍历订单，根据状态决定修复策略
    for (const order of orders) {
      const { order_id, has_script, has_task, customer_name } = order;

      try {
        // 状态3: 有任务无话术（异常状态）
        if (!has_script && has_task) {
          this.logger.warn(
            `⚠️  异常状态：订单${order_id}(${customer_name})有任务但无话术，需人工检查`
          );
          stats.abnormal++;
          stats.details.abnormalOrders.push(order_id);
          continue;
        }

        // 状态2: 有话术无任务
        if (has_script && !has_task) {
          this.logger.log(
            `📋 订单${order_id}(${customer_name})有话术但无任务，需要生成任务`
          );

          if (!dryRun) {
            await this.triggerTaskGeneration(order_id, stats.repairTask);
          }

          stats.repairTask++;
          stats.details.repairTaskOrders.push(order_id);
          continue;
        }

        // 状态4: 都没有
        if (!has_script && !has_task) {
          // 先判断规则
          const hasMatchingRules = await this.ruleExecutor.checkRulesMatch(order_id);

          if (!hasMatchingRules) {
            this.logger.log(
              `⏭️  订单${order_id}(${customer_name})不匹配任何随访规则，跳过`
            );
            stats.skipped++;
            stats.details.skippedOrders.push(order_id);
            continue;
          }

          this.logger.log(
            `🔄 订单${order_id}(${customer_name})匹配规则但无话术和任务，需要重新生成`
          );

          if (!dryRun) {
            await this.triggerScriptGeneration(order_id, stats.repairScript);
          }

          stats.repairScript++;
          stats.details.repairScriptOrders.push(order_id);
        }
      } catch (error) {
        this.logger.error(
          `处理订单${order_id}时发生错误: ${error.message}`,
          error.stack
        );
      }
    }

    // 3. 输出统计结果
    this.logger.log(`
      ========== 修复统计 ==========
      总订单数: ${stats.total}
      跳过（规则不匹配）: ${stats.skipped}
      重新生成话术: ${stats.repairScript}
      只生成任务: ${stats.repairTask}
      异常状态: ${stats.abnormal}
      ${dryRun ? '（仅查询，未执行修复）' : ''}
      ==============================
    `);

    return stats;
  }

  /**
   * 触发话术生成队列
   * @param orderId 订单ID
   * @param index 当前索引（用于设置延迟）
   */
  private async triggerScriptGeneration(orderId: number, index: number): Promise<void> {
    try {
      const job = await this.healthRecordQueue.add(
        JOB_TYPES.PROCESS_ORDER_HEALTH_RECORD,
        { orderId },
        {
          removeOnComplete: 10,
          removeOnFail: 50,
          // attempts 表示总执行次数（首次 + 重试次数）
          attempts: QUEUE_CONFIG.PROCESS_ORDER_HEALTH_RECORD_ATTEMPTS + 1,
          backoff: {
            type: 'exponential',
            delay: QUEUE_CONFIG.RETRY_DELAY,
          },
          delay: index * 1000, // 每个任务间隔1秒，避免瞬间压力
        }
      );

      this.logger.log(
        `✅ 已为订单${orderId}添加话术生成队列 [任务ID: ${job.id}]`
      );
    } catch (error) {
      this.logger.error(
        `❌ 为订单${orderId}添加话术生成队列失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 触发任务生成队列
   * @param orderId 订单ID
   * @param index 当前索引（用于设置延迟）
   */
  private async triggerTaskGeneration(orderId: number, index: number): Promise<void> {
    try {
      const job = await this.followupTaskGenerationQueue.add(
        JOB_TYPES.GENERATE_FOLLOWUP_TASK,
        {
          orderId,
          isUpdate: false,
        },
        {
          removeOnComplete: 10,
          removeOnFail: 50,
          // attempts 表示总执行次数（首次 + 重试次数）
          attempts: QUEUE_CONFIG.GENERATE_FOLLOWUP_TASK_ATTEMPTS + 1,
          backoff: {
            type: 'exponential',
            delay: QUEUE_CONFIG.RETRY_DELAY,
          },
          delay: index * 500, // 每个任务间隔0.5秒
        }
      );

      this.logger.log(
        `✅ 已为订单${orderId}添加任务生成队列 [任务ID: ${job.id}]`
      );
    } catch (error) {
      this.logger.error(
        `❌ 为订单${orderId}添加任务生成队列失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }
  /**
   * 修复单个订单
   * @param orderId 订单ID
   * @param dryRun 是否只查询不修复
   */
  async repairSingleOrder(orderId: number, dryRun: boolean = true): Promise<any> {
    this.logger.log(`开始修复单个订单 (orderId=${orderId}, dryRun=${dryRun})`);

    // 1. 查询订单状态
    const results = await this.orderRepository
      .createQueryBuilder('o')
      .select([
        'o.ID as order_id',
        'o.Customer_ID as customer_id',
        'c.name as customer_name',
        'o.Order_Time as order_time',
        'CASE WHEN asr.id IS NOT NULL THEN 1 ELSE 0 END as has_script',
        'CASE WHEN ft.id IS NOT NULL THEN 1 ELSE 0 END as has_task'
      ])
      .leftJoin('Customer', 'c', 'o.Customer_ID = c.ID')
      .leftJoin(
        'Ai_Script_Records',
        'asr',
        'o.Customer_ID = asr.customer_id AND asr.generated_content IS NOT NULL AND asr.generated_content != :emptyString',
        { emptyString: '' }
      )
      .leftJoin('Followup_Task', 'ft', 'o.ID = ft.order_id')
      .where('o.ID = :orderId', { orderId })
      .getRawOne();

    if (!results) {
      throw new Error(`未找到订单 ${orderId}`);
    }

    const order = {
      order_id: results.order_id,
      customer_id: results.customer_id,
      customer_name: results.customer_name,
      order_time: results.order_time,
      has_script: Number(results.has_script) === 1,
      has_task: Number(results.has_task) === 1,
    };

    const result = {
      order,
      action: 'NONE',
      message: '无需修复',
      dryRun
    };

    const { has_script, has_task, customer_name } = order;

    // 状态3: 有任务无话术（异常状态）
    if (!has_script && has_task) {
      result.action = 'ABNORMAL';
      result.message = `异常状态：订单${orderId}(${customer_name})有任务但无话术，需人工检查`;
      this.logger.warn(result.message);
      return result;
    }

    // 状态2: 有话术无任务
    if (has_script && !has_task) {
      result.action = 'REPAIR_TASK';
      result.message = `订单${orderId}(${customer_name})有话术但无任务，需要生成任务`;
      this.logger.log(result.message);

      if (!dryRun) {
        await this.triggerTaskGeneration(orderId, 0);
        result.message += '（已触发任务生成队列）';
      } else {
        result.message += '（DryRun模式，未触发队列）';
      }
      return result;
    }

    // 状态4: 都没有
    if (!has_script && !has_task) {
      // 先判断规则
      const hasMatchingRules = await this.ruleExecutor.checkRulesMatch(orderId);

      if (!hasMatchingRules) {
        result.action = 'SKIPPED';
        result.message = `订单${orderId}(${customer_name})不匹配任何随访规则，跳过`;
        this.logger.log(result.message);
        return result;
      }

      result.action = 'REPAIR_SCRIPT';
      result.message = `订单${orderId}(${customer_name})匹配规则但无话术和任务，需要重新生成`;
      this.logger.log(result.message);

      if (!dryRun) {
        await this.triggerScriptGeneration(orderId, 0);
        result.message += '（已触发话术生成队列）';
      } else {
        result.message += '（DryRun模式，未触发队列）';
      }
      return result;
    }

    return result;
  }
}

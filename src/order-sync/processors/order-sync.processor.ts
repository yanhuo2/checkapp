import {
  Processor,
  WorkerHost,
  OnWorkerEvent,
  InjectQueue,
} from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Job, Queue } from "bullmq";
import {
  getQueueNames,
  JOB_TYPES,
  QUEUE_CONFIG,
} from "../../common/queue/queue.constants";
import { OrderSyncJobData, OrderSyncAction } from "../order-sync.types";
import { HealthRecordProcessJob } from "../../order/processors/health-record.processor";
import { FollowupTaskGenerationJob } from "../../followup-task/processors/followup-task-generation.processor";
import { QueueConfigService } from "../../queue-config/queue-config.service";

/**
 * 订单同步队列处理器
 * 处理来自外部系统的订单同步任务
 */
@Processor(getQueueNames().ORDER_SYNC, {
  concurrency: QUEUE_CONFIG.MAX_CONCURRENCY,
})
export class OrderSyncProcessor extends WorkerHost {
  private readonly logger = new Logger(OrderSyncProcessor.name);

  constructor(
    @InjectQueue(getQueueNames().HEALTH_RECORD_PROCESSING)
    private readonly healthRecordQueue: Queue<HealthRecordProcessJob>,
    @InjectQueue(getQueueNames().FOLLOWUP_TASK_GENERATION)
    private readonly followupTaskGenerationQueue: Queue<FollowupTaskGenerationJob>,
    private readonly queueConfigService: QueueConfigService
  ) {
    super();
  }

  /**
   * 处理队列任务
   * @param job 队列任务
   */
  async process(job: Job<OrderSyncJobData, any, string>): Promise<any> {
    if (job.name !== JOB_TYPES.SYNC_ORDER_DATA) {
      throw new Error(`Unknown job type: ${job.name}`);
    }

    // 检查队列配置是否启用
    const queueName = getQueueNames().ORDER_SYNC;
    const jobType = JOB_TYPES.SYNC_ORDER_DATA;
    const isQueueEnabled = await this.queueConfigService.isQueueJobEnabled(queueName, jobType);
    
    if (!isQueueEnabled) {
      this.logger.log(
        `🚫 [订单同步] 队列任务已禁用，跳过执行 [任务ID: ${job.id}]`
      );
      return {
        success: true,
        skipped: true,
        message: "队列任务已禁用",
        processedCount: 0,
      };
    }

    const { orders, api_id } = job.data;
    const startTime = Date.now();

    this.logger.log(
      `🚀 [订单同步] 开始处理同步任务: ${orders.length}个订单 (API_ID: ${api_id || "N/A"}) [任务ID: ${job.id}]`
    );

    try {
      // 更新任务进度
      await job.updateProgress(10);

      // 批量处理订单同步
      const results = await this.processOrdersSync(orders, api_id);

      // 更新任务进度到完成
      await job.updateProgress(100);

      const duration = Date.now() - startTime;
      this.logger.log(
        `✅ [订单同步] 队列任务完成: 处理${orders.length}个订单 (耗时: ${duration}ms) [任务ID: ${job.id}]`
      );

      return {
        success: true,
        processedCount: orders.length,
        results: results,
        api_id: api_id,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `❌ [订单同步] 队列任务失败: 处理${orders.length}个订单 (耗时: ${duration}ms) - ${error.message} [任务ID: ${job.id}]`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 批量处理订单同步
   * @param orders 订单数据数组
   * @param apiId API标识
   */
  private async processOrdersSync(
    orders: any[],
    apiId?: string
  ): Promise<any[]> {
    const results = [];

    for (const order of orders) {
      try {
        const result = await this.processSingleOrder(order, apiId);
        results.push({
          id: order.id,
          action: order.action,
          success: true,
          result: result,
        });

        // 订单同步成功后，添加健康记录处理队列任务
        await this.addHealthRecordProcessingTask(order.id, order.action);

        // 根据action类型决定是否创建随访任务生成队列
        await this.addFollowupTaskGenerationIfNeeded(
          order.id,
          order.action,
          apiId
        );

        this.logger.log(
          `📋 [订单同步] 订单${order.id}处理成功 (动作: ${order.action})`
        );
      } catch (error) {
        results.push({
          id: order.id,
          action: order.action,
          success: false,
          error: error.message,
        });

        this.logger.warn(
          `⚠️  [订单同步] 订单${order.id}处理失败 (动作: ${order.action}): ${error.message}`
        );
      }
    }

    return results;
  }

  /**
   * 处理单个订单同步
   * @param order 订单数据
   * @param apiId API标识
   */
  private async processSingleOrder(order: any, apiId?: string): Promise<any> {
    const { id, action } = order;

    this.logger.debug(
      `🔄 [订单同步] 处理订单${id}, 动作: ${action}, API_ID: ${apiId || "N/A"}`
    );

    // 根据不同的操作类型执行相应的处理逻辑
    switch (action as OrderSyncAction) {
      case "new":
        return this.handleNewOrder(id, apiId);
      case "updated":
        return this.handleUpdatedOrder(id, apiId);
      case "unchanged":
        return this.handleUnchangedOrder(id, apiId);
      case "force_updated":
        return this.handleForceUpdatedOrder(id, apiId);
      default:
        throw new Error(`不支持的操作类型: ${action}`);
    }
  }

  /**
   * 处理新订单
   * @param orderId 订单ID
   * @param apiId API标识
   */
  private async handleNewOrder(orderId: number, apiId?: string): Promise<any> {
    this.logger.log(`🆕 [订单同步] 处理新订单: ${orderId}`);

    // TODO: 在此处添加新订单处理逻辑
    // 例如：创建订单记录、初始化相关数据等

    return {
      type: "new",
      orderId: orderId,
      message: "新订单处理完成",
      timestamp: new Date(),
    };
  }

  /**
   * 处理更新订单
   * @param orderId 订单ID
   * @param apiId API标识
   */
  private async handleUpdatedOrder(
    orderId: number,
    apiId?: string
  ): Promise<any> {
    this.logger.log(`🔄 [订单同步] 处理更新订单: ${orderId}`);

    // TODO: 在此处添加订单更新处理逻辑
    // 例如：更新订单信息、同步相关数据等

    return {
      type: "updated",
      orderId: orderId,
      message: "订单更新处理完成",
      timestamp: new Date(),
    };
  }

  /**
   * 处理未变更订单
   * @param orderId 订单ID
   * @param apiId API标识
   */
  private async handleUnchangedOrder(
    orderId: number,
    apiId?: string
  ): Promise<any> {
    this.logger.log(`ℹ️  [订单同步] 处理未变更订单: ${orderId}`);

    // TODO: 在此处添加未变更订单处理逻辑
    // 例如：记录同步状态、更新最后同步时间等

    return {
      type: "unchanged",
      orderId: orderId,
      message: "未变更订单处理完成",
      timestamp: new Date(),
    };
  }

  /**
   * 处理强制更新订单
   * @param orderId 订单ID
   * @param apiId API标识
   */
  private async handleForceUpdatedOrder(
    orderId: number,
    apiId?: string
  ): Promise<any> {
    this.logger.log(`🔥 [订单同步] 处理强制更新订单: ${orderId}`);

    // TODO: 在此处添加强制更新订单处理逻辑
    // 例如：强制重新同步所有相关数据等

    return {
      type: "force_updated",
      orderId: orderId,
      message: "强制更新订单处理完成",
      timestamp: new Date(),
    };
  }

  /**
   * 根据action类型决定是否创建随访任务生成队列
   * new为false, updated/force_updated为true, unchanged不创建
   * @param orderId 订单ID
   * @param action 操作类型
   * @param apiId API标识
   */
  private async addFollowupTaskGenerationIfNeeded(
    orderId: number,
    action: string,
    apiId?: string
  ): Promise<void> {
    try {
      let shouldCreate = false;
      let isUpdate = false;

      switch (action as OrderSyncAction) {
        case "new":
          shouldCreate = true;
          isUpdate = false;
          break;
        case "updated":
        case "force_updated":
          shouldCreate = true;
          isUpdate = true;
          break;
        case "unchanged":
          // unchanged不创建队列任务
          shouldCreate = false;
          break;
        default:
          shouldCreate = false;
          break;
      }

      if (!shouldCreate) {
        this.logger.log(
          `⏭️ [订单同步] 订单${orderId}的action为${action}，跳过随访任务生成队列创建`
        );
        return;
      }

      const job = await this.followupTaskGenerationQueue.add(
        JOB_TYPES.GENERATE_FOLLOWUP_TASK,
        {
          orderId,
          apiId: apiId ? parseInt(apiId) : undefined,
          isUpdate,
        },
        {
          removeOnComplete: 10,
          removeOnFail: 50,
          attempts: QUEUE_CONFIG.GENERATE_FOLLOWUP_TASK_ATTEMPTS,
          backoff: {
            type: "exponential",
            delay: QUEUE_CONFIG.RETRY_DELAY,
          },
          delay: QUEUE_CONFIG.DEFAULT_DELAY + 500,
        }
      );

      this.logger.log(
        `📋 [订单同步] 已为订单${orderId}添加随访任务生成队列 (action: ${action}, isUpdate: ${isUpdate}) [任务ID: ${job.id}]`
      );
    } catch (error) {
      this.logger.error(
        `❌ [订单同步] 为订单${orderId}添加随访任务生成队列失败: ${error.message}`,
        error.stack
      );
    }
  }

  /**
   * 任务激活时的回调
   * @param job 队列任务
   */
  @OnWorkerEvent("active")
  onActive(job: Job) {
    this.logger.log(
      `🎯 [订单同步] 队列任务开始处理: ${job.name} [任务ID: ${job.id}]`
    );
  }

  /**
   * 任务完成时的回调
   * @param job 队列任务
   * @param result 任务结果
   */
  @OnWorkerEvent("completed")
  onCompleted(job: Job, result: any) {
    this.logger.log(
      `🎉 [订单同步] 队列任务完成: ${job.name} [任务ID: ${job.id}] - 结果: ${JSON.stringify(result)}`
    );
  }

  /**
   * 任务失败时的回调
   * @param job 队列任务
   * @param error 错误信息
   */
  @OnWorkerEvent("failed")
  onFailed(job: Job, error: any) {
    this.logger.error(
      `💥 [订单同步] 队列任务失败: ${job.name} [任务ID: ${job.id}] - 错误: ${error.message}`,
      error.stack
    );
  }

  /**
   * 任务停滞时的回调
   * @param jobId 任务ID
   */
  @OnWorkerEvent("stalled")
  onStalled(jobId: string) {
    this.logger.warn(`⏸️  [订单同步] 队列任务停滞: [任务ID: ${jobId}]`);
  }

  /**
   * 添加健康记录处理队列任务
   * @param orderId 订单ID
   */
  private async addHealthRecordProcessingTask(
    orderId: number,
    action: string
  ): Promise<void> {
    try {
      //未修改则不处理
      if (action == "unchanged") {
        return;
      }
      const job = await this.healthRecordQueue.add(
        JOB_TYPES.PROCESS_ORDER_HEALTH_RECORD,
        { orderId },
        {
          removeOnComplete: 10,
          removeOnFail: 50,
          attempts: QUEUE_CONFIG.PROCESS_ORDER_HEALTH_RECORD_ATTEMPTS,
          backoff: {
            type: "exponential",
            delay: QUEUE_CONFIG.RETRY_DELAY,
          },
          delay: QUEUE_CONFIG.DEFAULT_DELAY,
        }
      );

      this.logger.log(
        `📥 [订单同步] 已为订单${orderId}添加健康记录处理任务到队列 [任务ID: ${job.id}]`
      );
    } catch (error) {
      this.logger.error(
        `❌ [订单同步] 为订单${orderId}添加健康记录处理任务失败: ${error.message}`,
        error.stack
      );
    }
  }
}

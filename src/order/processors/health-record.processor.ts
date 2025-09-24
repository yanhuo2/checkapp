import {
  Processor,
  WorkerHost,
  OnWorkerEvent,
  InjectQueue,
} from "@nestjs/bullmq";
import { Logger, Inject, forwardRef } from "@nestjs/common";
import { Job, Queue } from "bullmq";
import { OrderService } from "../order.service";
import {
  getQueueNames,
  JOB_TYPES,
  QUEUE_CONFIG,
} from "../../common/queue/queue.constants";
import { RecheckFollowupTaskJobData } from "../../followup-task/processors/recheck-followup-task-generation.processor";
import { QueueConfigService } from "../../queue-config/queue-config.service";
import { WorkflowService } from "../../workflow/workflow.service";
import { WorkflowCallSource } from "../../workflow/types/workflow.types";
import concatenateAIScriptFields from "utils/AiDifyScript";

/**
 * 健康记录处理任务的数据接口
 */
export interface HealthRecordProcessJob {
  orderId: number;
}

/**
 * 健康记录处理队列处理器
 * 配置最大并发数量为5个任务同时处理
 */
@Processor(getQueueNames().HEALTH_RECORD_PROCESSING, {
  concurrency: QUEUE_CONFIG.MAX_CONCURRENCY, // 设置并发数量为5
})
export class HealthRecordProcessor extends WorkerHost {
  private readonly logger = new Logger(HealthRecordProcessor.name);

  constructor(
    @Inject(forwardRef(() => OrderService))
    private readonly orderService: OrderService,
    @InjectQueue(getQueueNames().RECHECK_FOLLOWUP_TASK)
    private readonly recheckFollowupTaskQueue: Queue<RecheckFollowupTaskJobData>,
    private readonly queueConfigService: QueueConfigService,
    private readonly workflowService: WorkflowService
  ) {
    super();
  }

  /**
   * 处理队列任务
   * @param job 队列任务
   */
  async process(job: Job<HealthRecordProcessJob, any, string>): Promise<any> {
    if (job.name !== JOB_TYPES.PROCESS_ORDER_HEALTH_RECORD) {
      throw new Error(`Unknown job type: ${job.name}`);
    }

    // 检查队列配置是否启用
    const queueName = getQueueNames().HEALTH_RECORD_PROCESSING;
    const jobType = JOB_TYPES.PROCESS_ORDER_HEALTH_RECORD;
    const isQueueEnabled = await this.queueConfigService.isQueueJobEnabled(queueName, jobType);
    
    if (!isQueueEnabled) {
      this.logger.log(
        `🚫 [健康记录处理] 队列任务已禁用，跳过执行 [任务ID: ${job.id}]`
      );
      return {
        success: true,
        skipped: true,
        message: "队列任务已禁用",
      };
    }

    const { orderId } = job.data;
    const startTime = Date.now();

    this.logger.log(
      `🚀 [并发处理] 开始处理队列任务: 订单${orderId}的健康记录分析 (尝试次数: ${job.attemptsMade + 1}/${job.opts.attempts + 1}) [任务ID: ${job.id}]`
    );

    try {
      // 更新任务进度
      await job.updateProgress(10);

      // 检查是否为重试任务，如果是重试则记录原因
      if (job.attemptsMade > 0) {
        this.logger.warn(
          `⚠️  订单${orderId}正在进行第${job.attemptsMade + 1}次处理尝试，上次失败原因: ${job.failedReason || "未知"}`
        );
      }

      // 使用统一工作流处理（包含健康分析和随访话术生成）
      this.logger.log(`🔄 [统一工作流] 开始处理订单${orderId}的统一工作流`);

      // 使用字段拼接函数
      const fieldsInfo = concatenateAIScriptFields({
        followupType: "",
        scriptTone: "专业医学",
        scriptLength: "详细（5分钟）",
        keyContent: "医学重点",
        supplementaryRequirements: "",
      });

      
      const workflowResult = await this.workflowService.processUnifiedWorkflow({
        orderId: orderId,
        fieldsInfo,
        source: WorkflowCallSource.SCHEDULED_TASK // 队列任务来源
      });

      // 转换为兼容的返回格式
      const result = {
        success: workflowResult.success,
        orderId: workflowResult.orderId,
        message: workflowResult.success ? "统一工作流处理完成" : workflowResult.error,
        error: workflowResult.success ? undefined : workflowResult.error
      };

      this.logger.log(
        `🔄 [统一工作流] 订单${orderId}统一工作流处理${result.success ? "成功" : "失败"}`
      );

      // 在保存阳性小结之后（无论成功或失败）添加复查随访任务队列
      await this.addRecheckFollowupTaskAfterHealthRecord(orderId);

      // 更新任务进度到完成
      await job.updateProgress(100);

      const duration = Date.now() - startTime;
      this.logger.log(
        `✅ [并发处理] 队列任务完成: 订单${orderId}处理结果 - ${result.success ? "成功" : "失败"} (耗时: ${duration}ms) [任务ID: ${job.id}]`
      );

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `❌ [并发处理] 队列任务失败: 订单${orderId} (尝试${job.attemptsMade + 1}次) (耗时: ${duration}ms) - ${error.message} [任务ID: ${job.id}]`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 任务激活时的回调
   * @param job 队列任务
   */
  @OnWorkerEvent("active")
  onActive(job: Job<HealthRecordProcessJob>) {
    const { orderId } = job.data;
    this.logger.log(
      `🔄 [并发处理] 队列任务激活: 订单${orderId}的健康记录分析任务开始执行 [任务ID: ${job.id}]`
    );
  }

  /**
   * 任务完成时的回调
   * @param job 队列任务
   * @param result 处理结果
   */
  @OnWorkerEvent("completed")
  onCompleted(job: Job<HealthRecordProcessJob>, result: any) {
    const { orderId } = job.data;
    this.logger.log(
      `🎉 [并发处理] 队列任务完成: 订单${orderId}的健康记录分析任务处理完成 [任务ID: ${job.id}]`
    );
  }

  /**
   * 任务失败时的回调
   * @param job 队列任务
   * @param error 错误信息
   */
  @OnWorkerEvent("failed")
  onFailed(job: Job<HealthRecordProcessJob>, error: Error) {
    const { orderId } = job.data;
    this.logger.error(
      `💥 [并发处理] 队列任务失败: 订单${orderId}的健康记录分析任务处理失败 - ${error.message} [任务ID: ${job.id}]`,
      error.stack
    );
  }

  /**
   * 在健康记录处理完成后添加复查随访任务队列
   * @param orderId 订单ID
   */
  private async addRecheckFollowupTaskAfterHealthRecord(
    orderId: number
  ): Promise<void> {
    try {
      const job = await this.recheckFollowupTaskQueue.add(
        JOB_TYPES.PROCESS_RECHECK_FOLLOWUP_TASK,
        {
          orderId,
        },
        {
          removeOnComplete: 10,
          removeOnFail: 50,
          attempts: QUEUE_CONFIG.PROCESS_RECHECK_FOLLOWUP_TASK_ATTEMPTS,
          backoff: {
            type: "exponential",
            delay: QUEUE_CONFIG.RETRY_DELAY,
          },
          delay: QUEUE_CONFIG.DEFAULT_DELAY + 1000,
        }
      );

      this.logger.log(
        `🔍 [健康记录处理] 已为订单${orderId}添加复查随访任务队列 [任务ID: ${job.id}]`
      );
    } catch (error) {
      this.logger.error(
        `❌ [健康记录处理] 为订单${orderId}添加复查随访任务队列失败: ${error.message}`,
        error.stack
      );
    }
  }
}

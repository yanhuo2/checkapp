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
import { QueueConfigService } from "../../queue-config/queue-config.service";
import { WorkflowService } from "../../workflow/workflow.service";
import { WorkflowCallSource } from "../../workflow/types/workflow.types";
import concatenateAIScriptFields from "../../../utils/AiDifyScript";
import { RuleExecutorService } from "../../followup-task-rule/services/rule-executor.service";
import { FollowupTaskGenerationJob } from "../../followup-task/processors/followup-task-generation.processor";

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
    private readonly queueConfigService: QueueConfigService,
    private readonly workflowService: WorkflowService,
    private readonly ruleExecutor: RuleExecutorService,
    @InjectQueue(getQueueNames().FOLLOWUP_TASK_GENERATION)
    private readonly followupTaskGenerationQueue: Queue<FollowupTaskGenerationJob>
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

      // 1. 先判断订单是否匹配任何规则
      this.logger.log(`🔍 [规则判断] 开始检查订单${orderId}是否匹配随访任务规则`);
      const hasMatchingRules = await this.ruleExecutor.checkRulesMatch(orderId);
      
      if (!hasMatchingRules) {
        this.logger.log(
          `⏭️  [规则判断] 订单${orderId}不匹配任何随访任务规则，跳过话术生成 [任务ID: ${job.id}]`
        );
        return {
          success: true,
          skipped: true,
          message: "订单不匹配任何随访任务规则",
        };
      }
      
      this.logger.log(`✅ [规则判断] 订单${orderId}匹配随访任务规则，继续生成话术`);
      await job.updateProgress(20);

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

      
      // 调用统一工作流（如果失败会直接抛出异常）
      const workflowResult = await this.workflowService.processUnifiedWorkflow({
        orderId: orderId,
        fieldsInfo,
        source: WorkflowCallSource.SCHEDULED_TASK // 队列任务来源
      });

      this.logger.log(
        `🔄 [统一工作流] 订单${orderId}统一工作流处理成功`
      );

      await job.updateProgress(90);

      // 2. 话术生成成功后，触发随访任务生成队列
      this.logger.log(`📋 [触发队列] 订单${orderId}话术生成成功，触发随访任务生成队列`);
      await this.addFollowupTaskGenerationTask(orderId);

      // 更新任务进度到完成
      await job.updateProgress(100);

      const duration = Date.now() - startTime;
      this.logger.log(
        `✅ [并发处理] 队列任务完成: 订单${orderId}处理成功 (耗时: ${duration}ms) [任务ID: ${job.id}]`
      );

      return {
        success: true,
        orderId: workflowResult.orderId,
        message: "统一工作流处理完成，已触发随访任务生成"
      };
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
   * 添加随访任务生成队列任务
   * @param orderId 订单ID
   */
  private async addFollowupTaskGenerationTask(orderId: number): Promise<void> {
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
          // GENERATE_FOLLOWUP_TASK_ATTEMPTS = 0 表示不重试，所以总共执行1次
          attempts: QUEUE_CONFIG.GENERATE_FOLLOWUP_TASK_ATTEMPTS + 1,
          backoff: {
            type: "exponential",
            delay: QUEUE_CONFIG.RETRY_DELAY,
          },
          delay: QUEUE_CONFIG.DEFAULT_DELAY,
        }
      );

      this.logger.log(
        `📋 [健康记录处理] 已为订单${orderId}添加随访任务生成队列 [任务ID: ${job.id}]`
      );
    } catch (error) {
      this.logger.error(
        `❌ [健康记录处理] 为订单${orderId}添加随访任务生成队列失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }
}

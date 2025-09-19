import { Processor, WorkerHost, OnWorkerEvent } from "@nestjs/bullmq";
import { Logger, Inject, forwardRef } from "@nestjs/common";
import { Job } from "bullmq";
import {
  getQueueNames,
  JOB_TYPES,
  QUEUE_CONFIG,
} from "../../common/queue/queue.constants";
import { FollowupTaskService } from "../followup-task.service";
import { RecheckFollowupTaskService } from "../services/recheck-followup-task-generator.service";
import { QueueConfigService } from "../../queue-config/queue-config.service";

/**
 * 复查随访任务队列数据结构
 */
export interface RecheckFollowupTaskJobData {
  orderId: number;
}

/**
 * 复查随访任务队列处理器
 * 专门处理复查类型的随访任务，包括重大阳性复查提醒和年度复查提醒
 */
@Processor(getQueueNames().RECHECK_FOLLOWUP_TASK, {
  concurrency: QUEUE_CONFIG.MAX_CONCURRENCY,
})
export class RecheckFollowupTaskProcessor extends WorkerHost {
  private readonly logger = new Logger(RecheckFollowupTaskProcessor.name);

  constructor(
    @Inject(forwardRef(() => RecheckFollowupTaskService))
    private readonly recheckFollowupTaskService: RecheckFollowupTaskService,
    private readonly queueConfigService: QueueConfigService
  ) {
    super();
  }

  /**
   * 处理队列任务
   * @param job 队列任务
   */
  async process(
    job: Job<RecheckFollowupTaskJobData, any, string>
  ): Promise<any> {
    if (job.name !== JOB_TYPES.PROCESS_RECHECK_FOLLOWUP_TASK) {
      throw new Error(`Unknown job type: ${job.name}`);
    }

    // 检查队列配置是否启用
    const queueName = getQueueNames().RECHECK_FOLLOWUP_TASK;
    const jobType = JOB_TYPES.PROCESS_RECHECK_FOLLOWUP_TASK;
    const isQueueEnabled = await this.queueConfigService.isQueueJobEnabled(queueName, jobType);
    
    if (!isQueueEnabled) {
      this.logger.log(
        `🚫 [复查随访任务] 队列任务已禁用，跳过执行 [任务ID: ${job.id}]`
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
      `🔍 [复查随访任务] 开始处理任务: orderId=${orderId} [队列任务ID: ${job.id}]`
    );

    try {
      // 更新任务进度
      await job.updateProgress(10);

      //生成复查随访任务
      const result =
        await this.recheckFollowupTaskService.generateRecheckFollowupTasks(
          orderId
        );

      // 更新任务进度到完成
      await job.updateProgress(100);

      const duration = Date.now() - startTime;
      this.logger.log(
        `✅ [复查随访任务] 队列任务完成: orderId=${orderId} (耗时: ${duration}ms) [队列任务ID: ${job.id}]`
      );

      return {
        success: true,
        result,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `❌ [复查随访任务] 队列任务失败: orderId=${orderId} (耗时: ${duration}ms) - ${error.message} [队列任务ID: ${job.id}]`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 任务激活时的回调
   */
  @OnWorkerEvent("active")
  onActive(job: Job<RecheckFollowupTaskJobData>) {
    this.logger.log(
      `⚡ [复查随访任务] 任务开始执行: ${job.data.orderId},[队列任务ID: ${job.id}]`
    );
  }

  /**
   * 任务完成时的回调
   */
  @OnWorkerEvent("completed")
  onCompleted(job: Job<RecheckFollowupTaskJobData>, result: any) {
    this.logger.log(
      `✅ [复查随访任务] 任务执行完成: ${job.data.orderId},[队列任务ID: ${job.id}]`
    );
  }

  /**
   * 任务失败时的回调
   */
  @OnWorkerEvent("failed")
  onFailed(job: Job<RecheckFollowupTaskJobData>, error: Error) {
    this.logger.error(
      `❌ [复查随访任务] 任务执行失败: ${job.data.orderId},- ${error.message} [队列任务ID: ${job.id}]`,
      error.stack
    );
  }

  /**
   * 任务停滞时的回调
   */
  @OnWorkerEvent("stalled")
  onStalled(job: Job<RecheckFollowupTaskJobData>) {
    this.logger.warn(
      `⚠️ [复查随访任务] 任务停滞: ${job.data.orderId},[队列任务ID: ${job.id}]`
    );
  }
}

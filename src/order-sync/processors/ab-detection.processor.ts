import {
    Processor,
    WorkerHost,
    OnWorkerEvent,
} from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Job } from "bullmq";
import {
    getQueueNames,
    JOB_TYPES,
    QUEUE_CONFIG,
} from "../../common/queue/queue.constants";
import { QueueConfigService } from "../../queue-config/queue-config.service";
import { WorkflowService } from "../../workflow/workflow.service";
import { WorkflowCallSource } from "../../workflow/types/workflow.types";

/**
 * AB类异常检测任务的数据接口
 */
export interface AbDetectionJob {
    orderId: number;
}

/**
 * AB类异常检测队列处理器
 * 处理来自数据同步后的AB类异常检测任务
 */
@Processor(getQueueNames().AB_DETECTION, {
    concurrency: QUEUE_CONFIG.MAX_CONCURRENCY,
})
export class AbDetectionProcessor extends WorkerHost {
    private readonly logger = new Logger(AbDetectionProcessor.name);

    constructor(
        private readonly queueConfigService: QueueConfigService,
        private readonly workflowService: WorkflowService,
    ) {
        super();
    }

    /**
     * 处理队列任务
     * @param job 队列任务
     */
    async process(job: Job<AbDetectionJob, any, string>): Promise<any> {
        if (job.name !== JOB_TYPES.PROCESS_AB_DETECTION) {
            throw new Error(`Unknown job type: ${job.name}`);
        }

        // 检查队列配置是否启用
        const queueName = getQueueNames().AB_DETECTION;
        const jobType = JOB_TYPES.PROCESS_AB_DETECTION;
        const isQueueEnabled = await this.queueConfigService.isQueueJobEnabled(queueName, jobType);

        if (!isQueueEnabled) {
            this.logger.log(
                `🚫 [AB检测] 队列任务已禁用，跳过执行 [任务ID: ${job.id}]`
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
            `🚀 [AB检测] 开始处理订单${orderId}的AB类异常检测 (尝试次数: ${job.attemptsMade + 1}/${job.opts.attempts}) [任务ID: ${job.id}]`
        );

        try {
            await job.updateProgress(10);

            if (job.attemptsMade > 0) {
                this.logger.warn(
                    `⚠️  订单${orderId}正在进行第${job.attemptsMade + 1}次AB检测尝试，上次失败原因: ${job.failedReason || "未知"}`
                );
            }

            // 调用AB类异常检测工作流
            const result = await this.workflowService.processAbnormalDetection({
                orderId,
                source: WorkflowCallSource.SCHEDULED_TASK,
            });

            await job.updateProgress(100);

            const duration = Date.now() - startTime;
            this.logger.log(
                `✅ [AB检测] 订单${orderId}的AB类异常检测完成 (耗时: ${duration}ms) [任务ID: ${job.id}]`
            );

            return {
                success: true,
                orderId,
                message: result.message,
            };
        } catch (error) {
            const duration = Date.now() - startTime;
            this.logger.error(
                `❌ [AB检测] 订单${orderId}的AB类异常检测失败 (尝试${job.attemptsMade + 1}次) (耗时: ${duration}ms) - ${error.message} [任务ID: ${job.id}]`,
                error.stack
            );
            throw error;
        }
    }

    @OnWorkerEvent("active")
    onActive(job: Job<AbDetectionJob>) {
        const { orderId } = job.data;
        this.logger.log(
            `🔄 [AB检测] 队列任务激活: 订单${orderId}的AB类异常检测开始执行 [任务ID: ${job.id}]`
        );
    }

    @OnWorkerEvent("completed")
    onCompleted(job: Job<AbDetectionJob>, result: any) {
        const { orderId } = job.data;
        this.logger.log(
            `🎉 [AB检测] 队列任务完成: 订单${orderId}的AB类异常检测处理完成 [任务ID: ${job.id}]`
        );
    }

    @OnWorkerEvent("failed")
    onFailed(job: Job<AbDetectionJob>, error: Error) {
        const { orderId } = job.data;
        this.logger.error(
            `💥 [AB检测] 队列任务失败: 订单${orderId}的AB类异常检测处理失败 - ${error.message} [任务ID: ${job.id}]`,
            error.stack
        );
    }

    @OnWorkerEvent("stalled")
    onStalled(jobId: string) {
        this.logger.warn(`⏸️  [AB检测] 队列任务停滞: [任务ID: ${jobId}]`);
    }
}

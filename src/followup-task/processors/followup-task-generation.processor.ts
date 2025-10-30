import { Processor, WorkerHost, OnWorkerEvent, InjectQueue } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Job, Queue } from "bullmq";
import {
  getQueueNames,
  JOB_TYPES,
  QUEUE_CONFIG,
} from "../../common/queue/queue.constants";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { HospitalSystemApi } from "../../hospital/entities/hospital-system-api.entity";
import { Order } from "../../order/entities/order.entity";
import { QueueConfigService } from "../../queue-config/queue-config.service";
import { FollowupTaskGeneratorService } from "../services/followup-task-generator.service";

/**
 * 随访任务生成任务的数据接口
 */
export interface FollowupTaskGenerationJob {
  orderId: number;
  apiId?: number;
  isUpdate?: boolean;
}

/**
 * 随访任务生成队列处理器
 * 负责异步处理随访任务的生成
 */
@Processor(getQueueNames().FOLLOWUP_TASK_GENERATION, {
  concurrency: QUEUE_CONFIG.MAX_CONCURRENCY,
})
export class FollowupTaskGenerationProcessor extends WorkerHost {
  private readonly logger = new Logger(FollowupTaskGenerationProcessor.name);

  constructor(
    @InjectRepository(HospitalSystemApi)
    private readonly hospitalSystemApiRepository: Repository<HospitalSystemApi>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly queueConfigService: QueueConfigService,
    private readonly followupTaskGeneratorService: FollowupTaskGeneratorService,
    @InjectQueue(getQueueNames().HEALTH_RECORD_PROCESSING)
    private readonly healthRecordQueue: Queue,
  ) {
    super();
  }

  /**
   * 处理队列任务
   * @param job 队列任务
   */
  async process(
    job: Job<FollowupTaskGenerationJob, any, string>
  ): Promise<any> {
    if (job.name !== JOB_TYPES.GENERATE_FOLLOWUP_TASK) {
      throw new Error(`Unknown job type: ${job.name}`);
    }

    // 检查队列配置是否启用
    const queueName = getQueueNames().FOLLOWUP_TASK_GENERATION;
    const jobType = JOB_TYPES.GENERATE_FOLLOWUP_TASK;
    const isQueueEnabled = await this.queueConfigService.isQueueJobEnabled(queueName, jobType);
    
    if (!isQueueEnabled) {
      this.logger.log(
        `🚫 [随访任务生成] 队列任务已禁用，跳过执行 [任务ID: ${job.id}]`
      );
      return {
        success: true,
        skipped: true,
        message: "队列任务已禁用",
      };
    }

    const { orderId, apiId, isUpdate } = job.data;
    const startTime = Date.now();

    this.logger.log(
      `🚀 [随访任务生成] 开始处理队列任务: 订单${orderId}的随访任务生成 (isUpdate: ${isUpdate || false}) (尝试次数: ${job.attemptsMade + 1}/${job.opts.attempts + 1}) [任务ID: ${job.id}]`
    );

    try {
      // 更新任务进度
      await job.updateProgress(10);

      // 检查是否为重试任务，如果是重试则记录原因
      if (job.attemptsMade > 0) {
        this.logger.warn(
          `⚠️  订单${orderId}正在进行第${job.attemptsMade + 1}次随访任务生成尝试，上次失败原因: ${job.failedReason || "未知"}`
        );
      }

      // 获取API配置信息
      const apiConfig = await this.getApiConfig(orderId, apiId);
      if (!apiConfig) {
        throw new Error(`未找到订单${orderId}的API配置信息`);
      }

      // 更新任务进度
      await job.updateProgress(30);

      // 调用随访任务生成服务
      const success = await this.followupTaskGeneratorService.generateFollowupTask(
        orderId,
        'system',
      );

      await job.updateProgress(80);

      const duration = Date.now() - startTime;
      
      if (success) {
        this.logger.log(
          `✅ [随访任务生成] 队列任务完成: 订单${orderId}的随访任务生成成功 (耗时: ${duration}ms) [任务ID: ${job.id}]`,
        );
        
        // 随访任务生成成功后，添加健康记录处理队列任务
        await this.addHealthRecordProcessingTask(orderId);
      } else {
        this.logger.warn(
          `⚠️  [随访任务生成] 队列任务完成但未生成任务: 订单${orderId}不满足任何随访任务生成条件 (耗时: ${duration}ms) [任务ID: ${job.id}]`,
        );
      }

      await job.updateProgress(100);
      
      return {
        success: true,
        orderId,
        taskGenerated: success,
      };

    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `❌ [随访任务生成] 队列任务失败: 订单${orderId} (尝试${job.attemptsMade + 1}次) (耗时: ${duration}ms) - ${error.message} [任务ID: ${job.id}]`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 获取API配置信息
   */
  private async getApiConfig(
    orderId: number,
    apiId?: number
  ): Promise<HospitalSystemApi | null> {
    try {
      if (apiId) {
        // 如果提供了apiId，直接查询
        return await this.hospitalSystemApiRepository.findOne({
          where: { ID: apiId },
        });
      }

      // 从订单中获取API配置信息
      const order = await this.orderRepository.findOne({
        where: { ID: orderId },
      });

      if (order?.apiId) {
        return await this.hospitalSystemApiRepository.findOne({
          where: { ID: order.apiId },
        });
      }

      // 如果订单中没有API配置，尝试获取默认配置
      // 注意：这里需要根据实际的HospitalSystemApi实体结构调整查询条件
      const apis = await this.hospitalSystemApiRepository.find({
        order: { ID: "ASC" },
        take: 1,
      });
      return apis.length > 0 ? apis[0] : null;
    } catch (error) {
      this.logger.error(`获取订单${orderId}的API配置失败: ${error.message}`);
      return null;
    }
  }

  /**
   * 任务激活时的回调
   * @param job 队列任务
   */
  @OnWorkerEvent("active")
  onActive(job: Job) {
    this.logger.log(
      `🎯 [随访任务生成] 队列任务开始处理: ${job.name} [任务ID: ${job.id}]`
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
      `🎉 [随访任务生成] 队列任务完成: ${job.name} [任务ID: ${job.id}] - 结果: ${result.success ? "成功" : "失败"}`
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
      `💥 [随访任务生成] 队列任务失败: ${job.name} [任务ID: ${job.id}] - 错误: ${error.message}`,
      error.stack
    );
  }

  /**
   * 任务停滞时的回调
   * @param jobId 任务ID
   */
  @OnWorkerEvent("stalled")
  onStalled(jobId: string) {
    this.logger.warn(`⏸️  [随访任务生成] 队列任务停滞: [任务ID: ${jobId}]`);
  }

  /**
   * 添加健康记录处理队列任务
   * @param orderId 订单ID
   */
  private async addHealthRecordProcessingTask(orderId: number): Promise<void> {
    try {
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
        `📥 [随访任务生成] 已为订单${orderId}添加健康记录处理任务到队列 [任务ID: ${job.id}]`
      );
    } catch (error) {
      this.logger.error(
        `❌ [随访任务生成] 为订单${orderId}添加健康记录处理任务失败: ${error.message}`,
        error.stack
      );
    }
  }
}

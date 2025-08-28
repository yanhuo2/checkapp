import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger, Inject, forwardRef } from '@nestjs/common';
import { Job } from 'bullmq';
import { OrderService } from '../order.service';
import { QUEUE_NAMES, JOB_TYPES, QUEUE_CONFIG } from '../../common/queue/queue.constants';
import { Order } from '../entities/order.entity';

/**
 * 健康记录处理任务的数据接口
 */
export interface HealthRecordProcessJob {
  orderId: number;
  order: Order;
}

/**
 * 健康记录处理队列处理器
 * 配置最大并发数量为5个任务同时处理
 */
@Processor(QUEUE_NAMES.HEALTH_RECORD_PROCESSING, {
  concurrency: QUEUE_CONFIG.MAX_CONCURRENCY, // 设置并发数量为5
})
export class HealthRecordProcessor extends WorkerHost {
  private readonly logger = new Logger(HealthRecordProcessor.name);

  constructor(
    @Inject(forwardRef(() => OrderService))
    private readonly orderService: OrderService,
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

    const { orderId, order } = job.data;
    const startTime = Date.now();
    
    this.logger.log(`🚀 [并发处理] 开始处理队列任务: 订单${orderId}的健康记录分析 (尝试次数: ${job.attemptsMade + 1}/${job.opts.attempts + 1}) [任务ID: ${job.id}]`);

    try {
      // 更新任务进度
      await job.updateProgress(10);

      // 检查是否为重试任务，如果是重试则记录原因
      if (job.attemptsMade > 0) {
        this.logger.warn(`⚠️  订单${orderId}正在进行第${job.attemptsMade + 1}次处理尝试，上次失败原因: ${job.failedReason || '未知'}`);
      }

      // 调用原有的处理方法
      const result = await this.orderService.processOrderHealthRecordInternal(order);

      // 更新任务进度到完成
      await job.updateProgress(100);

      const duration = Date.now() - startTime;
      this.logger.log(`✅ [并发处理] 队列任务完成: 订单${orderId}处理结果 - ${result.success ? '成功' : '失败'} (耗时: ${duration}ms) [任务ID: ${job.id}]`);
      
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(`❌ [并发处理] 队列任务失败: 订单${orderId} (尝试${job.attemptsMade + 1}次) (耗时: ${duration}ms) - ${error.message} [任务ID: ${job.id}]`, error.stack);
      throw error;
    }
  }

  /**
   * 任务激活时的回调
   * @param job 队列任务
   */
  @OnWorkerEvent('active')
  onActive(job: Job<HealthRecordProcessJob>) {
    const { orderId } = job.data;
    this.logger.log(`🔄 [并发处理] 队列任务激活: 订单${orderId}的健康记录分析任务开始执行 [任务ID: ${job.id}]`);
  }

  /**
   * 任务完成时的回调
   * @param job 队列任务
   * @param result 处理结果
   */
  @OnWorkerEvent('completed')
  onCompleted(job: Job<HealthRecordProcessJob>, result: any) {
    const { orderId } = job.data;
    this.logger.log(`🎉 [并发处理] 队列任务完成: 订单${orderId}的健康记录分析任务处理完成 [任务ID: ${job.id}]`);
  }

  /**
   * 任务失败时的回调
   * @param job 队列任务
   * @param error 错误信息
   */
  @OnWorkerEvent('failed')
  onFailed(job: Job<HealthRecordProcessJob>, error: Error) {
    const { orderId } = job.data;
    this.logger.error(
      `💥 [并发处理] 队列任务失败: 订单${orderId}的健康记录分析任务处理失败 - ${error.message} [任务ID: ${job.id}]`,
      error.stack
    );
  }
}

import { BullRootModuleOptions } from '@nestjs/bullmq';
import { QUEUE_CONFIG } from './queue.constants';

/**
 * BullMQ队列配置
 */
export const createQueueConfig = (): BullRootModuleOptions => {
  return {
    connection: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
      db: parseInt(process.env.REDIS_DB || '0'),
      // 连接配置
      connectTimeout: 60000,
      lazyConnect: true,
      retryDelayOnFailover: 100,
      enableReadyCheck: false,
      // 增加连接池设置以支持并发
      family: 4,
      maxRetriesPerRequest: null, // 允许无限重试连接
    },
    // 全局队列配置
    defaultJobOptions: {
      removeOnComplete: 5,  // 只保留最近5个完成的任务，加快清理
      removeOnFail: 20,     // 保留最近20个失败的任务
      attempts: QUEUE_CONFIG.RETRY_ATTEMPTS, // 使用配置的重试次数
      backoff: {
        type: 'exponential', // 指数退避
        delay: QUEUE_CONFIG.RETRY_DELAY, // 使用配置的重试延迟
      },
    },
  };
};

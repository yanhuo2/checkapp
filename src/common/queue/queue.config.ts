import { BullRootModuleOptions } from '@nestjs/bullmq';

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
      maxRetriesPerRequest: 3,
      retryDelayOnFailover: 100,
      enableReadyCheck: false,
    },
    // 全局队列配置
    defaultJobOptions: {
      removeOnComplete: 50, // 保留最近50个完成的任务
      removeOnFail: 100,    // 保留最近100个失败的任务
      attempts: 3,          // 默认重试3次
      backoff: {
        type: 'exponential', // 指数退避
        delay: 2000,        // 初始延迟2秒
      },
    },
  };
};

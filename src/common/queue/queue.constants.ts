/**
 * 队列名称常量
 */
export const QUEUE_NAMES = {
  HEALTH_RECORD_PROCESSING: 'health-record-processing',
  ORDER_SYNC: process.env.ORDER_SYNC_QUEUE_NAME || 'order-sync',
} as const;

/**
 * 任务类型常量
 */
export const JOB_TYPES = {
  PROCESS_ORDER_HEALTH_RECORD: 'process-order-health-record',
  SYNC_ORDER_DATA: 'sync-order-data',
} as const;

/**
 * 队列配置常量
 */
export const QUEUE_CONFIG = {
  MAX_CONCURRENCY: 5, // 最大并发数量
  DEFAULT_DELAY: 1000, // 默认延迟1秒
  RETRY_ATTEMPTS: 3,   // 重试次数
  RETRY_DELAY: 2000,   // 重试延迟2秒
  PROCESS_ORDER_HEALTH_RECORD_ATTEMPTS: 0,   // 健康记录处理重试次数：0次（即总共执行1次）
} as const;

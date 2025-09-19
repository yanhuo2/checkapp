/**
 * 队列名称常量
 * 使用函数形式延迟环境变量读取，确保在 dotenv.config() 之后执行
 */
export const getQueueNames = () =>
  ({
    HEALTH_RECORD_PROCESSING:
      process.env.HEALTH_RECORD_PROCESSING || "health-record-processing",
    ORDER_SYNC: process.env.ORDER_SYNC_QUEUE_NAME || "order-sync",
    RECHECK_FOLLOWUP_TASK:
      process.env.RECHECK_FOLLOWUP_TASK || "recheck-followup-task",
    FOLLOWUP_TASK_GENERATION:
      process.env.FOLLOWUP_TASK_GENERATION || "followup-task-generation",
  }) as const;

/**
 * 队列名称常量（向后兼容）
 * @deprecated 请使用 getQueueNames() 函数获取最新的队列名称
 */
export const QUEUE_NAMES = getQueueNames();

/**
 * 任务类型常量
 */
export const JOB_TYPES = {
  PROCESS_ORDER_HEALTH_RECORD: "process-order-health-record",
  SYNC_ORDER_DATA: "process-batch-order-sync",
  PROCESS_RECHECK_FOLLOWUP_TASK: "process-recheck-followup-task",
  GENERATE_FOLLOWUP_TASK: "generate-followup-task",
} as const;

/**
 * 队列配置常量
 */
export const QUEUE_CONFIG = {
  MAX_CONCURRENCY: 5, // 最大并发数量
  DEFAULT_DELAY: 1000, // 默认延迟1秒
  RETRY_ATTEMPTS: 3, // 重试次数
  RETRY_DELAY: 2000, // 重试延迟2秒
  PROCESS_ORDER_HEALTH_RECORD_ATTEMPTS: 0, // 健康记录处理重试次数：0次（即总共执行1次）
  PROCESS_RECHECK_FOLLOWUP_TASK_ATTEMPTS: 0, // 生成随访复查任务处理重试次数：0次（即总共执行1次）
  GENERATE_FOLLOWUP_TASK_ATTEMPTS: 0, // 生成随访任务处理重试次数：0次（即总共执行1次）
} as const;

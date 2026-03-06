/**
 * 统一工作流调用来源枚举
 */
export enum WorkflowCallSource {
  /** 定时任务调用 */
  SCHEDULED_TASK = 'scheduled_task',
  /** 手动点击界面调用 */
  MANUAL_CLICK = 'manual_click',
  /** 批量处理调用 */
  BATCH_PROCESS = 'batch_process',
  /** API接口调用 */
  API_CALL = 'api_call',
  /** AB类异常批处理脚本 */
  BATCH_SCRIPT_CRITICAL_AB = 'batch_script_critical_ab',
}

/**
 * 工作流调用来源描述映射
 */
export const WorkflowCallSourceDescriptions = {
  [WorkflowCallSource.SCHEDULED_TASK]: '定时任务调用',
  [WorkflowCallSource.MANUAL_CLICK]: '手动点击界面调用',
  [WorkflowCallSource.BATCH_PROCESS]: '批量处理调用',
  [WorkflowCallSource.API_CALL]: 'API接口调用',
  [WorkflowCallSource.BATCH_SCRIPT_CRITICAL_AB]: 'AB类异常批处理脚本',
} as const;

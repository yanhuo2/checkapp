/**
 * 任务完成情况统计数据接口
 */
export interface TaskCompletionData {
  /**
   * 任务类型ID
   */
  dictId: number;

  /**
   * 任务类型名称
   */
  dictName: string;

  /**
   * 任务总数
   */
  totalTasks: number;

  /**
   * 已完成数
   */
  completedTasks: number;

  /**
   * 进行中数
   */
  processingTasks: number;

  /**
   * 待处理数
   */
  pendingTasks: number;

  /**
   * 已取消数
   */
  cancelledTasks: number;

  /**
   * 完成率
   */
  completionRate: string;

  /**
   * 平均完成时长（分钟）
   */
  avgCompletionTime: number;

  /**
   * 超时任务数
   */
  overdueTasks: number;

  /**
   * 准时完成率
   */
  ontimeRate: string;
}

/**
 * 任务完成情况汇总统计
 */
export interface TaskCompletionSummary {
  /**
   * 总任务数
   */
  totalTasks: number;

  /**
   * 已完成数
   */
  completedTasks: number;

  /**
   * 进行中数
   */
  processingTasks: number;

  /**
   * 待处理数
   */
  pendingTasks: number;

  /**
   * 已取消数
   */
  cancelledTasks: number;

  /**
   * 超时任务数
   */
  overdueTasks: number;
}

/**
 * 任务完成情况查询DTO
 */
export class TaskCompletionQueryDto {
  /**
   * 时间范围类型
   */
  timeRange?: string;

  /**
   * 自定义开始日期 (YYYY-MM-DD)
   */
  startDate?: string;

  /**
   * 自定义结束日期 (YYYY-MM-DD)
   */
  endDate?: string;

  /**
   * 任务类型ID列表（逗号分隔）
   */
  dictIds?: string;

  /**
   * 完成状态筛选（逗号分隔）
   * pending, processing, completed, cancelled
   */
  statuses?: string;
}

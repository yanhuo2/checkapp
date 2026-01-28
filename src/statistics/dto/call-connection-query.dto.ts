/**
 * 电话接通率查询DTO
 */
export class CallConnectionQueryDto {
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
   * 客服ID列表（逗号分隔）
   */
  staffIds?: string;

  /**
   * 任务类型ID列表（逗号分隔）
   */
  dictIds?: string;

  /**
   * 统计粒度：hour/day/week/month
   */
  granularity?: string;
}

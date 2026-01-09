/**
 * 电话接通率统计数据接口
 */
export interface CallConnectionData {
  /**
   * 时间段标识
   */
  timePeriod: string;

  /**
   * 拨打总次数
   */
  totalCalls: number;

  /**
   * 接通次数
   */
  connectedCalls: number;

  /**
   * 未接听次数
   */
  noAnswerCalls: number;

  /**
   * 占线次数
   */
  busyCalls: number;

  /**
   * 呼叫失败次数
   */
  failedCalls: number;

  /**
   * 接通率
   */
  connectionRate: string;

  /**
   * 平均拨打次数（每任务）
   */
  avgCallsPerTask: string;
}

/**
 * 电话接通率汇总统计
 */
export interface CallConnectionSummary {
  /**
   * 总拨打次数
   */
  totalCalls: number;

  /**
   * 总接通次数
   */
  connectedCalls: number;

  /**
   * 总未接听次数
   */
  noAnswerCalls: number;

  /**
   * 总占线次数
   */
  busyCalls: number;

  /**
   * 总呼叫失败次数
   */
  failedCalls: number;

  /**
   * 总接通率
   */
  connectionRate: string;

  /**
   * 一次接通率
   */
  firstCallConnectionRate: string;
}

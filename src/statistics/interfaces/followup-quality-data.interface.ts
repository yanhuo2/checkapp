/**
 * 随访质量评估数据接口
 */
export interface FollowupQualityData {
  /**
   * 客服ID
   */
  staffId: number;

  /**
   * 客服姓名
   */
  staffName: string;

  /**
   * 有效随访数
   */
  validFollowups: number;

  /**
   * 平均通话时长（秒）
   */
  avgCallDuration: number;

  /**
   * 客户配合度均值
   */
  avgCooperation: number;

  /**
   * 高配合度比例
   */
  highCooperationRate: string;

  /**
   * 低配合度比例
   */
  lowCooperationRate: string;

  /**
   * 有录音比例
   */
  recordingRate: string;

  /**
   * 随访内容完整率
   */
  contentCompleteRate: string;

  /**
   * 二次随访率
   */
  secondFollowupRate: string;
}

/**
 * 随访质量汇总统计
 */
export interface FollowupQualitySummary {
  /**
   * 总有效随访数
   */
  totalValidFollowups: number;

  /**
   * 平均通话时长（秒）
   */
  avgCallDuration: number;

  /**
   * 平均客户配合度
   */
  avgCooperation: number;

  /**
   * 高配合度比例
   */
  highCooperationRate: string;

  /**
   * 低配合度比例
   */
  lowCooperationRate: string;

  /**
   * 有录音比例
   */
  recordingRate: string;

  /**
   * 内容完整率
   */
  contentCompleteRate: string;

  /**
   * 二次随访率
   */
  secondFollowupRate: string;
}

/**
 * 配合度分布数据
 */
export interface CooperationDistribution {
  /**
   * 配合度等级
   */
  level: number;

  /**
   * 数量
   */
  count: number;

  /**
   * 比例
   */
  percentage: string;
}

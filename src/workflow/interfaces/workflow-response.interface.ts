/**
 * 转诊原因数据结构
 */
export interface ReferralReason {
  /** 原因描述 */
  reason_description: string;
  /** 严重程度 */
  severity: "low" | "medium" | "high";
  /** 来源 */
  source: "manual" | "ai" | "system";
  /** 排序顺序 */
  sort_order: number;
  /** 健康指标类型 */
  health_indicator_type?: string;
  /** 健康指标值 */
  health_indicator_value?: string;
  /** 建议/提示文本 */
  suggestion?: string;
}

/**
 * 统一工作流响应数据结构接口
 */
export interface WorkflowResponse {
  text?: string; // 健康分析文本
  scriptText?: string; // 随访话术文本
  referral_reasons?: string; // 转诊原因

  // AB类异常分类数据(新格式)
  ABJSON?: string | {
    abnormal_a_lab?: string | any; // A类检验异常
    abnormal_a_imaging?: string | any; // A类影像异常
    abnormal_b_lab?: string | any; // B类检验异常
    abnormal_b_imaging?: string | any; // B类影像异常
  };

  // 允许其他动态字段
  [key: string]: any;
}

/**
 * 处理结果接口
 */
export interface ProcessResult {
  success: boolean;
  message?: string;
  error?: string;
  data?: any;
}

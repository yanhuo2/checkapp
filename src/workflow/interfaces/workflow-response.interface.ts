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
  /** 健康分析结果 */
  text?: any;
  /** 随访话术内容 */
  scriptText?: string;
  /** 一建转诊 原因 */
  referral_reasons?: string;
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

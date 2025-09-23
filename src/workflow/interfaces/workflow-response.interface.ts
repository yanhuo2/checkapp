/**
 * 统一工作流响应数据结构接口
 */
export interface WorkflowResponse {
  /** 健康分析结果 */
  text?: any;
  /** 随访话术内容 */
  scriptText?: string;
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

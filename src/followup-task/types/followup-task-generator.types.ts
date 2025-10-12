import { ApiProperty } from "@nestjs/swagger";

/**
 * 任务生成结果接口
 */
export interface GenerateResult {
  created_task_ids?: number[];
  skipped?: boolean;
  reason?: string;
  error?: string;
  order_id?: number;
  order_code?: string;
}

/**
 * 任务生成状态枚举
 */
export enum GenerateStatus {
  SUCCESS = "success",
  FAILED = "failed",
  SKIPPED = "skipped",
}

/**
 * 任务生成选项
 */
export interface GenerateTaskOptions {
  orderInternalId: number;
  hospitalId?: number;
  systemId?: number;
  apiId?: number;
  isUpdate?: boolean;
}

/**
 * 任务类型判定结果
 */
export interface TaskTypeDecision {
  hasMajorPositive: boolean;
  needPostCheck: boolean;
  selectedTaskType: string | null;
}

/**
 * 日志记录选项
 */
export interface LogGenerationOptions {
  /** 生成随访任务记录标题 */
  title: string;
  /** 数据量/任务数量 */
  count: number;
  /** 任务状态：completed(已完成)、cancelled(已取消)、failed(失败) */
  status: "completed" | "cancelled" | "failed" | "success" | "skipped";
  /** 操作人 */
  username: string;
  /** 备注信息 */
  mark?: string;
}

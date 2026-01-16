import { IsOptional, IsString, IsNumber } from "class-validator";
import { Type } from "class-transformer";

/**
 * 审核统计查询DTO
 */
export class AuditStatisticsQueryDto {
  /**
   * 开始时间
   */
  @IsOptional()
  @IsString()
  startDate?: string;

  /**
   * 结束时间
   */
  @IsOptional()
  @IsString()
  endDate?: string;

  /**
   * 审核人ID（可选，用于查看特定审核人的统计）
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  auditorId?: number;

  /**
   * 审核人姓名（可选，支持模糊搜索）
   */
  @IsOptional()
  @IsString()
  auditorName?: string;
}

/**
 * 审核统计响应DTO
 */
export class AuditStatisticsDto {
  /**
   * 审核率（百分比）
   */
  auditRate: number;

  /**
   * 总审核次数
   */
  totalAudits: number;

  /**
   * 审核通过次数
   */
  approvedCount: number;

  /**
   * 审核未通过次数
   */
  rejectedCount: number;

  /**
   * 待审核的话术数量（生成了但未审核的）
   */
  pendingAudits: number;

  /**
   * 总话术记录数
   */
  totalScripts: number;

  /**
   * 按审核人统计的列表
   */
  auditorStats?: AuditorStatistics[];
}

/**
 * 审核人统计信息
 */
export class AuditorStatistics {
  /**
   * 审核人ID
   */
  auditorId: number;

  /**
   * 审核人姓名
   */
  auditorName: string;

  /**
   * 审核次数
   */
  auditCount: number;

  /**
   * 审核通过次数
   */
  approvedCount: number;

  /**
   * 审核未通过次数
   */
  rejectedCount: number;

  /**
   * 审核率（百分比）
   */
  auditRate: number;

  /**
   * 通过率（百分比）
   */
  approvalRate: number;
}

/**
 * 审核记录列表查询DTO
 */
export class AuditRecordListQueryDto {
  /**
   * 开始时间
   */
  @IsOptional()
  @IsString()
  startDate?: string;

  /**
   * 结束时间
   */
  @IsOptional()
  @IsString()
  endDate?: string;

  /**
   * 审核人ID
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  auditorId?: number;

  /**
   * 审核人姓名（可选，支持模糊搜索）
   */
  @IsOptional()
  @IsString()
  auditorName?: string;

  /**
   * 是否通过（true/false/all）
   */
  @IsOptional()
  @IsString()
  isApproved?: string;

  /**
   * 页码
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  page?: number;

  /**
   * 每页数量
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  pageSize?: number;
}

/**
 * 审核记录详细信息DTO
 */
export class AuditRecordDetailDto {
  /**
   * 审核记录ID
   */
  id: number;

  /**
   * 话术ID
   */
  scriptId: number;

  /**
   * 随访任务ID
   */
  followupTaskId: number;

  /**
   * 客户ID
   */
  customerId: number;

  /**
   * 客户姓名
   */
  customerName: string;

  /**
   * 客户手机号
   */
  customerPhone: string;

  /**
   * 审核人ID
   */
  auditorId: number;

  /**
   * 审核人姓名
   */
  auditorName: string;

  /**
   * 是否通过
   */
  isApproved: boolean;

  /**
   * 审核意见
   */
  auditComments: string;

  /**
   * 审核时间
   */
  auditTime: Date;

  /**
   * 话术内容（摘要）
   */
  scriptContent?: string;
}

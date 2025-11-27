import { ExcelRowDto } from "./excel-row.dto";
import { IsBoolean, IsOptional, IsNumber } from "class-validator";
import { ImportedCustomerSummary } from "../models/imported-customer-summary.model";

/**
 * 导入冲突信息
 */
export interface ConflictInfo {
  existing: any;
  new: ExcelRowDto;
  type:
    | "existing_order"
    | "existing_customer_with_hm_order"
    | "duplicate_order"
    | "duplicate_customer_in_batch"
    | "duplicate_customer_by_name_phone"
    | "conflicting_customer_data";
  message: string;
}

/**
 * 导入错误信息
 */
export interface ErrorInfo {
  data?: ExcelRowDto;
  error: string;
}

/**
 * 导入结果数据
 */
export interface ImportResultData {
  total: number;
  success: number;
  failed: number;
  conflicts: ConflictInfo[];
  errors: ErrorInfo[];
  updated?: number;
  customerSummaries?: ImportedCustomerSummary[];
  batchId?: string;
}

/**
 * 导入结果DTO
 */
export class ImportResultDto {
  code: number;
  message: string;
  data: ImportResultData;
}

/**
 * 解析结果DTO
 */
export class ParseResultDto {
  code: number;
  message: string;
  data: {
    total: number;
    preview: ExcelRowDto[];
    rows?: ExcelRowDto[];
    validationErrors: string[];
    conflicts: ConflictInfo[];
  };
}

/**
 * 导入选项
 */
export class ImportOptionsDto {
  @IsBoolean()
  @IsOptional()
  overwriteExisting?: boolean;

  @IsNumber()
  @IsOptional()
  hospitalId?: number;

  @IsNumber()
  @IsOptional()
  systemId?: number;
}

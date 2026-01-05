import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, IsEnum, IsDateString } from "class-validator";
import { PendingPdfStatus } from "../entities/pending-pdf-upload.entity";

/**
 * 待处理PDF查询DTO
 */
export class PendingPdfQueryDto {
  @ApiProperty({ description: "订单号", required: false })
  @IsOptional()
  @IsString()
  orderCode?: string;

  @ApiProperty({ description: "客户姓名", required: false })
  @IsOptional()
  @IsString()
  customerName?: string;

  @ApiProperty({ description: "状态", enum: PendingPdfStatus, required: false })
  @IsOptional()
  @IsEnum(PendingPdfStatus)
  status?: PendingPdfStatus;

  @ApiProperty({ description: "开始日期", required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: "结束日期", required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ description: "页码", required: false, default: 1 })
  @IsOptional()
  page?: number = 1;

  @ApiProperty({ description: "每页数量", required: false, default: 20 })
  @IsOptional()
  pageSize?: number = 20;
}

/**
 * 待处理PDF记录响应DTO
 */
export class PendingPdfRecordDto {
  @ApiProperty({ description: "记录ID" })
  id: number;

  @ApiProperty({ description: "文件名" })
  filename: string;

  @ApiProperty({ description: "文件路径" })
  filePath: string;

  @ApiProperty({ description: "文件hash" })
  fileHash: string;

  @ApiProperty({ description: "客户姓名" })
  customerName: string;

  @ApiProperty({ description: "订单号" })
  orderCode: string;

  @ApiProperty({ description: "上传时间" })
  uploadTime: Date;

  @ApiProperty({ description: "状态", enum: PendingPdfStatus })
  status: PendingPdfStatus;

  @ApiProperty({ description: "错误信息", required: false })
  errorMessage?: string;

  @ApiProperty({ description: "重试次数" })
  retryCount: number;

  @ApiProperty({ description: "处理时间", required: false })
  processedTime?: Date;

  @ApiProperty({ description: "创建时间" })
  createdAt: Date;

  @ApiProperty({ description: "更新时间" })
  updatedAt: Date;
}

/**
 * 待处理PDF查询响应DTO
 */
export class PendingPdfQueryResponseDto {
  @ApiProperty({ description: "总记录数" })
  total: number;

  @ApiProperty({ description: "当前页码" })
  page: number;

  @ApiProperty({ description: "每页数量" })
  pageSize: number;

  @ApiProperty({ description: "记录列表", type: [PendingPdfRecordDto] })
  records: PendingPdfRecordDto[];
}

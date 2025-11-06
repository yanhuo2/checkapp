import {
  IsOptional,
  IsNumber,
  IsString,
  IsEnum,
  IsDateString,
} from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";

/**
 * 查询转诊记录DTO
 */
export class QueryReferralDto {
  @ApiProperty({
    description: "订单ID",
    example: 1,
    required: false,
  })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  orderId?: number;

  @ApiProperty({
    description: "客户ID",
    example: 1,
    required: false,
  })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  customerId?: number;

  @ApiProperty({
    description: "转诊科室ID",
    example: 2,
    required: false,
  })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  departmentId?: number;

  @ApiProperty({
    description: "转诊单号",
    example: "REF1704441600000",
    required: false,
  })
  @IsString()
  @IsOptional()
  referralNo?: string;

  @ApiProperty({
    description: "转诊单状态",
    enum: ["pending", "approved", "completed", "cancelled"],
    example: "pending",
    required: false,
  })
  @IsEnum(["pending", "approved", "completed", "cancelled"], {
    message: "转诊单状态只能是pending、approved、completed或cancelled",
  })
  @IsOptional()
  status?: string;

  @ApiProperty({
    description: "开始日期",
    example: "2025-01-01",
    required: false,
  })
  @IsDateString({}, { message: "开始日期格式不正确，请使用YYYY-MM-DD格式" })
  @IsOptional()
  startDate?: string;

  @ApiProperty({
    description: "结束日期",
    example: "2025-01-31",
    required: false,
  })
  @IsDateString({}, { message: "结束日期格式不正确，请使用YYYY-MM-DD格式" })
  @IsOptional()
  endDate?: string;

  @ApiProperty({
    description: "页码",
    example: 1,
    required: false,
    default: 1,
  })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  page?: number;

  @ApiProperty({
    description: "每页条数",
    example: 20,
    required: false,
    default: 20,
  })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  pageSize?: number;
}

import { IsOptional, IsString, IsInt, Min, IsBoolean } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";

/**
 * 时间范围查询DTO
 */
export class TimeRangeQueryDto {
  @ApiProperty({
    description: "开始日期",
    example: "2024-01-01",
    required: false,
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({
    description: "结束日期",
    example: "2024-01-31",
    required: false,
  })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiProperty({
    description: "天数（最近几天）",
    example: 7,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  days?: number;

  @ApiProperty({
    description: "往前推几天（默认0表示包含今天，1表示到昨天）",
    example: 0,
    required: false,
    default: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  diffdays?: number = 0;

  @ApiProperty({
    description: "医院API ID（指定医院，不传则处理所有医院的订单）",
    example: 1,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  apiId?: number;

  @ApiProperty({
    description: "是否并发处理（true则并发，false则顺序处理）",
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isConcurrent?: boolean = false;
}

/**
 * 时间范围处理结果接口
 */
export interface TimeRange {
  startDate: string;
  endDate: string;
}

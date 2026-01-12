import { ApiProperty } from "@nestjs/swagger";
import {
  IsOptional,
  IsString,
  IsNumber,
  IsDateString,
  IsEnum,
} from "class-validator";
import { Type, Transform } from "class-transformer";

// 时间周期类型枚举
export enum TimePeriodType {
  CREATE_TIME = "createTime",
  COMPLETED_TIME = "completedTime",
}

// 获取报告列表请求参数
export class GetReportsRequestDto {
  @ApiProperty({ description: "订单ID", example: 1 })
  @IsNumber()
  orderId: number;
}

// 下载报告请求参数
export class DownloadReportRequestDto {
  @ApiProperty({ description: "订单ID", example: 1 })
  @IsNumber()
  orderId: number;

  @ApiProperty({ description: "报告名称", example: "体检报告.pdf" })
  @IsString()
  name: string;
}

// 获取订单详情请求参数
export class GetOrderDetailRequestDto {
  @ApiProperty({ description: "订单ID", example: 1 })
  @IsNumber()
  id: number;
}

// 获取订单列表请求参数
export class GetOrderListRequestDto {
  @ApiProperty({
    description: "订单流水号",
    example: "C123456",
    required: false,
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ description: "客户姓名", example: "张三", required: false })
  @IsOptional()
  @IsString()
  customerName?: string;

  @ApiProperty({
    description: "客户身份证号",
    example: "110101199001011234",
    required: false,
  })
  @IsOptional()
  @IsString()
  customerIdentity?: string;

  @ApiProperty({ description: "就诊卡号", example: "P123456", required: false })
  @IsOptional()
  @IsString()
  patientId?: string;

  @ApiProperty({
    description: "时间周期类型",
    enum: TimePeriodType,
    example: TimePeriodType.CREATE_TIME,
    required: false,
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => {
    // 如果传入的是空值（null, undefined, 空字符串），返回 undefined
    if (!value || value === "" || value === null) return undefined;

    // 转换为小写进行比较
    const lowerValue = String(value).toLowerCase().trim();

    // 支持多种格式：createTime, CREATE_TIME, createtime 等
    if (lowerValue === "createtime" || lowerValue === "create_time") {
      return "createTime";
    }
    if (lowerValue === "completedtime" || lowerValue === "completed_time") {
      return "completedTime";
    }

    // 默认返回 createTime
    return "createTime";
  })
  timePeriodType?: string;

  @ApiProperty({
    description: "开始时间",
    example: "2023-01-01T00:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsDateString()
  startDateTime?: string;

  @ApiProperty({
    description: "结束时间",
    example: "2023-12-31T23:59:59Z",
    required: false,
  })
  @IsOptional()
  @IsDateString()
  endDateTime?: string;

  @ApiProperty({ description: "页码", example: 0, required: false })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  skipCount?: number;

  @ApiProperty({ description: "每页大小", example: 10, required: false })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  maxResultCount?: number;
}

// 获取检查单详情请求参数
export class GetExamDetailRequestDto {
  @ApiProperty({ description: "检查单ID", example: 1 })
  @IsNumber()
  id: number;
}

// 下载检查单请求参数
export class DownloadExamRequestDto {
  @ApiProperty({ description: "检查单ID", example: 1 })
  @IsNumber()
  id: number;
}

// 查询检查历史记录请求参数
export class GetExamHistoryRequestDto {
  @ApiProperty({ description: "客户姓名", example: "张三" })
  @IsString()
  customerName: string;

  @ApiProperty({ description: "客户身份证号", example: "110101199001011234" })
  @IsString()
  customerIdentity: string;

  @ApiProperty({ description: "组套ID", example: "UNION001", required: false })
  @IsOptional()
  @IsString()
  unionId?: string;
}

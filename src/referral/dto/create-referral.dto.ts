import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsDateString,
  IsArray,
  ValidateNested,
  IsEnum,
  MaxLength,
  IsInt,
} from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";

/**
 * 创建转诊原因DTO
 */
export class CreateReferralReasonDto {
  @ApiProperty({
    description: "原因描述",
    example: "血压偏高，需要进一步检查",
  })
  @IsString()
  @IsNotEmpty({ message: "原因描述不能为空" })
  reasonDescription: string;

  @ApiProperty({
    description: "严重程度",
    enum: ["low", "medium", "high"],
    example: "medium",
    required: false,
  })
  @IsEnum(["low", "medium", "high"], {
    message: "严重程度只能是low、medium或high",
  })
  @IsOptional()
  severity?: string;

  @ApiProperty({
    description: "来源",
    enum: ["manual", "ai", "system", "ab_classification"],
    example: "manual",
    required: false,
  })
  @IsEnum(["manual", "ai", "system", "ab_classification"], {
    message: "来源只能是manual、ai、system或ab_classification",
  })
  @IsOptional()
  source?: string;

  @ApiProperty({
    description: "健康指标类型",
    example: "血压",
    required: false,
  })
  @IsString()
  @IsOptional()
  healthIndicatorType?: string;

  @ApiProperty({
    description: "健康指标值",
    example: "140/90mmHg",
    required: false,
  })
  @IsString()
  @IsOptional()
  healthIndicatorValue?: string;
}

/**
 * 创建转诊记录DTO
 */
export class CreateReferralDto {
  @ApiProperty({
    description: "订单ID",
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty({ message: "订单ID不能为空" })
  orderId: number;

  @ApiProperty({
    description: "客户ID",
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty({ message: "客户ID不能为空" })
  customerId: number;

  @ApiProperty({
    description: "转诊科室名称",
    example: "心内科",
  })
  @IsString()
  @IsNotEmpty({ message: "转诊科室名称不能为空" })
  @MaxLength(255, { message: "转诊科室名称不能超过255个字符" })
  departmentName: string;

  @ApiProperty({
    description: "转诊医生",
    example: "张三",
  })
  @IsString()
  @IsNotEmpty({ message: "转诊医生不能为空" })
  @MaxLength(255, { message: "转诊医生不能超过255个字符" })
  doctor: string;

  @ApiProperty({
    description: "转诊日期",
    example: "2025-01-10T14:30:00",
    required: false,
  })
  @IsDateString(
    {},
    { message: "转诊日期格式不正确，请使用YYYY-MM-DDTHH:mm:ss格式" }
  )
  @IsOptional()
  referralDate?: string;

  @ApiProperty({
    description: "期望就诊日期",
    example: "2025-01-15T09:00:00",
    required: false,
  })
  @IsDateString(
    {},
    { message: "期望就诊日期格式不正确，请使用YYYY-MM-DDTHH:mm:ss格式" }
  )
  @IsOptional()
  expectedVisitDate?: string;

  @ApiProperty({
    description: "预约电话",
    example: "010-12345678",
    required: false,
  })
  @IsString()
  @IsOptional()
  appointmentPhone?: string;

  @ApiProperty({
    description: "AI建议",
    example: "根据您的体检报告，建议前往心血管内科进行进一步检查",
    required: false,
  })
  @IsString()
  @IsOptional()
  aiSuggestion?: string;

  @ApiProperty({
    description: "AI模型版本",
    example: "GPT-4",
    required: false,
  })
  @IsString()
  @IsOptional()
  aiModelVersion?: string;

  @ApiProperty({
    description: "转诊描述",
    example: "患者持续胸闷3周，建议尽快完成冠脉造影检查。",
    required: false,
  })
  @IsString()
  @IsOptional()
  referralDescription?: string;

  @ApiProperty({
    description: "优先级",
    enum: ["urgent", "high", "normal"],
    example: "normal",
    required: false,
  })
  @IsEnum(["urgent", "high", "normal"], {
    message: "优先级只能是urgent、high或normal",
  })
  @IsOptional()
  priority?: string;

  @ApiProperty({
    description: "备注说明",
    example: "患者有高血压家族史",
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({
    description: "转诊原因列表",
    type: [CreateReferralReasonDto],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateReferralReasonDto)
  @IsOptional()
  reasons?: CreateReferralReasonDto[];

  @ApiProperty({
    description: "勾选的转诊原因ID列表（不传则关联订单所有原因）",
    type: [Number],
    required: false,
  })
  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  selectedReasonIds?: number[];
}

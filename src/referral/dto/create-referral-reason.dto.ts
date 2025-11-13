import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
  MaxLength,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

/**
 * 创建/更新转诊原因DTO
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
    enum: ["manual", "ai", "system"],
    example: "manual",
    required: false,
  })
  @IsEnum(["manual", "ai", "system"], {
    message: "来源只能是manual、ai或system",
  })
  @IsOptional()
  source?: string;

  @ApiProperty({
    description: "排序顺序",
    example: 0,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  sortOrder?: number;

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

  @ApiProperty({
    description: "建议/提示文本",
    example: "血压显著升高，存在心血管事件风险，建议立即专科评估",
    required: false,
  })
  @IsString()
  @IsOptional()
  suggestion?: string;

  @ApiProperty({
    description: "推荐科室标识",
    example: "cardiology",
    required: false,
  })
  @IsString()
  @MaxLength(100, { message: "推荐科室标识不能超过100个字符" })
  @IsOptional()
  recommendedDepartmentKey?: string;

  @ApiProperty({
    description: "推荐科室名称",
    example: "心内科",
    required: false,
  })
  @IsString()
  @MaxLength(255, { message: "推荐科室名称不能超过255个字符" })
  @IsOptional()
  recommendedDepartmentName?: string;

  @ApiProperty({
    description: "推荐科室图标类名",
    example: "fas fa-heartbeat",
    required: false,
  })
  @IsString()
  @MaxLength(100, { message: "推荐科室图标不能超过100个字符" })
  @IsOptional()
  recommendedDepartmentIcon?: string;

  @ApiProperty({
    description: "推荐科室描述",
    example: "专注于心血管疾病诊疗",
    required: false,
  })
  @IsString()
  @IsOptional()
  recommendedDepartmentDescription?: string;

  @ApiProperty({
    description: "推荐科室图标颜色",
    example: "danger",
    required: false,
  })
  @IsString()
  @MaxLength(50, { message: "推荐科室图标颜色不能超过50个字符" })
  @IsOptional()
  recommendedDepartmentIconColor?: string;
}

/**
 * 更新转诊原因DTO
 */
export class UpdateReferralReasonDto {
  @ApiProperty({
    description: "原因描述",
    example: "血压偏高，需要进一步检查",
    required: false,
  })
  @IsString()
  @IsOptional()
  reasonDescription?: string;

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
    description: "排序顺序",
    example: 0,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  sortOrder?: number;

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

  @ApiProperty({
    description: "建议/提示文本",
    example: "血压显著升高，存在心血管事件风险，建议立即专科评估",
    required: false,
  })
  @IsString()
  @IsOptional()
  suggestion?: string;

  @ApiProperty({
    description: "推荐科室标识",
    example: "cardiology",
    required: false,
  })
  @IsString()
  @MaxLength(100, { message: "推荐科室标识不能超过100个字符" })
  @IsOptional()
  recommendedDepartmentKey?: string;

  @ApiProperty({
    description: "推荐科室名称",
    example: "心内科",
    required: false,
  })
  @IsString()
  @MaxLength(255, { message: "推荐科室名称不能超过255个字符" })
  @IsOptional()
  recommendedDepartmentName?: string;

  @ApiProperty({
    description: "推荐科室图标类名",
    example: "fas fa-heartbeat",
    required: false,
  })
  @IsString()
  @MaxLength(100, { message: "推荐科室图标不能超过100个字符" })
  @IsOptional()
  recommendedDepartmentIcon?: string;

  @ApiProperty({
    description: "推荐科室描述",
    example: "专注于心血管疾病诊疗",
    required: false,
  })
  @IsString()
  @IsOptional()
  recommendedDepartmentDescription?: string;

  @ApiProperty({
    description: "推荐科室图标颜色",
    example: "danger",
    required: false,
  })
  @IsString()
  @MaxLength(50, { message: "推荐科室图标颜色不能超过50个字符" })
  @IsOptional()
  recommendedDepartmentIconColor?: string;
}

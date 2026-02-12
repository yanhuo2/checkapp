import { IsNotEmpty, IsNumber, IsOptional, IsString, IsEnum, ValidateNested, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { WorkflowCallSource } from '../types/workflow.types';

/**
 * 自定义提示词配置DTO
 */
export class CustomPromptsDto {
  @ApiProperty({
    description: '主提示词',
    example: '请生成专业的随访话术',
    required: false,
  })
  @IsOptional()
  @IsString()
  mainPrompt?: string;

  @ApiProperty({
    description: '话术样式处理提示词',
    example: '语气要温和亲切',
    required: false,
  })
  @IsOptional()
  @IsString()
  stylePrompt?: string;
}

/**
 * 工作流功能配置DTO
 */
export class WorkflowFeaturesDto {
  @ApiProperty({
    description: '跳过健康解读（健康分析）生成。设置为 true 时将不生成健康解读',
    example: false,
    required: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  skipHealthAnalysis?: boolean;

  @ApiProperty({
    description: '跳过转诊建议生成。设置为 true 时将不生成转诊建议',
    example: false,
    required: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  skipReferral?: boolean;
}

/**
 * 统一工作流输入参数DTO
 */
export class UnifiedWorkflowParams {
  @ApiProperty({
    description: '订单ID',
    example: 12345,
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  orderId: number;

  @ApiProperty({
    description: '客户ID（可选）',
    example: 67890,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  customerId?: number;

  @ApiProperty({
    description: '特定字段信息（可选）',
    example: '特定字段信息',
    required: false,
  })
  @IsOptional()
  @IsString()
  fieldsInfo?: string;

  @ApiProperty({
    description: '自定义提示词配置（新增）',
    type: CustomPromptsDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CustomPromptsDto)
  customPrompts?: CustomPromptsDto;

  @ApiProperty({
    description: '工作流功能配置（控制是否调用解读、转诊等）',
    type: WorkflowFeaturesDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => WorkflowFeaturesDto)
  features?: WorkflowFeaturesDto;

  @ApiProperty({
    description: '调用来源标识',
    example: WorkflowCallSource.SCHEDULED_TASK,
    enum: WorkflowCallSource,
    required: true,
  })
  @IsNotEmpty()
  @IsEnum(WorkflowCallSource)
  source: WorkflowCallSource;

  @ApiProperty({
    description: '模型类型',
    example: 'deepseek',
    required: false,
  })
  @IsOptional()
  @IsString()
  modelType?: string;

  @ApiProperty({
    description: '是否跳过数据库保存（只生成结果不保存）',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  skipSave?: boolean;
}

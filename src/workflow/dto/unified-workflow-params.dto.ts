import { IsNotEmpty, IsNumber, IsOptional, IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { WorkflowCallSource } from '../types/workflow.types';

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
    description: '调用来源标识',
    example: WorkflowCallSource.SCHEDULED_TASK,
    enum: WorkflowCallSource,
    required: true,
  })
  @IsNotEmpty()
  @IsEnum(WorkflowCallSource)
  source: WorkflowCallSource;
}

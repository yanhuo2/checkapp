import { ApiProperty } from '@nestjs/swagger';

/**
 * 统一工作流返回结果DTO
 */
export class UnifiedWorkflowResult {
  @ApiProperty({
    description: '处理是否成功',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: '订单ID',
    example: '12345',
  })
  orderId: string;

  @ApiProperty({
    description: '健康分析处理结果',
    required: false,
  })
  healthAnalysis?: {
    success: boolean;
    message?: string;
    error?: string;
  };

  @ApiProperty({
    description: '随访话术处理结果',
    required: false,
  })
  followupScript?: {
    success: boolean;
    data?: string;
    message?: string;
    error?: string;
  };

  @ApiProperty({
    description: '整体处理消息',
    required: false,
  })
  message?: string;

  @ApiProperty({
    description: '错误信息',
    required: false,
  })
  error?: string;
}

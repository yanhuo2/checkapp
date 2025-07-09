import { ApiProperty } from '@nestjs/swagger';

export class HealthRecordResponseDto {
  @ApiProperty({
    description: '状态码',
    example: 200,
  })
  code: number;

  @ApiProperty({
    description: '响应消息',
    example: '获取健康档案成功',
  })
  message: string;

  @ApiProperty({
    description: '健康档案数据',
    type: Object,
  })
  data: {
    basicInfo?: any;
    medicalHistory?: any[];
    medication?: any[];
    lifestyle?: any[];
    physicalExam?: any[];
    exam?: any[];
    survey?: any;
  };
} 
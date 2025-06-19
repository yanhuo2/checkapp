import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSummaryDto {
  @ApiProperty({
    description: '摘要ID',
    example: 'SUM123456',
  })
  @IsString()
  @IsNotEmpty()
  summaryId: string;

  @ApiProperty({
    description: '诊断代码',
    example: 'DX001',
  })
  @IsString()
  @IsNotEmpty()
  diagnosisCode: string;

  @ApiProperty({
    description: '诊断名称',
    example: '高血压',
  })
  @IsString()
  @IsNotEmpty()
  diagnosisName: string;

  @ApiProperty({
    description: '摘要建议',
    example: '建议定期监测血压，保持良好的生活习惯',
  })
  @IsString()
  @IsNotEmpty()
  summaryAdvise: string;

  @ApiProperty({
    description: '咨询建议',
    example: '建议每周进行血压检查，记录数据',
  })
  @IsString()
  @IsNotEmpty()
  consultAdvise: string;
}

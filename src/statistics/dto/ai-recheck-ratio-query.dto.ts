import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class AiRecheckRatioQueryDto {
  @ApiProperty({
    description: '时间范围类型',
    required: false,
    enum: [
      'today',
      'yesterday',
      'thisWeek',
      'lastWeek',
      'thisMonth',
      'lastMonth',
      'last7Days',
      'last30Days',
      'last90Days',
      'thisQuarter',
      'lastQuarter',
      'thisYear',
      'lastYear',
      'custom',
    ],
    example: 'thisMonth',
  })
  @IsOptional()
  @IsString()
  timeRange?: string;

  @ApiProperty({
    description: '自定义开始日期 (YYYY-MM-DD)',
    required: false,
    example: '2026-03-01',
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({
    description: '自定义结束日期 (YYYY-MM-DD)',
    required: false,
    example: '2026-03-31',
  })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiProperty({
    description: '页码',
    required: false,
    example: '1',
  })
  @IsOptional()
  @IsString()
  page?: string;

  @ApiProperty({
    description: '每页数量',
    required: false,
    example: '20',
  })
  @IsOptional()
  @IsString()
  pageSize?: string;
}

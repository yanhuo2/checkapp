import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

/**
 * 随访统计明细查询DTO
 */
export class FollowupDetailQueryDto {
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
    example: '2024-01-01',
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({
    description: '自定义结束日期 (YYYY-MM-DD)',
    required: false,
    example: '2024-01-31',
  })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiProperty({
    description: '客服ID，多个用逗号分隔',
    required: false,
    example: '1,2,3',
  })
  @IsOptional()
  @IsString()
  staffIds?: string;

  @ApiProperty({
    description: '任务类型ID，多个用逗号分隔',
    required: false,
    example: '1,2,3',
  })
  @IsOptional()
  @IsString()
  taskTypeIds?: string;

  @ApiProperty({ description: '页码', required: false, example: 1 })
  @IsOptional()
  @IsString()
  page?: string;

  @ApiProperty({ description: '每页数量', required: false, example: 20 })
  @IsOptional()
  @IsString()
  pageSize?: string;

  @ApiProperty({
    description: '是否有录音（1=有，0=无）',
    required: false,
    example: '1',
  })
  @IsOptional()
  @IsString()
  hasRecording?: string;

  @ApiProperty({
    description: '排序字段（仅支持 callDuration）',
    required: false,
    example: 'callDuration',
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiProperty({
    description: '排序方向（asc/desc）',
    required: false,
    example: 'desc',
  })
  @IsOptional()
  @IsString()
  sortOrder?: string;
}

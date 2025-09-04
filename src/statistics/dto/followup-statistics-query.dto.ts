import { IsDateString, IsOptional, IsArray, IsInt } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class FollowupStatisticsQueryDto {
  @ApiProperty({ description: '开始日期', example: '2025-01-01' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: '结束日期', example: '2025-01-31' })
  @IsDateString()
  endDate: string;

  @ApiProperty({ description: '任务类型ID列表', required: false, type: [Number] })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  dictIds?: number[];
}

export interface FollowupStatistic {
  /** 任务类型字典ID */
  dictId: number;
  /** 任务类型名称 */
  taskType: string;
  /** 排序序号 */
  sortOrder: number;
  /** 总任务数 */
  totalTasks: number;
  /** 完成任务数 */
  completedTasks: number;
  /** 完成率 (%) */
  completionRate: number;
  /** 拨打总次数 */
  totalCalls: number;
  /** 拨打成功次数 */
  successfulCalls: number;
  /** 拨打成功率 (%) */
  successRate: number;
}

export interface FollowupStatisticsSummary {
  totalTasks: number;
  totalCompletedTasks: number;
  totalCompletionRate: number;
  totalCalls: number;
  totalSuccessfulCalls: number;
  totalSuccessRate: number;
}

export interface FollowupStatisticsResult {
  dateRange: {
    startDate: string;
    endDate: string;
  };
  statistics: FollowupStatistic[];
  summary: FollowupStatisticsSummary;
}

export interface FollowupStatisticsResponse {
  code: number;
  message: string;
  data: FollowupStatisticsResult;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 随访记录明细查询参数DTO
 */
export class FollowupRecordsQueryDto {
  @ApiProperty({
    description: '开始月份',
    required: false,
    example: '2025-01'
  })
  @IsOptional()
  @IsString()
  startMonth?: string;

  @ApiProperty({
    description: '结束月份',
    required: false,
    example: '2025-12'
  })
  @IsOptional()
  @IsString()
  endMonth?: string;

  @ApiProperty({
    description: '任务类型ID（多个用逗号分隔）',
    required: false,
    example: '1,2,3'
  })
  @IsOptional()
  @IsString()
  dictIds?: string;

  @ApiProperty({
    description: '员工ID（多个用逗号分隔）',
    required: false,
    example: '1,2,3'
  })
  @IsOptional()
  @IsString()
  staffIds?: string;

  @ApiProperty({
    description: '页码',
    required: false,
    default: 1,
    minimum: 1
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({
    description: '每页大小',
    required: false,
    default: 20,
    minimum: 1
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageSize?: number = 20;
}

/**
 * 随访记录明细响应数据DTO
 */
export class FollowupRecordDetailDto {
  @ApiProperty({ description: '记录ID' })
  id: number;

  @ApiProperty({ description: '任务类型' })
  taskType: string;

  @ApiProperty({ description: '客户姓名' })
  customerName: string;

  @ApiProperty({ description: '随访人员' })
  staffName: string;

  @ApiProperty({ description: '联系方式' })
  contactMethod: string;

  @ApiProperty({ description: '联系结果' })
  contactResult: string;

  @ApiProperty({ description: '通话时长（秒）' })
  callDuration: number;

  @ApiProperty({ description: '客户配合度' })
  customerCooperation: number;

  @ApiProperty({ description: '是否有录音' })
  hasRecording: number;

  @ApiProperty({ description: '随访内容' })
  content: string;

  @ApiProperty({ description: '创建时间' })
  createTime: string;
}

/**
 * 随访记录明细列表响应DTO
 */
export class FollowupRecordsListResponseDto {
  @ApiProperty({ description: '记录列表', type: [FollowupRecordDetailDto] })
  data: FollowupRecordDetailDto[];

  @ApiProperty({ description: '总记录数' })
  total: number;

  @ApiProperty({ description: '当前页码' })
  page: number;

  @ApiProperty({ description: '每页大小' })
  pageSize: number;
}


import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumberString, IsDateString, IsInt, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';

/**
 * 电话记录查询参数DTO
 */
export class TelRecordQueryDto {
  @ApiProperty({
    description: '任务状态',
    required: false,
    example: 'completed'
  })
  @IsOptional()
  @IsString()
  taskStatus?: string;

  @ApiProperty({
    description: '开始日期',
    required: false,
    example: '2024-01-01'
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({
    description: '结束日期',
    required: false,
    example: '2024-12-31'
  })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiProperty({
    description: '任务类型ID',
    required: false,
    example: 1
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  taskTypeId?: number;

  @ApiProperty({
    description: '客户姓名（模糊匹配）',
    required: false,
    example: '张三'
  })
  @IsOptional()
  @IsString()
  customerName?: string;

  @ApiProperty({
    description: '客户电话（模糊匹配）',
    required: false,
    example: '138'
  })
  @IsOptional()
  @IsString()
  customerPhone?: string;

  @ApiProperty({
    description: '座席用户ID',
    required: false,
    example: 1
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  seatUserId?: number;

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
 * 电话记录响应数据DTO
 */
export class TelRecordResponseDto {
  @ApiProperty({ description: '电话记录ID' })
  id: string;

  @ApiProperty({ description: '座席姓名' })
  seatUserName: string;

  @ApiProperty({ description: '客户姓名' })
  customerName: string;

  @ApiProperty({ description: '客户电话' })
  customerPhone: string;

  @ApiProperty({ description: '任务状态' })
  taskStatus: string;

  @ApiProperty({ description: '任务类型' })
  taskType: string;

  @ApiProperty({ description: '任务开始时间' })
  taskStartTime: string;

  @ApiProperty({ description: '最后拨打时间' })
  lastCallTime: string;

  @ApiProperty({ description: '最后拨打结果' })
  lastCallResult: string;

  @ApiProperty({ description: '通话时长（秒）' })
  callDuration: number;

  @ApiProperty({ description: '录音URL', required: false })
  recordUrl?: string;
}

/**
 * 电话记录列表响应DTO
 */
export class TelRecordListResponseDto {
  @ApiProperty({ description: '记录列表', type: [TelRecordResponseDto] })
  data: TelRecordResponseDto[];

  @ApiProperty({ description: '总记录数' })
  total: number;

  @ApiProperty({ description: '当前页码' })
  page: number;

  @ApiProperty({ description: '每页大小' })
  pageSize: number;
}

/**
 * 任务状态选项DTO
 */
export class TaskStatusOptionDto {
  @ApiProperty({ description: '状态值' })
  value: string;

  @ApiProperty({ description: '状态标签' })
  label: string;
}

/**
 * 座席用户选项DTO
 */
export class SeatUserOptionDto {
  @ApiProperty({ description: '用户ID' })
  id: number;

  @ApiProperty({ description: '用户姓名' })
  name: string;

  @ApiProperty({ description: '腾讯云呼叫中心用户ID' })
  tcccUserId: string;
}

/**
 * 任务类型选项DTO
 */
export class TaskTypeOptionDto {
  @ApiProperty({ description: '任务类型ID' })
  id: number;

  @ApiProperty({ description: '任务类型名称' })
  name: string;
}

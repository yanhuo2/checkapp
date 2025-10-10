import { IsOptional, IsInt, Min, IsString } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 查询自动外呼任务DTO
 */
export class QueryAutoCalloutTaskDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: '页码必须是整数' })
  @Min(1, { message: '页码至少为1' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: '每页数量必须是整数' })
  @Min(1, { message: '每页数量至少为1' })
  pageSize?: number = 10;

  @IsOptional()
  @IsString({ message: '任务名称必须是字符串' })
  taskName?: string;

  @IsOptional()
  @IsString({ message: '状态必须是字符串' })
  status?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: '创建人ID必须是整数' })
  createdBy?: number;
}


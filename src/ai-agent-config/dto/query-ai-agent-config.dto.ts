import { IsOptional, IsString, IsBoolean, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 查询AI智能体配置DTO
 */
export class QueryAiAgentConfigDto {
  @IsOptional()
  @IsString({ message: '配置名称必须是字符串' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'AI智能体ID必须是字符串' })
  aiAgentId?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean({ message: '启用状态必须是布尔值' })
  isActive?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: '页码必须是整数' })
  @Min(1, { message: '页码必须大于0' })
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: '每页数量必须是整数' })
  @Min(1, { message: '每页数量必须大于0' })
  pageSize?: number;
}


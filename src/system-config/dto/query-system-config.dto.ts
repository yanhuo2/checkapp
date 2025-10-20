import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * 查询系统配置DTO
 */
export class QuerySystemConfigDto {
  @ApiPropertyOptional({ description: '配置分类', example: 'system' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ description: '配置键（模糊搜索）', example: 'system' })
  @IsString()
  @IsOptional()
  configKey?: string;

  @ApiPropertyOptional({ description: '配置标签（模糊搜索）', example: '系统' })
  @IsString()
  @IsOptional()
  label?: string;

  @ApiPropertyOptional({ description: '是否只返回公开配置', example: '1' })
  @IsString()
  @IsOptional()
  isPublic?: string;
}


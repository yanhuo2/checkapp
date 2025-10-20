import { IsString, IsOptional, IsEnum, IsInt, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * 创建系统配置DTO
 */
export class CreateSystemConfigDto {
  @ApiProperty({ description: '配置键（唯一）', example: 'system.name' })
  @IsString()
  configKey: string;

  @ApiPropertyOptional({ description: '配置值', example: '健康档案管理系统' })
  @IsString()
  @IsOptional()
  configValue?: string;

  @ApiProperty({ description: '配置类型', enum: ['string', 'number', 'boolean', 'json', 'text'] })
  @IsEnum(['string', 'number', 'boolean', 'json', 'text'])
  configType: 'string' | 'number' | 'boolean' | 'json' | 'text';

  @ApiProperty({ description: '配置分类', example: 'system' })
  @IsString()
  category: string;

  @ApiProperty({ description: '配置标签（显示名称）', example: '系统名称' })
  @IsString()
  label: string;

  @ApiPropertyOptional({ description: '配置说明', example: '显示在页面标题和Logo旁边' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: '是否敏感信息', example: 0 })
  @IsInt()
  @IsIn([0, 1])
  @IsOptional()
  isSensitive?: number;

  @ApiPropertyOptional({ description: '是否允许前端访问', example: 1 })
  @IsInt()
  @IsIn([0, 1])
  @IsOptional()
  isPublic?: number;

  @ApiPropertyOptional({ description: '验证规则（JSON格式）' })
  @IsString()
  @IsOptional()
  validationRule?: string;

  @ApiPropertyOptional({ description: '默认值' })
  @IsString()
  @IsOptional()
  defaultValue?: string;

  @ApiPropertyOptional({ description: '排序顺序', example: 0 })
  @IsInt()
  @IsOptional()
  sortOrder?: number;

  @ApiPropertyOptional({ description: '是否启用', example: 1 })
  @IsInt()
  @IsIn([0, 1])
  @IsOptional()
  isEnable?: number;

  @ApiPropertyOptional({ description: '创建人' })
  @IsString()
  @IsOptional()
  createdBy?: string;
}


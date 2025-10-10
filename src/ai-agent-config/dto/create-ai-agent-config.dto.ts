import { IsString, IsNotEmpty, IsOptional, IsArray, IsBoolean, IsNumber, MaxLength } from 'class-validator';

/**
 * 创建AI智能体配置DTO
 */
export class CreateAiAgentConfigDto {
  @IsNumber({}, { message: 'AI智能体ID必须是数字' })
  @IsNotEmpty({ message: 'AI智能体ID不能为空' })
  aiAgentId: number;

  @IsString({ message: '配置名称必须是字符串' })
  @IsNotEmpty({ message: '配置名称不能为空' })
  @MaxLength(200, { message: '配置名称长度不能超过200个字符' })
  name: string;

  @IsOptional()
  @IsString({ message: '配置描述必须是字符串' })
  description?: string;

  @IsOptional()
  @IsArray({ message: '必选字段列表必须是数组' })
  @IsString({ each: true, message: '必选字段必须是字符串' })
  requiredFields?: string[];

  @IsOptional()
  @IsBoolean({ message: '启用状态必须是布尔值' })
  isActive?: boolean;
}


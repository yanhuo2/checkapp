import { IsNotEmpty, IsString, IsArray, IsInt, IsOptional, Min, Max } from 'class-validator';

/**
 * 创建自动外呼任务DTO
 */
export class CreateAutoCalloutTaskDto {
  @IsNotEmpty({ message: '被叫号码列表不能为空' })
  @IsArray({ message: '被叫号码必须是数组' })
  callees: string[];

  @IsNotEmpty({ message: '主叫号码列表不能为空' })
  @IsArray({ message: '主叫号码必须是数组' })
  callers: string[];

  @IsOptional()
  @IsInt({ message: 'AI智能体ID必须是整数' })
  aiAgentId?: number;

  @IsOptional()
  @IsInt({ message: 'IVR ID必须是整数' })
  ivrId?: number;

  @IsNotEmpty({ message: '任务名称不能为空' })
  @IsString({ message: '任务名称必须是字符串' })
  name: string;

  @IsOptional()
  @IsString({ message: '任务描述必须是字符串' })
  description?: string;

  @IsNotEmpty({ message: '重试次数不能为空' })
  @IsInt({ message: '重试次数必须是整数' })
  @Min(1, { message: '重试次数至少为1' })
  @Max(10, { message: '重试次数最多为10' })
  tries: number;

  @IsNotEmpty({ message: '最早开始时间不能为空' })
  @IsInt({ message: '最早开始时间必须是时间戳' })
  notBefore: number;

  @IsNotEmpty({ message: '最晚结束时间不能为空' })
  @IsInt({ message: '最晚结束时间必须是时间戳' })
  notAfter: number;

  @IsOptional()
  @IsString({ message: '时区必须是字符串' })
  timeZone?: string;

  @IsOptional()
  @IsArray({ message: '被叫属性必须是数组' })
  calleeAttributes?: any[];

  @IsOptional()
  @IsArray({ message: '变量必须是数组' })
  variables?: any[];

  @IsOptional()
  @IsString({ message: 'UUI必须是字符串' })
  uui?: string;

  @IsOptional()
  availableTime?: any;
}


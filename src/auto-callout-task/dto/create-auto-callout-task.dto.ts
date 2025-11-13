import { IsArray, IsInt, IsOptional, IsString, Min, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 自定义变量DTO
 */
export class VariableDto {
  @IsString()
  Key: string;

  @IsString()
  Value: string;
}

/**
 * 被叫属性DTO
 */
export class CalleeAttributeDto {
  @IsString()
  Callee: string;

  @IsOptional()
  @IsString()
  UUI?: string;

  @IsOptional()
  @IsArray()
  @Type(() => VariableDto)
  Variables?: VariableDto[];
}

/**
 * 时间范围DTO
 */
export class TimeRangeDto {
  @IsString()
  StartTime: string;

  @IsString()
  EndTime: string;
}

/**
 * 创建自动外呼任务DTO
 */
export class CreateAutoCalloutTaskDto {
  @IsArray()
  @IsString({ each: true })
  callees: string[];

  @IsArray()
  @IsString({ each: true })
  callers: string[];

  @IsOptional()
  @IsInt()
  ivrId?: number;

  @IsOptional()
  @IsInt()
  aiAgentId?: number;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  notBefore?: number;

  @IsOptional()
  @IsNumber()
  notAfter?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  tries?: number;

  @IsOptional()
  @IsArray()
  @Type(() => VariableDto)
  variables?: VariableDto[];

  @IsOptional()
  @IsString()
  uui?: string;

  @IsOptional()
  @IsArray()
  @Type(() => CalleeAttributeDto)
  calleeAttributes?: CalleeAttributeDto[];

  @IsOptional()
  @IsArray()
  @Type(() => TimeRangeDto)
  availableTime?: TimeRangeDto[];

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  sourceTaskIds?: number[];

  @IsOptional()
  @IsString()
  importSource?: string;
}


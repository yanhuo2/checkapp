import { IsEnum, IsOptional, IsString, IsNumber } from 'class-validator';
import { HealthPlanType } from '../entities/health-plan.entity';

export class UpdateHealthPlanDto {
  @IsEnum(HealthPlanType, { message: '无效的方案类型' })
  @IsOptional()
  type?: HealthPlanType;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsString()
  @IsOptional()
  remark?: string;

  @IsString()
  @IsOptional()
  updatedBy?: string;

  // 允许但不验证的字段，用于兼容性
  @IsOptional()
  customerId?: number;

  @IsOptional()
  createdBy?: string;
}

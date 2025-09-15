import { IsEnum, IsNotEmpty, IsString, IsOptional, IsNumber } from 'class-validator';
import { HealthPlanType } from '../entities/health-plan.entity';

export class CreateHealthPlanDto {
  @IsNumber()
  @IsNotEmpty({ message: '客户ID不能为空' })
  customerId: number;

  @IsEnum(HealthPlanType, { message: '无效的方案类型' })
  @IsNotEmpty({ message: '方案类型不能为空' })
  type: HealthPlanType;

  @IsString()
  @IsNotEmpty({ message: '方案标题不能为空' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: '方案内容不能为空' })
  content: string;

  @IsString()
  @IsOptional()
  remark?: string;

  @IsString()
  @IsNotEmpty({ message: '创建人不能为空' })
  createdBy: string;

  @IsString()
  @IsNotEmpty({ message: '更新人不能为空' })
  updatedBy: string;
}

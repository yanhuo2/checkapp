import { IsEnum, IsNotEmpty, IsString, IsOptional, IsBoolean } from 'class-validator';
import { HealthPlanType } from '../entities/health-plan.entity';

export class AiGenerationDto {
  @IsEnum(HealthPlanType, { message: '无效的方案类型' })
  @IsNotEmpty({ message: '方案类型不能为空' })
  planType: HealthPlanType;

  @IsBoolean()
  @IsOptional()
  includeDiagnosis?: boolean;

  @IsBoolean()
  @IsOptional()
  includeLifestyle?: boolean;

  @IsBoolean()
  @IsOptional()
  includeFollowup?: boolean;

  @IsString()
  @IsOptional()
  customPrompt?: string;
}

import { IsString, IsNumber, IsOptional, IsIn } from 'class-validator';

/**
 * 创建队列配置DTO
 */
export class CreateQueueConfigDto {
  @IsString()
  queueName: string;

  @IsString()
  jobType: string;

  @IsNumber()
  @IsIn([0, 1])
  isEnabled: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  category?: string;
}

/**
 * 更新队列配置DTO
 */
export class UpdateQueueConfigDto {
  @IsOptional()
  @IsString()
  queueName?: string;

  @IsOptional()
  @IsString()
  jobType?: string;

  @IsOptional()
  @IsNumber()
  @IsIn([0, 1])
  isEnabled?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  category?: string;
}

/**
 * 队列配置响应DTO
 */
export class QueueConfigResponseDto {
  id: number;
  queueName: string;
  jobType: string;
  isEnabled: number;
  description?: string;
  category?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 批量更新队列配置状态DTO
 */
export class BatchUpdateQueueConfigDto {
  @IsNumber()
  @IsIn([0, 1])
  isEnabled: number;

  @IsOptional()
  @IsString()
  category?: string;
}

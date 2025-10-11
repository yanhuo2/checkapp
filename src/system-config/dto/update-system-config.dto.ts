import { PartialType } from '@nestjs/swagger';
import { CreateSystemConfigDto } from './create-system-config.dto';
import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * 更新系统配置DTO
 */
export class UpdateSystemConfigDto extends PartialType(CreateSystemConfigDto) {
  @ApiPropertyOptional({ description: '更新人' })
  @IsString()
  @IsOptional()
  updatedBy?: string;
}


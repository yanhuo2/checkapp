import { IsString, IsOptional, IsBoolean, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 更新座席DTO
 */
export class UpdateSeatDto {
  @ApiProperty({
    description: '座席名称（便于识别）',
    required: false,
  })
  @IsString()
  @IsOptional()
  seatName?: string;

  @ApiProperty({
    description: '是否启用',
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({
    description: '备注信息',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({
    description: '服务来源',
    enum: ['normal', 'ai'],
    required: false,
  })
  @IsEnum(['normal', 'ai'], { message: '服务来源必须是 normal 或 ai' })
  @IsOptional()
  serviceSource?: string;
}


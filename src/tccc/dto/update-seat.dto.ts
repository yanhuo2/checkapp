import { IsString, IsOptional, IsBoolean } from 'class-validator';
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
}


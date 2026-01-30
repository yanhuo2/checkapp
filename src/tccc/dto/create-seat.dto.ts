import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 创建座席DTO
 */
export class CreateSeatDto {
  @ApiProperty({
    description: 'TCCC座席ID（邮箱格式）',
    example: '846120131@qq.com',
  })
  @IsString()
  @IsNotEmpty({ message: '座席ID不能为空' })
  seatId: string;

  @ApiProperty({
    description: '座席名称（便于识别）',
    example: '座席001',
    required: false,
  })
  @IsString()
  @IsOptional()
  seatName?: string;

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
    example: 'normal',
    default: 'normal',
    required: false,
  })
  @IsEnum(['normal', 'ai'], { message: '服务来源必须是 normal 或 ai' })
  @IsOptional()
  serviceSource?: string;
}


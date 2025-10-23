import { IsString, IsInt, IsBoolean, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 创建支付方式选项DTO
 */
export class CreatePaymentOptionDto {
  @ApiProperty({ description: '支付方式名称', example: '线上支付' })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: '排序顺序', example: 1, required: false })
  @IsOptional()
  @IsInt()
  sortOrder?: number;

  @ApiProperty({ description: '是否启用', example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}


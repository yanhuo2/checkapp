import { IsString, IsInt, IsBoolean, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 创建随访快捷选项DTO
 */
export class CreateOptionDto {
  @ApiProperty({ description: '分类ID', example: 1 })
  @IsInt()
  categoryId: number;

  @ApiProperty({ description: '选项内容', example: '客户有意向，但时间未定' })
  @IsString()
  @MaxLength(200)
  content: string;

  @ApiProperty({ description: '排序顺序', example: 1, required: false })
  @IsOptional()
  @IsInt()
  sortOrder?: number;

  @ApiProperty({ description: '是否启用', example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}


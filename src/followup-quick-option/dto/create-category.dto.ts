import { IsString, IsBoolean, IsInt, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 创建随访快捷选项分类DTO
 */
export class CreateCategoryDto {
  @ApiProperty({ description: '分类标识符', example: 'pending' })
  @IsString()
  @MaxLength(50)
  categoryId: string;

  @ApiProperty({ description: '分类名称', example: '待跟进' })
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

  @ApiProperty({ description: '是否显示支付方式', example: false, required: false })
  @IsOptional()
  @IsBoolean()
  hasPaymentOptions?: boolean;

  @ApiProperty({ description: '分类颜色', example: '#28a745', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  color?: string;
}


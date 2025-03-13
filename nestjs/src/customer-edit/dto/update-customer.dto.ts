import { IsString, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCustomerDto {
  @ApiProperty({
    description: '客户ID',
    example: '123456789012345678',
    required: false,
  })
  @IsString()
  @IsOptional()
  customerId?: string;

  @ApiProperty({
    description: '手机号',
    example: '13800138000',
    required: false,
  })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({
    description: '身份证号',
    example: '110101199001011234',
    required: false,
  })
  @IsString()
  @IsOptional()
  idCard?: string;

  @ApiProperty({
    description: '身高(cm)',
    example: 175.5,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  height?: number;

  @ApiProperty({
    description: '体重(kg)',
    example: 65.8,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  weight?: number;

  // 添加ID字段
  @ApiProperty({
    description: '客户ID（数据库主键）',
    example: '1',
    required: true
  })
  @IsString()
  id: string;
}

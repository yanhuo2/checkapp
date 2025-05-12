import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber } from 'class-validator';

export class UpdateCustomerDto {
  @ApiProperty({ description: '主键ID', required: true })
  @IsNumber()
  id: number;

  @ApiProperty({ description: '客户ID', required: false })
  @IsOptional()
  @IsString()
  customerId?: string;

  @ApiProperty({ description: '手机号', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ description: '身高', required: false })
  @IsOptional()
  @IsNumber()
  height?: number;

  @ApiProperty({ description: '体重', required: false })
  @IsOptional()
  @IsNumber()
  weight?: number;

  @ApiProperty({ description: '姓名', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '性别', required: false })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiProperty({ description: '生日', required: false })
  @IsOptional()
  @IsString()
  birthday?: string;

  @ApiProperty({ description: '修改前的手机号', required: false })
  @IsOptional()
  @IsString()
  oldCustomerPhone?: string;

  @ApiProperty({ description: '修改前的客户ID', required: false })
  @IsOptional()
  @IsString()
  oldCustomeId?: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsEmail, IsInt } from 'class-validator';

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

  @ApiProperty({ description: '婚姻状况', required: false, enum: ['未婚', '已婚', '离异', '丧偶'] })
  @IsOptional()
  @IsString()
  marital_status?: string;

  @ApiProperty({ description: '电子邮箱', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ description: '联系地址', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: '职业', required: false })
  @IsOptional()
  @IsString()
  occupation?: string;

  @ApiProperty({ description: '血型', required: false })
  @IsOptional()
  @IsString()
  blood_type?: string;

  @ApiProperty({ description: '医保类型', required: false })
  @IsOptional()
  @IsInt()
  insurance_type?: number;

  @ApiProperty({ description: '紧急联系人', required: false })
  @IsOptional()
  @IsString()
  emergency_contact?: string;

  @ApiProperty({ description: '紧急联系电话', required: false })
  @IsOptional()
  @IsString()
  emergency_phone?: string;

  @ApiProperty({ description: '修改前的手机号', required: false })
  @IsOptional()
  @IsString()
  oldCustomerPhone?: string;

  @ApiProperty({ description: '修改前的客户ID', required: false })
  @IsOptional()
  @IsString()
  oldCustomeId?: string;
}

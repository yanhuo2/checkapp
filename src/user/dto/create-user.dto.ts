import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    description: '用户名',
    example: 'admin',
  })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({
    description: '密码',
    example: '123456',
    required: false,
  })
  @IsString()
  @IsOptional()
  password?: string;

  @ApiProperty({
    description: '姓名',
    example: '管理员',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: '手机号',
    example: '13800138000',
    required: false,
  })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({
    description: '组织ID',
    required: false,
    example: 1,
  })
  @IsNumber()
  @IsOptional()
  groupId?: number;

  @ApiProperty({
    description: '院区ID',
    required: false,
    example: 1,
  })
  @IsNumber()
  @IsOptional()
  campusId?: number;

  @ApiProperty({
    description: '部门ID',
    required: false,
    example: 1,
  })
  @IsNumber()
  @IsOptional()
  departmentId?: number;

  @ApiProperty({
    description: '职位ID',
    required: false,
    example: 1,
  })
  @IsNumber()
  @IsOptional()
  positionId?: number;

  @ApiProperty({
    description: '是否启用',
    required: false,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  enable?: boolean;

  @ApiProperty({
    description: '腾讯云呼叫中心座席ID',
    required: false,
    example: '846120131@qq.com',
  })
  @IsString()
  @IsOptional()
  tcccUserId?: string;

  @ApiProperty({
    description: '是否允许呼出',
    required: false,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  canCallOut?: boolean;

  @ApiProperty({
    description: '是否允许呼入',
    required: false,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  canReceiveCall?: boolean;
}

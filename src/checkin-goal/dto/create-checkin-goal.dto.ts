import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsBoolean,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCheckinGoalDto {
  @ApiProperty({
    description: '手机号',
    example: '13800138000',
  })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({
    description: '客户ID',
    example: 'CUST123456',
  })
  @IsString()
  @IsNotEmpty()
  customerId: string;

  @ApiProperty({
    description: '打卡类型ID',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  checkinTypeId: number;

  @ApiProperty({
    description: '数量',
    example: 10000,
  })
  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @ApiProperty({
    description: '单位ID',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  unitId: number;

  @ApiProperty({
    description: '间隔ID',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  intervalId: number;

  @ApiProperty({
    description: '比较运算符',
    example: '>=',
    default: '>=',
  })
  @IsString()
  @IsOptional()
  comparisonOperator?: string;

  @ApiProperty({
    description: '是否需要数量',
    example: true,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  isQuantityRequired?: boolean;
}

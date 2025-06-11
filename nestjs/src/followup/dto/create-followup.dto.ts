import { IsNotEmpty, IsNumber, IsString, IsOptional, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateFollowupDto {
  @IsNotEmpty({ message: '客户ID不能为空' })
  @IsNumber({}, { message: '客户ID必须是数字' })
  @Type(() => Number)
  customerId: number;

  @IsNotEmpty({ message: '随访类型不能为空' })
  @IsNumber({}, { message: '随访类型必须是数字' })
  @Type(() => Number)
  dictId: number;

  @IsOptional()
  @IsString({ message: '随访角色必须是字符串' })
  followupRole: string;

  @IsOptional()
  @IsNumber({}, { message: '随访角色ID必须是数字' })
  @Type(() => Number)
  roleId: number;

  @IsOptional()
  @IsNumber({}, { message: '随访人员ID必须是数字' })
  @Type(() => Number)
  staffId: number;

  @IsNotEmpty({ message: '随访日期不能为空' })
  @IsDateString({}, { message: '随访日期格式不正确' })
  followupDate: string;

  @IsOptional()
  @IsString({ message: '随访内容必须是字符串' })
  content: string;

  @IsOptional()
  @IsDateString({}, { message: '下次随访日期格式不正确' })
  nextFollowupDate: string;

  @IsNotEmpty({ message: '随访状态不能为空' })
  @IsNumber({}, { message: '随访状态必须是数字' })
  @Type(() => Number)
  statusDictId: number;

  @IsOptional()
  @IsNumber({}, { message: '操作人ID必须是数字' })
  @Type(() => Number)
  operatorBy: number;
} 
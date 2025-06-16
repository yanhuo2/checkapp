import { PartialType } from '@nestjs/mapped-types';
import { IsNumber, IsString, IsOptional, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateFollowupDto } from './create-followup.dto';

export class UpdateFollowupDto extends PartialType(CreateFollowupDto) {
  @IsOptional()
  @IsNumber({}, { message: '随访角色ID必须是数字' })
  @Type(() => Number)
  roleId?: number;

  @IsOptional()
  @IsNumber({}, { message: '随访人员ID必须是数字' })
  @Type(() => Number)
  staffId?: number;

  @IsOptional()
  @IsString({ message: '随访角色必须是字符串' })
  followupRole?: string;

  @IsOptional()
  @IsString({ message: '随访内容必须是字符串' })
  content?: string;

  @IsOptional()
  @IsDateString({}, { message: '下次随访日期格式不正确' })
  nextFollowupDate?: string;

  @IsOptional()
  @IsNumber({}, { message: '操作人ID必须是数字' })
  @Type(() => Number)
  operatorBy?: number;
}
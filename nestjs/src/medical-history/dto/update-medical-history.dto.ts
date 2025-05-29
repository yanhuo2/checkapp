import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, IsDate } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateMedicalHistoryDto {
  @ApiProperty({ description: '记录ID', required: true })
  @IsNumber()
  historyId: number;

  @ApiProperty({ description: '客户ID', required: false })
  @IsOptional()
  @IsNumber()
  customerId?: number;

  @ApiProperty({ description: '病史类型(1-手术 2-过敏 3-慢性病 4-遗传病)', required: false })
  @IsOptional()
  @IsNumber()
  historyType?: number;

  @ApiProperty({ description: '疾病/手术/过敏源名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '内容', required: false })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ description: '字典ID', required: false })
  @IsOptional()
  @IsNumber()
  dictId?: number;

  @ApiProperty({ description: '确诊日期', required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  diagnosisDate?: Date;

  @ApiProperty({ description: '治疗情况', required: false })
  @IsOptional()
  @IsString()
  treatment?: string;

  @ApiProperty({ description: '当前状态', required: false })
  @IsOptional()
  @IsString()
  currentStatus?: string;

  @ApiProperty({ description: '就诊医院', required: false })
  @IsOptional()
  @IsString()
  hospital?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
} 
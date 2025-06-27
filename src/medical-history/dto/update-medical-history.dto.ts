import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateMedicalHistoryDto {
  @ApiProperty({ description: '记录ID', required: true })
  @IsNumber()
  historyId: number;

  @ApiProperty({ description: '客户ID', required: false })
  @IsOptional()
  @IsNumber()
  customerId?: number;

  @ApiProperty({ description: '字典ID', required: false })
  @IsOptional()
  @IsNumber()
  dictId?: number;

  @ApiProperty({ description: '内容', required: false })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ description: '操作人', required: false })
  @IsOptional()
  @IsString()
  operator?: string;

  @ApiProperty({ description: '操作人ID，对应User表的ID', required: false })
  @IsOptional()
  @IsNumber()
  operator_id?: number;
} 
import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateMedicalHistoryDto {
  @ApiProperty({ description: '客户ID', required: true })
  @IsNumber()
  customerId: number;

  @ApiProperty({ description: '字典ID', required: true })
  @IsNumber()
  dictId: number;

  @ApiProperty({ description: '内容', required: true })
  @IsString()
  content: string;

  @ApiProperty({ description: '操作人', required: false })
  @IsOptional()
  @IsString()
  operator?: string;

  @ApiProperty({ description: '操作人ID，对应User表的ID', required: false })
  @IsOptional()
  @IsNumber()
  operator_id?: number;
} 
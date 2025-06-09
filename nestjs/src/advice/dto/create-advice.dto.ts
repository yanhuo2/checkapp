import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsBoolean } from 'class-validator';

export class CreateAdviceDto {
  @ApiProperty({ description: '客户ID' })
  @IsNumber()
  customerId: number;

  @ApiProperty({ description: '管理模块ID' })
  @IsNumber()
  adviceModuleId: number;

  @ApiProperty({ description: '建议类型ID', required: false })
  @IsNumber()
  @IsOptional()
  adviceTypeId?: number;

  @ApiProperty({ description: '建议内容', required: false })
  @IsString()
  @IsOptional()
  adviceText?: string;

  @ApiProperty({ description: '分配用户ID' })
  @IsNumber()
  assignUserId: number;

  @ApiProperty({ description: '建议用户ID' })
  @IsNumber()
  adviceUserId: number;

  @ApiProperty({ description: '是否启用', required: false, default: false })
  @IsBoolean()
  @IsOptional()
  enable?: boolean;

  @ApiProperty({ description: '是否AI创建', required: false, default: false })
  @IsBoolean()
  @IsOptional()
  aiCreated?: boolean;

  @ApiProperty({ description: '服务备注', required: false })
  @IsString()
  @IsOptional()
  serviceNotes?: string;
}

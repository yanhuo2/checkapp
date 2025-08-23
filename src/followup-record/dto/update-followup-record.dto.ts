import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional } from 'class-validator';

export class UpdateFollowupRecordDto {
  @ApiProperty({
    description: '关联的随访任务ID',
    example: 292,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  task_id?: number;

  @ApiProperty({
    description: '客户ID',
    example: 37781,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  customer_id?: number;

  @ApiProperty({
    description: '执行人员ID',
    example: 1,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  staff_id?: number;

  @ApiProperty({
    description: '随访内容',
    example: '与客户进行了详细沟通，了解了客户近期的健康状况...',
    required: false,
  })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiProperty({
    description: '联系方式',
    example: 'phone',
    required: false,
  })
  @IsString()
  @IsOptional()
  contact_method?: string;

  @ApiProperty({
    description: '联系结果',
    example: '已接通',
    required: false,
  })
  @IsString()
  @IsOptional()
  contact_result?: string;

  @ApiProperty({
    description: '通话时长（秒）',
    example: 300,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  call_duration?: number;

  @ApiProperty({
    description: '客户配合度（1-5分）',
    example: 4,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  customer_cooperation?: number;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateFollowupRecordDto {
  @ApiProperty({
    description: '关联的随访任务ID',
    example: 292,
  })
  @IsNumber()
  @IsNotEmpty()
  task_id: number;

  @ApiProperty({
    description: '客户ID',
    example: 37781,
  })
  @IsNumber()
  @IsNotEmpty()
  customer_id: number;

  @ApiProperty({
    description: '执行人员ID',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  staff_id: number;

  @ApiProperty({
    description: '随访内容',
    example: '与客户进行了详细沟通，了解了客户近期的健康状况...',
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({
    description: '联系方式',
    example: 'phone',
  })
  @IsString()
  @IsNotEmpty()
  contact_method: string;

  @ApiProperty({
    description: '联系结果',
    example: '已接通',
  })
  @IsString()
  @IsNotEmpty()
  contact_result: string;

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

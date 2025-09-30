import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber, IsString, ArrayNotEmpty } from 'class-validator';

/**
 * 批量分配任务DTO
 */
export class BatchAssignDto {
  @ApiProperty({
    description: '任务ID列表',
    type: [Number],
    example: [1, 2, 3],
  })
  @IsArray()
  @ArrayNotEmpty({ message: '任务ID列表不能为空' })
  @IsNumber({}, { each: true, message: '任务ID必须是数字' })
  task_ids: number[];

  @ApiProperty({
    description: '分配的健管师ID',
    example: 1,
  })
  @IsNumber({}, { message: '健管师ID必须是数字' })
  staff_id: number;

  @ApiProperty({
    description: '健管师姓名（可选，用于日志记录）',
    example: '张医生',
    required: false,
  })
  @IsString()
  staff_name?: string;
}

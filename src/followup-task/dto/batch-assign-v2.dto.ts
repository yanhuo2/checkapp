import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber, ValidateNested, ArrayNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 单个任务分配项
 */
export class TaskAssignmentItem {
  @ApiProperty({
    description: '任务ID',
    example: 1001,
  })
  @IsNumber()
  task_id: number;

  @ApiProperty({
    description: '分配的健管师ID',
    example: 5,
  })
  @IsNumber()
  staff_id: number;
}

/**
 * 批量分配任务DTO（V2版本 - 支持多健管师分配）
 */
export class BatchAssignV2Dto {
  @ApiProperty({
    description: '任务分配列表',
    type: [TaskAssignmentItem],
    example: [
      { task_id: 1001, staff_id: 5 },
      { task_id: 1002, staff_id: 5 },
      { task_id: 1003, staff_id: 6 },
    ],
  })
  @IsArray()
  @ArrayNotEmpty({ message: '任务分配列表不能为空' })
  @ValidateNested({ each: true })
  @Type(() => TaskAssignmentItem)
  assignments: TaskAssignmentItem[];
}

import { IsInt, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 修复随访任务请求DTO
 */
export class RepairFollowupDto {
  @ApiProperty({
    description: '查询最近N天的订单，默认14天',
    example: 14,
    required: false,
    minimum: 1,
    maximum: 90,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(90)
  days?: number = 14;

  @ApiProperty({
    description: '是否执行修复（false时只查询不修复）',
    example: true,
    required: false,
  })
  @IsOptional()
  dryRun?: boolean = false;
}

export class RepairSingleFollowupDto {
  @ApiProperty({
    description: '订单ID',
    example: 12345,
    required: true,
  })
  @IsInt()
  orderId: number;

  @ApiProperty({
    description: '是否执行修复（true时只查询不修复）',
    example: true,
    required: false,
  })
  @IsOptional()
  dryRun?: boolean = true;
}

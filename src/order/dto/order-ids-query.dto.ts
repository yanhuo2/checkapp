import { IsArray, IsNotEmpty, IsOptional, IsInt, Min } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";

/**
 * 订单ID列表查询DTO
 */
export class OrderIdsQueryDto {
  @ApiProperty({
    description: "订单ID列表",
    example: [1, 2, 3],
    type: [Number],
  })
  @IsArray()
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  orderIds: number[];

  @ApiProperty({
    description: "并发处理时的并发数量",
    example: 5,
    required: false,
    default: 5,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  concurrency?: number;
}

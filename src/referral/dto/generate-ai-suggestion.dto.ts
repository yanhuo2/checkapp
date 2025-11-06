import { IsNumber, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

/**
 * 生成AI建议DTO
 */
export class GenerateAiSuggestionDto {
  @ApiProperty({
    description: "订单ID",
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty({ message: "订单ID不能为空" })
  orderId: number;

  @ApiProperty({
    description: "客户ID",
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty({ message: "客户ID不能为空" })
  customerId: number;

  @ApiProperty({
    description: "健康状况摘要",
    example: "血压偏高，血脂异常，需要进一步检查",
    required: false,
  })
  @IsString()
  @IsOptional()
  healthSummary?: string;
}

import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsOptional, IsBoolean } from "class-validator";
import { Type } from "class-transformer";

export class HealthRecordOrderQueryDto {
  @ApiProperty({
    description: "订单ID",
    example: 1,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: "订单ID必须是数字" })
  orderId: number;

  @ApiProperty({
    description: "是否包含个人基本信息",
    example: true,
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean({ message: "includeBasicInfo必须是布尔值" })
  includeBasicInfo?: boolean;

  @ApiProperty({
    description: "是否包含既往病史",
    example: true,
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean({ message: "includeMedicalHistory必须是布尔值" })
  includeMedicalHistory?: boolean;

  @ApiProperty({
    description: "是否包含用药信息",
    example: true,
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean({ message: "includeMedication必须是布尔值" })
  includeMedication?: boolean;

  @ApiProperty({
    description: "是否包含生活方式信息",
    example: true,
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean({ message: "includeLifestyle必须是布尔值" })
  includeLifestyle?: boolean;

  @ApiProperty({
    description: "是否包含体检记录",
    example: true,
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean({ message: "includePhysicalExam必须是布尔值" })
  includePhysicalExam?: boolean;

  @ApiProperty({
    description: "是否包含检查项目",
    example: true,
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean({ message: "includeExam必须是布尔值" })
  includeExam?: boolean;

  @ApiProperty({
    description: "是否包含问卷信息",
    example: true,
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean({ message: "includeSurvey必须是布尔值" })
  includeSurvey?: boolean;

  @ApiProperty({
    description: "是否包含阳性小结信息",
    example: true,
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean({ message: "includeSummaries必须是布尔值" })
  includeSummaries?: boolean;
}

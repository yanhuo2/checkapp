import { ApiProperty } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  ValidateIf,
} from "class-validator";
import { Type } from "class-transformer";

export class HealthRecordQueryDto {
  @ApiProperty({
    description: "客户ID（主键）",
    example: 1,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: "客户ID必须是数字" })
  customerId?: number;

  @ApiProperty({
    description: "客户身份证号",
    example: "110101199001011234",
    required: false,
  })
  @ValidateIf((o) => !o.customerId)
  @IsNotEmpty({ message: "身份证号不能为空（当未提供客户ID时）" })
  @IsString({ message: "身份证号必须是字符串" })
  customerNumber?: string;

  @ApiProperty({
    description: "客户姓名",
    example: "张三",
    required: false,
  })
  @ValidateIf((o) => !o.customerId)
  @IsNotEmpty({ message: "姓名不能为空（当未提供客户ID时）" })
  @IsString({ message: "姓名必须是字符串" })
  name?: string;

  @ApiProperty({
    description: "是否包含个人基本信息",
    example: "true",
    required: false,
  })
  includeBasicInfo?: boolean;

  @ApiProperty({
    description: "是否包含既往病史",
    example: "true",
    required: false,
  })
  includeMedicalHistory?: boolean;

  @ApiProperty({
    description: "是否包含用药信息",
    example: "true",
    required: false,
  })
  includeMedication?: boolean;

  @ApiProperty({
    description: "是否包含生活方式信息",
    example: "true",
    required: false,
  })
  includeLifestyle?: boolean;

  @ApiProperty({
    description: "是否包含体检记录",
    example: "true",
    required: false,
  })
  includePhysicalExam?: boolean;

  @ApiProperty({
    description: "是否包含检查项目",
    example: "true",
    required: false,
  })
  includeExam?: boolean;

  @ApiProperty({
    description: "是否包含问卷信息",
    example: "true",
    required: false,
  })
  includeSurvey?: boolean;

  @ApiProperty({
    description: "是否包含阳性小结信息",
    example: "true",
    required: false,
  })
  includeSummaries?: boolean;
}

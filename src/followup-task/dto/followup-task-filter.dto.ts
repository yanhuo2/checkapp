import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, IsDateString, IsNumber, IsInt, Min, IsArray, ValidateIf } from "class-validator";
import { Transform, Type } from "class-transformer";

/**
 * 随访任务筛选参数DTO
 */
export class FollowupTaskFilterDto {
  @ApiProperty({
    description: "开始时间",
    required: false,
    example: "2024-01-01T00:00:00.000Z",
  })
  @IsOptional()
  @IsDateString()
  startDateTime?: string;

  @ApiProperty({
    description: "结束时间",
    required: false,
    example: "2024-12-31T23:59:59.999Z",
  })
  @IsOptional()
  @IsDateString()
  endDateTime?: string;

  @ApiProperty({
    description: "任务状态",
    required: false,
    example: "pending",
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (Array.isArray(value)) return value;
    if (typeof value === 'string' && value.indexOf(',') >= 0) return value.split(',').map(v => v.trim()).filter(Boolean);
    return [String(value).trim()];
  })
  @IsArray()
  @IsString({ each: true })
  status?: string[];

  @ApiProperty({
    description: "任务类型ID",
    required: false,
    example: 1,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (Array.isArray(value)) return value.map(v => parseInt(v));
    if (typeof value === 'string' && value.indexOf(',') >= 0) return value.split(',').map(v => parseInt(v));
    return [parseInt(value)];
  })
  @IsArray()
  @IsNumber({}, { each: true })
  taskType?: number[];

  @ApiProperty({
    description: "客户姓名",
    required: false,
    example: "张三",
  })
  @IsOptional()
  @IsString()
  customerName?: string;

  @ApiProperty({
    description: "客户手机号",
    required: false,
    example: "13800138000",
  })
  @IsOptional()
  @IsString()
  customerPhone?: string;

  @ApiProperty({
    description: "健管师ID",
    required: false,
    example: 1,
  })
  @IsOptional()
  @Transform(({ value }) => (value ? parseInt(value) : undefined))
  @IsNumber()
  staffId?: number;

  @ApiProperty({
    description: "院区ID",
    required: false,
    example: 1,
  })
  @IsOptional()
  @Transform(({ value }) => (value ? parseInt(value) : undefined))
  @IsNumber()
  groupId?: number;

  @ApiProperty({
    description: "体检类型",
    required: false,
    example: "职业体检",
  })
  @IsOptional()
  @IsString()
  bizType?: string;

  @ApiProperty({
    description: "团检单位名称（模糊匹配）",
    required: false,
    example: "集团公司A",
  })
  @IsOptional()
  @IsString()
  groupName?: string;

  @ApiProperty({
    description: "体检类别",
    required: false,
    example: "入职体检",
  })
  @IsOptional()
  @IsString()
  subBizType?: string;

  @ApiProperty({
    description: "任务优先级",
    required: false,
    example: "high",
  })
  @IsOptional()
  @IsString()
  priority?: string;

  @ApiProperty({
    description: "联系方式",
    required: false,
    example: "phone",
  })
  @IsOptional()
  @IsString()
  contactMethod?: string;

  @ApiProperty({
    description: "AB类筛选",
    required: false,
    example: ["A", "B"],
  })
  @IsOptional()
  @ValidateIf((dto: FollowupTaskFilterDto) => typeof dto.abnormalClass === "string")
  @IsString()
  @ValidateIf((dto: FollowupTaskFilterDto) => Array.isArray(dto.abnormalClass))
  @IsArray()
  @IsString({ each: true })
  abnormalClass?: string | string[];

  @ApiProperty({
    description: "页码",
    required: false,
    default: 1,
    minimum: 1,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({
    description: "每页大小",
    required: false,
    default: 10,
    minimum: 1,
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageSize?: number = 10;
}

import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, IsDateString, IsNumber, IsArray, ValidateIf } from "class-validator";
import { Transform, Type } from "class-transformer";

/**
 * 随访任务统计筛选参数DTO
 */
export class FollowupTaskStatisticsDto {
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
    description: "团检单位名称（用于统计筛选，精确匹配）",
    required: false,
    example: "健康证",
  })
  @IsOptional()
  @IsString()
  groupName?: string;

  @ApiProperty({
    description: "体检类型",
    required: false,
    example: "职业体检",
  })
  @IsOptional()
  @IsString()
  bizType?: string;

  @ApiProperty({
    description: "体检类别",
    required: false,
    example: "入职体检",
  })
  @IsOptional()
  @IsString()
  subBizType?: string;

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
    description: "AB类筛选",
    required: false,
    example: ["A", "B"],
  })
  @IsOptional()
  @ValidateIf((dto: FollowupTaskStatisticsDto) => typeof dto.abnormalClass === "string")
  @IsString()
  @ValidateIf((dto: FollowupTaskStatisticsDto) => Array.isArray(dto.abnormalClass))
  @IsArray()
  @IsString({ each: true })
  abnormalClass?: string | string[];
}

/**
 * 分类统计数据DTO
 */
export class CategoryStatisticsDto {
  @ApiProperty({ description: "日期（YYYY-MM-DD格式）" })
  date: string;

  @ApiProperty({ description: "日期显示文本（如'2025年11月4日 周二'）" })
  dateDisplay: string;

  @ApiProperty({ description: "任务类型ID" })
  dictId: number;

  @ApiProperty({ description: "任务类型名称" })
  dictName: string;

  @ApiProperty({ description: "任务类型编码" })
  dictCode: string;

  @ApiProperty({ description: "任务类型分类" })
  dictCategory: string;

  @ApiProperty({ description: "任务类型图标", required: false })
  dictIcon?: string;

  @ApiProperty({ description: "任务类型颜色", required: false })
  dictColor?: string;

  @ApiProperty({ description: "排序顺序" })
  dictSortOrder: number;

  @ApiProperty({ description: "总任务数" })
  totalCount: number;

  @ApiProperty({ description: "已完成任务数" })
  completedCount: number;

  @ApiProperty({ description: "完成百分比" })
  completionPercentage: number;

  @ApiProperty({ description: "该日期开始时间（用于查询）" })
  startDateTime: string;

  @ApiProperty({ description: "该日期结束时间（用于查询）" })
  endDateTime: string;
}

/**
 * 统计结果DTO
 */
export class FollowupTaskStatisticsResultDto {
  @ApiProperty({ description: "分类统计数据", type: [CategoryStatisticsDto] })
  categories: CategoryStatisticsDto[];

  @ApiProperty({ description: "汇总信息" })
  summary: {
    totalCategories: number;
    totalTasks: number;
    totalCompleted: number;
  };
}

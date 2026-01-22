import { ApiProperty } from "@nestjs/swagger";
import {
  IsOptional,
  IsString,
  IsNumber,
  IsArray,
  IsDateString,
  IsBoolean,
} from "class-validator";

// 客户身份信息
export class CustomerIdentityDto {
  @ApiProperty({ description: "证件类型", example: "身份证" })
  @IsString()
  idType: string;

  @ApiProperty({ description: "证件号码", example: "110101199001011234" })
  @IsString()
  idNumber: string;
}

// 检查结果详情
export class ExamResultDto {
  @ApiProperty({ description: "检查结果ID", example: 1 })
  @IsNumber()
  id: number;

  @ApiProperty({ description: "指标名称", example: "血压" })
  @IsString()
  itemName: string;

  @ApiProperty({ description: "结果值", example: "120/80" })
  @IsString()
  textValue: string;

  @ApiProperty({ description: "诊断", example: "正常" })
  @IsString()
  diagnosis: string;

  @ApiProperty({ description: "单位", example: "mmHg", required: false })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiProperty({
    description: "参考范围",
    example: "90-140/60-90",
    required: false,
  })
  @IsOptional()
  @IsString()
  referenceRange?: string;

  @ApiProperty({
    description: "提示信息",
    example: "正常范围",
    required: false,
  })
  @IsOptional()
  @IsString()
  hint?: string;

  @ApiProperty({ description: "值标识", example: "N", required: false })
  @IsOptional()
  @IsString()
  valueFlag?: string;

  @ApiProperty({ description: "是否阳性", example: false })
  @IsBoolean()
  isPositive: boolean;

  @ApiProperty({ description: "排序", example: 1 })
  @IsNumber()
  sort: number;
}

// 检查信息
export class ExamDto {
  @ApiProperty({ description: "检查ID", example: 1 })
  @IsNumber()
  id: number;

  @ApiProperty({ description: "检查名称", example: "血常规" })
  @IsString()
  name: string;

  @ApiProperty({ description: "报告时间", example: "2023-01-01T10:00:00Z" })
  @IsDateString()
  reportDateTime: string;

  @ApiProperty({
    description: "审核时间",
    example: "2023-01-01T11:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsDateString()
  reviewDateTime?: string;

  @ApiProperty({ description: "检查结果列表", type: [ExamResultDto] })
  @IsArray()
  results: ExamResultDto[];
}

// 复查建议
export class RecheckDto {
  @ApiProperty({ description: "复查项目", example: "血压复查" })
  @IsString()
  item: string;

  @ApiProperty({ description: "复查时间", example: "3个月后" })
  @IsString()
  time: string;
}

// 小结信息
export class SummaryDto {
  @ApiProperty({ description: "小结ID", example: 1 })
  @IsNumber()
  id: number;

  @ApiProperty({ description: "诊断编码", example: "Z00.00" })
  @IsString()
  diagnosisCode: string;

  @ApiProperty({ description: "诊断名称", example: "一般健康检查" })
  @IsString()
  diagnosisName: string;

  @ApiProperty({ description: "是否重大阳性", example: false })
  @IsBoolean()
  isCritical: boolean;

  @ApiProperty({ description: "重点关注度", example: 1 })
  @IsNumber()
  level: number;

  @ApiProperty({ description: "小结建议", example: "注意休息" })
  @IsString()
  summaryAdvise: string;

  @ApiProperty({ description: "就诊建议", example: "如有不适及时就医" })
  @IsString()
  consultAdvise: string;

  @ApiProperty({ description: "复查建议", type: [RecheckDto] })
  @IsArray()
  rechecks: RecheckDto[];

  @ApiProperty({ description: "排序", example: 1 })
  @IsNumber()
  sort: number;
}

// 结论信息
export class ConclusionDto {
  @ApiProperty({ description: "结论ID", example: 1 })
  @IsNumber()
  id: number;

  @ApiProperty({ description: "结论内容", example: "体检结果正常" })
  @IsString()
  content: string;

  @ApiProperty({ description: "是否重大阳性", example: false })
  @IsBoolean()
  isCritical: boolean;

  @ApiProperty({ description: "重点关注度", example: 1 })
  @IsNumber()
  level: number;

  @ApiProperty({ description: "复查建议", type: [RecheckDto] })
  @IsArray()
  rechecks: RecheckDto[];

  @ApiProperty({ description: "排序", example: 1 })
  @IsNumber()
  sort: number;
}

// 报告信息
export class ReportDto {
  @ApiProperty({ description: "报告ID", example: 1 })
  @IsNumber()
  id: number;

  @ApiProperty({ description: "报告名称", example: "体检报告" })
  @IsString()
  name: string;

  @ApiProperty({
    description: "报告URL",
    example: "http://example.com/report.pdf",
  })
  @IsString()
  url: string;

  @ApiProperty({ description: "报告状态", example: "已完成" })
  @IsString()
  status: string;

  @ApiProperty({ description: "报告版本", example: "1.0" })
  @IsString()
  version: string;

  @ApiProperty({ description: "生成时间", example: "2023-01-01T12:00:00Z" })
  @IsDateString()
  generateTime: string;
}

// 订单详情响应
export class OrderDetailResponseDto {
  @ApiProperty({ description: "订单ID", example: 1 })
  @IsNumber()
  id: number;

  @ApiProperty({ description: "订单流水号", example: "C123456" })
  @IsString()
  code: string;

  @ApiProperty({
    description: "创建时间",
    example: "2023-01-01T08:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsDateString()
  createDateTime?: string;

  @ApiProperty({ description: "完成时间", example: "2023-01-01T18:00:00Z" })
  @IsDateString()
  completedDateTime: string;

  @ApiProperty({ description: "订单类型", example: "体检" })
  @IsString()
  orderType: string;

  @ApiProperty({ description: "检查组ID", example: "GROUP001" })
  @IsString()
  checkGroupId: string;

  @ApiProperty({ description: "检查组名称", example: "基础体检套餐" })
  @IsString()
  checkGroupName: string;

  @ApiProperty({ description: "套餐ID", example: "PKG001", required: false })
  @IsOptional()
  @IsString()
  pkgId?: string;

  @ApiProperty({ description: "套餐名称", example: "基础体检套餐" })
  @IsString()
  pkgName: string;

  @ApiProperty({ description: "订单金额", example: 500.0 })
  @IsNumber()
  cost: number;

  @ApiProperty({ description: "付款金额", example: 500.0 })
  @IsNumber()
  charge: number;

  @ApiProperty({ description: "是否VIP", example: false })
  @IsBoolean()
  isVIP: boolean;

  @ApiProperty({ description: "客户姓名", example: "张三" })
  @IsString()
  customerName: string;

  @ApiProperty({ description: "客户性别", example: "男" })
  @IsString()
  customerGender: string;

  @ApiProperty({ description: "客户生日", example: "1990-01-01" })
  @IsDateString()
  customerDob: string;

  @ApiProperty({ description: "客户身份信息", type: CustomerIdentityDto })
  customerIdentity: CustomerIdentityDto;

  @ApiProperty({ description: "联系人姓名", example: "李四" })
  @IsString()
  contactName: string;

  @ApiProperty({ description: "联系电话", example: "13800138000" })
  @IsString()
  contactPhone: string;

  @ApiProperty({ description: "联系地址", example: "北京市朝阳区" })
  @IsString()
  contactAddress: string;

  @ApiProperty({ description: "检查信息列表", type: [ExamDto] })
  @IsArray()
  exams: ExamDto[];

  @ApiProperty({ description: "小结信息列表", type: [SummaryDto] })
  @IsArray()
  summaries: SummaryDto[];

  @ApiProperty({ description: "结论信息列表", type: [ConclusionDto] })
  @IsArray()
  conclusions: ConclusionDto[];
}

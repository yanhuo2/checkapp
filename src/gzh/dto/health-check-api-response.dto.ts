import { ApiProperty } from "@nestjs/swagger";
import {
  IsNumber,
  IsString,
  IsArray,
  IsOptional,
  IsBoolean,
  IsDateString,
} from "class-validator";

/**
 * 报告列表项
 */
export class ReportItemDto {
  @ApiProperty({ description: "名称，报告的名称", example: "体检报告" })
  @IsString()
  name: string;

  @ApiProperty({ description: "状态，报告的状态", example: "已完成" })
  @IsString()
  status: string;

  @ApiProperty({ description: "版本，报告的版本", example: "1.0" })
  @IsString()
  version: string;

  @ApiProperty({
    description: "生成时间，报告的生成时间",
    example: "2023-01-01T12:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsString()
  generateDateTime?: string;
}

/**
 * 9.1 获取报告列表 - 响应
 */
export class ReportListResponseDto {
  @ApiProperty({ description: "报告列表", type: [ReportItemDto] })
  @IsArray()
  items: ReportItemDto[];

  @ApiProperty({ description: "总数量，符合条件的报告总数", example: 10 })
  @IsNumber()
  totalCount: number;
}

/**
 * 客户身份信息
 */
export class CustomerIdentityDto {
  @ApiProperty({ description: "证件类型，证件的类型", example: "身份证" })
  @IsString()
  idType: string;

  @ApiProperty({
    description: "证件号码，证件的号码",
    example: "110101199001011234",
  })
  @IsString()
  idNumber: string;
}

/**
 * 检查结果详情
 */
export class ExamResultDto {
  @ApiProperty({ description: "Id，结果的唯一标识", example: "1" })
  @IsString()
  id: string;

  @ApiProperty({ description: "指标名称，指标的名称", example: "血压" })
  @IsString()
  itemName: string;

  @ApiProperty({
    description: "结果值/所见（医技类），结果值或所见",
    example: "120/80",
  })
  @IsString()
  textValue: string;

  @ApiProperty({
    description: "诊断（医技类），诊断信息",
    example: "正常",
    required: false,
  })
  @IsOptional()
  @IsString()
  diagnosis?: string;

  @ApiProperty({
    description: "单位，结果的单位",
    example: "mmHg",
    required: false,
  })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiProperty({
    description: "参考范围，参考范围",
    example: "90-140/60-90",
    required: false,
  })
  @IsOptional()
  @IsString()
  refRange?: string;

  @ApiProperty({
    description: "提示，提示信息",
    example: "正常范围",
    required: false,
  })
  @IsOptional()
  @IsString()
  hint?: string;

  @ApiProperty({
    description: "值标识，值的标识",
    example: "N",
    required: false,
  })
  @IsOptional()
  @IsString()
  resultFlag?: string;

  @ApiProperty({ description: "是否阳性，是否为阳性", example: false })
  @IsBoolean()
  isRisk: boolean;

  @ApiProperty({ description: "排序，排序权重", example: 1 })
  @IsNumber()
  sort: number;

  @ApiProperty({ description: "数据类型，数据的类型", example: "string" })
  @IsString()
  itemDataType: string;
}

/**
 * 复查建议
 */
export class RecheckDto {
  @ApiProperty({
    description: "间隔月份，复查间隔的月份",
    example: 3,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  monthes?: number;

  @ApiProperty({
    description: "复查项目名称，复查项目的名称",
    example: "血压复查",
  })
  @IsString()
  unionName: string;
}

/**
 * 检查信息
 */
export class ExamDto {
  @ApiProperty({ description: "Id，检查的唯一标识", example: "1" })
  @IsString()
  id: string;

  @ApiProperty({
    description: "机构Id，机构的唯一标识",
    example: "TENANT001",
    required: false,
  })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty({ description: "订单Id，订单的唯一标识", example: "1" })
  @IsString()
  orderId: string;

  @ApiProperty({ description: "检查名称，检查的名称", example: "血常规" })
  @IsString()
  name: string;

  @ApiProperty({ description: "组套类别，组套的类别", example: "基础检查" })
  @IsString()
  unitType: string;

  @ApiProperty({ description: "组套id，组套的唯一标识", example: "UNION001" })
  @IsString()
  unionId: string;

  @ApiProperty({
    description: "报告时间，报告的生成时间",
    example: "2023-01-01T10:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsString()
  reportDateTime?: string;

  @ApiProperty({
    description: "审核时间，报告的审核时间",
    example: "2023-01-01T11:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsString()
  reviewDateTime?: string;

  @ApiProperty({ description: "是否有报告，是否已有报告", example: true })
  @IsBoolean()
  haveReport: boolean;

  @ApiProperty({ description: "检查结果列表", type: [ExamResultDto] })
  @IsArray()
  results: ExamResultDto[];
}

/**
 * 小结信息
 */
export class SummaryDto {
  @ApiProperty({ description: "Id，小结的唯一标识", example: "1" })
  @IsString()
  id: string;

  @ApiProperty({
    description: "诊断名称，诊断的名称",
    example: "一般健康检查",
  })
  @IsString()
  diagnosisName: string;

  @ApiProperty({
    description: "综合建议，综合建议",
    example: "注意休息",
    required: false,
  })
  @IsOptional()
  @IsString()
  summaryAdvise?: string;

  @ApiProperty({
    description: "就诊建议，就诊建议",
    example: "如有不适及时就医",
    required: false,
  })
  @IsOptional()
  @IsString()
  consultAdvise?: string;

  @ApiProperty({ description: "是否重大阳性，是否为重大阳性", example: false })
  @IsBoolean()
  isCritical: boolean;

  @ApiProperty({ description: "排序，排序权重", example: 1 })
  @IsNumber()
  sort: number;

  @ApiProperty({ description: "复查建议", type: [RecheckDto] })
  @IsArray()
  rechecks: RecheckDto[];

  @ApiProperty({ description: "重点关注度，关注度级别", example: 1 })
  @IsNumber()
  level: number;
}

/**
 * 结论信息
 */
export class ConclusionDto {
  @ApiProperty({ description: "Id，结论的唯一标识", example: "1" })
  @IsString()
  id: string;

  @ApiProperty({
    description: "总检结论名称，总检结论的名称",
    example: "体检结果正常",
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: "体检结论类型，体检结论的类型",
    example: "正常",
    required: false,
  })
  @IsOptional()
  @IsString()
  conclusionType?: string;

  @ApiProperty({
    description: "体检结论描述，体检结论的描述",
    example: "各项指标正常",
    required: false,
  })
  @IsOptional()
  @IsString()
  conclusionDesc?: string;

  @ApiProperty({ description: "复查建议", type: [RecheckDto] })
  @IsArray()
  rechecks: RecheckDto[];
}

/**
 * 9.3 获取订单详情 - 响应
 */
export class OrderDetailDto {
  @ApiProperty({ description: "订单ID，订单的唯一标识符", example: "1" })
  @IsString()
  id: string;

  @ApiProperty({
    description: "机构Id，机构的唯一标识",
    example: "TENANT001",
    required: false,
  })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty({ description: "订单流水号，订单的流水号", example: "C123456" })
  @IsString()
  code: string;

  @ApiProperty({
    description: "就诊卡号，患者的就诊卡号",
    example: "P123456",
    required: false,
  })
  @IsOptional()
  @IsString()
  patientId?: string;

  @ApiProperty({ description: "客户姓名，客户的姓名", example: "张三" })
  @IsString()
  customerName: string;

  @ApiProperty({ description: "客户性别，客户的性别", example: "男" })
  @IsString()
  customerGender: string;

  @ApiProperty({
    description: "客户生日，客户的生日",
    example: "1990-01-01",
    required: false,
  })
  @IsOptional()
  @IsString()
  customerDob?: string;

  @ApiProperty({ description: "客户身份信息", type: CustomerIdentityDto })
  customerIdentity: CustomerIdentityDto;

  @ApiProperty({
    description: "联系人姓名，联系人的姓名",
    example: "李四",
    required: false,
  })
  @IsOptional()
  @IsString()
  contactName?: string;

  @ApiProperty({
    description: "联系电话，联系人的电话",
    example: "13800138000",
    required: false,
  })
  @IsOptional()
  @IsString()
  contactPhone?: string;

  @ApiProperty({
    description: "联系地址，联系人的地址",
    example: "北京市朝阳区",
    required: false,
  })
  @IsOptional()
  @IsString()
  contactAddress?: string;

  @ApiProperty({ description: "是否VIP，是否为VIP客户", example: false })
  @IsBoolean()
  isVIP: boolean;

  @ApiProperty({
    description: "订单类型：个检、团检，订单的类型",
    example: "个检",
  })
  @IsString()
  orderType: string;

  @ApiProperty({
    description: "团检计划Id，团检计划的唯一标识",
    example: "GROUP001",
    required: false,
  })
  @IsOptional()
  @IsString()
  checkGroupId?: string;

  @ApiProperty({
    description: "团检计划名称，团检计划的名称",
    example: "2023年度体检",
    required: false,
  })
  @IsOptional()
  @IsString()
  checkGroupName?: string;

  @ApiProperty({
    description: "单位Id，单位的唯一标识",
    example: "COMPANY001",
    required: false,
  })
  @IsOptional()
  @IsString()
  companyId?: string;

  @ApiProperty({
    description: "单位名称，单位的名称",
    example: "某某公司",
    required: false,
  })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiProperty({
    description: "部门名称，部门的名称",
    example: "技术部",
    required: false,
  })
  @IsOptional()
  @IsString()
  deptName?: string;

  @ApiProperty({
    description: "套餐Id，套餐的唯一标识",
    example: "PKG001",
    required: false,
  })
  @IsOptional()
  @IsString()
  pkgId?: string;

  @ApiProperty({
    description: "套餐名称，套餐的名称",
    example: "基础体检套餐",
    required: false,
  })
  @IsOptional()
  @IsString()
  pkgName?: string;

  @ApiProperty({
    description: "订单金额，订单的金额",
    example: 500.0,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  cost?: number;

  @ApiProperty({
    description: "付款金额，订单的付款金额",
    example: 500.0,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  charge?: number;

  @ApiProperty({
    description: "创建时间，订单的创建时间",
    example: "2023-01-01T08:00:00Z",
  })
  @IsString()
  createDateTime: string;

  @ApiProperty({
    description: "登记时间，订单的登记时间",
    example: "2023-01-01T09:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsString()
  regDateTime?: string;

  @ApiProperty({
    description: "到检时间，订单的到检时间",
    example: "2023-01-01T10:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsString()
  checkDateTime?: string;

  @ApiProperty({
    description: "完成时间，订单的完成时间",
    example: "2023-01-01T18:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsString()
  completedDateTime?: string;

  @ApiProperty({
    description: "异常数量，阳性分科小结的数量",
    example: 0,
  })
  @IsNumber()
  abnormalCount: number;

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

/**
 * 订单列表项
 */
export class OrderListItemDto {
  @ApiProperty({ description: "订单ID，订单的唯一标识符", example: "1" })
  @IsString()
  id: string;

  @ApiProperty({
    description: "机构Id，机构的唯一标识",
    example: "TENANT001",
    required: false,
  })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty({ description: "订单流水号，订单的流水号", example: "C123456" })
  @IsString()
  code: string;

  @ApiProperty({
    description: "就诊卡号，患者的就诊卡号",
    example: "P123456",
    required: false,
  })
  @IsOptional()
  @IsString()
  patientId?: string;

  @ApiProperty({ description: "客户姓名，客户的姓名", example: "张三" })
  @IsString()
  customerName: string;

  @ApiProperty({ description: "客户性别，客户的性别", example: "男" })
  @IsString()
  customerGender: string;

  @ApiProperty({
    description: "客户生日，客户的生日",
    example: "1990-01-01",
    required: false,
  })
  @IsOptional()
  @IsString()
  customerDob?: string;

  @ApiProperty({ description: "客户身份信息", type: CustomerIdentityDto })
  customerIdentity: CustomerIdentityDto;

  @ApiProperty({
    description: "联系人姓名，联系人的姓名",
    example: "李四",
    required: false,
  })
  @IsOptional()
  @IsString()
  contactName?: string;

  @ApiProperty({
    description: "联系电话，联系人的电话",
    example: "13800138000",
    required: false,
  })
  @IsOptional()
  @IsString()
  contactPhone?: string;

  @ApiProperty({
    description: "联系地址，联系人的地址",
    example: "北京市朝阳区",
    required: false,
  })
  @IsOptional()
  @IsString()
  contactAddress?: string;

  @ApiProperty({ description: "是否VIP，是否为VIP客户", example: false })
  @IsBoolean()
  isVIP: boolean;

  @ApiProperty({
    description: "订单类型：个检、团检，订单的类型",
    example: "个检",
  })
  @IsString()
  orderType: string;

  @ApiProperty({
    description: "团检计划Id，团检计划的唯一标识",
    example: "GROUP001",
    required: false,
  })
  @IsOptional()
  @IsString()
  checkGroupId?: string;

  @ApiProperty({
    description: "团检计划名称，团检计划的名称",
    example: "2023年度体检",
    required: false,
  })
  @IsOptional()
  @IsString()
  checkGroupName?: string;

  @ApiProperty({
    description: "单位Id，单位的唯一标识",
    example: "COMPANY001",
    required: false,
  })
  @IsOptional()
  @IsString()
  companyId?: string;

  @ApiProperty({
    description: "单位名称，单位的名称",
    example: "某某公司",
    required: false,
  })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiProperty({
    description: "部门名称，部门的名称",
    example: "技术部",
    required: false,
  })
  @IsOptional()
  @IsString()
  deptName?: string;

  @ApiProperty({
    description: "套餐Id，套餐的唯一标识",
    example: "PKG001",
    required: false,
  })
  @IsOptional()
  @IsString()
  pkgId?: string;

  @ApiProperty({
    description: "套餐名称，套餐的名称",
    example: "基础体检套餐",
    required: false,
  })
  @IsOptional()
  @IsString()
  pkgName?: string;

  @ApiProperty({
    description: "订单金额，订单的金额",
    example: 500.0,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  cost?: number;

  @ApiProperty({
    description: "付款金额，订单的付款金额",
    example: 500.0,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  charge?: number;

  @ApiProperty({
    description: "创建时间，订单的创建时间",
    example: "2023-01-01T08:00:00Z",
  })
  @IsString()
  createDateTime: string;

  @ApiProperty({
    description: "登记时间，订单的登记时间",
    example: "2023-01-01T09:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsString()
  regDateTime?: string;

  @ApiProperty({
    description: "到检时间，订单的到检时间",
    example: "2023-01-01T10:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsString()
  checkDateTime?: string;

  @ApiProperty({
    description: "完成时间，订单的完成时间",
    example: "2023-01-01T18:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsString()
  completedDateTime?: string;

  @ApiProperty({
    description: "异常数量，阳性分科小结的数量",
    example: 0,
  })
  @IsNumber()
  abnormalCount: number;
}

/**
 * 9.4 获取订单列表 - 响应
 */
export class OrderListResponseDto {
  @ApiProperty({ description: "订单列表", type: [OrderListItemDto] })
  @IsArray()
  items: OrderListItemDto[];

  @ApiProperty({ description: "总数量，符合条件的订单总数", example: 100 })
  @IsNumber()
  totalCount: number;
}

/**
 * 9.7 查询检查历史记录 - 响应
 */
export class ExamHistoryResponseDto {
  @ApiProperty({ description: "检查历史列表", type: [ExamDto] })
  @IsArray()
  items: ExamDto[];
}

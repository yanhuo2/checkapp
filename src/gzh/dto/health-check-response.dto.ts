import { ApiProperty } from "@nestjs/swagger";
import {
  IsNumber,
  IsString,
  IsArray,
  IsOptional,
  IsBoolean,
} from "class-validator";
import {
  OrderDetailResponseDto,
  ReportDto,
  ExamDto,
} from "./health-check-report.dto";

// 通用响应基类
export class BaseResponseDto<T> {
  @ApiProperty({ description: "状态码", example: 200 })
  @IsNumber()
  code: number;

  @ApiProperty({ description: "响应消息", example: "success" })
  @IsString()
  message: string;

  @ApiProperty({ description: "响应数据" })
  data: T;

  @ApiProperty({ description: "时间戳", example: 1640995200000 })
  @IsNumber()
  timestamp: number;
}

// 分页信息
export class PaginationDto {
  @ApiProperty({ description: "当前页码", example: 1 })
  @IsNumber()
  page: number;

  @ApiProperty({ description: "每页数量", example: 10 })
  @IsNumber()
  pageSize: number;

  @ApiProperty({ description: "总记录数", example: 100 })
  @IsNumber()
  totalCount: number;

  @ApiProperty({ description: "总页数", example: 10 })
  @IsNumber()
  totalPages: number;
}

// 分页响应数据
export class PagedDataDto<T> {
  @ApiProperty({ description: "数据列表" })
  @IsArray()
  list: T[];

  @ApiProperty({ description: "分页信息", type: PaginationDto })
  pagination: PaginationDto;
}

// 获取报告列表响应
export class GetReportsResponseDto extends BaseResponseDto<{
  reports: ReportDto[];
  totalCount: number;
}> {
  @ApiProperty({
    description: "响应数据",
    example: {
      reports: [
        {
          id: 1,
          name: "体检报告.pdf",
          url: "http://example.com/report.pdf",
          status: "已完成",
          version: "1.0",
          generateTime: "2023-01-01T12:00:00Z",
        },
      ],
      totalCount: 1,
    },
  })
  data: {
    reports: ReportDto[];
    totalCount: number;
  };
}

// 下载报告响应（文件流）
export class DownloadReportResponseDto {
  @ApiProperty({ description: "文件流", type: "string", format: "binary" })
  file: Buffer;

  @ApiProperty({ description: "文件名", example: "体检报告.pdf" })
  filename: string;

  @ApiProperty({ description: "内容类型", example: "application/pdf" })
  contentType: string;
}

// 获取订单详情响应
export class GetOrderDetailResponseDto extends BaseResponseDto<OrderDetailResponseDto> {
  @ApiProperty({ description: "订单详情数据", type: OrderDetailResponseDto })
  data: OrderDetailResponseDto;
}

// 订单列表项（简化版订单信息）
export class OrderListItemDto {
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
  @IsString()
  createDateTime?: string;

  @ApiProperty({ description: "完成时间", example: "2023-01-01T18:00:00Z" })
  @IsString()
  completedDateTime: string;

  @ApiProperty({ description: "订单类型", example: "体检" })
  @IsString()
  orderType: string;

  @ApiProperty({ description: "检查组名称", example: "基础体检套餐" })
  @IsString()
  checkGroupName: string;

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
  @IsNumber()
  isVIP: boolean;

  @ApiProperty({ description: "客户姓名", example: "张三" })
  @IsString()
  customerName: string;

  @ApiProperty({ description: "客户性别", example: "男" })
  @IsString()
  customerGender: string;
}

// 获取订单列表响应
export class GetOrderListResponseDto extends BaseResponseDto<
  PagedDataDto<OrderListItemDto>
> {
  @ApiProperty({ description: "订单列表数据", type: PagedDataDto })
  data: PagedDataDto<OrderListItemDto>;
}

// 获取检查单详情响应
export class GetExamDetailResponseDto extends BaseResponseDto<ExamDto> {
  @ApiProperty({ description: "检查单详情数据", type: ExamDto })
  data: ExamDto;
}

// 下载检查单响应（文件流）
export class DownloadExamResponseDto {
  @ApiProperty({ description: "文件流", type: "string", format: "binary" })
  file: Buffer;

  @ApiProperty({ description: "文件名", example: "血常规检查单.pdf" })
  filename: string;

  @ApiProperty({ description: "内容类型", example: "application/pdf" })
  contentType: string;
}

// 检查历史记录项
export class ExamHistoryItemDto {
  @ApiProperty({ description: "检查ID", example: 1 })
  @IsNumber()
  id: number;

  @ApiProperty({ description: "检查名称", example: "血常规" })
  @IsString()
  name: string;

  @ApiProperty({ description: "检查时间", example: "2023-01-01T10:00:00Z" })
  @IsString()
  examDateTime: string;

  @ApiProperty({ description: "报告时间", example: "2023-01-01T10:00:00Z" })
  @IsString()
  reportDateTime: string;

  @ApiProperty({
    description: "审核时间",
    example: "2023-01-01T11:00:00Z",
    required: false,
  })
  @IsOptional()
  @IsString()
  reviewDateTime?: string;

  @ApiProperty({
    description: "组套类别",
    example: "基础检查",
    required: false,
  })
  @IsOptional()
  @IsString()
  unitType?: string;

  @ApiProperty({ description: "组套ID", example: "UNION001", required: false })
  @IsOptional()
  @IsString()
  unionId?: string;

  @ApiProperty({ description: "是否有报告", example: true })
  @IsNumber()
  haveReport: boolean;
}

// 查询检查历史记录响应
export class GetExamHistoryResponseDto extends BaseResponseDto<{
  exams: ExamHistoryItemDto[];
  totalCount: number;
}> {
  @ApiProperty({
    description: "检查历史数据",
    example: {
      exams: [
        {
          id: 1,
          name: "血常规",
          examDateTime: "2023-01-01T10:00:00Z",
          reportDateTime: "2023-01-01T10:00:00Z",
          reviewDateTime: "2023-01-01T11:00:00Z",
          unitType: "基础检查",
          unionId: "UNION001",
          haveReport: true,
        },
      ],
      totalCount: 1,
    },
  })
  data: {
    exams: ExamHistoryItemDto[];
    totalCount: number;
  };
}

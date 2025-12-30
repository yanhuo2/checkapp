import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  Res,
  HttpStatus,
  ParseIntPipe,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from "@nestjs/swagger";
import { Response } from "express";
import { HealthCheckService } from "./health-check.service";
import {
  GetReportsRequestDto,
  DownloadReportRequestDto,
  GetOrderDetailRequestDto,
  GetOrderListRequestDto,
  GetExamDetailRequestDto,
  DownloadExamRequestDto,
  GetExamHistoryRequestDto,
  TimePeriodType,
} from "./dto/health-check-request.dto";
import {
  ReportListResponseDto,
  OrderDetailDto,
  OrderListResponseDto,
  ExamDto,
  ExamHistoryResponseDto,
} from "./dto/health-check-api-response.dto";

@ApiTags("公众号体检报告接口")
@Controller("api/report/health-check")
export class HealthCheckController {
  constructor(private readonly healthCheckService: HealthCheckService) {
    console.log("HealthCheckController initialized");
  }

  @Post("test")
  async test(@Body() body: any): Promise<any> {
    console.log("=== Test endpoint called ===");
    console.log("Body:", JSON.stringify(body));
    console.log("=== Test endpoint executing ===");
    return {
      success: true,
      receivedBody: body,
      message: "如果你看到这个消息，说明接口没有被拦截",
      timestamp: new Date().toISOString(),
    };
  }

  @Post("report/list")
  @ApiOperation({ summary: "获取报告列表" })
  @ApiResponse({
    status: 200,
    description: "成功",
    type: ReportListResponseDto,
  })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false,
      skipMissingProperties: true,
    })
  )
  async getReports(
    @Body() body: GetReportsRequestDto
  ): Promise<ReportListResponseDto> {
    return await this.healthCheckService.getReports(Number(body.orderId));
  }

  @Get("report/download")
  @ApiOperation({
    summary: "下载报告",
    description: "根据订单ID和报告名称下载报告文件",
  })
  @ApiQuery({ name: "orderId", description: "订单ID", type: Number })
  @ApiQuery({ name: "name", description: "报告名称", type: String })
  @ApiResponse({
    status: 200,
    description: "下载报告成功",
    content: {
      "application/pdf": {
        schema: {
          type: "string",
          format: "binary",
        },
      },
    },
  })
  async downloadReport(
    @Query("orderId", ParseIntPipe) orderId: number,
    @Query("name") name: string,
    @Res() res: Response
  ): Promise<void> {
    const { file, filename, contentType } =
      await this.healthCheckService.downloadReport(orderId, name);

    res.setHeader("Content-Type", contentType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(filename)}"`
    );
    res.send(file);
  }

  @Get("order/get")
  @ApiOperation({
    summary: "获取订单详情",
    description: "根据订单ID获取订单的详细信息",
  })
  @ApiQuery({ name: "id", description: "订单ID", type: Number })
  @ApiResponse({
    status: 200,
    description: "获取订单详情成功",
    type: OrderDetailDto,
  })
  async getOrderDetail(
    @Query("id", ParseIntPipe) id: number
  ): Promise<OrderDetailDto> {
    return await this.healthCheckService.getOrderDetail(id);
  }

  @Post("order/list")
  @ApiOperation({ summary: "获取订单列表" })
  @ApiResponse({
    status: 200,
    description: "成功",
    type: OrderListResponseDto,
  })
  async getOrderList(
    @Body() query: GetOrderListRequestDto
  ): Promise<OrderListResponseDto> {
    try {
      console.log("=== Controller received query ===");
      console.log("Raw query:", JSON.stringify(query, null, 2));
      console.log("timePeriodType value:", query.timePeriodType);
      console.log("timePeriodType type:", typeof query.timePeriodType);
      return await this.healthCheckService.getOrderList(query);
    } catch (error) {
      console.error("Error in getOrderList:", error);
      throw error;
    }
  }

  @Get("exam/get")
  @ApiOperation({
    summary: "获取检查单详情",
    description: "根据检查单ID获取检查单的详细信息",
  })
  @ApiQuery({ name: "id", description: "检查单ID", type: Number })
  @ApiResponse({
    status: 200,
    description: "获取检查单详情成功",
    type: ExamDto,
  })
  async getExamDetail(@Query("id", ParseIntPipe) id: number): Promise<ExamDto> {
    return await this.healthCheckService.getExamDetail(id);
  }

  @Get("exam/download-report")
  @ApiOperation({ summary: "下载检查单报告" })
  @ApiQuery({ name: "id", description: "检查单ID", type: Number })
  @ApiResponse({
    status: 200,
    description: "成功",
    content: {
      "application/pdf": {
        schema: {
          type: "string",
          format: "binary",
        },
      },
    },
  })
  async downloadExam(
    @Query("id", ParseIntPipe) id: number,
    @Res() res: Response
  ): Promise<void> {
    const { file, filename, contentType } =
      await this.healthCheckService.downloadExam(id);

    res.setHeader("Content-Type", contentType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(filename)}"`
    );
    res.send(file);
  }

  @Post("exam/history")
  @ApiOperation({ summary: "查询检查历史记录" })
  @ApiResponse({
    status: 200,
    description: "成功",
    type: ExamHistoryResponseDto,
  })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false,
      skipMissingProperties: true,
    })
  )
  async getExamHistory(
    @Body() query: GetExamHistoryRequestDto
  ): Promise<ExamHistoryResponseDto> {
    return await this.healthCheckService.getExamHistory(query);
  }
}

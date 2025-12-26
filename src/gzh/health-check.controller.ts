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
  GetReportsResponseDto,
  GetOrderDetailResponseDto,
  GetOrderListResponseDto,
  GetExamDetailResponseDto,
  GetExamHistoryResponseDto,
  DownloadExamResponseDto,
} from "./dto/health-check-response.dto";

@ApiTags("公众号体检报告接口")
@Controller("api/report/health-check")
export class HealthCheckController {
  constructor(private readonly healthCheckService: HealthCheckService) {
    console.log("HealthCheckController initialized");
  }

  @Post("test")
  async test(@Body() body: any): Promise<any> {
    console.log("Test endpoint called with body:", JSON.stringify(body));
    return { success: true, receivedBody: body };
  }

  @Post("report/list")
  @ApiOperation({ summary: "获取报告列表" })
  @ApiResponse({
    status: 200,
    description: "成功",
    type: GetReportsResponseDto,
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
    @Body() body: { orderId: string }
  ): Promise<GetReportsResponseDto> {
    const result = await this.healthCheckService.getReports(
      Number(body.orderId)
    );
    return {
      code: 200,
      message: "success",
      data: result,
      timestamp: Date.now(),
    };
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
    type: GetOrderDetailResponseDto,
  })
  async getOrderDetail(
    @Query("id", ParseIntPipe) id: number
  ): Promise<GetOrderDetailResponseDto> {
    const data = await this.healthCheckService.getOrderDetail(id);
    return {
      code: 200,
      message: "success",
      data,
      timestamp: Date.now(),
    };
  }

  @Post("order/list")
  @ApiOperation({ summary: "获取订单列表" })
  @ApiResponse({
    status: 200,
    description: "成功",
    type: GetOrderListResponseDto,
  })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false,
      skipMissingProperties: true,
    })
  )
  async getOrderList(@Body() query: any): Promise<GetOrderListResponseDto> {
    try {
      console.log("Received query:", JSON.stringify(query));
      const data = await this.healthCheckService.getOrderList(query);
      return {
        code: 200,
        message: "success",
        data,
        timestamp: Date.now(),
      };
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
    type: GetExamDetailResponseDto,
  })
  async getExamDetail(
    @Query("id", ParseIntPipe) id: number
  ): Promise<GetExamDetailResponseDto> {
    const data = await this.healthCheckService.getExamDetail(id);
    return {
      code: 200,
      message: "success",
      data,
      timestamp: Date.now(),
    };
  }

  @Get("exam/download-report")
  @ApiOperation({ summary: "下载检查单报告" })
  @ApiResponse({
    status: 200,
    description: "成功",
    type: DownloadExamResponseDto,
  })
  async downloadExam(
    @Query("id") id: number,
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
    schema: {
      type: "object",
      properties: {
        code: { type: "number", example: 200 },
        message: { type: "string", example: "success" },
        data: {
          type: "object",
          properties: {
            items: {
              type: "array",
              items: { $ref: "#/components/schemas/ExamHistoryItemDto" },
            },
            totalCount: { type: "number", example: 10 },
          },
        },
        timestamp: { type: "number", example: 1640995200000 },
      },
    },
  })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false,
      skipMissingProperties: true,
    })
  )
  async getExamHistory(@Body() query: GetExamHistoryRequestDto): Promise<any> {
    const result = await this.healthCheckService.getExamHistory(query);
    return {
      code: 200,
      message: "success",
      data: {
        items: result.exams,
        totalCount: result.totalCount,
      },
      timestamp: Date.now(),
    };
  }
}

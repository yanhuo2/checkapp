import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  HttpException,
  HttpStatus,
  Query,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from "@nestjs/swagger";
import { InjectQueue } from "@nestjs/bullmq";
import { Queue } from "bullmq";
import { OrderService } from "./order.service";
import { Order } from "./entities/order.entity";
import { PaginationDto, PaginatedResponseDto } from "./dto/pagination.dto";
import { TimeRangeQueryDto } from "./dto/time-range-query.dto";
import { QUEUE_NAMES } from "../common/queue/queue.constants";
import { HealthRecordProcessJob } from "./processors/health-record.processor";

@ApiTags("order")
@Controller("api/orders")
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    @InjectQueue(QUEUE_NAMES.HEALTH_RECORD_PROCESSING)
    private readonly healthRecordQueue: Queue<HealthRecordProcessJob>
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new order" })
  @ApiBody({
    description: "Order object to create",
    type: Order,
    examples: {
      "Example 1": {
        value: { customerId: 1, productId: 1, quantity: 2, totalAmount: 100.0 },
      },
      "Example 2": {
        value: { customerId: 2, productId: 2, quantity: 1, totalAmount: 50.0 },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: "Order created successfully",
    type: Order,
  })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async create(@Body() order: Partial<Order>): Promise<Order> {
    try {
      return this.orderService.create(order);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: "Retrieve all orders or orders by customer ID" })
  @ApiResponse({
    status: 200,
    description: "Return an array of orders",
    type: [Order],
  })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async findAll(@Query('customerId') customerId?: string): Promise<Order[]> {
    try {
      if (customerId) {
        return this.orderService.findByCustomerId(customerId);
      }
      return this.orderService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get("past-day")
  @ApiOperation({ summary: "Get orders by date range with pagination" })
  @ApiResponse({
    status: 200,
    description: "Return paginated orders for date range",
  })
  async getOrdersByDate(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
    @Query("moduleId") moduleId?: string,
    @Query("doctorId") doctorId?: string,
    @Query("customerName") customerName?: string,
    @Query("customerPhone") customerPhone?: string,
    @Query("orderType") orderType?: string,
    @Query("groupName") groupName?: string,
    @Query("diagnosisName") diagnosisName?: string,
    @Query("gender") gender?: string,
    @Query("minAge") minAge?: string,
    @Query("maxAge") maxAge?: string,
    @Query("hospitalName") hospitalName?: string,
    @Query("followupStatus") followupStatus?: string,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 10
  ): Promise<PaginatedResponseDto<Order>> {
    try {
      console.log("Getting orders with filters:", {
        startDate,
        endDate,
        moduleId,
        doctorId,
        customerName,
        customerPhone,
        orderType,
        groupName,
        diagnosisName,
        gender,
        minAge,
        maxAge,
        hospitalName,
        page,
        limit,
      });

      // 如果未提供结束日期参数，使用当天日期
      if (!endDate) {
        const today = new Date();
        endDate = today.toISOString().split("T")[0];
      }

      // 注意：startDate可以为空，表示不限制起始日期

      return this.orderService.getOrdersByDate(
        startDate,
        endDate,
        moduleId,
        doctorId,
        customerName,
        customerPhone,
        orderType,
        groupName,
        diagnosisName,
        gender,
        minAge,
        maxAge,
        hospitalName,
        followupStatus,
        page,
        limit
      );
    } catch (error) {
      console.error("Error getting orders by date:", error);
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get("dates-with-orders")
  @ApiOperation({ summary: "Get all dates that have orders" })
  @ApiResponse({ status: 200, description: "Return an array of dates" })
  async getDatesWithOrders(): Promise<string[]> {
    try {
      return this.orderService.getDatesWithOrders();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get("diagnosis-names")
  @ApiOperation({ summary: "Get all unique diagnosis names" })
  @ApiResponse({
    status: 200,
    description: "Return an array of diagnosis names",
  })
  async getDiagnosisNames(): Promise<string[]> {
    try {
      return this.orderService.getDiagnosisNames();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get("hospitals")
  @ApiOperation({ summary: "Get all distinct hospitals from orders" })
  @ApiResponse({
    status: 200,
    description: "Return an array of hospital names",
  })
  async getHospitals(): Promise<string[]> {
    try {
      return this.orderService.getHospitals();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get("order-types")
  @ApiOperation({ summary: "Get all distinct order types" })
  @ApiResponse({ status: 200, description: "Return an array of order types" })
  async getOrderTypes(): Promise<string[]> {
    try {
      return this.orderService.getOrderTypes();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(":id")
  @ApiOperation({ summary: "Retrieve an order by ID" })
  @ApiParam({
    name: "id",
    description: "ID of the order to retrieve",
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: "Return a single order",
    type: Order,
  })
  @ApiResponse({ status: 404, description: "Order not found" })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async findOne(@Param("id") id: string): Promise<Order[]> {
    try {
      const orders = await this.orderService.getOrdersByID(id);
      if (!orders || orders.length === 0) {
        throw new HttpException("Order not found", HttpStatus.NOT_FOUND);
      }

      // 确保数据字段始终有值并添加必要的方法
      return orders.map((order) => ({
        ...order,
        data_source_name: order.data_source_name || "-",
        summaries: order.summaries || [], // 确保summaries数组始终存在
        updateOrderIdAfterLoad: function () {
          // 实现必要的方法
          if (this.ID) {
            this.orderId = this.ID.toString();
          }
        },
      }));
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(":id")
  @ApiOperation({ summary: "Update an order by ID" })
  @ApiParam({
    name: "id",
    description: "ID of the order to update",
    required: true,
    example: 1,
  })
  @ApiBody({
    description: "Order object to update",
    type: Order,
    examples: {
      "Example 1": {
        value: { customerId: 1, productId: 1, quantity: 3, totalAmount: 150.0 },
      },
      "Example 2": {
        value: { customerId: 2, productId: 2, quantity: 2, totalAmount: 100.0 },
      },
    },
  })
  @ApiResponse({ status: 200, description: "Order updated successfully" })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async update(
    @Param("id") id: string,
    @Body() order: Partial<Order>
  ): Promise<Order> {
    try {
      return this.orderService.update(+id, order);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete an order by ID" })
  @ApiParam({
    name: "id",
    description: "ID of the order to delete",
    required: true,
    example: 1,
  })
  @ApiResponse({ status: 200, description: "Order deleted successfully" })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async remove(@Param("id") id: string): Promise<void> {
    try {
      await this.orderService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post("cancel-assignment")
  @ApiOperation({ summary: "取消订单的管理模块和医生分配" })
  @ApiBody({
    description: "要取消分配的订单ID列表",
    schema: {
      type: "object",
      properties: {
        orderIds: {
          type: "array",
          items: { type: "string" },
          description: "订单ID列表",
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: "取消分配成功" })
  @ApiResponse({ status: 400, description: "请求参数错误" })
  @ApiResponse({ status: 500, description: "服务器错误" })
  async cancelAssignment(@Body() body: { orderIds: string[] }): Promise<void> {
    try {
      if (
        !body.orderIds ||
        !Array.isArray(body.orderIds) ||
        body.orderIds.length === 0
      ) {
        throw new HttpException("无效的订单ID列表", HttpStatus.BAD_REQUEST);
      }
      await this.orderService.cancelAssignment(body.orderIds);
    } catch (error) {
      throw new HttpException(
        error.message || "取消分配失败",
        error.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get("report/:id")
  @ApiOperation({ summary: "获取订单报告URL" })
  @ApiParam({ name: "id", description: "订单ID", required: true })
  @ApiResponse({ status: 200, description: "成功获取报告URL" })
  @ApiResponse({ status: 404, description: "报告不存在" })
  @ApiResponse({ status: 500, description: "服务器错误" })
  async getReportUrl(@Param("id") id: string): Promise<any> {
    try {
      // 首先获取订单的hospital_id、system_id和api_id，只匹配ID
      const orderQuery = `
        SELECT ID, ID as OrderID, hospital_id, system_id, api_id
        FROM Orders
        WHERE ID = ?
      `;

      const orderInfo = await this.orderService.executeQuery(orderQuery, [id]);

      if (!orderInfo || orderInfo.length === 0) {
        // 如果没有找到订单记录，再尝试查询Order_Review表
        const orderReviewQuery = `
          SELECT OrderID, ReviewID
          FROM Order_Review
          WHERE OrderID = ?
        `;

        const orderReviewInfo = await this.orderService.executeQuery(
          orderReviewQuery,
          [id]
        );

        if (!orderReviewInfo || orderReviewInfo.length === 0) {
          throw new HttpException(`订单不存在: ${id}`, HttpStatus.NOT_FOUND);
        }

        // 使用Order_Review表中的信息
        const orderReview = orderReviewInfo[0];
        console.log("Order_Review info:", orderReview);

        // 获取报告URL
        const query = `
          SELECT ID, ReviewID, ReportURL 
          FROM Review
          WHERE ID = ?
        `;

        const result = await this.orderService.executeQuery(query, [
          orderReview.ReviewID,
        ]);

        if (!result || result.length === 0 || !result[0].ReportURL) {
          throw new HttpException(
            `报告不存在: OrderID=${id}, ReviewID=${orderReview.ReviewID}`,
            HttpStatus.NOT_FOUND
          );
        }

        const reportUrl = result[0].ReportURL;

        // 添加调试日志，帮助排查问题
        console.log(`订单ID: ${id} 的报告URL:`, reportUrl);

        return { reportUrl };
      }

      const order = orderInfo[0];
      console.log("Order info:", order);

      // 简化查询，只通过OrderID查询，不附加其他条件
      const query = `
        SELECT DISTINCT or_r.OrderID, rev.ReportURL 
        FROM Order_Review or_r
        JOIN Review rev ON or_r.ReviewID = rev.ID
        WHERE or_r.OrderID = ?
      `;

      const result = await this.orderService.executeQuery(query, [order.ID]);

      if (!result || result.length === 0 || !result[0].ReportURL) {
        // 如果没有找到报告，尝试直接从Review表查询
        const directQuery = `
          SELECT ID, ReportURL 
          FROM Review
          WHERE OrderID = ?
        `;

        const directResult = await this.orderService.executeQuery(directQuery, [
          order.ID,
        ]);

        if (
          !directResult ||
          directResult.length === 0 ||
          !directResult[0].ReportURL
        ) {
          throw new HttpException(
            `订单 ${id} 没有关联的报告`,
            HttpStatus.NOT_FOUND
          );
        }

        const reportUrl = directResult[0].ReportURL;
        console.log(`订单ID: ${id} 的报告URL (直接查询):`, reportUrl);
        return { reportUrl };
      }

      const reportUrl = result[0].ReportURL;

      // 添加调试日志，帮助排查问题
      console.log(`订单ID: ${id} 的报告URL:`, reportUrl);

      return { reportUrl };
    } catch (error) {
      console.error("Error getting report URL:", error);
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get("by-uuid/:uuid")
  @ApiOperation({ summary: "通过UUID获取订单ID" })
  @ApiParam({ name: "uuid", description: "订单UUID", required: true })
  async getOrderByUUID(@Param("uuid") uuid: string) {
    try {
      const orderData = await this.orderService.getOrderByUUID(uuid);

      return {
        code: 200,
        message: "获取订单信息成功",
        data: orderData,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || "获取订单信息失败",
        data: null,
      };
    }
  }

  @Get("by-customer/:customerId")
  async getOrdersByCustomerId(@Param("customerId") customerId: string) {
    try {
      const orders = await this.orderService.findByCustomerId(customerId);
      return {
        code: 200,
        message: "获取订单信息成功",
        data: orders,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || "获取订单信息失败",
        data: null,
      };
    }
  }

  @Get("latest-by-customer/:customerId")
  @ApiOperation({ summary: "根据客户ID获取最新订单信息" })
  @ApiParam({ name: "customerId", description: "客户ID", required: true })
  @ApiResponse({
    status: 200,
    description: "获取最新订单成功",
    type: Order,
  })
  @ApiResponse({ status: 404, description: "未找到订单" })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async getLatestOrderByCustomerId(@Param("customerId") customerId: string) {
    try {
      const order = await this.orderService.getLatestOrderByCustomerId(parseInt(customerId));
      return {
        code: 200,
        message: "获取最新订单信息成功",
        data: order,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || "获取最新订单信息失败",
        data: null,
      };
    }
  }

  /**
   * 根据订单ID获取随访任务字典信息
   */
  @Get("followup-task-dict/:orderId")
  @ApiOperation({
    summary: "根据订单ID获取随访任务字典信息",
    description: "通过订单ID查询对应的随访任务字典ID和名称"
  })
  @ApiParam({
    name: "orderId",
    description: "订单ID",
    required: true,
    type: "number",
    example: 12345
  })
  @ApiResponse({
    status: 200,
    description: "成功获取随访任务字典信息",
    schema: {
      type: "object",
      properties: {
        success: { type: "boolean" },
        data: {
          type: "object",
          properties: {
            orderId: { type: "number", description: "订单ID" },
            dictId: { type: "number", description: "字典ID" },
            dictName: { type: "string", description: "字典名称" }
          }
        },
        message: { type: "string" }
      }
    }
  })
  @ApiResponse({ status: 404, description: "未找到对应的随访任务记录或字典记录" })
  @ApiResponse({ status: 500, description: "服务器内部错误" })
  async getFollowupTaskDictByOrderId(@Param("orderId") orderId: string): Promise<{
    success: boolean;
    data: {
      orderId: number;
      dictId: number;
      dictName: string;
    } | null;
    message: string;
  }> {
    try {
      const result = await this.orderService.getFollowupTaskDictByOrderId(parseInt(orderId));
      
      return {
        success: true,
        data: result,
        message: "获取随访任务字典信息成功"
      };
    } catch (error) {
      const statusCode = error.message.includes("未找到") ? HttpStatus.NOT_FOUND : HttpStatus.INTERNAL_SERVER_ERROR;
      
      throw new HttpException(
        {
          success: false,
          data: null,
          message: error.message || "获取随访任务字典信息失败"
        },
        statusCode
      );
    }
  }

  /**
   * 批量处理订单健康档案并生成AI分析
   */
  @Post("batch-process-health-records")
  @ApiOperation({
    summary: "批量处理订单健康档案并生成AI分析",
    description:
      "根据时间范围获取订单，支持指定特定医院，并为每个订单生成AI健康分析报告",
  })
  @ApiBody({
    description: "时间范围查询参数",
    type: TimeRangeQueryDto,
    examples: {
      指定日期范围: {
        value: {
          startDate: "2024-01-01",
          endDate: "2024-01-31",
        },
      },
      "指定日期范围-特定医院": {
        value: {
          startDate: "2024-01-01",
          endDate: "2024-01-31",
          apiId: 1,
        },
      },
      "最近7天": {
        value: {
          days: 7,
          diffdays: 0
        },
      },
      "最近7天（不包含今天）": {
        value: {
          days: 7,
          diffdays: 1
        },
      },
      "最近30天-特定医院": {
        value: {
          days: 30,
          diffdays: 0,
          apiId: 2
        },
      },
      "默认（昨天）-特定医院": {
        value: {
          apiId: 1
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: "批量处理完成",
    schema: {
      type: "object",
      properties: {
        success: { type: "boolean" },
        data: {
          type: "object",
          properties: {
            total: { type: "number", description: "总订单数" },
            success: { type: "number", description: "处理成功数" },
            failed: { type: "number", description: "处理失败数" },
            results: {
              type: "array",
              description: "详细结果列表",
              items: {
                type: "object",
                properties: {
                  success: { type: "boolean" },
                  orderId: { type: "string" },
                  message: { type: "string" },
                  error: { type: "string" },
                },
              },
            },
          },
        },
        message: { type: "string" },
      },
    },
  })
  @ApiResponse({ status: 400, description: "请求参数无效" })
  @ApiResponse({ status: 500, description: "服务器内部错误" })
  async batchProcessHealthRecords(
    @Body() timeRangeQuery: TimeRangeQueryDto
  ): Promise<{
    success: boolean;
    data: {
      total: number;
      success: number;
      failed: number;
      results: Array<{
        success: boolean;
        orderId: string;
        message?: string;
        error?: string;
      }>;
    };
    message: string;
  }> {
    try {
      const result =
        await this.orderService.batchProcessOrdersHealthRecord(timeRangeQuery);

      return {
        success: true,
        data: result,
        message: `批量处理完成，总计 ${result.total} 个订单，成功 ${result.success} 个，失败 ${result.failed} 个`,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: `批量处理失败: ${error.message}`,
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get("queue/status")
  @ApiOperation({ summary: "获取健康记录处理队列状态" })
  @ApiResponse({
    status: 200,
    description: "队列状态信息",
    schema: {
      type: "object",
      properties: {
        name: { type: "string", description: "队列名称" },
        waiting: { type: "number", description: "等待中的任务数量" },
        active: { type: "number", description: "正在处理的任务数量" },
        completed: { type: "number", description: "已完成的任务数量" },
        failed: { type: "number", description: "失败的任务数量" },
        delayed: { type: "number", description: "延迟的任务数量" },
        paused: { type: "boolean", description: "队列是否暂停" },
      },
    },
  })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async getQueueStatus() {
    try {
      const [waiting, active, completed, failed, delayed] = await Promise.all([
        this.healthRecordQueue.getWaiting(),
        this.healthRecordQueue.getActive(),
        this.healthRecordQueue.getCompleted(),
        this.healthRecordQueue.getFailed(),
        this.healthRecordQueue.getDelayed(),
      ]);

      const isPaused = await this.healthRecordQueue.isPaused();

      return {
        name: QUEUE_NAMES.HEALTH_RECORD_PROCESSING,
        waiting: waiting.length,
        active: active.length,
        completed: completed.length,
        failed: failed.length,
        delayed: delayed.length,
        paused: isPaused,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: `获取队列状态失败: ${error.message}`,
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post("queue/pause")
  @ApiOperation({ summary: "暂停健康记录处理队列" })
  @ApiResponse({ status: 200, description: "队列已暂停" })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async pauseQueue() {
    try {
      await this.healthRecordQueue.pause();
      return { success: true, message: "队列已暂停" };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: `暂停队列失败: ${error.message}`,
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post("queue/resume")
  @ApiOperation({ summary: "恢复健康记录处理队列" })
  @ApiResponse({ status: 200, description: "队列已恢复" })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async resumeQueue() {
    try {
      await this.healthRecordQueue.resume();
      return { success: true, message: "队列已恢复" };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: `恢复队列失败: ${error.message}`,
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Delete("queue/clean")
  @ApiOperation({ summary: "清理队列中的已完成和失败任务" })
  @ApiResponse({ status: 200, description: "队列已清理" })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async cleanQueue() {
    try {
      await Promise.all([
        this.healthRecordQueue.clean(0, 0, "completed"),
        this.healthRecordQueue.clean(0, 0, "failed"),
      ]);
      return { success: true, message: "队列已清理" };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: `清理队列失败: ${error.message}`,
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Delete("queue/clean/:orderId")
  @ApiOperation({ summary: "清理特定订单的已完成任务" })
  @ApiParam({ name: "orderId", description: "订单ID" })
  @ApiResponse({ status: 200, description: "订单任务已清理" })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async cleanOrderJobs(@Param("orderId") orderId: string) {
    try {
      const result = await this.orderService.cleanCompletedJobsForOrder(parseInt(orderId));
      return result;
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: `清理订单任务失败: ${error.message}`,
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}

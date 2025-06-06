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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { OrderService } from './order.service';
import { Order } from './entities/order.entity';
import { PaginationDto, PaginatedResponseDto } from './dto/pagination.dto';

@ApiTags('order')
@Controller('api/orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new order' })
  @ApiBody({
    description: 'Order object to create',
    type: Order,
    examples: {
      'Example 1': {
        value: { customerId: 1, productId: 1, quantity: 2, totalAmount: 100.0 },
      },
      'Example 2': {
        value: { customerId: 2, productId: 2, quantity: 1, totalAmount: 50.0 },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Order created successfully',
    type: Order,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() order: Partial<Order>): Promise<Order> {
    try {
      return this.orderService.create(order);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all orders' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of orders',
    type: [Order],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Order[]> {
    try {
      return this.orderService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('past-day')
  @ApiOperation({ summary: 'Retrieve orders by date range' })
  @ApiResponse({
    status: 200,
    description: 'Return orders for the specified date range',
    type: PaginatedResponseDto,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getOrdersByDate(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('moduleId') moduleId?: string,
    @Query('doctorId') doctorId?: string,
    @Query('customerName') customerName?: string,
    @Query('customerPhone') customerPhone?: string,
    @Query('orderType') orderType?: string,
    @Query('groupName') groupName?: string,
    @Query('diagnosisName') diagnosisName?: string,
    @Query('gender') gender?: string,
    @Query('minAge') minAge?: string,
    @Query('maxAge') maxAge?: string,
    @Query('hospitalName') hospitalName?: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<PaginatedResponseDto<Order>> {
    try {
      console.log('Getting orders with filters:', {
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

      // 如果未提供日期参数，使用昨天的日期
      if (!startDate || !endDate) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const formattedDate = yesterday.toISOString().split('T')[0];
        startDate = formattedDate;
        endDate = formattedDate;
      }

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
        page,
        limit,
      );
    } catch (error) {
      console.error('Error getting orders by date:', error);
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('dates-with-orders')
  @ApiOperation({ summary: 'Get all dates that have orders' })
  @ApiResponse({ status: 200, description: 'Return an array of dates' })
  async getDatesWithOrders(): Promise<string[]> {
    try {
      return this.orderService.getDatesWithOrders();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('diagnosis-names')
  @ApiOperation({ summary: 'Get all unique diagnosis names' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of diagnosis names',
  })
  async getDiagnosisNames(): Promise<string[]> {
    try {
      return this.orderService.getDiagnosisNames();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('hospitals')
  @ApiOperation({ summary: 'Get all distinct hospitals from orders' })
  @ApiResponse({ status: 200, description: 'Return an array of hospital names' })
  async getHospitals(): Promise<string[]> {
    try {
      return this.orderService.getHospitals();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('order-types')
  @ApiOperation({ summary: 'Get all distinct order types' })
  @ApiResponse({ status: 200, description: 'Return an array of order types' })
  async getOrderTypes(): Promise<string[]> {
    try {
      return this.orderService.getOrderTypes();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve an order by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the order to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return a single order',
    type: Order,
  })
  @ApiResponse({ status: 404, description: 'Order not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<Order[]> {
    try {
      const orders = await this.orderService.getOrdersByID(id);
      if (!orders || orders.length === 0) {
        throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
      }

      // 确保诊断名称字段始终有值
      return orders.map((order) => ({
        ...order,
        diagnosisNames: order.diagnosisNames || '-',
        data_source_name: order.data_source_name || '-',
      }));
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an order by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the order to update',
    required: true,
    example: 1,
  })
  @ApiBody({
    description: 'Order object to update',
    type: Order,
    examples: {
      'Example 1': {
        value: { customerId: 1, productId: 1, quantity: 3, totalAmount: 150.0 },
      },
      'Example 2': {
        value: { customerId: 2, productId: 2, quantity: 2, totalAmount: 100.0 },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Order updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: string,
    @Body() order: Partial<Order>,
  ): Promise<Order> {
    try {
      return this.orderService.update(+id, order);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an order by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the order to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({ status: 200, description: 'Order deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.orderService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('cancel-assignment')
  @ApiOperation({ summary: '取消订单的管理模块和医生分配' })
  @ApiBody({
    description: '要取消分配的订单ID列表',
    schema: {
      type: 'object',
      properties: {
        orderIds: {
          type: 'array',
          items: { type: 'string' },
          description: '订单ID列表',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: '取消分配成功' })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 500, description: '服务器错误' })
  async cancelAssignment(@Body() body: { orderIds: string[] }): Promise<void> {
    try {
      if (
        !body.orderIds ||
        !Array.isArray(body.orderIds) ||
        body.orderIds.length === 0
      ) {
        throw new HttpException('无效的订单ID列表', HttpStatus.BAD_REQUEST);
      }
      await this.orderService.cancelAssignment(body.orderIds);
    } catch (error) {
      throw new HttpException(
        error.message || '取消分配失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('report/:id')
  @ApiOperation({ summary: '获取订单报告URL' })
  @ApiParam({ name: 'id', description: '订单ID', required: true })
  @ApiResponse({ status: 200, description: '成功获取报告URL' })
  @ApiResponse({ status: 404, description: '报告不存在' })
  @ApiResponse({ status: 500, description: '服务器错误' })
  async getReportUrl(@Param('id') id: string): Promise<any> {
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
          SELECT OrderID, ReviewID, hospital_id, system_id, api_id
          FROM Order_Review
          WHERE OrderID = ?
        `;
        
        const orderReviewInfo = await this.orderService.executeQuery(orderReviewQuery, [id]);
        
        if (!orderReviewInfo || orderReviewInfo.length === 0) {
        throw new HttpException('订单不存在', HttpStatus.NOT_FOUND);
        }
        
        // 使用Order_Review表中的信息
        const orderReview = orderReviewInfo[0];
        console.log('Order_Review info:', orderReview);
        
        // 获取报告URL
        const query = `
          SELECT ID, reviewId, ReportURL 
          FROM Review
          WHERE ID = ?
        `;

        const result = await this.orderService.executeQuery(query, [orderReview.ReviewID]);
        
        const baseUrl = process.env.REPORT_BASE_URL || 'https://wx-agent.medicheck.com.cn/ygxrmyy/data/';
        
        let reportUrl = null;
        if (result && result.length > 0 && result[0].ReportURL) {
          if (result[0].ReportURL.startsWith('http://') || result[0].ReportURL.startsWith('https://')) {
            reportUrl = result[0].ReportURL;
          } else {
            reportUrl = `${baseUrl}${result[0].ReportURL}`;
          }
        }
        
        // 添加调试日志，帮助排查问题
        console.log('Query result:', result);
        console.log('Report URL:', reportUrl);
        
        return { reportUrl };
      }
      
      const order = orderInfo[0];
      console.log('Order info:', order);
      
      // 获取报告URL，通过Order_Review关联表查询，加入hospital_id、system_id和api_id条件
      const query = `
        SELECT DISTINCT or_r.OrderID, rev.ReportURL 
        FROM Order_Review or_r
        JOIN Review rev ON or_r.ReviewID = rev.ID
        WHERE or_r.OrderID = ?
          AND or_r.hospital_id = ?
          AND or_r.system_id = ?
          AND (or_r.api_id = ? OR (or_r.api_id IS NULL AND ? IS NULL))
      `;

      const result = await this.orderService.executeQuery(query, [
        order.ID,
        order.hospital_id,
        order.system_id,
        order.api_id,
        order.api_id
      ]);
      
      const baseUrl = process.env.REPORT_BASE_URL || 'https://wx-agent.medicheck.com.cn/ygxrmyy/data/';
      
      let reportUrl = null;
      if (result && result.length > 0 && result[0].ReportURL) {
        if (result[0].ReportURL.startsWith('http://') || result[0].ReportURL.startsWith('https://')) {
          reportUrl = result[0].ReportURL;
        } else {
          reportUrl = `${baseUrl}${result[0].ReportURL}`;
        }
      }
      
      // 添加调试日志，帮助排查问题
      console.log('Query result:', result);
      console.log('Report URL:', reportUrl);
      
      return { reportUrl };
    } catch (error) {
      console.error('Error getting report URL:', error);
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('by-uuid/:uuid')
  @ApiOperation({ summary: '通过UUID获取订单ID' })
  @ApiParam({ name: 'uuid', description: '订单UUID', required: true })
  async getOrderByUUID(@Param('uuid') uuid: string) {
    try {
      const orderData = await this.orderService.getOrderByUUID(uuid);
      
      return {
        code: 200,
        message: '获取订单信息成功',
        data: orderData
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '获取订单信息失败',
        data: null
      };
    }
  }

  @Get('by-customer/:customerId')
  async getOrdersByCustomerId(@Param('customerId') customerId: string) {
    try {
      const orders = await this.orderService.findByCustomerId(customerId);
      return {
        code: 200,
        message: '获取订单信息成功',
        data: orders
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '获取订单信息失败',
        data: null
      };
    }
  }
}

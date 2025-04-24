import { Controller, Post, Body, Logger, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiQuery } from '@nestjs/swagger';
import { MultiHospitalSyncService, HospitalApiConfig } from './multi-hospital-sync.service';

@ApiTags('多医院数据同步')
@Controller('api/multi-hospital-sync')
export class MultiHospitalSyncController {
  private readonly logger = new Logger(MultiHospitalSyncController.name);

  constructor(
    private readonly multiHospitalSyncService: MultiHospitalSyncService
  ) {}

  @Get('configs')
  @ApiOperation({ summary: '获取所有启用的医院API配置' })
  async getEnabledConfigs(): Promise<{ success: boolean; data?: HospitalApiConfig[]; message?: string }> {
    try {
      const configs = await this.multiHospitalSyncService.getEnabledHospitalApis();
      return {
        success: true,
        data: configs
      };
    } catch (error) {
      this.logger.error(`获取医院API配置失败: ${error.message}`);
      return {
        success: false,
        message: `获取医院API配置失败: ${error.message}`
      };
    }
  }

  @Post('sync')
  @ApiOperation({ summary: '同步所有医院的体检数据' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        startDate: {
          type: 'string',
          description: '开始日期 (YYYY-MM-DD)',
          example: '2025-03-01'
        },
        endDate: {
          type: 'string',
          description: '结束日期 (YYYY-MM-DD)',
          example: '2025-03-31'
        }
      },
      required: ['startDate', 'endDate']
    }
  })
  async syncData(@Body() params: { startDate: string; endDate: string }) {
    try {
      this.logger.log(`开始同步体检数据，时间范围: ${params.startDate} 至 ${params.endDate}`);
      
      const result = await this.multiHospitalSyncService.syncAllHospitalsData(
        params.startDate,
        params.endDate
      );
      
      return {
        success: true,
        data: result
      };
    } catch (error) {
      this.logger.error(`同步体检数据失败: ${error.message}`);
      return {
        success: false,
        message: `同步体检数据失败: ${error.message}`
      };
    }
  }

  @Get('hospital-orders')
  @ApiOperation({ summary: '从单个医院获取体检订单数据（不保存到数据库）' })
  @ApiQuery({ name: 'apiId', description: '医院API配置ID', type: 'number', required: true })
  @ApiQuery({ name: 'startDate', description: '开始日期 (YYYY-MM-DD)', required: true })
  @ApiQuery({ name: 'endDate', description: '结束日期 (YYYY-MM-DD)', required: true })
  async getHospitalOrders(
    @Query('apiId') apiId: number,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string
  ) {
    try {
      this.logger.log(`获取医院体检订单数据，医院API ID: ${apiId}, 时间范围: ${startDate} 至 ${endDate}`);
      
      // 获取医院API配置
      const apiConfigs = await this.multiHospitalSyncService.getEnabledHospitalApis();
      const apiConfig = apiConfigs.find(config => config.id === Number(apiId));
      
      if (!apiConfig) {
        return {
          success: false,
          message: `找不到ID为 ${apiId} 的医院API配置`
        };
      }
      
      // 获取体检订单数据
      const orders = await this.multiHospitalSyncService.fetchOrdersFromHospital(
        apiConfig,
        startDate,
        endDate
      );
      
      return {
        success: true,
        data: {
          hospital: apiConfig.name,
          totalCount: orders.length,
          orders: orders
        }
      };
    } catch (error) {
      this.logger.error(`获取医院体检订单数据失败: ${error.message}`);
      return {
        success: false,
        message: `获取医院体检订单数据失败: ${error.message}`
      };
    }
  }

  @Get('order-detail')
  @ApiOperation({ summary: '获取订单详情' })
  @ApiQuery({ name: 'apiId', description: '医院API配置ID', type: 'number', required: true })
  @ApiQuery({ name: 'orderId', description: '订单ID', required: true })
  async getOrderDetail(
    @Query('apiId') apiId: number,
    @Query('orderId') orderId: string
  ) {
    try {
      this.logger.log(`获取订单详情，医院API ID: ${apiId}, 订单ID: ${orderId}`);
      
      // 获取医院API配置
      const apiConfigs = await this.multiHospitalSyncService.getEnabledHospitalApis();
      const apiConfig = apiConfigs.find(config => config.id === Number(apiId));
      
      if (!apiConfig) {
        return {
          success: false,
          message: `找不到ID为 ${apiId} 的医院API配置`
        };
      }
      
      // 获取订单详情
      const orderDetail = await this.multiHospitalSyncService.fetchOrderDetail(orderId, apiConfig);
      
      if (!orderDetail) {
        return {
          success: false,
          message: `获取订单 ${orderId} 详情失败`
        };
      }
      
      return {
        success: true,
        data: orderDetail
      };
    } catch (error) {
      this.logger.error(`获取订单详情失败: ${error.message}`);
      return {
        success: false,
        message: `获取订单详情失败: ${error.message}`
      };
    }
  }

  @Post('save-order-summaries')
  @ApiOperation({ summary: '保存订单的摘要信息' })
  @ApiQuery({ name: 'apiId', description: '医院API配置ID', type: 'number', required: true })
  @ApiQuery({ name: 'orderId', description: '订单ID', required: true })
  async saveOrderSummaries(
    @Query('apiId') apiId: number,
    @Query('orderId') orderId: string
  ) {
    try {
      this.logger.log(`保存订单摘要信息，医院API ID: ${apiId}, 订单ID: ${orderId}`);
      
      // 获取医院API配置
      const apiConfigs = await this.multiHospitalSyncService.getEnabledHospitalApis();
      const apiConfig = apiConfigs.find(config => config.id === Number(apiId));
      
      if (!apiConfig) {
        return {
          success: false,
          message: `找不到ID为 ${apiId} 的医院API配置`
        };
      }
      
      // 获取订单详情
      const orderDetail = await this.multiHospitalSyncService.fetchOrderDetail(orderId, apiConfig);
      
      if (!orderDetail) {
        return {
          success: false,
          message: `获取订单 ${orderId} 详情失败`
        };
      }
      
      // 保存摘要信息
      await this.multiHospitalSyncService.saveOrderSummaries(orderDetail, apiConfig);
      
      return {
        success: true,
        message: `订单 ${orderId} 的摘要信息保存成功`
      };
    } catch (error) {
      this.logger.error(`保存订单摘要信息失败: ${error.message}`);
      return {
        success: false,
        message: `保存订单摘要信息失败: ${error.message}`
      };
    }
  }

  @Get('report-list')
  @ApiOperation({ summary: '获取订单的报告列表' })
  @ApiQuery({ name: 'apiId', description: '医院API配置ID', type: 'number', required: true })
  @ApiQuery({ name: 'orderId', description: '订单ID', required: true })
  async getReportList(
    @Query('apiId') apiId: number,
    @Query('orderId') orderId: string
  ) {
    try {
      this.logger.log(`获取订单报告列表，医院API ID: ${apiId}, 订单ID: ${orderId}`);
      
      // 获取医院API配置
      const apiConfigs = await this.multiHospitalSyncService.getEnabledHospitalApis();
      const apiConfig = apiConfigs.find(config => config.id === Number(apiId));
      
      if (!apiConfig) {
        return {
          success: false,
          message: `找不到ID为 ${apiId} 的医院API配置`
        };
      }
      
      // 获取报告列表
      const reportList = await this.multiHospitalSyncService.fetchReportList(orderId, apiConfig);
      
      if (!reportList) {
        return {
          success: false,
          message: `获取订单 ${orderId} 的报告列表失败`
        };
      }
      
      return {
        success: true,
        data: reportList
      };
    } catch (error) {
      this.logger.error(`获取订单报告列表失败: ${error.message}`);
      return {
        success: false,
        message: `获取订单报告列表失败: ${error.message}`
      };
    }
  }

  @Post('save-report')
  @ApiOperation({ summary: '保存订单的报告信息' })
  @ApiQuery({ name: 'apiId', description: '医院API配置ID', type: 'number', required: true })
  @ApiQuery({ name: 'orderId', description: '订单ID', required: true })
  async saveReportInfo(
    @Query('apiId') apiId: number,
    @Query('orderId') orderId: string
  ) {
    try {
      this.logger.log(`保存订单报告信息，医院API ID: ${apiId}, 订单ID: ${orderId}`);
      
      // 获取医院API配置
      const apiConfigs = await this.multiHospitalSyncService.getEnabledHospitalApis();
      const apiConfig = apiConfigs.find(config => config.id === Number(apiId));
      
      if (!apiConfig) {
        return {
          success: false,
          message: `找不到ID为 ${apiId} 的医院API配置`
        };
      }
      
      // 保存报告信息
      await this.multiHospitalSyncService.saveOrderReportInfo(orderId, apiConfig);
      
      return {
        success: true,
        message: `订单 ${orderId} 的报告信息保存成功`
      };
    } catch (error) {
      this.logger.error(`保存订单报告信息失败: ${error.message}`);
      return {
        success: false,
        message: `保存订单报告信息失败: ${error.message}`
      };
    }
  }

  @Post('sync-physical-exam')
  @ApiOperation({ summary: '同步指定订单的体检数据' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        apiId: {
          type: 'number',
          description: '医院API配置ID',
          example: 1
        },
        orderId: {
          type: 'string',
          description: '订单ID',
          example: '3a18a448-fd60-032e-24bb-e890816a8405'
        }
      },
      required: ['apiId', 'orderId']
    }
  })
  async syncPhysicalExam(@Body() params: { apiId: number; orderId: string }) {
    try {
      this.logger.log(`开始同步订单 ${params.orderId} 的体检数据，医院API ID: ${params.apiId}`);
      
      // 获取医院API配置
      const apiConfigs = await this.multiHospitalSyncService.getEnabledHospitalApis();
      const apiConfig = apiConfigs.find(config => config.id === Number(params.apiId));
      
      if (!apiConfig) {
        return {
          success: false,
          message: `找不到ID为 ${params.apiId} 的医院API配置`
        };
      }
      
      // 处理订单详情
      await this.multiHospitalSyncService.processOrderDetail(params.orderId, apiConfig);
      
      return {
        success: true,
        message: `订单 ${params.orderId} 的体检数据同步成功`
      };
    } catch (error) {
      this.logger.error(`同步体检数据失败: ${error.message}`);
      return {
        success: false,
        message: `同步体检数据失败: ${error.message}`
      };
    }
  }

  @Post('save-exam-details')
  @ApiOperation({ summary: '获取并保存检查项目的详细结果' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        apiId: {
          type: 'number',
          description: '医院API配置ID',
          example: 1
        },
        examId: {
          type: 'string',
          description: '检查项目ID',
          example: '3a18e777-a82a-3971-f0ea-0d67f4e9d074'
        },
        orderId: {
          type: 'string',
          description: '订单ID',
          example: '3a18a448-fd60-032e-24bb-e890816a8405'
        }
      },
      required: ['apiId', 'examId', 'orderId']
    }
  })
  async saveExamDetails(@Body() params: { apiId: number; examId: string; orderId: string }) {
    try {
      this.logger.log(`开始获取并保存检查项目 ${params.examId} 的详细结果，订单ID: ${params.orderId}，医院API ID: ${params.apiId}`);
      
      // 获取医院API配置
      const apiConfigs = await this.multiHospitalSyncService.getEnabledHospitalApis();
      const apiConfig = apiConfigs.find(config => config.id === Number(params.apiId));
      
      if (!apiConfig) {
        return {
          success: false,
          message: `找不到ID为 ${params.apiId} 的医院API配置`
        };
      }
      
      // 获取并保存检查项目详细结果
      await this.multiHospitalSyncService.fetchAndSaveExamDetails(params.examId, params.orderId, apiConfig);
      
      return {
        success: true,
        message: `检查项目 ${params.examId} 的详细结果保存成功`
      };
    } catch (error) {
      this.logger.error(`获取并保存检查项目详细结果失败: ${error.message}`);
      return {
        success: false,
        message: `获取并保存检查项目详细结果失败: ${error.message}`
      };
    }
  }
} 
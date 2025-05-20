import { Controller, Post, Body, Logger, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiQuery } from '@nestjs/swagger';
import { MultiHospitalSyncService } from './multi-hospital-sync.service';
import type { HospitalApiConfig } from './multi-hospital-sync.service';
import { createConnection } from 'typeorm';

@ApiTags('多医院数据同步')
@Controller('api/multi-hospital-sync')
export class MultiHospitalSyncController {
  private readonly logger = new Logger(MultiHospitalSyncController.name);

  constructor(
    private readonly multiHospitalSyncService: MultiHospitalSyncService
  ) {}

  @Get('configs')
  @ApiOperation({ summary: '获取所有启用的医院API配置' })
  async getEnabledConfigs(): Promise<{
    success: boolean;
    data?: HospitalApiConfig[];
    message?: string;
  }> {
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

  @Get('sync')
  @ApiOperation({ summary: '同步所有医院的体检数据' })
  @ApiQuery({
    name: 'startDate',
    description: '开始日期 (YYYY-MM-DD)',
    type: 'string',
    required: true
  })
  @ApiQuery({
    name: 'endDate',
    description: '结束日期 (YYYY-MM-DD)',
    type: 'string',
    required: true
  })
  async syncData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    try {
      // 如果未传递时间参数，自动取前一天的 00:00:00 到 23:59:59
      if (!startDate || !endDate) {
        const now = new Date();
        // 获取前一天
        const yesterday = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - 1
        );
        const yyyy = yesterday.getFullYear();
        const mm = String(yesterday.getMonth() + 1).padStart(2, '0');
        const dd = String(yesterday.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;
        startDate = dateStr;
        endDate = dateStr;
      }
      this.logger.log(`开始同步体检数据，时间范围: ${startDate} 至 ${endDate}`);
      
      const result = await this.multiHospitalSyncService.syncAllHospitalsData(
        startDate,
        endDate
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
      await this.multiHospitalSyncService.saveOrderReportInfo(orderId, apiConfig, '', undefined);
      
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
      await this.multiHospitalSyncService.processOrderDetail(params.orderId, apiConfig, '');
      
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

  @Post('test-report-sync')
  @ApiOperation({ summary: '测试报告同步功能' })
  @ApiQuery({ name: 'orderId', description: '订单ID', required: true })
  async testReportSync(
    @Query('orderId') orderId: string
  ) {
    try {
      this.logger.log(`开始测试报告同步功能，订单ID: ${orderId}`);
      
      // 获取黄冈医院API配置
      const apiConfigs = await this.multiHospitalSyncService.getEnabledHospitalApis();
      const apiConfig = apiConfigs.find(config => config.tag === 'hgzyyy');
      
      if (!apiConfig) {
        return {
          success: false,
          message: `找不到黄冈医院API配置`
        };
      }
      
      this.logger.log(`使用API配置: ID=${apiConfig.id}, 名称=${apiConfig.name}`);
      
      // 先查询订单的内部ID，确保存在
      try {
        const connection = await createConnection({
          type: 'mysql',
          host: 'localhost',
          port: 3306,
          username: 'root',
          password: 'G3nt00567@',
          database: 'check_in_app'
        });
        
        const orderCheck = await connection.query(
          `SELECT * FROM Orders WHERE OrderID = ? LIMIT 1`,
          [orderId]
        );
        
        if (!orderCheck || orderCheck.length === 0) {
          this.logger.warn(`订单记录不存在: ${orderId}`);
          await connection.close();
          return {
            success: false,
            message: `订单记录不存在: ${orderId}`
          };
        } else {
          this.logger.log(`找到订单记录: ID=${orderCheck[0].ID}, OrderID=${orderId}`);
          const orderInternalId = orderCheck[0].ID;
          
          // 先清理可能存在的旧记录，避免因重复数据导致的冲突
          this.logger.log(`清理可能存在的旧报告关联记录`);
          
          // 1. 查询与此订单相关的Review IDs
          const relatedReviewIds = await connection.query(
            `SELECT ReviewID FROM Order_Review WHERE OrderID = ?`,
            [orderInternalId]
          );
          
          if (relatedReviewIds && relatedReviewIds.length > 0) {
            // 2. 删除关联记录
            await connection.query(
              `DELETE FROM Order_Review WHERE OrderID = ?`,
              [orderInternalId]
            );
            this.logger.log(`已删除 ${relatedReviewIds.length} 条Order_Review关联记录`);
            
            // 3. 清理孤立的Review记录
            for (const row of relatedReviewIds) {
              const reviewId = row.ReviewID;
              
              // 检查是否有其他订单引用此Review
              const otherReferences = await connection.query(
                `SELECT COUNT(*) as count FROM Order_Review WHERE ReviewID = ? AND OrderID != ?`,
                [reviewId, orderInternalId]
              );
              
              // 如果没有其他引用，删除此Review记录
              if (otherReferences[0].count === 0) {
                await connection.query(
                  `DELETE FROM Review WHERE ID = ?`,
                  [reviewId]
                );
                this.logger.log(`删除孤立的Review记录: ID=${reviewId}`);
              }
            }
          }
          
          // 保存报告信息，传入订单内部ID
          await this.multiHospitalSyncService.saveOrderReportInfo(orderId, apiConfig, '', { orderInternalId });
          
          // 查询保存结果
          try {
            // 查询Review记录
            const reviews = await connection.query(
              `SELECT r.* FROM Review r
               JOIN Order_Review orv ON r.ID = orv.ReviewID
               JOIN Orders o ON orv.OrderID = o.ID
               WHERE o.OrderID = ?`,
              [orderId]
            );
            
            await connection.close();
            
            if (!reviews || reviews.length === 0) {
              return {
                success: false,
                message: `未能成功创建报告记录，请查看服务器日志`
              };
            }
            
            return {
              success: true,
              message: `测试完成，成功创建 ${reviews.length} 条报告记录`,
              reviews: reviews
            };
          } catch (dbError) {
            await connection.close();
            throw dbError;
          }
        }
      } catch (dbConnError) {
        this.logger.error(`数据库连接错误: ${dbConnError.message}`);
        return {
          success: false,
          message: `数据库连接错误: ${dbConnError.message}`
        };
      }
    } catch (error) {
      this.logger.error(`测试报告同步功能失败: ${error.message}`);
      if (error.stack) {
        this.logger.error(`错误堆栈: ${error.stack}`);
      }
      return {
        success: false,
        message: `测试报告同步功能失败: ${error.message}`
      };
    }
  }
} 
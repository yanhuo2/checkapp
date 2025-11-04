import { Controller, Post, Body, Put, Param, Get, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { ExamService } from './exam.service';
import { Exam } from './entities/exam.entity';

@ApiTags('exam')
@Controller('api/exam')
export class ExamController {
  constructor(private readonly examService: ExamService) {}

  @Post()
  async create(@Body() exam: Partial<Exam>): Promise<Exam> {
    return this.examService.create(exam);
  }

  @Put(':examId')
  async update(
    @Param('examId') examId: number,
    @Body() exam: Partial<Exam>,
  ): Promise<Exam> {
    return this.examService.update(examId, exam);
  }

  @Get(':examId')
  async findOne(@Param('examId') examId: number): Promise<Exam> {
    return this.examService.findOne(examId);
  }

  @Get('by-order/:orderId')
  async findByOrderId(@Param('orderId') orderId: string) {
    return this.examService.findByOrderId(orderId);
  }

  @Get('details/by-order/:orderId')
  async findDetailsByOrderId(@Param('orderId') orderId: string) {
    return this.examService.findDetailsByOrderId(orderId);
  }

  /**
   * 获取客户完整的体检对比数据
   * 整合订单、体检记录、检查项目和详情数据
   */
  @Get('comparison/customer/:customerId')
  @ApiOperation({ 
    summary: '获取客户完整的体检对比数据',
    description: '一次性获取客户的所有订单、体检记录、检查项目和详情数据，用于体检对比界面'
  })
  @ApiParam({ 
    name: 'customerId', 
    description: '客户ID',
    example: '709'
  })
  @ApiResponse({
    status: 200,
    description: '成功获取体检对比数据',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: '获取体检对比数据成功' },
        data: {
          type: 'object',
          properties: {
            customerId: { type: 'number', example: 709 },
            customerInfo: {
              type: 'object',
              properties: {
                name: { type: 'string', example: '张三' },
                gender: { type: 'string', example: '男' },
                phone: { type: 'string', example: '13800138000' }
              }
            },
            orders: {
              type: 'array',
              description: '客户的所有订单信息（已融合检查项目和详情数据）',
              items: {
                type: 'object',
                properties: {
                  ID: { type: 'number', description: '订单ID' },
                  Order_Code: { type: 'string', description: '订单编号' },
                  Order_Time: { type: 'string', description: '订单时间' },
                  pkg_name: { type: 'string', description: '套餐名称' },
                  examItems: { 
                    type: 'array', 
                    description: '检查项目（每个项目包含其详情数据）',
                    items: {
                      type: 'object',
                      properties: {
                        ID: { type: 'number', description: '检查项目ID' },
                        Exam_Name: { type: 'string', description: '检查项目名称' },
                        Report_Datetime: { type: 'string', description: '报告时间' },
                        details: {
                          type: 'array',
                          description: '该检查项目的详细结果',
                          items: {
                            type: 'object',
                            properties: {
                              Item_Name: { type: 'string', description: '检查子项名称' },
                              Text_Value: { type: 'string', description: '检查结果值' },
                              Unit: { type: 'string', description: '单位' },
                              Ref_Range: { type: 'string', description: '参考范围' },
                              Result_Flag: { type: 'string', description: '结果标识' },
                              Is_Risk: { type: 'boolean', description: '是否异常' }
                            }
                          }
                        }
                      }
                    }
                  },
                  physicalRecord: { 
                    type: 'object', 
                    nullable: true,
                    description: '该订单对应的体检记录（身高、体重、血压等）' 
                  }
                }
              }
            },
            physicalExamRecords: {
              type: 'array',
              description: '客户所有的体检记录（身体测量数据：身高、体重、血压等）'
            }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 404, description: '客户不存在' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  async getCustomerExamComparisonData(@Param('customerId') customerId: string) {
    try {
      const customerIdNum = parseInt(customerId);
      if (isNaN(customerIdNum)) {
        throw new HttpException('客户ID格式错误', HttpStatus.BAD_REQUEST);
      }

      const data = await this.examService.getCustomerExamComparisonData(customerIdNum);
      
      return {
        success: true,
        message: '获取体检对比数据成功',
        data
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      
      throw new HttpException(
        {
          success: false,
          message: error.message || '获取体检对比数据失败',
          data: null
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('ai-analysis/:customerId')
  @ApiOperation({
    summary: '体检数据AI分析',
    description: '获取客户体检数据并调用AI工作流进行分析'
  })
  @ApiParam({
    name: 'customerId',
    description: '客户ID',
    type: 'string'
  })
  @ApiResponse({
    status: 200,
    description: '分析成功',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
        data: {
          type: 'object',
          properties: {
            customerId: { type: 'string' },
            analysisResult: { type: 'string' },
            processTime: { type: 'string' }
          }
        }
      }
    }
  })
  async analyzeCustomerExamData(@Param('customerId') customerId: string) {
    return await this.examService.analyzeCustomerExamData(customerId);
  }
}

@Controller('api/exam-details')
export class ExamDetailsController {
  constructor(private readonly examService: ExamService) {}

  @Get('by-exam/:examId')
  async getByExamId(@Param('examId') examId: string) {
    return this.examService.findDetailsByExamId(examId);
  }

  @Get('by-order/:orderId')
  async findDetailsByOrderId(@Param('orderId') orderId: string) {
    return this.examService.findDetailsByOrderId(orderId);
  }
}

@Controller('api/order-exam')
export class OrderExamController {
  constructor(private readonly examService: ExamService) {}

  @Get('by-order/:orderId')
  async findByOrderId(@Param('orderId') orderId: string) {
    return this.examService.findOrderExamsByOrderId(orderId);
  }
}

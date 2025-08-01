import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { CustomerHealthInfoService } from './customer-health-info.service';

@ApiTags('customer-health-info')
@Controller('api/customer-health-info')
export class CustomerHealthInfoController {
  constructor(private readonly healthInfoService: CustomerHealthInfoService) {}

  /**
   * 获取客户健康信息汇总
   */
  @Get(':customerId')
  @ApiOperation({ summary: '获取客户健康信息汇总' })
  @ApiParam({ name: 'customerId', description: '客户ID' })
  @ApiResponse({ status: 200, description: '成功获取健康信息汇总' })
  async getHealthInfo(@Param('customerId') customerId: string) {
    return this.healthInfoService.getHealthInfo(parseInt(customerId));
  }

  /**
   * 添加既往病史
   */
  @Post(':customerId/medical-history')
  @ApiOperation({ summary: '添加既往病史' })
  @ApiParam({ name: 'customerId', description: '客户ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', enum: ['SURGERY', 'ALLERGY', 'CHRONIC', 'GENETIC'], description: '病史类型' },
        content: { type: 'string', description: '详细内容' },
        operator: { type: 'string', description: '操作人员' }
      },
      required: ['type', 'content']
    }
  })
  async addMedicalHistory(
    @Param('customerId') customerId: string,
    @Body() body: { type: string; content: string; operator?: string }
  ) {
    return this.healthInfoService.addMedicalHistory(
      parseInt(customerId),
      body.type,
      body.content,
      body.operator
    );
  }

  /**
   * 添加用药信息
   */
  @Post(':customerId/medication')
  @ApiOperation({ summary: '添加用药信息' })
  @ApiParam({ name: 'customerId', description: '客户ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', enum: ['LONG_TERM', 'VACCINE'], description: '用药类型' },
        content: { type: 'string', description: '详细内容' },
        operator: { type: 'string', description: '操作人员' }
      },
      required: ['type', 'content']
    }
  })
  async addMedication(
    @Param('customerId') customerId: string,
    @Body() body: { type: string; content: string; operator?: string }
  ) {
    return this.healthInfoService.addMedication(
      parseInt(customerId),
      body.type,
      body.content,
      body.operator
    );
  }

  /**
   * 更新生活方式信息
   */
  @Put(':customerId/lifestyle')
  @ApiOperation({ summary: '更新生活方式信息' })
  @ApiParam({ name: 'customerId', description: '客户ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        type: { 
          type: 'string', 
          enum: ['EXERCISE', 'DIET', 'SLEEP', 'MENTAL', 'SMOKING', 'DRINKING'], 
          description: '生活方式类型' 
        },
        content: { type: 'string', description: '详细内容' },
        operator: { type: 'string', description: '操作人员' }
      },
      required: ['type', 'content']
    }
  })
  async updateLifestyle(
    @Param('customerId') customerId: string,
    @Body() body: { type: string; content: string; operator?: string }
  ) {
    return this.healthInfoService.updateLifestyle(
      parseInt(customerId),
      body.type,
      body.content,
      body.operator
    );
  }

  /**
   * 删除健康信息项目
   */
  @Delete(':category/:itemId')
  @ApiOperation({ summary: '删除健康信息项目' })
  @ApiParam({ name: 'category', description: '健康信息类别', enum: ['MEDICAL_HISTORY', 'MEDICATION', 'LIFESTYLE'] })
  @ApiParam({ name: 'itemId', description: '项目ID' })
  async deleteHealthItem(
    @Param('category') category: string,
    @Param('itemId') itemId: string
  ) {
    return this.healthInfoService.deleteHealthItem(category, parseInt(itemId));
  }
}
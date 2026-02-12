import {
  Controller,
  Post,
  Body,
  Logger,
  Get,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { WorkflowService } from './workflow.service';
import { UnifiedWorkflowParams } from './dto/unified-workflow-params.dto';
import { UnifiedWorkflowResult } from './dto/unified-workflow-result.dto';

/**
 * 统一工作流控制器
 */
@ApiTags('统一工作流')
@Controller('api/workflow')
export class WorkflowController {
  private readonly logger = new Logger(WorkflowController.name);

  constructor(private readonly workflowService: WorkflowService) { }

  /**
   * 处理订单的统一工作流
   */
  @ApiOperation({
    summary: '处理订单的统一工作流',
    description: '调用统一工作流，同时生成健康分析和随访话术。支持skipSave参数控制是否保存到数据库',
  })
  @ApiResponse({
    status: 200,
    description: '处理成功',
    type: UnifiedWorkflowResult,
  })
  @ApiResponse({
    status: 400,
    description: '请求参数错误',
  })
  @ApiResponse({
    status: 500,
    description: '服务器内部错误',
  })
  @Post('process-order')
  async processOrderWorkflow(
    @Body() params: UnifiedWorkflowParams
  ): Promise<UnifiedWorkflowResult> {
    try {
      this.logger.log(`接收到统一工作流处理请求，订单ID: ${params.orderId}，调用来源: ${params.source}`);
      const result = await this.workflowService.processUnifiedWorkflow(params);
      this.logger.log(`统一工作流处理完成: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`统一工作流处理异常: ${error.message}`, error.stack);
      return {
        success: false,
        orderId: params.orderId?.toString() || 'unknown',
        error: error.message,
        message: `统一工作流处理失败: ${error.message}`,
      };
    }
  }

  /**
   * 处理订单的AB类异常检测
   */
  @ApiOperation({
    summary: '处理订单的AB类异常检测',
    description: '专门用于生成AB类异常数据，使用独立的API Key',
  })
  @ApiResponse({
    status: 200,
    description: '处理成功',
    type: UnifiedWorkflowResult,
  })
  @Post('process-ab-detection')
  async processAbDetection(
    @Body() params: UnifiedWorkflowParams
  ): Promise<UnifiedWorkflowResult> {
    try {
      this.logger.log(`接收到AB类异常检测请求，订单ID: ${params.orderId}，调用来源: ${params.source}`);
      const result = await this.workflowService.processAbnormalDetection(params);
      this.logger.log(`AB类异常检测处理完成: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`AB类异常检测处理异常: ${error.message}`, error.stack);
      return {
        success: false,
        orderId: params.orderId?.toString() || 'unknown',
        error: error.message,
        message: `AB类异常检测处理失败: ${error.message}`,
      };
    }
  }

  /**
   * 冒烟测试接口
   */
  @ApiOperation({
    summary: '统一工作流服务测试',
    description: '用于验证统一工作流服务是否正常运行',
  })
  @ApiResponse({
    status: 200,
    description: '服务正常',
  })
  @Get('admin/test')
  async test(): Promise<{ message: string; timestamp: string }> {
    return {
      message: '统一工作流模块运行正常',
      timestamp: new Date().toISOString(),
    };
  }
}

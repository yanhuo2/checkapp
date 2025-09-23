import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UnifiedWorkflowParams } from './dto/unified-workflow-params.dto';
import { UnifiedWorkflowResult } from './dto/unified-workflow-result.dto';
import { WorkflowResponse, ProcessResult } from './interfaces/workflow-response.interface';
import { DifyApiService } from '../dify/dify-api.service';
import { HealthRecordService } from '../health-record/health-record.service';
import { OrderService } from '../order/order.service';
import { AiScriptService } from '../ai-script/services/ai-script.service';
import { SummaryAiDify } from '../order/entities/summary_aidify.entity';
import { SummaryRecheck } from '../summary/entities/summary_recheck.entity';
import { AiScriptRecord } from '../ai-script/entities/ai-script-record.entity';

/**
 * 统一工作流处理服务
 */
@Injectable()
export class WorkflowService {
  private readonly logger = new Logger(WorkflowService.name);

  constructor(
    private readonly difyApiService: DifyApiService,
    private readonly healthRecordService: HealthRecordService,
    @Inject(forwardRef(() => OrderService))
    private readonly orderService: OrderService,
    @Inject(forwardRef(() => AiScriptService))
    private readonly aiScriptService: AiScriptService,
    private readonly configService: ConfigService,
    @InjectRepository(SummaryAiDify)
    private readonly summaryAiDifyRepository: Repository<SummaryAiDify>,
    @InjectRepository(SummaryRecheck)
    private readonly summaryRecheckRepository: Repository<SummaryRecheck>,
    @InjectRepository(AiScriptRecord)
    private readonly aiScriptRecordRepository: Repository<AiScriptRecord>
  ) {}

  /**
   * 处理统一工作流
   */
  async processUnifiedWorkflow(
    params: UnifiedWorkflowParams
  ): Promise<UnifiedWorkflowResult> {
    try {
      this.logger.log(`开始处理订单 ${params.orderId} 的统一工作流，调用来源: ${params.source}`);

      // 1. 获取健康档案数据
      const healthRecordData = await this.getHealthRecordData(params);
      
      // 2. 构造工作流输入参数
      const workflowInputs = await this.buildWorkflowInputs(params, healthRecordData);
      
      // 3. 调用统一工作流
      const workflowResponse = await this.callUnifiedWorkflow(workflowInputs);
      
      // 4. 处理工作流结果
      const processResult = await this.processWorkflowResults(
        workflowResponse, 
        params.orderId, 
        params.customerId
      );
      
      return {
        success: true,
        orderId: params.orderId.toString(),
        healthAnalysis: processResult.healthAnalysis,
        followupScript: processResult.followupScript,
        message: "统一工作流处理完成"
      };
      
    } catch (error) {
      this.logger.error(`统一工作流处理失败: ${error.message}`, error.stack);
      return {
        success: false,
        orderId: params.orderId.toString(),
        error: error.message,
        message: `统一工作流处理失败: ${error.message}`
      };
    }
  }

  /**
   * 获取健康档案数据
   */
  private async getHealthRecordData(params: UnifiedWorkflowParams): Promise<any> {
    const healthRecordOptions = {
      includeBasicInfo: true,
      includeMedicalHistory: true,
      includeMedication: true,
      includeLifestyle: true,
      includePhysicalExam: true,
      includeExam: true,
      includeSurvey: true,
      includeSummaries: true,
      includeSummariesAiDify: true,
    };

    const healthRecordData = await this.healthRecordService.getHealthRecordByOrder(
      params.orderId,
      healthRecordOptions
    );

    if (!healthRecordData) {
      throw new Error(`订单 ${params.orderId} 没有健康档案数据`);
    }

    if ((healthRecordData?.summaries?.length ?? 0) === 0) {
      throw new Error(`订单 ${params.orderId} 没有阳性小结数据`);
    }

    return healthRecordData;
  }

  /**
   * 构造工作流输入参数
   */
  private async buildWorkflowInputs(
    params: UnifiedWorkflowParams, 
    healthRecordData: any
  ): Promise<Record<string, any>> {
    // 上传健康记录数据文件
    const unifiedApiKey = this.getUnifiedApiKey();
    const fileId = await this.difyApiService.uploadFile(
      healthRecordData,
      `health-record-${params.orderId}.json`,
      unifiedApiKey
    );

    return {
      customerFileJson: {
        transfer_method: "local_file",
        upload_file_id: fileId,
        type: "custom",
      },
      order_id: params.orderId.toString(),
      task_type: "unified_workflow", 
      fieldsInfo: params.fieldsInfo || "",
      source: params.source, // 传递调用来源到工作流
    };
  }

  /**
   * 调用统一工作流
   */
  private async callUnifiedWorkflow(inputs: Record<string, any>): Promise<WorkflowResponse> {
    const unifiedApiKey = this.getUnifiedApiKey();
    
    this.logger.log(`调用统一工作流，API Key: ${unifiedApiKey}`);
    
    const workflowResult = await this.difyApiService.runWorkflow(inputs, unifiedApiKey);
    
    return {
      text: workflowResult?.text,
      scriptText: workflowResult?.scriptText
    };
  }

  /**
   * 处理工作流结果
   */
  private async processWorkflowResults(
    results: WorkflowResponse, 
    orderId: number, 
    customerId?: number
  ): Promise<{
    healthAnalysis?: ProcessResult;
    followupScript?: ProcessResult;
  }> {
    const processResults: any = {};

    // 处理健康分析结果
    if (results.text) {
      try {
        await this.processHealthAnalysis(results.text, orderId);
        processResults.healthAnalysis = {
          success: true,
          message: "健康分析结果处理成功"
        };
      } catch (error) {
        this.logger.error(`健康分析结果处理失败: ${error.message}`, error.stack);
        processResults.healthAnalysis = {
          success: false,
          error: error.message,
          message: `健康分析结果处理失败: ${error.message}`
        };
      }
    }

    // 处理随访话术结果
    if (results.scriptText) {
      try {
        const targetCustomerId = customerId || await this.getCustomerIdFromOrder(orderId);
        await this.processFollowupScript(results.scriptText, targetCustomerId, orderId);
        processResults.followupScript = {
          success: true,
          data: results.scriptText,
          message: "随访话术处理成功"
        };
      } catch (error) {
        this.logger.error(`随访话术处理失败: ${error.message}`, error.stack);
        processResults.followupScript = {
          success: false,
          error: error.message,
          message: `随访话术处理失败: ${error.message}`
        };
      }
    }

    return processResults;
  }

  /**
   * 处理健康分析结果（复用OrderService的逻辑）
   */
  private async processHealthAnalysis(analysisData: any, orderId: number): Promise<void> {
    // 调用OrderService中的公共方法
    await this.orderService.saveAiAnalysisResults(analysisData, orderId);
  }

  /**
   * 处理随访话术结果（复用AiScriptService的逻辑）
   */
  private async processFollowupScript(
    scriptText: string, 
    customerId: number, 
    orderId: number
  ): Promise<void> {
    // 创建随访话术记录
    await this.aiScriptService.create({
      customerId: customerId,
      followupTypeId: 2, // 默认使用"普通随访"类型
      generatedContent: scriptText,
      operatorId: 1,
      operatorName: "统一工作流系统",
    });
  }

  /**
   * 根据订单ID获取客户ID
   */
  private async getCustomerIdFromOrder(orderId: number): Promise<number> {
    const order = await this.orderService.findOne(orderId);
    if (!order) {
      throw new Error(`未找到订单ID为 ${orderId} 的订单`);
    }
    return order.userId; // Order实体中的Customer_ID字段映射为userId
  }

  /**
   * 获取统一工作流API Key
   */
  private getUnifiedApiKey(): string {
    const apiKey = this.configService.get<string>('DIFY_UNIFIED_WORKFLOW_API_KEY');
    
    if (!apiKey) {
      throw new Error(
        '统一工作流API Key未配置，请在环境变量中设置 DIFY_UNIFIED_WORKFLOW_API_KEY'
      );
    }
    
    return apiKey;
  }
}

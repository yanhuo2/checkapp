import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UnifiedWorkflowParams } from './dto/unified-workflow-params.dto';
import { UnifiedWorkflowResult } from './dto/unified-workflow-result.dto';
import { WorkflowResponse, ProcessResult, ReferralReason } from './interfaces/workflow-response.interface';
import { DifyApiService } from '../dify/dify-api.service';
import { HealthRecordService } from '../health-record/health-record.service';
import { OrderService } from '../order/order.service';
import { AiScriptService } from '../ai-script/services/ai-script.service';
import { ExamService } from '../exam/exam.service';
import { ScriptPromptTemplateService } from '../script-prompt-template/script-prompt-template.service';
import { SummaryAiDify } from '../order/entities/summary_aidify.entity';
import { SummaryRecheck } from '../summary/entities/summary_recheck.entity';
import { AiScriptRecord } from '../ai-script/entities/ai-script-record.entity';
import { RuleExecutorService } from 'src/followup-task-rule/services/rule-executor.service';
import { FollowupTaskDictService } from 'src/followup-task-dict/followup-task-dict.service';
import { ReferralReasonService } from '../referral/services/referral-reason.service';
import { CreateReferralReasonDto } from '../referral/dto';
import { AbnormalClassificationService } from '../abnormal-classification/abnormal-classification.service';
import { SystemConfigService } from '../system-config/system-config.service';

/**
 * 统一工作流处理服务
 */
@Injectable()
export class WorkflowService {
  private readonly logger = new Logger(WorkflowService.name);

  constructor(
    private readonly difyApiService: DifyApiService,
    private readonly healthRecordService: HealthRecordService,
    private readonly examService: ExamService,
    @Inject(forwardRef(() => OrderService))
    private readonly orderService: OrderService,
    @Inject(forwardRef(() => AiScriptService))
    private readonly aiScriptService: AiScriptService,
    private readonly configService: ConfigService,
    private readonly ruleExecutor: RuleExecutorService,
    private readonly followupTaskDictService: FollowupTaskDictService,
    private readonly scriptPromptTemplateService: ScriptPromptTemplateService,
    @InjectRepository(SummaryAiDify)
    private readonly summaryAiDifyRepository: Repository<SummaryAiDify>,
    @InjectRepository(SummaryRecheck)
    private readonly summaryRecheckRepository: Repository<SummaryRecheck>,
    @InjectRepository(AiScriptRecord)
    private readonly aiScriptRecordRepository: Repository<AiScriptRecord>,
    private readonly referralReasonService: ReferralReasonService,
    private readonly abnormalClassificationService: AbnormalClassificationService,
    private readonly systemConfigService: SystemConfigService,
  ) { }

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

      // 2. 获取体检对比数据并整合到健康档案中
      const examComparisonData = await this.getExamComparisonData(params);
      if (examComparisonData) {
        healthRecordData.examComparisonData = examComparisonData;
      }

      // 3. 构造工作流输入参数
      const workflowInputs = await this.buildWorkflowInputs(params, healthRecordData);

      // 4. 调用统一工作流
      const workflowResponse = await this.callUnifiedWorkflow(workflowInputs, params.modelType);

      // 5. 处理工作流结果
      const processResult = await this.processWorkflowResults(
        workflowResponse,
        params.orderId,
        params.customerId,
        params.skipSave
      );


      return {
        success: true,
        orderId: params.orderId.toString(),
        healthAnalysis: processResult.healthAnalysis,
        followupScript: processResult.followupScript,
        message: "统一工作流处理完成"
      };

    } catch (error) {

      console.log('工作流失败', error)

      this.logger.error(`统一工作流处理失败: ${error.message}`, error.stack);
      // 抛出异常，让调用方处理（队列会进入失败队列，HTTP会返回错误）
      throw error;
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
      includeSurvey: false, // 统一工作流不包含问卷数据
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

    return healthRecordData;
  }

  /**
   * 获取体检对比数据
   * 包含客户的所有历史体检记录，用于纵向对比分析
   */
  private async getExamComparisonData(params: UnifiedWorkflowParams): Promise<any> {
    try {
      // 从订单获取客户ID
      const customerId = params.customerId || await this.getCustomerIdFromOrder(params.orderId);

      this.logger.log(`获取客户 ${customerId} 的体检对比数据`);

      // 调用ExamService的getCustomerExamComparisonData方法
      const examComparisonData = await this.examService.getCustomerExamComparisonData(customerId);

      if (!examComparisonData) {
        this.logger.warn(`客户 ${customerId} 没有体检对比数据`);
        return null;
      }

      this.logger.log(`成功获取客户 ${customerId} 的体检对比数据，包含 ${examComparisonData.orders.length} 次体检记录`);

      return examComparisonData;
    } catch (error) {
      this.logger.error(`获取体检对比数据失败: ${error.message}`, error.stack);
      // 体检对比数据获取失败不应该中断整个流程，返回null继续执行
      return null;
    }
  }

  /**
   * 构造工作流输入参数
   */
  private async buildWorkflowInputs(
    params: UnifiedWorkflowParams,
    healthRecordData: any
  ): Promise<Record<string, any>> {
    const unifiedApiKey = this.getUnifiedApiKey(params.modelType);

    // 上传整合后的健康记录数据文件（包含体检对比数据）
    const healthRecordFileId = await this.difyApiService.uploadFile(
      healthRecordData,
      `health-record-${params.orderId}.json`,
      unifiedApiKey
    );

    this.logger.log(`健康档案数据已上传，文件ID: ${healthRecordFileId}，包含体检对比数据: ${!!healthRecordData.examComparisonData}`);

    // 构建输入参数
    const inputs: Record<string, any> = {
      customerFileJson: {
        transfer_method: "local_file",
        upload_file_id: healthRecordFileId,
        type: "custom",
      },
      order_id: params.orderId.toString(),
      task_type: "unified_workflow",
      fieldsInfo: params.fieldsInfo || "",
      source: params.source, // 传递调用来源到工作流
    };

    // 组装工作流配置对象
    const workflowConfig: Record<string, any> = {};

    // 处理提示词：优先使用传递的自定义提示词，否则从数据库获取正式版本
    if (params.customPrompts) {
      workflowConfig.customPrompts = params.customPrompts;
      this.logger.log(`使用传递的自定义提示词: ${JSON.stringify(params.customPrompts)}`);
    } else {
      // 从数据库获取正式版本的提示词
      const officialPrompt = await this.getOfficialPromptFromDatabase();
      if (officialPrompt) {
        workflowConfig.customPrompts = officialPrompt;
        this.logger.log(`使用数据库正式版本提示词: ${officialPrompt.versionName}`);
      } else {
        this.logger.warn('未找到正式版本提示词，将使用工作流默认提示词');
      }
    }

    // 添加功能配置（控制是否跳过解读、转诊）
    const features = params.features || {};
    workflowConfig.skipHealthAnalysis = features.skipHealthAnalysis === true; // 默认false（不跳过）
    workflowConfig.skipReferral = features.skipReferral === true; // 默认false（不跳过）

    this.logger.log(
      `工作流功能配置 - 健康解读: ${workflowConfig.skipHealthAnalysis ? '跳过' : '生成'}, ` +
      `转诊建议: ${workflowConfig.skipReferral ? '跳过' : '生成'}`
    );

    // 将配置对象序列化后传递
    inputs.workflow_config = JSON.stringify(workflowConfig);

    return inputs;
  }

  /**
   * 从数据库获取正式版本的提示词
   */
  private async getOfficialPromptFromDatabase() {
    try {
      const officialPrompt = await this.scriptPromptTemplateService.getOfficialPrompt();
      return {
        mainPrompt: officialPrompt.mainPrompt,
        stylePrompt: officialPrompt.stylePrompt,
        versionName: officialPrompt.versionName
      };
    } catch (error) {
      this.logger.error(`获取正式版本提示词失败: ${error.message}`, error.stack);
      return null;
    }
  }

  /**
   * 调用统一工作流
   */
  private async callUnifiedWorkflow(inputs: Record<string, any>, modelType?: string): Promise<WorkflowResponse> {
    const unifiedApiKey = this.getUnifiedApiKey(modelType);

    this.logger.log(`调用统一工作流，API Key: ${unifiedApiKey}`);

    const workflowResult = await this.difyApiService.runWorkflow(inputs, unifiedApiKey);

    return {
      text: workflowResult?.text,
      scriptText: workflowResult?.scriptText,
      referral_reasons: workflowResult?.referral_reasons,
      ABJSON: workflowResult?.ABJSON
    };
  }

  /**
   * 处理工作流结果
   */
  private async processWorkflowResults(
    results: WorkflowResponse,
    orderId: number,
    customerId?: number,
    skipSave?: boolean
  ): Promise<{
    healthAnalysis?: ProcessResult;
    followupScript?: ProcessResult;
  }> {
    const processResults: any = {};
    const errors: string[] = [];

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
        errors.push(`健康分析失败: ${error.message}`);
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
        errors.push(`随访话术失败: ${error.message}`);
        processResults.followupScript = {
          success: false,
          error: error.message,
          message: `随访话术处理失败: ${error.message}`
        };
      }
    }



    // 处理转诊结果
    if (results.referral_reasons) {
      try {
        await this.processReferralWorkflowResult(results.referral_reasons, orderId);
        processResults.referral = {
          success: true,
          data: results.referral_reasons,
          message: "转诊处理成功"
        };

      } catch (error) {
        this.logger.error(`转诊处理失败: ${error.message}`, error.stack);
        errors.push(`转诊失败: ${error.message}`);
        processResults.referral = {
          success: false,
          error: error.message,
          message: `转诊处理失败: ${error.message}`
        };
      }
    }

    // 如果有任何错误，抛出异常
    if (errors.length > 0) {
      throw new Error(`工作流结果处理失败: ${errors.join('; ')}`);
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
   * 处理一建转诊结果
   * 将转诊原因保存到数据库
   */
  private async processReferralWorkflowResult(
    referralReasonsStr: string,
    orderId: number
  ): Promise<void> {
    try {

      if (referralReasonsStr) {
        const referralReasons = JSON.parse(referralReasonsStr);
        this.logger.log(`处理一建转诊，订单ID: ${orderId}，原因数量: ${Array.isArray(referralReasons) ? referralReasons.length : 0}`);
        this.logger.debug?.(`转诊原因: ${referralReasonsStr}`);
        // 将 ReferralReason 转换为 CreateReferralReasonDto
        const reasonDtos: CreateReferralReasonDto[] = referralReasons.map((reason) => ({
          reasonDescription: reason.reason_description,
          severity: reason.severity,
          source: reason.source ?? "ai",
          healthIndicatorType: reason.health_indicator_type,
          healthIndicatorValue: reason.health_indicator_value,
          suggestion: reason.suggestion,
          recommendedDepartmentKey: reason.recommended_department_key,
          recommendedDepartmentName: reason.recommended_department_name,
          recommendedDepartmentIcon: reason.recommended_department_icon,
          recommendedDepartmentDescription: reason.recommended_department_description,
          recommendedDepartmentIconColor: reason.recommended_department_icon_color,
        }));
        // 先删除该订单下所有 AI 生成的原因，再进行保存，避免重复与相似堆叠
        await this.referralReasonService.removeAiReasonsByOrderId(orderId);
        await this.referralReasonService.createReasonsForOrder(orderId, reasonDtos, undefined);
        this.logger.log(`成功保存 ${reasonDtos.length} 条转诊原因到订单 ${orderId}`);
      }
    } catch (error) {
      this.logger.error(`保存转诊原因失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 处理AB类异常分类结果(从ABJSON字段中提取)
   */
  private async processAbnormalClassifications(
    results: WorkflowResponse,
    orderId: number,
    customerId: number,
  ): Promise<void> {
    try {
      // 先解析ABJSON字段
      let abData: any;
      if (typeof results.ABJSON === 'string') {
        abData = JSON.parse(results.ABJSON); // 解析失败直接抛出，触发重试
      } else if (typeof results.ABJSON === 'object') {
        abData = results.ABJSON;
      } else {
        throw new Error('ABJSON字段不存在或格式不正确');
      }

      this.logger.log('开始处理AB类异常数据');

      const categories = [
        { key: 'abnormal_a_lab', type: 'A' as const, category: 'lab' as const },
        { key: 'abnormal_a_imaging', type: 'A' as const, category: 'imaging' as const },
        { key: 'abnormal_b_lab', type: 'B' as const, category: 'lab' as const },
        { key: 'abnormal_b_imaging', type: 'B' as const, category: 'imaging' as const },
      ];

      // 收集处理失败的分类，循环结束后统一抛出
      const failedCategories: string[] = [];

      for (const { key, type, category } of categories) {
        const data = abData[key];
        if (!data) continue;

        this.logger.log(`处理${type}类${category === 'lab' ? '检验' : '影像'}异常数据`);

        try {
          // 解析JSON数据(可能是字符串或对象)
          const parsed = typeof data === 'string' ? JSON.parse(data) : data;

          // 提取思考过程(支持中英文字段名)
          const thinkingProcess = parsed.thinking_process || parsed.思考过程 || '';

          // 提取项目列表(支持中英文字段名)
          const items = parsed.items || parsed.检查项目 || [];

          if (!Array.isArray(items) || items.length === 0) {
            this.logger.warn(`${type}类${category}异常数据中没有项目列表`);
            continue;
          }

          // 格式化项目数据
          const formattedItems = items.map(item => ({
            itemName: item.Item || item.检查名称 || item.item_name || item.item || '',
            result: item.result || item.检查结果 || '',
            reason: item.reason || item.原因 || '',
          }));

          // 保存到数据库
          await this.abnormalClassificationService.saveBatchWithItems(
            orderId,
            customerId,
            type,
            category,
            thinkingProcess,
            formattedItems,
          );

          this.logger.log(
            `成功保存${type}类${category === 'lab' ? '检验' : '影像'}异常 ` +
            `${formattedItems.length}条记录`,
          );
        } catch (error) {
          this.logger.error(
            `处理${type}类${category}异常失败: ${error.message}`,
            error.stack,
          );
          // 记录失败但继续处理其他类型，最后统一抛出
          failedCategories.push(`${type}类${category}`);
        }
      }

      // 如果有任何分类处理失败，抛出错误以触发队列重试
      if (failedCategories.length > 0) {
        throw new Error(`以下分类处理失败: ${failedCategories.join(', ')}`);
      }
    } catch (error) {
      this.logger.error(`处理AB类异常分类失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 处理AB类异常检测工作流
   * 专门用于生成AB类异常数据，使用独立的API Key
   */
  async processAbnormalDetection(
    params: UnifiedWorkflowParams
  ): Promise<UnifiedWorkflowResult> {
    // 功能开关：从系统配置读取 followup.enable_ab_generator (控制是否调用大模型生成AB类JSON)
    const configValue = await this.systemConfigService.getConfigValue('followup.enable_ab_generator');
    const isEnabled = configValue !== 'false' && configValue !== '0' && configValue !== false;

    if (!isEnabled) {
      this.logger.log('AB类异常生成功能已禁用（System_Config: followup.enable_ab_generator=false），跳过大模型调用');
      return { success: true, orderId: params.orderId.toString(), message: 'AB类异常生成已禁用' };
    }

    try {
      this.logger.log(`开始处理订单 ${params.orderId} 的AB类异常检测，调用来源: ${params.source}`);

      // 1. 获取健康档案数据
      const healthRecordData = await this.getHealthRecordData(params);

      // 2. 获取体检对比数据并整合到健康档案中
      const examComparisonData = await this.getExamComparisonData(params);
      if (examComparisonData) {
        healthRecordData.examComparisonData = examComparisonData;
      }

      // 3. 构造工作流输入参数
      // 注意：这里使用AB检测专用的API Key上传文件和运行工作流
      const abApiKey = this.getAbApiKey();

      // 上传文件
      const healthRecordFileId = await this.difyApiService.uploadFile(
        healthRecordData,
        `health-record-${params.orderId}-ab.json`,
        abApiKey
      );

      this.logger.log(`AB检测数据已上传，文件ID: ${healthRecordFileId}`);

      // 构建输入参数
      const inputs: Record<string, any> = {
        customerFileJson: {
          transfer_method: "local_file",
          upload_file_id: healthRecordFileId,
          type: "custom",
        },
        order_id: params.orderId.toString(),
        task_type: "ab_detection", // 任务类型标记
        fieldsInfo: params.fieldsInfo || "",
        source: params.source,
      };

      // 4. 调用工作流
      this.logger.log(`调用AB检测工作流，API Key: ${abApiKey}`);
      const workflowResult = await this.difyApiService.runWorkflow(inputs, abApiKey);

      // 5. 只处理AB类异常分类结果
      if (workflowResult?.ABJSON) {
        const targetCustomerId = params.customerId || await this.getCustomerIdFromOrder(params.orderId);
        await this.processAbnormalClassifications(
          { ...workflowResult, text: '', scriptText: '', referral_reasons: [] }, // 构造一个只包含ABJSON的响应对象
          params.orderId,
          targetCustomerId
        );
      } else {
        this.logger.warn(`AB检测工作流未返回ABJSON数据`);
      }

      return {
        success: true,
        orderId: params.orderId.toString(),
        message: "AB类异常检测处理完成"
      };

    } catch (error) {
      this.logger.error(`AB类异常检测处理失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取统一工作流API Key
   */
  private getUnifiedApiKey(modelType?: string): string {
    if (modelType === 'baichuan') {
      const apiKey = this.configService.get<string>('DIFY_UNIFIED_WORKFLOW_API_KEY_baichuan');
      if (apiKey) return apiKey;
      this.logger.warn('未配置百川模型API Key (DIFY_UNIFIED_WORKFLOW_API_KEY_baichuan)，将使用默认Key');
    }

    const apiKey = this.configService.get<string>('DIFY_UNIFIED_WORKFLOW_API_KEY');
    if (!apiKey) {
      throw new Error('未配置 DIFY_UNIFIED_WORKFLOW_API_KEY 环境变量');
    }
    return apiKey;
  }

  /**
   * 获取AB类异常检测专用的API Key
   */
  private getAbApiKey(): string {
    const apiKey = this.configService.get<string>('DIFY_AB_API_KEY');
    if (!apiKey) {
      throw new Error('未配置 DIFY_AB_API_KEY 环境变量');
    }
    return apiKey;
  }
}

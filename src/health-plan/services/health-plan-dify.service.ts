import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DifyApiService } from '../../order/dify-api.service';
import { HealthPlanType } from '../entities/health-plan.entity';

/**
 * 健康管理方案生成选项接口
 */
export interface HealthPlanGenerationOptions {
  includeDiagnosis?: boolean;      // 是否包含诊断结果分析
  includeLifestyle?: boolean;      // 是否包含生活方式建议
  includeFollowup?: boolean;       // 是否包含随访计划安排
  customPrompt?: string;           // 自定义特殊要求
}

/**
 * Dify工作流输入参数接口
 */
export interface DifyWorkflowInputs {
  customerFileJson: {
    transfer_method: string;
    upload_file_id: string;
    type: string;
  };
  planType: HealthPlanType;
  systemPrompt: string;            // 系统角色提示词
  userPrompt: string;              // 用户提示词
  // 直接放在根级别的选项字段，满足Dify工作流要求
  // Dify工作流期望select类型的字符串值
  includeDiagnosis: string;        // 是否包含诊断结果分析 ("true"/"false")
  includeLifestyle: string;        // 是否包含生活方式建议 ("true"/"false")
  includeFollowup: string;         // 是否包含随访计划安排 ("true"/"false")
  generationOptions: HealthPlanGenerationOptions; // 生成选项参数
  customPrompt: string;            // 完整的自定义提示词
}

/**
 * 健康管理方案专用的Dify服务
 */
@Injectable()
export class HealthPlanDifyService {
  private readonly logger = new Logger(HealthPlanDifyService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly difyApiService: DifyApiService,
  ) {}

  /**
   * 根据方案类型获取对应的系统提示词
   */
  private getSystemPromptByPlanType(planType: HealthPlanType): string {
    const prompts: Record<HealthPlanType, string> = {
      [HealthPlanType.CARDIOVASCULAR]: '心脑血管健康管理专家',
      [HealthPlanType.CANCER]: '肿瘤健康管理专家',
      [HealthPlanType.METABOLISM]: '代谢健康管理专家',
      [HealthPlanType.MUSCULOSKELETAL]: '骨肌健康管理专家',
      [HealthPlanType.MENOPAUSE]: '妇女健康管理专家'
    };

    return prompts[planType] || prompts[HealthPlanType.CARDIOVASCULAR];
  }

  /**
   * 构建用户提示词
   */
  private buildUserPrompt(
    customerName: string,
    options: HealthPlanGenerationOptions = {}
  ): string {
    let userPrompt = `客户姓名：${customerName}`;
    
    if (options.customPrompt?.trim()) {
      const specialRequest = options.customPrompt.length > 150 
        ? options.customPrompt.substring(0, 150) + '...'
        : options.customPrompt;
      userPrompt += `\n特殊要求：${specialRequest}`;
    }

    return userPrompt;
  }

  /**
   * 构建包含选项的完整提示词
   */
  private buildCustomPrompt(options: HealthPlanGenerationOptions): string {
    const parts: string[] = [];
    
    if (options.includeDiagnosis) parts.push('诊断分析');
    if (options.includeLifestyle) parts.push('生活方式建议');
    if (options.includeFollowup) parts.push('随访计划');
    
    let prompt = `生成健康管理方案，包含：${parts.join('、')}`;
    
    if (options.customPrompt?.trim()) {
      const specialRequest = options.customPrompt.length > 100 
        ? options.customPrompt.substring(0, 100) + '...'
        : options.customPrompt;
      prompt += `。特殊要求：${specialRequest}`;
    }
    
    return prompt;
  }

  /**
   * 生成健康管理方案
   */
  async generateHealthPlan(
    customerId: number,
    customerName: string,
    planType: HealthPlanType,
    healthRecordData: Record<string, any>,
    options: HealthPlanGenerationOptions = {}
  ): Promise<string> {
    try {
      this.logger.log(`开始为客户 ${customerName} 生成 ${planType} 类型的健康管理方案`);
      this.logger.log(`客户ID: ${customerId}, 方案类型: ${planType}`);
      this.logger.log(`生成选项: ${JSON.stringify(options)}`);
      this.logger.log(`健康记录数据类型: ${typeof healthRecordData}, 键数量: ${Object.keys(healthRecordData).length}`);
      this.logger.log(`健康记录数据预览: ${JSON.stringify(healthRecordData).substring(0, 500)}...`);
      this.logger.log(`开始执行健康管理方案生成流程...`);
      this.logger.log(`步骤1: 验证配置参数...`);
      this.logger.log(`配置参数验证完成`);

      // 步骤2: 获取Dify API密钥
      this.logger.log(`步骤2: 获取Dify API密钥...`);
      const effectiveApiKey = this.configService.get('DIFY_API_KEY_Healthplan_AiDify', '');
      if (!effectiveApiKey) {
        this.logger.error('Dify API密钥未配置');
        this.logger.error(`配置检查: DIFY_API_KEY_Healthplan_AiDify = ${this.configService.get('DIFY_API_KEY_Healthplan_AiDify', '未设置')}`);
        this.logger.error(`请检查.env文件中的DIFY_API_KEY_Healthplan_AiDify配置`);
        throw new Error('Dify API密钥未配置');
      }
      this.logger.log(`API密钥验证成功`);
      this.logger.log(`Dify配置检查: 上传URL=${this.configService.get('DIFY_UPLOAD_URL', '未设置')}, 工作流URL=${this.configService.get('DIFY_WORKFLOW_URL', '未设置')}`);

      // 步骤3: 先上传文件，再执行工作流
      this.logger.log(`步骤3: 上传健康数据文件...`);

      // 将健康数据转换为JSON字符串并上传
      const healthDataJson = JSON.stringify(healthRecordData);
      const fileName = `health_record_${customerId}_${Date.now()}.json`;

      // 上传文件到Dify
      const uploadedFileId = await this.difyApiService.uploadFile(
        healthDataJson, 
        fileName, 
        effectiveApiKey
      );

      this.logger.log(`健康数据文件上传成功，文件ID: ${uploadedFileId}`);

      // 构建工作流输入参数
      const inputs: DifyWorkflowInputs = {
        customerFileJson: {
          transfer_method: "local_file",
          upload_file_id: uploadedFileId,
          type: "custom",
        }, // 传递完整的文件对象结构
        planType: planType,                 // 健康管理方案类型
        systemPrompt: this.getSystemPromptByPlanType(planType), // 系统角色提示词
        userPrompt: this.buildUserPrompt(customerName, options), // 用户提示词
        // 将选项字段直接放在根级别，满足Dify工作流要求
        // Dify工作流期望select类型的字符串值，所以转换为字符串
        includeDiagnosis: options.includeDiagnosis === true ? "true" : "false",
        includeLifestyle: options.includeLifestyle === true ? "true" : "false",
        includeFollowup: options.includeFollowup === true ? "true" : "false",
        generationOptions: {                // 保留原有的生成选项参数
          includeDiagnosis: options.includeDiagnosis === true,
          includeLifestyle: options.includeLifestyle === true,
          includeFollowup: options.includeFollowup === true,
          customPrompt: options.customPrompt || ""
        },
        customPrompt: this.buildCustomPrompt(options) || "请生成专业的健康管理方案" // 完整的自定义提示词
      };

      this.logger.log(`工作流输入参数: ${JSON.stringify(inputs)}`);

      // 步骤4: 执行Dify工作流
      this.logger.log(`步骤4: 执行Dify工作流...`);
      this.logger.log(`开始执行Dify工作流，使用API密钥: ${effectiveApiKey.substring(0, 8)}...`);
      const workflowResult: any = await this.difyApiService.runWorkflow(inputs, effectiveApiKey);

      // 步骤5: 处理返回结果
      this.logger.log(`步骤5: 处理工作流返回结果...`);
      this.logger.log(`工作流执行结果: ${JSON.stringify(workflowResult)}`);
      
      let generatedContent = '';
      
      // 检查工作流结果的结构
      if (workflowResult && typeof workflowResult === 'object') {
        // 尝试从不同的字段获取内容
        const result = workflowResult as Record<string, any>;
        generatedContent = result.text || 
                         result.content || 
                         result.message || 
                         result.result || 
                         JSON.stringify(workflowResult);
      } else if (typeof workflowResult === 'string') {
        generatedContent = workflowResult;
      } else if (workflowResult === null || workflowResult === undefined) {
        throw new Error('Dify工作流返回结果为空');
      }

      // 如果结果是字符串，尝试解析为JSON
      if (typeof generatedContent === 'string' && generatedContent.trim()) {
        try {
          const parsed = JSON.parse(generatedContent) as Record<string, any>;
          generatedContent = parsed.content || parsed.text || parsed.message || generatedContent;
        } catch (parseError) {
          this.logger.warn('无法解析工作流结果为JSON，保持原始格式');
        }
      }

      if (!generatedContent || typeof generatedContent !== 'string') {
        this.logger.error(`工作流返回的内容格式无效: ${JSON.stringify(workflowResult)}`);
        this.logger.error(`生成的内容: ${generatedContent}`);
        throw new Error('Dify工作流返回的内容格式无效');
      }

      // 步骤6: 验证生成内容
      this.logger.log(`步骤6: 验证生成内容...`);
      this.logger.log(`成功为客户 ${customerName} 生成健康管理方案，内容长度: ${generatedContent.length} 字符`);
      this.logger.log(`生成的内容预览: ${generatedContent.substring(0, 200)}...`);
      this.logger.log(`健康管理方案生成完成！`);
      return generatedContent;

    } catch (error) {
      this.logger.error(`健康管理方案生成失败！`);
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : '';
      this.logger.error(`生成健康管理方案失败: ${errorMessage}`, errorStack);
      
      // 如果是配置错误，提供更详细的错误信息
      if (errorMessage.includes('Dify API密钥未配置')) {
        this.logger.error(`配置检查: DIFY_API_KEY_Healthplan_AiDify = ${this.configService.get('DIFY_API_KEY_Healthplan_AiDify', '未设置')}`);
        this.logger.error(`配置检查: DIFY_UPLOAD_URL = ${this.configService.get('DIFY_UPLOAD_URL', '未设置')}`);
        this.logger.error(`配置检查: DIFY_WORKFLOW_URL = ${this.configService.get('DIFY_WORKFLOW_URL', '未设置')}`);
      } else if (errorMessage.includes('工作流执行失败')) {
        this.logger.error(`工作流执行失败，请检查Dify服务是否正常运行`);
        this.logger.error(`配置检查: DIFY_WORKFLOW_URL = ${this.configService.get('DIFY_WORKFLOW_URL', '未设置')}`);
      } else if (errorMessage.includes('工作流返回结果为空')) {
        this.logger.error(`工作流返回结果为空，请检查Dify工作流配置`);
      } else if (errorMessage.includes('内容格式无效')) {
        this.logger.error(`工作流返回内容格式无效，请检查Dify工作流输出配置`);
      }
      
      this.logger.error(`健康管理方案生成流程终止`);
      throw new HttpException(
        `生成健康管理方案失败: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
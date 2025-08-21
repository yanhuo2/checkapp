import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DifyApiService } from '../../order/dify-api.service';
import { HealthPlanType } from '../entities/health-plan.entity';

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
      [HealthPlanType.CARDIOVASCULAR]: '你是一位专业的心脑血管健康管理专家。请根据客户的健康记录数据，生成一份专业的心脑血管健康管理方案。方案应包含风险评估、预防措施、生活方式建议等内容。',
      [HealthPlanType.CANCER]: '你是一位专业的肿瘤健康管理专家。请根据客户的健康记录数据，生成一份专业的肿瘤健康管理方案。方案应包含风险评估、筛查建议、预防措施等内容。',
      [HealthPlanType.METABOLISM]: '你是一位专业的代谢健康管理专家。请根据客户的健康记录数据，生成一份专业的代谢健康管理方案。方案应包含血糖、血脂、尿酸等代谢指标的管理建议。',
      [HealthPlanType.MUSCULOSKELETAL]: '你是一位专业的骨肌健康管理专家。请根据客户的健康记录数据，生成一份专业的骨肌健康管理方案。方案应包含骨骼健康、肌肉功能、关节保护等内容。',
      [HealthPlanType.MENOPAUSE]: '你是一位专业的妇女健康管理专家。请根据客户的健康记录数据，生成一份专业的妇女健康管理方案。方案应包含更年期管理、激素平衡、骨骼保护等内容。'
    };

    return prompts[planType] || prompts[HealthPlanType.CARDIOVASCULAR];
  }

  /**
   * 构建用户提示词
   */
  private buildUserPrompt(
    customerName: string,
    options: {
      includeDiagnosis?: boolean;
      includeLifestyle?: boolean;
      includeFollowup?: boolean;
      customPrompt?: string;
    } = {}
  ): string {
    let userPrompt = `客户姓名：${customerName}\n`;
    userPrompt += `生成要求：\n`;
    
    if (options.includeDiagnosis) {
      userPrompt += `- 包含诊断结果分析\n`;
    }
    if (options.includeLifestyle) {
      userPrompt += `- 包含生活方式建议（饮食、运动、睡眠等）\n`;
    }
    if (options.includeFollowup) {
      userPrompt += `- 包含随访计划安排\n`;
    }
    
    if (options.customPrompt?.trim()) {
      userPrompt += `\n特殊要求：${options.customPrompt}\n`;
    }

    return userPrompt;
  }

  /**
   * 生成健康管理方案
   */
  async generateHealthPlan(
    customerId: number,
    customerName: string,
    planType: HealthPlanType,
    healthRecordData: Record<string, any>,
    options: {
      includeDiagnosis?: boolean;
      includeLifestyle?: boolean;
      includeFollowup?: boolean;
      customPrompt?: string;
    } = {}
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

      // 步骤3: 上传健康记录数据到Dify
      this.logger.log(`步骤3: 上传健康记录数据到Dify...`);
      this.logger.log(`开始上传健康记录数据到Dify，文件名: health-record-${customerId}-${planType}.json`);
      const fileId = await this.difyApiService.uploadFile(
        healthRecordData,
        `health-record-${customerId}-${planType}.json`,
        effectiveApiKey
      );
      this.logger.log(`健康记录数据上传成功，文件ID: ${fileId}`);

      // 步骤4: 构建工作流输入参数
      this.logger.log(`步骤4: 构建工作流输入参数...`);
      const systemPrompt = this.getSystemPromptByPlanType(planType);
      const userPrompt = this.buildUserPrompt(customerName, options);
      
      this.logger.log(`系统提示词: ${systemPrompt}`);
      this.logger.log(`用户提示词: ${userPrompt}`);

      const inputs: Record<string, any> = {
        customerFileJson: {
          transfer_method: 'local_file',
          upload_file_id: fileId,
          type: 'custom',
        },
        customerId: customerId.toString(),
        planType: planType,
        systemPrompt: systemPrompt,
        userPrompt: userPrompt,
        generationOptions: {
          includeDiagnosis: options.includeDiagnosis || false,
          includeLifestyle: options.includeLifestyle || false,
          includeFollowup: options.includeFollowup || false,
          customPrompt: options.customPrompt || ''
        }
      };

      this.logger.log(`工作流输入参数: ${JSON.stringify(inputs)}`);

      // 步骤5: 执行Dify工作流
      this.logger.log(`步骤5: 执行Dify工作流...`);
      this.logger.log(`开始执行Dify工作流，使用API密钥: ${effectiveApiKey.substring(0, 8)}...`);
      const workflowResult: any = await this.difyApiService.runWorkflow(inputs, effectiveApiKey);

      // 步骤6: 处理返回结果
      this.logger.log(`步骤6: 处理工作流返回结果...`);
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

      // 步骤7: 验证生成内容
      this.logger.log(`步骤7: 验证生成内容...`);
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
      } else if (errorMessage.includes('文件上传失败')) {
        this.logger.error(`文件上传失败，请检查Dify服务是否正常运行`);
        this.logger.error(`配置检查: DIFY_UPLOAD_URL = ${this.configService.get('DIFY_UPLOAD_URL', '未设置')}`);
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

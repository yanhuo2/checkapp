import { Injectable, Logger, Inject, forwardRef } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ConfigService } from "@nestjs/config";
import { AiScriptRecord } from "../entities/ai-script-record.entity";
import { FollowupTaskDict } from "../entities/followup-task-dict.entity";
import { CreateAiScriptRecordDto } from "../dto/create-ai-script-record.dto";
import { GenerateFollowupScriptDto } from "../dto/generate-followup-script.dto";
import { DifyApiService } from "../../dify/dify-api.service";
import { HealthRecordService } from "../../health-record/health-record.service";
import { OrderService } from "../../order/order.service";
import concatenateAIScriptFields from "../../../utils/AiDifyScript";

/**
 * AI话术服务类
 */
@Injectable()
export class AiScriptService {
  private readonly logger = new Logger(AiScriptService.name);

  constructor(
    @InjectRepository(AiScriptRecord)
    private readonly aiScriptRecordRepository: Repository<AiScriptRecord>,
    @InjectRepository(FollowupTaskDict)
    private readonly followupTaskDictRepository: Repository<FollowupTaskDict>,
    private readonly difyApiService: DifyApiService,
    private readonly configService: ConfigService,
    private readonly healthRecordService: HealthRecordService,
    @Inject(forwardRef(() => OrderService))
    private readonly orderService: OrderService
  ) {}

  /**
   * 获取随访类型列表
   */
  async getFollowupTypes(): Promise<any[]> {
    try {
      const followupTypes = await this.followupTaskDictRepository.find({
        where: { isActive: true },
        order: { sortOrder: 'ASC' }
      });

      // 转换为前端需要的格式
      return followupTypes.map(type => ({
        id: type.id,
        typeName: type.name, // 使用 name 作为 typeName
        typeCode: type.code,
        description: type.category,
        isActive: type.isActive
      }));
    } catch (error) {
      this.logger.error(`获取随访类型列表失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 根据客户ID获取历史随访话术记录
   */
  async getCustomerScripts(customerId: number): Promise<AiScriptRecord[]> {
    return await this.aiScriptRecordRepository.find({ where: { customerId } });
  }

  /**
   * 根据客户ID获取最新一条随访话术记录
   */
  async getLatestCustomerScript(
    customerId: number
  ): Promise<AiScriptRecord | null> {
    return await this.aiScriptRecordRepository.findOne({
      where: { customerId },
      order: { createdAt: "DESC" },
    });
  }

  /**
   * 创建AI话术记录
   */
  async create(
    createAiScriptRecordDto: CreateAiScriptRecordDto
  ): Promise<AiScriptRecord> {
    const aiScriptRecord = this.aiScriptRecordRepository.create(
      createAiScriptRecordDto
    );
    return await this.aiScriptRecordRepository.save(aiScriptRecord);
  }

  /**
   * 获取所有AI话术记录
   */
  async findAll(): Promise<AiScriptRecord[]> {
    return await this.aiScriptRecordRepository.find();
  }

  /**
   * 根据ID获取AI话术记录
   */
  async findOne(id: number): Promise<AiScriptRecord> {
    return await this.aiScriptRecordRepository.findOne({ where: { id } });
  }

  /**
   * 根据客户ID查找AI话术记录
   */
  async findByCustomerId(customerId: number): Promise<AiScriptRecord[]> {
    return await this.aiScriptRecordRepository.find({ where: { customerId } });
  }

  /**
   * 生成AI随访话术
   */
  async generateFollowupScript(
    generateScriptDto: GenerateFollowupScriptDto
  ): Promise<{
    success: boolean;
    data?: string;
    message?: string;
    error?: string;
  }> {
    try {
      const {
        customerId,
        followupType,
        typeId,
        scriptTone,
        scriptLength,
        keyContent,
        supplementaryRequirements,
        fieldsInfo,
      } = generateScriptDto;

      // 1. 获取客户的最新订单
      const latestOrder = await this.orderService.getLatestOrderByCustomerId(
        parseInt(customerId)
      );

      if (!latestOrder) {
        throw new Error("未找到订单记录");
      }

      // 2. 根据最新订单ID获取健康记录数据
      const res = await this.healthRecordService.getHealthRecordByOrder(
        latestOrder.ID, // 订单ID转换为字符串
        {
          includeBasicInfo: true,
          includeMedicalHistory: true,
          includeMedication: true,
          includeLifestyle: true,
          includePhysicalExam: true,
          includeExam: true,
          includeSurvey: true,
          includeSummaries: true,
          includeSummariesAiDify: true,
        }
      );

      // 整合订单时间
      const healthRecordResult = {
        ...res,
        orderTime: latestOrder.orderTime,
      };

      // 3. 调用Dify API生成话术，直接使用uploadFile和runWorkflow方法
      const scriptApiKey = this.configService.get<string>("DIFY_API_KEY_Script_AiDify");
      
      if (!scriptApiKey) {
        throw new Error(
          '随访话术API Key未配置，请在环境变量中设置 DIFY_API_KEY_Script_AiDify'
        );
      }

      // 1. 上传健康记录数据
      const fileId = await this.difyApiService.uploadFile(
        healthRecordResult,
        `ai-script-${customerId}.json`,
        scriptApiKey
      );

      // 2. 执行工作流
      const inputs = {
        customerFileJson: {
          transfer_method: "local_file",
          upload_file_id: fileId,
          type: "custom",
        },
        order_id: customerId.toString(),
        task_type: "followup_script_generation",
        fieldsInfo, // 传递字段信息给AI服务
      };

      // 工作流输出参数
      const workflowResult = await this.difyApiService.runWorkflow(
        inputs,
        scriptApiKey
      );

      // 3. 解析结果
      let aiResult = workflowResult?.text;

      // 4. 保存话术记录
      const scriptRecord = await this.create({
        customerId: parseInt(customerId),
        followupTypeId: typeId, // 使用typeId而不是转换followupType
        generatedContent: aiResult ?? "",
        operatorId: 1, // 默认操作员ID，可以根据需要调整
        operatorName: "系统",
      });

      return {
        success: true,
        data: aiResult,
        message: "AI随访话术生成成功",
      };
    } catch (error) {
      this.logger.error(`生成随访话术失败: ${error.message}`, error.stack);
      return {
        success: false,
        error: error.message,
        message: `生成随访话术失败: ${error.message}`,
      };
    }
  }

  /**
   * 为订单自动生成随访话术
   * @param orderId 订单ID
   * @param customerId 客户ID（可选，如果不提供会从订单中查找）
   * @returns 生成结果
   */
  async generateFollowupScriptForOrder(
    orderId: number,
    customerId?: number
  ): Promise<{
    success: boolean;
    data?: string;
    message?: string;
    error?: string;
  }> {
    try {
      this.logger.log(`为订单 ${orderId} 自动生成随访话术`);

      // 1. 如果没有提供客户ID，从订单中查找
      let targetCustomerId = customerId;
      if (!targetCustomerId) {
        const customer =
          await this.healthRecordService.findCustomerByOrderId(orderId);
        targetCustomerId = customer.ID;
      }

      // 使用字段拼接函数
      const fieldsInfo = concatenateAIScriptFields({
        followupType: "",
        scriptTone: "专业医学",
        scriptLength: "详细（5分钟）",
        keyContent: "医学重点",
        supplementaryRequirements: "",
      });

      const followupTaskInfo =
        await this.orderService.getFollowupTaskDictByOrderId(orderId);

      // 3. 构造生成话术的DTO
      const generateScriptDto: GenerateFollowupScriptDto = {
        customerId: targetCustomerId.toString(),
        followupType: undefined,
        typeId: followupTaskInfo.dictId,
        scriptTone: undefined,
        scriptLength: undefined,
        keyContent: undefined,
        supplementaryRequirements: undefined,
        fieldsInfo: fieldsInfo,
      };

      // 4. 调用生成方法
      const result = await this.generateFollowupScript(generateScriptDto);

      if (result.success) {
        this.logger.log(`订单 ${orderId} 的随访话术生成成功`);
      } else {
        this.logger.error(
          `订单 ${orderId} 的随访话术生成失败: ${result.error}`
        );
      }

      return result;
    } catch (error) {
      this.logger.error(
        `为订单 ${orderId} 生成随访话术失败: ${error.message}`,
        error.stack
      );
      return {
        success: false,
        error: error.message,
        message: `为订单生成随访话术失败: ${error.message}`,
      };
    }
  }
}

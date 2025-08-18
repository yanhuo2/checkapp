import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Logger,
} from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { ConfigService } from "@nestjs/config";
import { AiScriptService } from "../services/ai-script.service";
import { CreateAiScriptRecordDto } from "../dto/create-ai-script-record.dto";
import { GenerateFollowupScriptDto } from "../dto/generate-followup-script.dto";
import { DifyApiService } from "../../order/dify-api.service";
import { HealthRecordService } from "../../health-record/health-record.service";
import { OrderService } from "../../order/order.service";

/**
 * AI话术控制器
 */
@Controller("ai-script")
export class AiScriptController {
  private readonly logger = new Logger(AiScriptController.name);

  constructor(
    private readonly aiScriptService: AiScriptService,
    private readonly difyApiService: DifyApiService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly healthRecordService: HealthRecordService,
    private readonly orderService: OrderService
  ) {}

  /**
   * 获取所有随访类型
   */
  @Get("followup-types")
  async getFollowupTypes() {
    try {
      const followupTypes = await this.aiScriptService.getFollowupTypes();
      return followupTypes;
    } catch (error) {
      return {
        success: false,
        message: `获取随访类型失败: ${error.message}`,
        error: error.message,
      };
    }
  }

  /**
   * 根据客户ID获取最新一条随访话术记录
   */
  @Get("customer/:customerId/scripts")
  async getCustomerScripts(
    @Param("customerId", ParseIntPipe) customerId: number
  ) {
    try {
      const latestScript =
        await this.aiScriptService.getLatestCustomerScript(customerId);
      return {
        success: true,
        data: latestScript,
      };
    } catch (error) {
      return {
        success: false,
        message: `获取客户话术记录失败: ${error.message}`,
        error: error.message,
      };
    }
  }

  /**
   * 保存AI话术记录
   */
  @Post("save")
  async save(@Body() createAiScriptRecordDto: CreateAiScriptRecordDto) {
    try {
      const result = await this.aiScriptService.create(createAiScriptRecordDto);
      return {
        success: true,
        message: "AI话术记录保存成功",
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: `保存失败: ${error.message}`,
        error: error.message,
      };
    }
  }

  /**
   * 获取所有AI话术记录
   */
  @Get()
  async findAll() {
    try {
      const records = await this.aiScriptService.findAll();
      return {
        success: true,
        data: records,
      };
    } catch (error) {
      return {
        success: false,
        message: `获取记录失败: ${error.message}`,
        error: error.message,
      };
    }
  }

  /**
   * 根据ID获取AI话术记录
   */
  @Get(":id")
  async findOne(@Param("id", ParseIntPipe) id: number) {
    try {
      const record = await this.aiScriptService.findOne(id);
      if (!record) {
        return {
          success: false,
          message: "记录不存在",
        };
      }
      return {
        success: true,
        data: record,
      };
    } catch (error) {
      return {
        success: false,
        message: `获取记录失败: ${error.message}`,
        error: error.message,
      };
    }
  }

  /**
   * 生成AI随访话术
   */
  @Post("generate-followup-script")
  async generateFollowupScript(
    @Body() generateScriptDto: GenerateFollowupScriptDto
  ) {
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
        throw new Error('未找到订单记录');
      }

      // 2. 根据最新订单ID获取健康记录数据
      const healthRecordResult = await this.healthRecordService.getHealthRecordByOrder(
        latestOrder.ID.toString(), // 订单ID转换为字符串
        {
          includeBasicInfo: true,
          includeMedicalHistory: true,
          includeMedication: true,
          includeLifestyle: true,
          includePhysicalExam: true,
          includeExam: true,
          includeSurvey: true,
          includeSummaries: true,
        }
      );
      
      // 3. 调用Dify API生成话术，直接使用uploadFile和runWorkflow方法
      const scriptApiKey = this.configService.get("DIFY_API_KEY_Script_AiDify");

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
      const scriptRecord = await this.aiScriptService.create({
        customerId: parseInt(customerId),
        followupTypeId: typeId, // 使用typeId而不是转换followupType
        generatedContent: aiResult,
        operatorId: 1, // 默认操作员ID，可以根据需要调整
        operatorName: "系统",
      });

      return {
        success: true,
        message: "AI随访话术生成成功",
        data: aiResult,
      };
    } catch (error) {
      return {
        success: false,
        message: `生成随访话术失败: ${error.message}`,
        error: error.message,
      };
    }
  }

  /**
   * 冒烟测试接口
   */
  @Get("admin/test")
  async test(): Promise<{ message: string; timestamp: string }> {
    return {
      message: "AI话术模块运行正常",
      timestamp: new Date().toISOString(),
    };
  }
}

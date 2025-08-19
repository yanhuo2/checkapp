import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Logger,
} from "@nestjs/common";
import { AiScriptService } from "../services/ai-script.service";
import { CreateAiScriptRecordDto } from "../dto/create-ai-script-record.dto";
import { GenerateFollowupScriptDto } from "../dto/generate-followup-script.dto";

/**
 * AI话术控制器
 */
@Controller("ai-script")
export class AiScriptController {
  private readonly logger = new Logger(AiScriptController.name);

  constructor(
    private readonly aiScriptService: AiScriptService
  ) {}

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
   * 获取随访类型列表（无需认证）
   */
  @Get("followup-types")
  async getFollowupTypes() {
    try {
      // 返回默认的随访类型列表
      const followupTypes = [
        { id: 1, typeName: '健康咨询', typeCode: 'health_consultation', description: '健康相关咨询', isActive: true },
        { id: 2, typeName: '用药指导', typeCode: 'medication_guidance', description: '用药相关指导', isActive: true },
        { id: 3, typeName: '复诊提醒', typeCode: 'follow_up_reminder', description: '复诊时间提醒', isActive: true },
        { id: 4, typeName: '生活方式指导', typeCode: 'lifestyle_guidance', description: '生活方式相关建议', isActive: true },
        { id: 5, typeName: '病情随访', typeCode: 'condition_followup', description: '病情变化随访', isActive: true },
        { id: 6, typeName: '重大阳性检后随访', typeCode: 'major_positive_followup', description: '重大阳性检查结果随访', isActive: true },
        { id: 7, typeName: '慢性病管理', typeCode: 'chronic_disease_management', description: '慢性疾病日常管理', isActive: true }
      ];
      
      return {
        success: true,
        data: followupTypes,
        message: "获取随访类型成功"
      };
    } catch (error) {
      return {
        success: false,
        message: `获取随访类型失败: ${error.message}`,
        error: error.message,
        data: []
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
      const result = await this.aiScriptService.generateFollowupScript(generateScriptDto);
      return result;
    } catch (error) {
      return {
        success: false,
        message: `生成随访话术失败: ${error.message}`,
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

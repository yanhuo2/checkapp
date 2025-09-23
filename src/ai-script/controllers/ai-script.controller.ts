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
      // 从数据库获取随访类型列表
      const followupTypes = await this.aiScriptService.getFollowupTypes();
      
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

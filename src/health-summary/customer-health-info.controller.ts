import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiQuery,
} from "@nestjs/swagger";
import { CustomerHealthInfoService } from "./customer-health-info.service";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Order } from "../order/entities/order.entity";
import { SummaryAiDify } from "../order/entities/summary_aidify.entity";
import { SummaryRecheck } from "../summary/entities/summary_recheck.entity";
import { Summary } from "../summary/entities/summary.entity";
import { SystemConfigService } from "../system-config/system-config.service";

@ApiTags("customer-health-info")
@Controller("api/customer-health-info")
export class CustomerHealthInfoController {
  constructor(
    private readonly healthInfoService: CustomerHealthInfoService,
    private readonly httpService: HttpService,
    private readonly systemConfigService: SystemConfigService,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(SummaryAiDify)
    private readonly summaryAiDifyRepository: Repository<SummaryAiDify>,
    @InjectRepository(SummaryRecheck)
    private readonly summaryRecheckRepository: Repository<SummaryRecheck>,
    @InjectRepository(Summary)
    private readonly summaryRepository: Repository<Summary>
  ) {}

  /**
   * 获取客户健康信息汇总
   */
  @Get(":customerId")
  @ApiOperation({ summary: "获取客户健康信息汇总" })
  @ApiParam({ name: "customerId", description: "客户ID" })
  @ApiResponse({ status: 200, description: "成功获取健康信息汇总" })
  async getHealthInfo(@Param("customerId") customerId: string) {
    return this.healthInfoService.getHealthInfo(parseInt(customerId));
  }

  /**
   * 添加既往病史
   */
  @Post(":customerId/medical-history")
  @ApiOperation({ summary: "添加既往病史" })
  @ApiParam({ name: "customerId", description: "客户ID" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        type: {
          type: "string",
          enum: ["SURGERY", "ALLERGY", "CHRONIC", "GENETIC"],
          description: "病史类型",
        },
        content: { type: "string", description: "详细内容" },
        operator: { type: "string", description: "操作人员" },
      },
      required: ["type", "content"],
    },
  })
  async addMedicalHistory(
    @Param("customerId") customerId: string,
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
  @Post(":customerId/medication")
  @ApiOperation({ summary: "添加用药信息" })
  @ApiParam({ name: "customerId", description: "客户ID" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        type: {
          type: "string",
          enum: ["LONG_TERM", "VACCINE"],
          description: "用药类型",
        },
        content: { type: "string", description: "详细内容" },
        operator: { type: "string", description: "操作人员" },
      },
      required: ["type", "content"],
    },
  })
  async addMedication(
    @Param("customerId") customerId: string,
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
  @Put(":customerId/lifestyle")
  @ApiOperation({ summary: "更新生活方式信息" })
  @ApiParam({ name: "customerId", description: "客户ID" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        type: {
          type: "string",
          enum: ["EXERCISE", "DIET", "SLEEP", "MENTAL", "SMOKING", "DRINKING"],
          description: "生活方式类型",
        },
        content: { type: "string", description: "详细内容" },
        operator: { type: "string", description: "操作人员" },
      },
      required: ["type", "content"],
    },
  })
  async updateLifestyle(
    @Param("customerId") customerId: string,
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
  @Delete(":category/:itemId")
  @ApiOperation({ summary: "删除健康信息项目" })
  @ApiParam({
    name: "category",
    description: "健康信息类别",
    enum: ["MEDICAL_HISTORY", "MEDICATION", "LIFESTYLE"],
  })
  @ApiParam({ name: "itemId", description: "项目ID" })
  async deleteHealthItem(
    @Param("category") category: string,
    @Param("itemId") itemId: string
  ) {
    return this.healthInfoService.deleteHealthItem(category, parseInt(itemId));
  }

  /**
   * 获取阳性指标解读
   */
  @Get("interpretation/:customerId")
  @ApiOperation({ summary: "获取阳性指标解读" })
  @ApiParam({ name: "customerId", description: "客户ID" })
  @ApiQuery({ name: "key", description: "指标名称", required: true })
  @ApiQuery({ name: "orderNumber", description: "订单号", required: false })
  @ApiQuery({
    name: "summaryId",
    description: "汇总ID，优先查找本地解读数据",
    required: false,
  })
  @ApiResponse({ status: 200, description: "成功获取阳性指标解读" })
  async getPositiveInterpretation(
    @Param("customerId") customerId: string,
    @Query("key") key: string,
    @Query("orderNumber") orderNumber?: string,
    @Query("summaryId") summaryId?: number
  ) {
    try {
      const hospitalId = await this.systemConfigService.getConfigValue('org.hospital_id');
      
      // 尝试从Summary表获取解读
      if (hospitalId === 24 && summaryId) {
        const summaryResult = await this.getInterpretationFromSummary(summaryId);
        if (summaryResult) {
          return summaryResult;
        }
      }

      // 尝试从本地AI数据获取解读
      if (summaryId) {
        const localResult = await this.getInterpretationFromLocalAI(summaryId, key);
        if (localResult) {
          return localResult;
        }
      }

      // 从第三方API获取解读
      return await this.getInterpretationFromExternalAPI(customerId, key, orderNumber);
    } catch (error) {
      console.error("获取阳性指标解读失败:", error);
      return this.buildErrorResponse();
    }
  }

  /**
   * 从Summary表获取解读
   */
  private async getInterpretationFromSummary(summaryId: number) {
    console.log(`医院ID为24，查询Summary表，summaryId: ${summaryId}`);
    
    const summaryData = await this.summaryRepository.findOne({
      where: { ID: summaryId },
    });

    if (!summaryData?.summaryAdvise) {
      console.log(`未找到Summary数据或summaryAdvise为空`);
      return null;
    }

    console.log(`找到Summary数据，返回summaryAdvise内容`);
    return this.buildSuccessResponse({
      message: { content: summaryData.summaryAdvise },
      medicalAdvice: [this.buildDefaultMedicalAdvice()],
      lifeAdvice: this.buildDefaultLifeAdvice(),
      hasLocalData: true,
      aiGenerated: false,
    }, "summary_table");
  }

  /**
   * 从本地AI数据获取解读
   */
  private async getInterpretationFromLocalAI(summaryId: number, key: string) {
    console.log(`查找本地AI数据，summaryId: ${summaryId}, key: ${key}`);

    const [summaryAiDifyData, summaryRecheckData] = await Promise.all([
      this.summaryAiDifyRepository.findOne({ where: { summaryId } }),
      this.summaryRecheckRepository.find({
        where: { summaryId },
        order: { months: "ASC" },
      }),
    ]);

    if (!summaryAiDifyData && summaryRecheckData.length === 0) {
      console.log(`未找到本地数据，summaryId: ${summaryId}`);
      return null;
    }

    console.log(`找到本地数据: AI=${!!summaryAiDifyData}, 复查记录=${summaryRecheckData.length}条`);
    
    const recheckAdvices = this.buildRecheckAdvices(summaryRecheckData);
    const medicalAdvice = recheckAdvices.length > 0 
      ? recheckAdvices 
      : [this.buildDefaultMedicalAdvice(!!summaryAiDifyData)];

    return this.buildSuccessResponse({
      message: { content: summaryAiDifyData?.content || "暂无详细解读信息" },
      medicalAdvice,
      lifeAdvice: this.buildLifeAdvice(summaryAiDifyData),
      hasLocalData: true,
      aiGenerated: !!summaryAiDifyData,
    }, "local");
  }

  /**
   * 从第三方API获取解读
   */
  private async getInterpretationFromExternalAPI(
    customerId: string,
    key: string,
    orderNumber?: string
  ) {
    console.log("使用第三方API获取解读数据");

    const orderSuffix = await this.getOrderSuffix(customerId, orderNumber);
    const apiUrl = this.buildExternalAPIUrl(key, orderSuffix);
    
    console.log(`调用外部解读API: ${apiUrl}`);

    const response = await firstValueFrom(this.httpService.get(apiUrl));
    const externalData = response.data;
    
    const formattedMedicalAdvice = this.formatExternalMedicalAdvice(externalData.medicalAdvice);

    return this.buildSuccessResponse({
      message: externalData.message || { content: "暂无详细解读信息" },
      medicalAdvice: formattedMedicalAdvice,
      lifeAdvice: externalData.lifeAdvice || this.buildDefaultLifeAdvice(),
      hasLocalData: false,
      aiGenerated: false,
    }, "external");
  }

  /**
   * 获取订单号后缀
   */
  private async getOrderSuffix(customerId: string, orderNumber?: string): Promise<string> {
    if (orderNumber) {
      return orderNumber.slice(-6);
    }

    const latestOrder = await this.orderRepository.findOne({
      where: { userId: parseInt(customerId) },
      order: { orderTime: "DESC" },
    });

    if (latestOrder?.orderCode) {
      console.log(`找到客户 ${customerId} 的最新订单: ${latestOrder.orderCode}`);
      return latestOrder.orderCode.slice(-6);
    }

    console.log(`客户 ${customerId} 没有订单记录，使用默认订单号`);
    return "230038";
  }

  /**
   * 构建外部API URL
   */
  private buildExternalAPIUrl(key: string, orderSuffix: string): string {
    const encodedKey = encodeURIComponent(key);
    return `https://healthcheck.dev.hygeian.com.cn/ConceptualProducts/SumReportInterpretation/GetSumReportInterpretation?key=${encodedKey}&number=${orderSuffix}`;
  }

  /**
   * 格式化外部API的医疗建议
   */
  private formatExternalMedicalAdvice(medicalAdvice: any): any[] {
    if (medicalAdvice && typeof medicalAdvice === "object") {
      return [{
        interval: `${medicalAdvice.interval}个月`,
        checkItem: medicalAdvice.checkItem || "相关检查",
        department: medicalAdvice.department || "专科门诊",
        isAiGenerated: false,
      }];
    }
    return [this.buildDefaultMedicalAdvice()];
  }

  /**
   * 构建复查建议数组
   */
  private buildRecheckAdvices(recheckData: SummaryRecheck[]) {
    return recheckData.map((recheck) => ({
      interval: `${recheck.months}个月`,
      checkItem: recheck.unionNames || "相关检查",
      department: recheck.recommendedDepartments || "专科门诊",
      isAiGenerated: recheck.dataSource === "AiGenerated",
    }));
  }

  /**
   * 构建默认医疗建议
   */
  private buildDefaultMedicalAdvice(isAiGenerated = false) {
    return {
      interval: "6个月",
      checkItem: "相关检查",
      department: "专科门诊",
      isAiGenerated,
    };
  }

  /**
   * 构建生活建议
   */
  private buildLifeAdvice(aiDifyData?: SummaryAiDify) {
    return {
      food: aiDifyData?.food || "请保持均衡饮食",
      exercise: aiDifyData?.exercise || "建议进行适量运动",
    };
  }

  /**
   * 构建默认生活建议
   */
  private buildDefaultLifeAdvice() {
    return {
      food: "请保持均衡饮食",
      exercise: "建议进行适量运动",
    };
  }

  /**
   * 构建成功响应
   */
  private buildSuccessResponse(data: any, source: string) {
    return {
      success: true,
      data,
      source,
    };
  }

  /**
   * 构建错误响应
   */
  private buildErrorResponse() {
    return {
      success: false,
      error: "获取解读信息失败，请稍后重试",
      data: {
        message: { content: "暂时无法获取详细解读信息，请稍后重试。" },
        medicalAdvice: [this.buildDefaultMedicalAdvice()],
        lifeAdvice: {
          food: "请保持均衡饮食，避免高脂高糖食物。",
          exercise: "建议进行适量有氧运动，如散步、游泳等。",
        },
        hasLocalData: false,
        aiGenerated: false,
      },
    };
  }
}

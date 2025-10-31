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
      // 0. 检查医院ID配置，如果为24则直接返回Summary表的summaryAdvise
      const hospitalId = await this.systemConfigService.getConfigValue('org.hospital_id');
      console.log(`医院ID配置: ${hospitalId}`);
      
      if (hospitalId === 24 && summaryId) {
        console.log(`医院ID为24，直接查询Summary表的summaryAdvise，summaryId: ${summaryId}`);
        
        const summaryData = await this.summaryRepository.findOne({
          where: { ID: summaryId },
        });

        if (summaryData && summaryData.summaryAdvise) {
          console.log(`找到Summary数据，返回summaryAdvise内容`);
          
          // 直接返回summaryAdvise的内容作为解读
          return {
            success: true,
            data: {
              message: {
                content: summaryData.summaryAdvise,
              },
              medicalAdvice: [
                {
                  interval: "6个月",
                  checkItem: "相关检查",
                  department: "专科门诊",
                  isAiGenerated: false,
                },
              ],
              lifeAdvice: {
                food: "请保持均衡饮食",
                exercise: "建议进行适量运动",
              },
              hasLocalData: true,
              aiGenerated: false,
            },
            source: "summary_table",
          };
        } else {
          console.log(`未找到Summary数据或summaryAdvise为空`);
        }
      }

      // 1. 如果传入了summaryId，优先查找summary_aidify和summary_recheck表数据
      if (summaryId) {
        console.log(`优先查找本地数据，summaryId: ${summaryId}, key: ${key}`);

        // 并行查询AI生成数据和复查数据
        const [summaryAiDifyData, summaryRecheckData] = await Promise.all([
          this.summaryAiDifyRepository.findOne({
            where: {
              summaryId: summaryId,
            },
          }),
          this.summaryRecheckRepository.find({
            where: {
              summaryId: summaryId,
            },
            order: {
              months: "ASC", // 按复查间隔月数升序排列
            },
          }),
        ]);

        if (summaryAiDifyData || summaryRecheckData.length > 0) {
          console.log(
            `找到本地数据: AI=${!!summaryAiDifyData}, 复查记录=${summaryRecheckData.length}条`
          );

          // 构建复查建议数组
          const recheckAdvices = summaryRecheckData.map((recheck) => ({
            interval: `${recheck.months}个月`,
            checkItem: recheck.unionNames || "相关检查",
            department: recheck.recommendedDepartments || "专科门诊",
            isAiGenerated: recheck.dataSource === "AiGenerated",
          }));

          // 组装返回数据，格式与第三方API保持一致，但支持多个复查建议
          const formattedData = {
            message: {
              content: summaryAiDifyData?.content || "暂无详细解读信息",
            },
            medicalAdvice:
              recheckAdvices.length > 0
                ? recheckAdvices
                : [
                    {
                      interval: "6个月", // 使用默认值，因为SummaryAiDify中没有interval字段
                      checkItem: "相关检查", // 使用默认值，因为SummaryAiDify中没有checkItem字段
                      department: "专科门诊",
                      isAiGenerated: !!summaryAiDifyData,
                    },
                  ],
            lifeAdvice: {
              food: summaryAiDifyData?.food || "请保持均衡饮食",
              exercise: summaryAiDifyData?.exercise || "建议进行适量运动",
            },
            hasLocalData: true,
            aiGenerated: !!summaryAiDifyData,
          };

          return {
            success: true,
            data: formattedData,
            source: "local", // 标识数据来源
          };
        } else {
          console.log(
            `未在本地数据库中找到数据，summaryId: ${summaryId}, key: ${key}`
          );
        }
      }

      // 2. 如果没有找到本地数据，则使用原有逻辑调用第三方接口
      console.log("使用第三方API获取解读数据");

      // 如果没有提供orderNumber，尝试从数据库获取客户的最新订单号
      let orderSuffix = "";
      if (orderNumber) {
        // 获取订单号后6位
        orderSuffix = orderNumber.slice(-6);
      } else {
        // 根据customerId查询数据库获取最新订单号
        const latestOrder = await this.orderRepository.findOne({
          where: { userId: parseInt(customerId) },
          order: { orderTime: "DESC" },
        });

        if (latestOrder && latestOrder.orderCode) {
          // 获取订单号后6位
          orderSuffix = latestOrder.orderCode.slice(-6);
          console.log(
            `找到客户 ${customerId} 的最新订单: ${latestOrder.orderCode}, 使用后6位: ${orderSuffix}`
          );
        } else {
          // 如果没有找到订单，使用默认值
          orderSuffix = "230038";
          console.log(
            `客户 ${customerId} 没有找到订单记录，使用默认订单号后缀: ${orderSuffix}`
          );
        }
      }

      const encodedKey = encodeURIComponent(key);
      const apiUrl = `https://healthcheck.dev.hygeian.com.cn/ConceptualProducts/SumReportInterpretation/GetSumReportInterpretation?key=${encodedKey}&number=${orderSuffix}`;

      console.log(`调用外部解读API: ${apiUrl}`);

      const response = await firstValueFrom(this.httpService.get(apiUrl));

      // 将第三方API的单个复查建议转换为数组格式，以兼容我们的多复查建议结构
      const externalData = response.data;
      let formattedMedicalAdvice = [];

      if (
        externalData.medicalAdvice &&
        typeof externalData.medicalAdvice === "object"
      ) {
        // 第三方API返回的是单个对象，转换为数组格式
        formattedMedicalAdvice = [
          {
            interval: `${externalData.medicalAdvice.interval}个月`,
            checkItem: externalData.medicalAdvice.checkItem || "相关检查",
            department: externalData.medicalAdvice.department || "专科门诊",
            isAiGenerated: false, // 第三方API数据标记为非AI生成
          },
        ];
      } else {
        // 后备方案：如果没有medicalAdvice数据，提供默认值
        formattedMedicalAdvice = [
          {
            interval: "6个月",
            checkItem: "相关检查",
            department: "专科门诊",
            isAiGenerated: false,
          },
        ];
      }

      // 格式化返回数据，保持与本地数据相同的结构
      const formattedExternalData = {
        message: externalData.message || {
          content: "暂无详细解读信息",
        },
        medicalAdvice: formattedMedicalAdvice,
        lifeAdvice: externalData.lifeAdvice || {
          food: "请保持均衡饮食",
          exercise: "建议进行适量运动",
        },
        hasLocalData: false,
        aiGenerated: false,
      };

      return {
        success: true,
        data: formattedExternalData,
        source: "external", // 标识数据来源
      };
    } catch (error) {
      console.error("获取阳性指标解读失败:", error);
      return {
        success: false,
        error: "获取解读信息失败，请稍后重试",
        data: {
          message: {
            content: "暂时无法获取详细解读信息，请稍后重试。",
          },
          medicalAdvice: [
            {
              interval: "6个月",
              checkItem: "相关检查",
              department: "专科门诊",
              isAiGenerated: false,
            },
          ],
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
}

import { Injectable, Inject, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { WINSTON_MODULE_PROVIDER } from "nest-winston";
import { ReferralAiSuggestion } from "../entities";
import { GenerateAiSuggestionDto } from "../dto";

/**
 * 转诊AI建议服务
 * 处理AI建议生成和管理
 */
@Injectable()
export class ReferralAiService {
  constructor(
    @InjectRepository(ReferralAiSuggestion)
    private readonly aiSuggestionRepository: Repository<ReferralAiSuggestion>,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger
  ) {}

  /**
   * 生成AI转诊建议
   * TODO: 集成实际的AI服务
   */
  async generateAiSuggestion(
    generateDto: GenerateAiSuggestionDto
  ): Promise<ReferralAiSuggestion> {
    const startTime = Date.now();
    const suggestionText = this.generateMockSuggestion(
      generateDto.healthSummary
    );
    const recommendedDeptIds = this.generateMockRecommendedDepts(
      generateDto.healthSummary
    );
    const confidenceScore = this.generateMockConfidenceScore();
    const riskLevel = this.generateMockRiskLevel(confidenceScore);
    const generationTime = Date.now() - startTime;
    const aiSuggestion = this.aiSuggestionRepository.create({
      orderId: generateDto.orderId,
      customerId: generateDto.customerId,
      suggestionText,
      recommendedDeptIds,
      confidenceScore,
      riskLevel,
      aiModel: "mock-model",
      aiVersion: "1.0.0",
      generationTime,
      inputData: {
        healthSummary: generateDto.healthSummary,
      },
      healthSummary: generateDto.healthSummary,
      isAdopted: false,
    });
    return this.aiSuggestionRepository.save(aiSuggestion);
  }

  /**
   * 生成模拟AI建议文本
   */
  private generateMockSuggestion(healthSummary?: string): string {
    if (!healthSummary) {
      return "建议您前往相关科室进行进一步检查和诊断。";
    }
    const suggestions = [
      "根据您的体检报告，建议前往相关科室进行进一步检查。",
      "检测到异常指标，建议尽快就医进行详细诊断。",
      "为了您的健康，建议及时前往医院进行专业咨询。",
    ];
    return suggestions[Math.floor(Math.random() * suggestions.length)];
  }

  /**
   * 生成模拟推荐科室
   */
  private generateMockRecommendedDepts(healthSummary?: string): number[] {
    if (!healthSummary) {
      return [1];
    }
    const keywords = [
      { keyword: "血压", deptIds: [1, 2] },
      { keyword: "血糖", deptIds: [2] },
      { keyword: "心脏", deptIds: [1] },
      { keyword: "肝", deptIds: [3] },
      { keyword: "肾", deptIds: [4] },
    ];
    const matchedDepts = new Set<number>();
    for (const { keyword, deptIds } of keywords) {
      if (healthSummary.includes(keyword)) {
        deptIds.forEach((id) => matchedDepts.add(id));
      }
    }
    return matchedDepts.size > 0 ? Array.from(matchedDepts) : [1];
  }

  /**
   * 生成模拟置信度分数
   */
  private generateMockConfidenceScore(): number {
    return Math.floor(Math.random() * 20) + 75;
  }

  /**
   * 生成模拟风险等级
   */
  private generateMockRiskLevel(confidenceScore: number): string {
    if (confidenceScore >= 90) {
      return "critical";
    }
    if (confidenceScore >= 80) {
      return "high";
    }
    if (confidenceScore >= 70) {
      return "medium";
    }
    return "low";
  }

  /**
   * 查询订单的AI建议
   */
  async findByOrderId(orderId: number): Promise<ReferralAiSuggestion[]> {
    return this.aiSuggestionRepository.find({
      where: { orderId },
      order: { createdAt: "DESC" },
    });
  }

  /**
   * 标记AI建议为已采纳
   */
  async markAsAdopted(
    suggestionId: number,
    adoptedReferralId?: number
  ): Promise<ReferralAiSuggestion> {
    const suggestion = await this.aiSuggestionRepository.findOne({
      where: { id: suggestionId },
    });
    if (!suggestion) {
      throw new Error(`AI建议不存在（ID: ${suggestionId}）`);
    }
    suggestion.isAdopted = true;
    suggestion.adoptedReferralId = adoptedReferralId ?? null;
    return this.aiSuggestionRepository.save(suggestion);
  }

  /**
   * 添加反馈
   */
  async addFeedback(
    suggestionId: number,
    feedbackScore: number,
    feedbackNotes?: string
  ): Promise<ReferralAiSuggestion> {
    const suggestion = await this.aiSuggestionRepository.findOne({
      where: { id: suggestionId },
    });
    if (!suggestion) {
      throw new Error(`AI建议不存在（ID: ${suggestionId}）`);
    }
    suggestion.feedbackScore = feedbackScore;
    suggestion.feedbackNotes = feedbackNotes;
    return this.aiSuggestionRepository.save(suggestion);
  }
}

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ReferralReasonAnalysis } from "../entities";
import { CreateReferralReasonDto, UpdateReferralReasonDto } from "../dto";

/**
 * 转诊原因服务
 * 处理转诊原因的CRUD操作
 */
@Injectable()
export class ReferralReasonService {
  constructor(
    @InjectRepository(ReferralReasonAnalysis)
    private readonly reasonRepository: Repository<ReferralReasonAnalysis>
  ) {}

  /**
   * 添加转诊原因
   */
  async createReason(
    referralId: number,
    createDto: CreateReferralReasonDto,
    createdBy?: number
  ): Promise<ReferralReasonAnalysis> {
    const reason = this.reasonRepository.create({
      ...createDto,
      referralId,
      createdBy,
    });
    return this.reasonRepository.save(reason);
  }

  /**
   * 查询转诊记录的所有原因
   */
  async findAllByReferralId(
    referralId: number
  ): Promise<ReferralReasonAnalysis[]> {
    const reasons = await this.reasonRepository.find({
      where: { referralId },
    });
    return this.sortReasons(reasons);
  }

  /**
   * 查询单个原因
   */
  async findOne(id: number): Promise<ReferralReasonAnalysis> {
    const reason = await this.reasonRepository.findOne({
      where: { id },
    });
    if (!reason) {
      throw new NotFoundException(`转诊原因不存在（ID: ${id}）`);
    }
    return reason;
  }

  /**
   * 更新转诊原因
   */
  async updateReason(
    id: number,
    updateDto: UpdateReferralReasonDto
  ): Promise<ReferralReasonAnalysis> {
    const reason = await this.findOne(id);
    Object.assign(reason, updateDto);
    return this.reasonRepository.save(reason);
  }

  /**
   * 删除转诊原因
   */
  async removeReason(id: number): Promise<void> {
    const reason = await this.findOne(id);
    await this.reasonRepository.remove(reason);
  }

  /**
   * 批量删除转诊原因
   */
  async removeReasonsByReferralId(referralId: number): Promise<void> {
    await this.reasonRepository.delete({ referralId });
  }

  /**
   * 添加订单的转诊原因（未创建转诊记录也可）
   */
  async createReasonForOrder(
    orderId: number,
    createDto: CreateReferralReasonDto,
    createdBy?: number
  ): Promise<ReferralReasonAnalysis> {
    const reason = this.reasonRepository.create({
      ...createDto,
      orderId,
      createdBy,
    });
    return this.reasonRepository.save(reason);
  }

  /**
   * 查询订单的所有转诊原因
   */
  async findAllByOrderId(orderId: number): Promise<ReferralReasonAnalysis[]> {
    const reasons = await this.reasonRepository.find({
      where: { orderId },
    });
    return this.sortReasons(reasons);
  }

  /**
   * 辅助方法：按严重程度排序原因
   */
  private sortReasons(
    reasons: ReferralReasonAnalysis[]
  ): ReferralReasonAnalysis[] {
    const getSeverityPriority = (severity: string) => {
      const priorities = {
        critical: 0,
        severe: 0,
        high: 0,
        moderate: 1,
        medium: 1,
        mild: 2,
        low: 2,
        normal: 3,
      };
      const normalizedSeverity = (severity || "").toString().toLowerCase();
      return priorities[normalizedSeverity] ?? 99;
    };

    return reasons.sort((a, b) => {
      const priorityA = getSeverityPriority(a.severity);
      const priorityB = getSeverityPriority(b.severity);

      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }

      // 严重程度相同时，按 ID 倒序排列（后添加的在前）
      return (b.id || 0) - (a.id || 0);
    });
  }

  /**
   * 用整包替换订单的转诊原因（批量操作）
   */
  async replaceReasonsByOrderId(
    orderId: number,
    reasons: CreateReferralReasonDto[],
    operatorId?: number
  ): Promise<ReferralReasonAnalysis[]> {
    await this.reasonRepository.delete({ orderId });
    const entities = reasons.map((r, i) =>
      this.reasonRepository.create({
        ...r,
        orderId,
        createdBy: operatorId,
      })
    );
    return this.reasonRepository.save(entities);
  }

  /**
   * 仅删除订单下由 AI 生成的转诊原因
   */
  async removeAiReasonsByOrderId(orderId: number): Promise<void> {
    await this.reasonRepository.delete({ orderId, source: "ai" });
  }

  /**
   * 检查订单是否已有 AB 类来源的转诊原因（避免重复）
   */
  async hasAbClassificationReasons(orderId: number): Promise<boolean> {
    const count = await this.reasonRepository.count({
      where: { orderId, source: "ab_classification" },
    });
    return count > 0;
  }

  /**
   * 从 AB 类异常批次同步转诊原因（幂等，已存在则跳过）
   */
  async syncABClassificationReasons(
    orderId: number,
    batches: Array<{
      classificationType: string;
      examCategory: string;
      items: Array<{ itemName: string; result: string; reason: string }>;
    }>
  ): Promise<void> {
    const exists = await this.hasAbClassificationReasons(orderId);
    if (exists) {
      return;
    }
    const entities = batches.flatMap((batch) => {
      const severity = batch.classificationType === "A" ? "high" : "medium";
      const categoryName = batch.examCategory === "lab" ? "检验" : "影像";
      return batch.items.map((item) =>
        this.reasonRepository.create({
          orderId,
          source: "ab_classification",
          severity,
          healthIndicatorType: item.itemName,
          healthIndicatorValue: item.result,
          reasonDescription: `【${batch.classificationType}类${categoryName}异常】${item.itemName}：${item.result}`,
          suggestion: item.reason || undefined,
        })
      );
    });
    if (entities.length > 0) {
      await this.reasonRepository.save(entities);
    }
  }

  /**
   * 批量为订单创建转诊原因（不删除既有数据）
   */
  async createReasonsForOrder(
    orderId: number,
    reasons: CreateReferralReasonDto[],
    operatorId?: number
  ): Promise<ReferralReasonAnalysis[]> {
    const entities = reasons.map((r, i) =>
      this.reasonRepository.create({
        ...r,
        orderId,
        createdBy: operatorId,
      })
    );
    return this.reasonRepository.save(entities);
  }

  /**
   * 将订单的原因挂接到某转诊记录（创建转诊后调用）
   */
  async attachOrderReasonsToReferral(
    orderId: number,
    referralId: number
  ): Promise<void> {
    await this.reasonRepository
      .createQueryBuilder()
      .update(ReferralReasonAnalysis)
      .set({ referralId })
      .where("orderId = :orderId", { orderId })
      .execute();
  }

  /**
   * 将指定 ID 的转诊原因挂接到转诊记录（支持勾选部分原因）
   * 若 selectedIds 为空数组，则不挂接任何原因
   */
  async attachSelectedReasonsToReferral(
    referralId: number,
    selectedIds: number[]
  ): Promise<void> {
    if (selectedIds.length === 0) return;
    await this.reasonRepository
      .createQueryBuilder()
      .update(ReferralReasonAnalysis)
      .set({ referralId })
      .where("id IN (:...ids)", { ids: selectedIds })
      .execute();
  }
}

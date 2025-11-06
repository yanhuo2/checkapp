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
    const maxSortOrder = await this.reasonRepository
      .createQueryBuilder("reason")
      .where("reason.referralId = :referralId", { referralId })
      .select("MAX(reason.sortOrder)", "maxSort")
      .getRawOne();
    const sortOrder = createDto.sortOrder ?? (maxSortOrder?.maxSort ?? -1) + 1;
    const reason = this.reasonRepository.create({
      ...createDto,
      referralId,
      sortOrder,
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
    return this.reasonRepository.find({
      where: { referralId },
      order: { sortOrder: "ASC", createdAt: "ASC" },
    });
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
}

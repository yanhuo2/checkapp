import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  Logger,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Between } from "typeorm";
import { WINSTON_MODULE_PROVIDER } from "nest-winston";
import {
  ReferralRecord,
  ReferralReasonAnalysis,
  ReferralOperationLog,
} from "../entities";
import { CreateReferralDto, UpdateReferralDto, QueryReferralDto } from "../dto";

/**
 * 转诊服务
 * 处理转诊记录的业务逻辑
 */
@Injectable()
export class ReferralService {
  constructor(
    @InjectRepository(ReferralRecord)
    private readonly referralRepository: Repository<ReferralRecord>,
    @InjectRepository(ReferralReasonAnalysis)
    private readonly reasonRepository: Repository<ReferralReasonAnalysis>,
    @InjectRepository(ReferralOperationLog)
    private readonly logRepository: Repository<ReferralOperationLog>,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger
  ) {}

  /**
   * 生成转诊单号
   * 格式：A000001，数字累加，达到上限后字母升位（A-Z, AA-ZZ等）
   */
  private async generateReferralNo(): Promise<string> {
    const MAX_NUMBER = 999999;
    const DEFAULT_PREFIX = "A";
    const DEFAULT_NUMBER = 0;
    const referralNoPattern = /^([A-Z]+)(\d{6})$/;
    try {
      const referrals = await this.referralRepository
        .createQueryBuilder("referral")
        .select("referral.referralNo", "referralNo")
        .where("referral.referralNo REGEXP '^[A-Z]+[0-9]{6}$'")
        .getRawMany();
      if (referrals && referrals.length > 0) {
        const validReferrals = referrals
          .map((r) => r.referralNo)
          .filter((no) => referralNoPattern.test(no))
          .map((no) => {
            const match = no.match(referralNoPattern);
            if (!match) return null;
            return {
              referralNo: no,
              prefix: match[1],
              number: parseInt(match[2], 10),
            };
          })
          .filter((item) => item !== null)
          .sort((a, b) => {
            if (a.prefix.length !== b.prefix.length) {
              return b.prefix.length - a.prefix.length;
            }
            if (a.prefix !== b.prefix) {
              return b.prefix.localeCompare(a.prefix);
            }
            return b.number - a.number;
          });
        if (validReferrals.length > 0) {
          const maxReferral = validReferrals[0];
          let newPrefix = maxReferral.prefix;
          let newNumber = maxReferral.number + 1;
          if (newNumber > MAX_NUMBER) {
            newNumber = 1;
            newPrefix = this.incrementPrefix(maxReferral.prefix);
          }
          const numberStr = newNumber.toString().padStart(6, "0");
          return `${newPrefix}${numberStr}`;
        }
      }
      const numberStr = (DEFAULT_NUMBER + 1).toString().padStart(6, "0");
      return `${DEFAULT_PREFIX}${numberStr}`;
    } catch (error) {
      this.logger.error("生成转诊单号失败，使用默认值", { error });
      const numberStr = (DEFAULT_NUMBER + 1).toString().padStart(6, "0");
      return `${DEFAULT_PREFIX}${numberStr}`;
    }
  }

  /**
   * 递增前缀（A->B->...->Z->AA->AB->...->ZZ）
   */
  private incrementPrefix(prefix: string): string {
    const chars = prefix.split("");
    let carry = true;
    for (let i = chars.length - 1; i >= 0 && carry; i--) {
      const charCode = chars[i].charCodeAt(0);
      if (charCode < 90) {
        chars[i] = String.fromCharCode(charCode + 1);
        carry = false;
      } else {
        chars[i] = "A";
        carry = true;
      }
    }
    if (carry) {
      chars.unshift("A");
    }
    return chars.join("");
  }

  /**
   * 获取下一个转诊单号（用于预览）
   * 调用内部的 generateReferralNo() 方法，但不保存到数据库
   */
  async getNextReferralNo(): Promise<string> {
    return this.generateReferralNo();
  }

  /**
   * 记录操作日志
   */
  private async logOperation(params: {
    referralId: number;
    operationType: string;
    operationContent?: string;
    operatorId?: number;
    operatorName?: string;
    ipAddress?: string;
    operationResult?: string;
    errorMessage?: string;
  }): Promise<void> {
    try {
      const log = this.logRepository.create(params);
      await this.logRepository.save(log);
    } catch (error) {
      this.logger.error("记录操作日志失败", { error, params });
    }
  }

  /**
   * 创建转诊记录
   */
  async createReferral(
    createDto: CreateReferralDto,
    operatorId?: number,
    operatorName?: string,
    ipAddress?: string
  ): Promise<ReferralRecord> {
    const { reasons, selectedReasonIds, ...referralData } = createDto;
    const referralNo = await this.generateReferralNo();
    const referral = this.referralRepository.create({
      ...referralData,
      referralNo,
      status: "submitted",
      submittedAt: new Date(),
    });
    const savedReferral = await this.referralRepository.save(referral);

    // 若前端传入了新的原因条目，先保存到订单维度
    if (reasons && reasons.length > 0) {
      const reasonEntities = reasons.map((reason) =>
        this.reasonRepository.create({
          ...reason,
          orderId: referralData.orderId,
          createdBy: operatorId,
        })
      );
      await this.reasonRepository.save(reasonEntities);
    }

    // 将订单的原因关联到本转诊单：优先使用勾选的 ID，否则关联全部
    if (selectedReasonIds && selectedReasonIds.length > 0) {
      const existingByOrder = await this.reasonRepository.find({
        where: { orderId: referralData.orderId },
        select: ["id"],
      });
      const validIds = selectedReasonIds.filter((id) =>
        existingByOrder.some((r) => r.id === id)
      );
      if (validIds.length > 0) {
        await this.reasonRepository
          .createQueryBuilder()
          .update()
          .set({ referralId: savedReferral.id })
          .where("id IN (:...ids)", { ids: validIds })
          .execute();
      }
    } else {
      // 默认将订单所有原因关联到本转诊单
      await this.reasonRepository
        .createQueryBuilder()
        .update()
        .set({ referralId: savedReferral.id })
        .where("orderId = :orderId AND (referralId IS NULL OR referralId = :rid)", {
          orderId: referralData.orderId,
          rid: savedReferral.id,
        })
        .execute();
    }

    await this.logOperation({
      referralId: savedReferral.id,
      operationType: "create",
      operationContent: JSON.stringify({ ...createDto, selectedReasonIds }),
      operatorId,
      operatorName,
      ipAddress,
      operationResult: "success",
    });
    return this.findOne(savedReferral.id);
  }

  /**
   * 查询转诊记录列表
   */
  async findAll(queryDto: QueryReferralDto): Promise<{
    data: ReferralRecord[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const {
      orderId,
      customerId,
      departmentName,
      referralNo,
      startDate,
      endDate,
      page = 1,
      pageSize = 20,
    } = queryDto;
    const queryBuilder = this.referralRepository
      .createQueryBuilder("referral")
      .leftJoinAndSelect("referral.revokedBy", "revokedBy")
      .leftJoinAndSelect("referral.customer", "customer")
      .where("referral.status IN (:...statuses)", {
        statuses: ["submitted", "revoked"],
      })
      .orderBy("referral.createdAt", "DESC");
    if (orderId) {
      queryBuilder.andWhere("referral.orderId = :orderId", { orderId });
    }
    if (customerId) {
      queryBuilder.andWhere("referral.customerId = :customerId", {
        customerId,
      });
    }
    if (departmentName) {
      queryBuilder.andWhere("referral.departmentName LIKE :departmentName", {
        departmentName: `%${departmentName}%`,
      });
    }
    if (referralNo) {
      queryBuilder.andWhere("referral.referralNo = :referralNo", {
        referralNo,
      });
    }
    if (startDate && endDate) {
      queryBuilder.andWhere(
        "referral.createdAt BETWEEN :startDate AND :endDate",
        {
          startDate: new Date(startDate),
          endDate: new Date(endDate + " 23:59:59"),
        }
      );
    }
    const total = await queryBuilder.getCount();
    const data = await queryBuilder
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getMany();
    return {
      data,
      total,
      page,
      pageSize,
    };
  }

  /**
   * 查询单个转诊记录
   */
  async findOne(id: number): Promise<ReferralRecord> {
    const referral = await this.referralRepository.findOne({
      where: { id },
      relations: ["customer", "order", "reasons", "revokedBy"],
    });
    if (!referral) {
      throw new NotFoundException(`转诊记录不存在（ID: ${id}）`);
    }
    return referral;
  }

  /**
   * 根据转诊单号查询
   */
  async findByReferralNo(referralNo: string): Promise<ReferralRecord> {
    const referral = await this.referralRepository.findOne({
      where: { referralNo },
      relations: ["customer", "order", "reasons", "revokedBy"],
    });
    if (!referral) {
      throw new NotFoundException(`转诊记录不存在（转诊单号: ${referralNo}）`);
    }
    return referral;
  }

  /**
   * 更新转诊记录
   */
  async updateReferral(
    id: number,
    updateDto: UpdateReferralDto,
    operatorId?: number,
    operatorName?: string,
    ipAddress?: string
  ): Promise<ReferralRecord> {
    const referral = await this.findOne(id);
    Object.assign(referral, updateDto);
    const savedReferral = await this.referralRepository.save(referral);
    await this.logOperation({
      referralId: id,
      operationType: "update",
      operationContent: JSON.stringify(updateDto),
      operatorId,
      operatorName,
      ipAddress,
      operationResult: "success",
    });
    return this.findOne(id);
  }

  /**
   * 删除转诊记录
   */
  async removeReferral(
    id: number,
    operatorId?: number,
    operatorName?: string,
    ipAddress?: string
  ): Promise<void> {
    const referral = await this.findOne(id);
    await this.logOperation({
      referralId: id,
      operationType: "delete",
      operationContent: JSON.stringify(referral),
      operatorId,
      operatorName,
      ipAddress,
      operationResult: "success",
    });
    await this.referralRepository.remove(referral);
  }

  /**
   * 查询订单的推荐科室
   */
  async findRecommendedDepartmentByOrder(orderId: number): Promise<{
    hasRecommended: boolean;
    departmentName?: string;
  }> {
    const referral = await this.referralRepository.findOne({
      where: {
        orderId,
      },
      order: {
        createdAt: "DESC",
      },
    });
    if (!referral || !referral.departmentName) {
      return {
        hasRecommended: false,
      };
    }
    return {
      hasRecommended: true,
      departmentName: referral.departmentName,
    };
  }

  /**
   * 获取客户电话
   */
  async getCustomerPhone(customerId: number): Promise<any> {
    try {
      const result = await this.referralRepository.query(
        `SELECT Phone FROM Customer_Phone WHERE Customer_ID = ? LIMIT 1`,
        [customerId]
      );
      return result && result.length > 0 ? result[0] : null;
    } catch (error) {
      this.logger.error("获取客户电话失败", { error, customerId });
      return null;
    }
  }

  /**
   * 提交转诊单（重新提交）
   */
  async submitReferral(
    id: number,
    operatorId?: number,
    operatorName?: string,
    ipAddress?: string
  ): Promise<ReferralRecord> {
    const referral = await this.findOne(id);

    // 只有已撤回的转诊单才能重新提交
    if (referral.status !== "revoked") {
      throw new BadRequestException(
        `转诊单状态为 ${referral.status}，无法重新提交`
      );
    }

    referral.status = "submitted";
    referral.submittedAt = new Date();
    referral.revokedAt = null;
    referral.revokeReason = null;
    referral.revokedById = null;

    const savedReferral = await this.referralRepository.save(referral);

    await this.logOperation({
      referralId: id,
      operationType: "submit",
      operationContent: "重新提交转诊单",
      operatorId,
      operatorName,
      ipAddress,
      operationResult: "success",
    });

    return savedReferral;
  }

  /**
   * 撤回转诊单
   */
  async revokeReferral(
    id: number,
    revokeReason: string,
    operatorId?: number,
    operatorName?: string,
    ipAddress?: string
  ): Promise<ReferralRecord> {
    const referral = await this.findOne(id);

    // 只有已提交的转诊单才能撤回
    if (referral.status !== "submitted") {
      throw new BadRequestException(
        `转诊单状态为 ${referral.status}，无法撤回`
      );
    }

    referral.status = "revoked";
    referral.revokedAt = new Date();
    referral.revokeReason = revokeReason;
    referral.revokedById = operatorId;

    const savedReferral = await this.referralRepository.save(referral);

    await this.logOperation({
      referralId: id,
      operationType: "revoke",
      operationContent: `撤回转诊单，原因：${revokeReason}`,
      operatorId,
      operatorName,
      ipAddress,
      operationResult: "success",
    });

    return savedReferral;
  }

  /**
   * 软删除转诊单
   */
  async softDeleteReferral(
    id: number,
    operatorId?: number,
    operatorName?: string,
    ipAddress?: string
  ): Promise<void> {
    const referral = await this.findOne(id);

    // 已提交和已撤回的转诊单都可以删除
    if (referral.status === "deleted") {
      throw new BadRequestException("转诊单已被删除");
    }

    referral.status = "deleted";
    referral.deletedAt = new Date();

    await this.referralRepository.save(referral);

    await this.logOperation({
      referralId: id,
      operationType: "delete",
      operationContent: "软删除转诊单",
      operatorId,
      operatorName,
      ipAddress,
      operationResult: "success",
    });
  }
}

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
  ReferralDepartment,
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
    @InjectRepository(ReferralDepartment)
    private readonly departmentRepository: Repository<ReferralDepartment>,
    @InjectRepository(ReferralReasonAnalysis)
    private readonly reasonRepository: Repository<ReferralReasonAnalysis>,
    @InjectRepository(ReferralOperationLog)
    private readonly logRepository: Repository<ReferralOperationLog>,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger
  ) {}

  /**
   * 生成转诊单号
   */
  private generateReferralNo(): string {
    return `REF${Date.now()}`;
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
    const { reasons, ...referralData } = createDto;
    const referralNo = this.generateReferralNo();
    const referral = this.referralRepository.create({
      ...referralData,
      referralNo,
    });
    const savedReferral = await this.referralRepository.save(referral);
  
    if (reasons && reasons.length > 0) {
      const reasonEntities = reasons.map((reason, index) =>
        this.reasonRepository.create({
          ...reason,
          referralId: savedReferral.id,
          sortOrder: reason.sortOrder ?? index,
          createdBy: operatorId,
        })
      );
      await this.reasonRepository.save(reasonEntities);
    }
  
    // 将该订单的原因批量挂接到新转诊记录（满足“一个订单就是一批原因”）
    if (referralData.orderId) {
        await this.reasonRepository
            .createQueryBuilder()
            .update()
            .set({ referralId: savedReferral.id })
            .where("orderId = :orderId", { orderId: referralData.orderId })
            .execute();
    }
  
    await this.logOperation({
      referralId: savedReferral.id,
      operationType: "create",
      operationContent: JSON.stringify(createDto),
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
      departmentId,
      referralNo,
      startDate,
      endDate,
      page = 1,
      pageSize = 20,
    } = queryDto;
    const queryBuilder = this.referralRepository
      .createQueryBuilder("referral")
      .leftJoinAndSelect("referral.department", "department")
      .leftJoinAndSelect(
        "referral.recommendedDepartment",
        "recommendedDepartment"
      )
      .leftJoinAndSelect("referral.doctor", "doctor")
      .leftJoinAndSelect("referral.customer", "customer")
      .leftJoinAndSelect("referral.order", "order")
      .leftJoinAndSelect("referral.reasons", "reasons")
      .orderBy("referral.createdAt", "DESC");
    if (orderId) {
      queryBuilder.andWhere("referral.orderId = :orderId", { orderId });
    }
    if (customerId) {
      queryBuilder.andWhere("referral.customerId = :customerId", {
        customerId,
      });
    }
    if (departmentId) {
      queryBuilder.andWhere("referral.departmentId = :departmentId", {
        departmentId,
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
      relations: [
        "department",
        "recommendedDepartment",
        "doctor",
        "customer",
        "order",
        "reasons",
      ],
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
      relations: [
        "department",
        "recommendedDepartment",
        "doctor",
        "customer",
        "order",
        "reasons",
      ],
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
    recommendedDeptId?: number;
    departmentName?: string;
  }> {
    const referral = await this.referralRepository.findOne({
      where: {
        orderId,
      },
      relations: ["recommendedDepartment"],
      order: {
        createdAt: "DESC",
      },
    });
    if (!referral || !referral.recommendedDeptId) {
      return {
        hasRecommended: false,
      };
    }
    return {
      hasRecommended: true,
      recommendedDeptId: referral.recommendedDeptId,
      departmentName: referral.recommendedDepartment?.deptName,
    };
  }

  /**
   * 获取所有可用科室
   */
  async findAllDepartments(): Promise<ReferralDepartment[]> {
    return this.departmentRepository.find({
      where: { isActive: true },
      order: { displayOrder: "ASC", deptName: "ASC" },
    });
  }

  /**
   * 获取科室详情
   */
  async findDepartmentById(id: number): Promise<ReferralDepartment> {
    const department = await this.departmentRepository.findOne({
      where: { id },
    });
    if (!department) {
      throw new NotFoundException(`科室不存在（ID: ${id}）`);
    }
    return department;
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
}

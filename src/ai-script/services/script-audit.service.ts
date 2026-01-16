import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  Repository,
  Between,
  MoreThanOrEqual,
  LessThanOrEqual,
  Like,
  In,
} from "typeorm";
import { ScriptAuditRecord } from "../entities/script-audit-record.entity";
import { AiScriptRecord } from "../entities/ai-script-record.entity";
import { CreateScriptAuditDto } from "../dto/create-script-audit.dto";
import { QueryScriptAuditDto } from "../dto/query-script-audit.dto";
import { FollowupTask } from "../../followup-task/entities/followup-task.entity";
import {
  Customer,
  CustomerPhone,
} from "../../customer/entities/customer.entity";
import {
  AuditStatisticsQueryDto,
  AuditStatisticsDto,
  AuditorStatistics,
  AuditRecordListQueryDto,
  AuditRecordDetailDto,
} from "../dto/audit-statistics.dto";

/**
 * 话术审核服务类
 */
@Injectable()
export class ScriptAuditService {
  private readonly logger = new Logger(ScriptAuditService.name);

  constructor(
    @InjectRepository(ScriptAuditRecord)
    private readonly scriptAuditRepository: Repository<ScriptAuditRecord>,
    @InjectRepository(AiScriptRecord)
    private readonly aiScriptRecordRepository: Repository<AiScriptRecord>,
    @InjectRepository(FollowupTask)
    private readonly followupTaskRepository: Repository<FollowupTask>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(CustomerPhone)
    private readonly customerPhoneRepository: Repository<CustomerPhone>
  ) {}

  /**
   * 创建话术审核记录
   */
  async createAudit(
    createAuditDto: CreateScriptAuditDto
  ): Promise<ScriptAuditRecord> {
    try {
      this.logger.log(`创建话术审核记录: scriptId=${createAuditDto.scriptId}`);
      this.logger.log(`接收到的审核数据: ${JSON.stringify(createAuditDto)}`);
      this.logger.log(
        `followupTaskId 值: ${createAuditDto.followupTaskId}, 类型: ${typeof createAuditDto.followupTaskId}`
      );

      // 验证话术是否存在
      const script = await this.aiScriptRecordRepository.findOne({
        where: { id: createAuditDto.scriptId },
      });

      if (!script) {
        throw new NotFoundException(`话术ID ${createAuditDto.scriptId} 不存在`);
      }

      // 创建审核记录
      const auditRecord = this.scriptAuditRepository.create(createAuditDto);
      this.logger.log(`创建的审核记录对象: ${JSON.stringify(auditRecord)}`);

      const savedRecord = await this.scriptAuditRepository.save(auditRecord);
      this.logger.log(
        `保存后的审核记录: id=${savedRecord.id}, followupTaskId=${savedRecord.followupTaskId}`
      );

      // 如果提供了随访任务ID，更新任务的最后审批人信息
      if (createAuditDto.followupTaskId) {
        try {
          await this.followupTaskRepository.update(
            { id: createAuditDto.followupTaskId },
            {
              last_auditor_id: createAuditDto.auditorId,
              last_auditor_name: createAuditDto.auditorName,
              last_audit_time: new Date(),
              last_audit_approved: createAuditDto.isApproved,
            }
          );
          this.logger.log(
            `随访任务ID ${createAuditDto.followupTaskId} 的最后审批人信息已更新（审核${createAuditDto.isApproved ? "通过" : "不通过"}）`
          );
        } catch (error) {
          this.logger.error(
            `更新随访任务最后审批人失败: ${error.message}`,
            error.stack
          );
          // 不抛出错误，避免影响审核记录的创建
        }
      }

      this.logger.log(`话术审核记录创建成功: id=${savedRecord.id}`);
      return savedRecord;
    } catch (error) {
      this.logger.error(`创建话术审核记录失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取话术的所有审核记录
   */
  async getAuditsByScriptId(scriptId: number): Promise<ScriptAuditRecord[]> {
    try {
      return await this.scriptAuditRepository.find({
        where: { scriptId },
        order: { auditTime: "DESC" },
      });
    } catch (error) {
      this.logger.error(`获取话术审核记录失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取随访任务的所有审核记录
   */
  async getAuditsByTaskId(
    followupTaskId: number
  ): Promise<ScriptAuditRecord[]> {
    try {
      return await this.scriptAuditRepository.find({
        where: { followupTaskId },
        order: { auditTime: "DESC" },
      });
    } catch (error) {
      this.logger.error(`获取任务审核记录失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取话术的最新审核记录
   */
  async getLatestAuditByScriptId(
    scriptId: number
  ): Promise<ScriptAuditRecord | null> {
    try {
      return await this.scriptAuditRepository.findOne({
        where: { scriptId },
        order: { auditTime: "DESC" },
      });
    } catch (error) {
      this.logger.error(`获取最新审核记录失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取随访任务的最新审核记录
   */
  async getLatestAuditByTaskId(
    followupTaskId: number
  ): Promise<ScriptAuditRecord | null> {
    try {
      return await this.scriptAuditRepository.findOne({
        where: { followupTaskId },
        order: { auditTime: "DESC" },
      });
    } catch (error) {
      this.logger.error(
        `获取任务最新审核记录失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 获取话术的审批状态
   * @param scriptId - 话术ID
   * @returns 审批状态信息
   */
  async getScriptApprovalStatus(scriptId: number): Promise<{
    status: "pending" | "approved" | "rejected" | "need_reaudit";
    statusText: string;
    latestAudit: ScriptAuditRecord | null;
    script: AiScriptRecord | null;
  }> {
    try {
      // 获取当前话术记录
      const script = await this.aiScriptRecordRepository.findOne({
        where: { id: scriptId },
      });

      if (!script) {
        throw new NotFoundException(`话术ID ${scriptId} 不存在`);
      }

      // 查询该客户该随访类型的所有历史话术ID
      const allScripts = await this.aiScriptRecordRepository.find({
        where: {
          customerId: script.customerId,
          followupTypeId: script.followupTypeId,
        },
        order: { createdAt: "DESC" },
      });

      const allScriptIds = allScripts.map((s) => s.id);

      // 查询所有这些话术的审核记录，找到最新的一条
      let latestAudit: ScriptAuditRecord | null = null;
      if (allScriptIds.length > 0) {
        const audits = await this.scriptAuditRepository.find({
          where: { scriptId: In(allScriptIds) },
          order: { auditTime: "DESC" },
        });
        latestAudit = audits.length > 0 ? audits[0] : null;
      }

      // 如果该客户该随访类型从未审批过，状态为未审批
      if (!latestAudit) {
        return {
          status: "pending",
          statusText: "未审批",
          latestAudit: null,
          script,
        };
      }

      // 比较当前话术的创建时间和最后审批时间
      // 如果当前话术是在最后一次审批之后生成的，说明需要重新审批
      const currentScriptCreatedAt = new Date(script.createdAt).getTime();
      const auditTime = new Date(latestAudit.auditTime).getTime();

      if (currentScriptCreatedAt > auditTime) {
        return {
          status: "need_reaudit",
          statusText: "需重新审批",
          latestAudit,
          script,
        };
      }

      // 如果话术更新时间晚于审批时间(话术被编辑),也需要重新审批
      const scriptUpdatedAt = new Date(
        script.updatedAt || script.createdAt
      ).getTime();
      if (scriptUpdatedAt > auditTime) {
        return {
          status: "need_reaudit",
          statusText: "需重新审批",
          latestAudit,
          script,
        };
      }

      // 否则根据最后一次审批结果判断
      if (latestAudit.isApproved) {
        return {
          status: "approved",
          statusText: "通过",
          latestAudit,
          script,
        };
      } else {
        return {
          status: "rejected",
          statusText: "不通过",
          latestAudit,
          script,
        };
      }
    } catch (error) {
      this.logger.error(`获取话术审批状态失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取话术的审核历史(按时间分组,展示话术生成和审核记录)
   * 自动查询该客户该随访类型的所有历史话术和审核记录
   * @param scriptId - 话术ID
   * @returns 审核历史时间线
   */
  async getScriptAuditTimeline(scriptId: number): Promise<
    Array<{
      type: "generate" | "audit";
      time: Date;
      data: any;
    }>
  > {
    try {
      // 获取话术记录
      const script = await this.aiScriptRecordRepository.findOne({
        where: { id: scriptId },
      });

      if (!script) {
        throw new NotFoundException(`话术ID ${scriptId} 不存在`);
      }

      // 调用新方法，按客户+随访类型查询完整历史
      return await this.getCustomerFollowupTimeline(
        script.customerId,
        script.followupTypeId
      );
    } catch (error) {
      this.logger.error(
        `获取审核历史时间线失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 获取客户特定随访类型的完整审核历史时间线(跨所有话术ID)
   * @param customerId - 客户ID
   * @param followupTypeId - 随访类型ID
   * @returns 完整的审核历史时间线
   */
  async getCustomerFollowupTimeline(
    customerId: number,
    followupTypeId: number
  ): Promise<
    Array<{
      type: "generate" | "audit";
      time: Date;
      data: any;
    }>
  > {
    try {
      // 1. 查询该客户该类型的所有话术记录(包括历史的)
      const scripts = await this.aiScriptRecordRepository.find({
        where: { customerId, followupTypeId },
        order: { createdAt: "DESC" },
      });

      if (scripts.length === 0) {
        return [];
      }

      // 2. 提取所有话术ID
      const scriptIds = scripts.map((script) => script.id);

      // 3. 查询这些话术的所有审核记录
      const audits = await this.scriptAuditRepository.find({
        where: { scriptId: In(scriptIds) },
        order: { auditTime: "DESC" },
      });

      // 4. 构建时间线
      const timeline = [];

      // 添加所有话术生成记录
      scripts.forEach((script) => {
        timeline.push({
          type: "generate" as const,
          time: script.createdAt,
          data: {
            scriptId: script.id,
            operator: script.operatorName || "系统",
            content: script.generatedContent,
            isLatest: script.id === scripts[0].id, // 标记是否是最新话术
          },
        });
      });

      // 添加所有审核记录
      audits.forEach((audit) => {
        timeline.push({
          type: "audit" as const,
          time: audit.auditTime,
          data: {
            auditId: audit.id,
            scriptId: audit.scriptId, // 记录审核对应的话术ID
            auditor: audit.auditorName,
            isApproved: audit.isApproved,
            comments: audit.auditComments,
          },
        });
      });

      // 5. 按时间排序(最新的在前)
      timeline.sort(
        (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
      );

      return timeline;
    } catch (error) {
      this.logger.error(
        `获取客户随访完整时间线失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 根据条件查询审核记录
   */
  async queryAudits(
    queryDto: QueryScriptAuditDto
  ): Promise<ScriptAuditRecord[]> {
    try {
      const where: any = {};

      if (queryDto.scriptId) {
        where.scriptId = queryDto.scriptId;
      }

      if (queryDto.followupTaskId) {
        where.followupTaskId = queryDto.followupTaskId;
      }

      if (queryDto.auditorId) {
        where.auditorId = queryDto.auditorId;
      }

      return await this.scriptAuditRepository.find({
        where,
        order: { auditTime: "DESC" },
      });
    } catch (error) {
      this.logger.error(`查询审核记录失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取审核记录详情
   */
  async getAuditById(id: number): Promise<ScriptAuditRecord> {
    try {
      const audit = await this.scriptAuditRepository.findOne({ where: { id } });

      if (!audit) {
        throw new NotFoundException(`审核记录ID ${id} 不存在`);
      }

      return audit;
    } catch (error) {
      this.logger.error(`获取审核记录详情失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取审核统计信息
   */
  async getAuditStats(auditorId?: number): Promise<{
    totalAudits: number;
    approvedCount: number;
    rejectedCount: number;
  }> {
    try {
      const where: any = auditorId ? { auditorId } : {};

      const [audits, totalAudits] =
        await this.scriptAuditRepository.findAndCount({ where });

      const approvedCount = audits.filter((audit) => audit.isApproved).length;
      const rejectedCount = totalAudits - approvedCount;

      return {
        totalAudits,
        approvedCount,
        rejectedCount,
      };
    } catch (error) {
      this.logger.error(`获取审核统计信息失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取详细的审核统计信息
   */
  async getDetailedStatistics(
    queryDto: AuditStatisticsQueryDto
  ): Promise<AuditStatisticsDto> {
    try {
      const { startDate, endDate, auditorId, auditorName } = queryDto;

      // 构建时间范围条件
      const timeWhere: any = {};
      if (startDate && endDate) {
        // 开始时间设置为00:00:00
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        // 结束时间设置为23:59:59
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        timeWhere.auditTime = Between(start, end);
      } else if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        timeWhere.auditTime = MoreThanOrEqual(start);
      } else if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        timeWhere.auditTime = LessThanOrEqual(end);
      }

      // 添加审核人筛选
      if (auditorId) {
        timeWhere.auditorId = auditorId;
      }

      // 添加审核人姓名模糊搜索
      if (auditorName) {
        timeWhere.auditorName = Like(`%${auditorName}%`);
      }

      // 获取审核记录
      const auditRecords = await this.scriptAuditRepository.find({
        where: timeWhere,
      });

      const totalAudits = auditRecords.length;
      const approvedCount = auditRecords.filter(
        (audit) => audit.isApproved
      ).length;
      const rejectedCount = totalAudits - approvedCount;

      // 获取时间范围内的总话术记录数
      const scriptTimeWhere: any = {};
      if (startDate && endDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        scriptTimeWhere.createdAt = Between(start, end);
      } else if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        scriptTimeWhere.createdAt = MoreThanOrEqual(start);
      } else if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        scriptTimeWhere.createdAt = LessThanOrEqual(end);
      }

      const totalScripts = await this.aiScriptRecordRepository.count({
        where: scriptTimeWhere,
      });

      // 计算已审核的话术数量（去重，因为一个话术可能有多个审核记录）
      const uniqueAuditedScriptIds = new Set(
        auditRecords.map((audit) => audit.scriptId)
      );
      const auditedScriptCount = uniqueAuditedScriptIds.size;

      // 计算待审核数量（生成了但未审核的）
      const pendingAudits = Math.max(0, totalScripts - auditedScriptCount);

      // 计算审核率（已审核的话术数 / 总话术数）
      const auditRate =
        totalScripts > 0 ? (auditedScriptCount / totalScripts) * 100 : 0;

      // 按审核人统计
      const auditorStatsMap = new Map<number, AuditorStatistics>();

      auditRecords.forEach((audit) => {
        if (!auditorStatsMap.has(audit.auditorId)) {
          auditorStatsMap.set(audit.auditorId, {
            auditorId: audit.auditorId,
            auditorName: audit.auditorName,
            auditCount: 0,
            approvedCount: 0,
            rejectedCount: 0,
            auditRate: 0,
            approvalRate: 0,
          });
        }

        const stats = auditorStatsMap.get(audit.auditorId);
        stats.auditCount++;
        if (audit.isApproved) {
          stats.approvedCount++;
        } else {
          stats.rejectedCount++;
        }
      });

      // 计算每个审核人的审核率和通过率
      const auditorStats = Array.from(auditorStatsMap.values()).map((stats) => {
        stats.auditRate =
          totalScripts > 0 ? (stats.auditCount / totalScripts) * 100 : 0;
        stats.approvalRate =
          stats.auditCount > 0
            ? (stats.approvedCount / stats.auditCount) * 100
            : 0;
        return stats;
      });

      // 按审核次数降序排序
      auditorStats.sort((a, b) => b.auditCount - a.auditCount);

      return {
        auditRate: Math.round(auditRate * 100) / 100,
        totalAudits,
        approvedCount,
        rejectedCount,
        pendingAudits,
        totalScripts,
        auditorStats,
      };
    } catch (error) {
      this.logger.error(
        `获取详细审核统计信息失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 获取审核记录列表（带分页和筛选）
   */
  async getAuditRecordList(queryDto: AuditRecordListQueryDto): Promise<{
    records: AuditRecordDetailDto[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    try {
      const {
        startDate,
        endDate,
        auditorId,
        auditorName,
        isApproved,
        page = 1,
        pageSize = 20,
      } = queryDto;

      // 构建查询条件
      const where: any = {};

      if (startDate && endDate) {
        // 开始时间设置为00:00:00
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        // 结束时间设置为23:59:59
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.auditTime = Between(start, end);
      } else if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        where.auditTime = MoreThanOrEqual(start);
      } else if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.auditTime = LessThanOrEqual(end);
      }

      if (auditorId) {
        where.auditorId = auditorId;
      }

      // 添加审核人姓名模糊搜索
      if (auditorName) {
        where.auditorName = Like(`%${auditorName}%`);
      }

      if (isApproved !== undefined && isApproved !== "all") {
        const approvedValue = isApproved === "true" || isApproved;
        where.isApproved = approvedValue;
      }

      // 查询审核记录
      const [auditRecords, total] =
        await this.scriptAuditRepository.findAndCount({
          where,
          order: { auditTime: "DESC" },
          skip: (page - 1) * pageSize,
          take: pageSize,
        });

      // 获取关联的话术和任务信息
      const records: AuditRecordDetailDto[] = await Promise.all(
        auditRecords.map(async (audit) => {
          // 获取话术记录
          const script = await this.aiScriptRecordRepository.findOne({
            where: { id: audit.scriptId },
          });

          // 获取任务信息
          let customerId = null;
          let customerName = "";
          let customerPhone = "";

          if (audit.followupTaskId) {
            const task = await this.followupTaskRepository.findOne({
              where: { id: audit.followupTaskId },
            });

            if (task && task.customer_id) {
              customerId = task.customer_id;

              // 通过customer_id查询客户信息
              const customer = await this.customerRepository.findOne({
                where: { ID: task.customer_id },
              });

              if (customer) {
                customerName = customer.name || "";
              }

              // 查询客户电话
              const phone = await this.customerPhoneRepository.findOne({
                where: { customerId: task.customer_id },
              });

              if (phone) {
                customerPhone = phone.phone || "";
              }
            }
          }

          return {
            id: audit.id,
            scriptId: audit.scriptId,
            followupTaskId: audit.followupTaskId,
            customerId,
            customerName,
            customerPhone,
            auditorId: audit.auditorId,
            auditorName: audit.auditorName,
            isApproved: audit.isApproved,
            auditComments: audit.auditComments,
            auditTime: audit.auditTime,
            scriptContent: script
              ? script.generatedContent?.substring(0, 100)
              : "",
          };
        })
      );

      return {
        records,
        total,
        page,
        pageSize,
      };
    } catch (error) {
      this.logger.error(`获取审核记录列表失败: ${error.message}`, error.stack);
      throw error;
    }
  }
}

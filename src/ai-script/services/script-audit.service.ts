import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ScriptAuditRecord } from "../entities/script-audit-record.entity";
import { AiScriptRecord } from "../entities/ai-script-record.entity";
import { CreateScriptAuditDto } from "../dto/create-script-audit.dto";
import { QueryScriptAuditDto } from "../dto/query-script-audit.dto";
import { FollowupTask } from "../../followup-task/entities/followup-task.entity";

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
    private readonly followupTaskRepository: Repository<FollowupTask>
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
}

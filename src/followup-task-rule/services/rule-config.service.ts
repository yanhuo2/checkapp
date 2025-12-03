import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { FollowupTaskRule } from "../entities/followup-task-rule.entity";
import { RuleVersion } from "../entities/rule-version.entity";
import { RuleExecutionLog } from "../entities/rule-execution-log.entity";

/**
 * 规则配置服务
 * 提供规则的CRUD操作
 */
@Injectable()
export class RuleConfigService {
  private readonly logger = new Logger(RuleConfigService.name);

  constructor(
    @InjectRepository(FollowupTaskRule)
    private readonly ruleRepository: Repository<FollowupTaskRule>,
    @InjectRepository(RuleVersion)
    private readonly versionRepository: Repository<RuleVersion>,
    @InjectRepository(RuleExecutionLog)
    private readonly logRepository: Repository<RuleExecutionLog>
  ) {}

  /**
   * 创建规则
   */
  async create(
    createDto: Partial<FollowupTaskRule>
  ): Promise<FollowupTaskRule> {
    this.logger.log(`创建规则: ${createDto.description}`);

    const rule = this.ruleRepository.create({
      ...createDto,
      version: 1,
    });

    const savedRule = await this.ruleRepository.save(rule);

    // 创建版本记录
    await this.createVersion(savedRule, "初始创建");

    return savedRule;
  }

  /**
   * 更新规则
   */
  async update(
    id: number,
    updateDto: Partial<FollowupTaskRule>,
    changeNote?: string
  ): Promise<FollowupTaskRule> {
    this.logger.log(`更新规则: ${id}`);

    const rule = await this.findOne(id);

    // 更新版本号
    const newVersion = rule.version + 1;

    Object.assign(rule, {
      ...updateDto,
      version: newVersion,
      updated_at: new Date(),
    });

    const savedRule = await this.ruleRepository.save(rule);

    // 创建版本记录
    await this.createVersion(savedRule, changeNote || "规则更新");

    return savedRule;
  }

  /**
   * 删除规则
   */
  async remove(id: number): Promise<void> {
    this.logger.log(`删除规则: ${id}`);

    const rule = await this.findOne(id);
    await this.ruleRepository.remove(rule);
  }

  /**
   * 查询单个规则
   */
  async findOne(id: number): Promise<FollowupTaskRule> {
    const rule = await this.ruleRepository.findOne({
      where: { id },
      relations: ["taskDict"],
    });

    if (!rule) {
      throw new NotFoundException(`规则 #${id} 不存在`);
    }

    return rule;
  }

  /**
   * 查询规则列表
   */
  async findAll(options?: {
    triggerType?: "ORDER_SYNC" | "SCHEDULED";
    enabled?: boolean;
    taskDictId?: number;
  }): Promise<FollowupTaskRule[]> {
    const query = this.ruleRepository
      .createQueryBuilder("rule")
      .leftJoinAndSelect("rule.taskDict", "taskDict")
      .orderBy("rule.priority", "ASC")
      .addOrderBy("rule.id", "ASC");

    if (options?.triggerType) {
      query.andWhere("rule.trigger_type = :triggerType", {
        triggerType: options.triggerType,
      });
    }

    if (options?.enabled !== undefined) {
      query.andWhere("rule.enabled = :enabled", { enabled: options.enabled });
    }

    if (options?.taskDictId) {
      query.andWhere("rule.task_dict_id = :taskDictId", {
        taskDictId: options.taskDictId,
      });
    }

    return query.getMany();
  }

  /**
   * 切换规则启用状态
   */
  async toggleEnabled(id: number): Promise<FollowupTaskRule> {
    this.logger.log(`切换规则启用状态: ${id}`);

    const rule = await this.findOne(id);
    rule.enabled = !rule.enabled;

    return this.ruleRepository.save(rule);
  }

  /**
   * 调整规则优先级
   */
  async updatePriority(
    id: number,
    priority: number
  ): Promise<FollowupTaskRule> {
    this.logger.log(`调整规则优先级: ${id} -> ${priority}`);

    const rule = await this.findOne(id);
    rule.priority = priority;

    return this.ruleRepository.save(rule);
  }

  /**
   * 获取规则版本历史
   */
  async getVersionHistory(ruleId: number): Promise<RuleVersion[]> {
    return this.versionRepository.find({
      where: { rule_id: ruleId },
      order: { version: "DESC" },
    });
  }

  /**
   * 创建版本记录
   */
  private async createVersion(
    rule: FollowupTaskRule,
    changeNote: string
  ): Promise<RuleVersion> {
    const version = this.versionRepository.create({
      rule_id: rule.id,
      version: rule.version,
      task_dict_id: rule.task_dict_id,
      description: rule.description,
      trigger_type: rule.trigger_type,
      priority: rule.priority,
      stop_on_match: rule.stop_on_match,
      enabled: rule.enabled,
      deduplication_strategy: rule.deduplication_strategy,
      check_task_codes: rule.check_task_codes,
      data_source_config: rule.data_source_config,
      script: rule.script,
      security_config: rule.security_config,
      cron_expression: rule.cron_expression,
      timezone: rule.timezone,
      created_by: rule.updated_by || rule.created_by,
      change_note: changeNote,
    });

    return this.versionRepository.save(version);
  }

  /**
   * 获取启用的订单同步规则
   */
  async getEnabledOrderSyncRules(): Promise<FollowupTaskRule[]> {
    return this.findAll({
      triggerType: "ORDER_SYNC",
      enabled: true,
    });
  }

  /**
   * 获取启用的定时任务规则
   */
  async getEnabledScheduledRules(): Promise<FollowupTaskRule[]> {
    return this.findAll({
      triggerType: "SCHEDULED",
      enabled: true,
    });
  }

  /**
   * 获取规则执行日志
   */
  async getExecutionLogs(
    ruleId: number,
    page: number = 1,
    pageSize: number = 20
  ): Promise<{ logs: RuleExecutionLog[]; total: number }> {
    const [logs, total] = await this.logRepository.findAndCount({
      where: { rule_id: ruleId },
      order: { execution_time: "DESC" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return { logs, total };
  }
}

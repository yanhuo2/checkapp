import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { RuleExecutorService } from "../services/rule-executor.service";
import { FollowupTaskRule } from "../entities/followup-task-rule.entity";
import { CronExpressionParser } from "cron-parser";

/**
 * 定时任务处理器
 * 负责定时执行SCHEDULED类型的规则
 * 每分钟检查一次，根据每个规则的cron_expression决定是否执行
 */
@Injectable()
export class ScheduledTaskProcessor {
  private readonly logger = new Logger(ScheduledTaskProcessor.name);
  private lastExecutionTimes: Map<number, Date> = new Map();

  constructor(
    private readonly ruleExecutor: RuleExecutorService,
    @InjectRepository(FollowupTaskRule)
    private readonly ruleRepository: Repository<FollowupTaskRule>
  ) {}

  /**
   * 每分钟检查一次，执行到达时间的定时规则
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async handleScheduledRules() {
    const currentTime = new Date();
    this.logger.debug(
      `检查定时规则... (${currentTime.toLocaleString("zh-CN")})`
    );

    try {
      // 加载所有启用的SCHEDULED类型规则
      const rules = await this.ruleRepository.find({
        where: {
          trigger_type: "SCHEDULED",
          enabled: true,
        },
        relations: ["taskDict"],
      });

      if (rules.length === 0) {
        this.logger.debug("没有启用的定时任务规则");
        return;
      }

      const startTime = Date.now();
      const rulesToExecute: FollowupTaskRule[] = [];

      // 检查每个规则是否应该执行
      for (const rule of rules) {
        if (this.shouldExecuteRule(rule, currentTime)) {
          rulesToExecute.push(rule);
          this.lastExecutionTimes.set(rule.id, currentTime);
        }
      }

      if (rulesToExecute.length === 0) {
        this.logger.debug(`当前时间无需执行的规则 (共${rules.length}个规则)`);
        return;
      }

      this.logger.log(
        `开始执行定时规则... (${rulesToExecute.length}/${rules.length}个规则到达执行时间)`
      );

      // 执行到达时间的规则
      const results = [];
      for (const rule of rulesToExecute) {
        try {
          const result = await this.ruleExecutor.executeSingleScheduledRule(
            rule,
            "system"
          );
          results.push(result);
        } catch (error) {
          this.logger.error(
            `规则 ${rule.id} (${rule.description}) 执行失败: ${error.message}`,
            error.stack
          );
          results.push({
            ruleId: rule.id,
            matched: false,
            tasksGenerated: 0,
            executionTime: 0,
            error: error.message,
          });
        }
      }

      const executionTime = Date.now() - startTime;
      const successCount = results.filter((r) => !r.error).length;
      const failedCount = results.filter((r) => r.error).length;
      const totalTasks = results.reduce((sum, r) => sum + r.tasksGenerated, 0);

      this.logger.log(
        `定时规则执行完成: 执行=${rulesToExecute.length}, 成功=${successCount}, 失败=${failedCount}, ` +
          `生成任务=${totalTasks}, 耗时=${executionTime}ms`
      );

      // 如果有失败的规则，记录详细信息
      if (failedCount > 0) {
        const failedRules = results
          .filter((r) => r.error)
          .map((r) => `规则${r.ruleId}: ${r.error}`)
          .join("; ");
        this.logger.warn(`部分规则执行失败: ${failedRules}`);
      }

      return {
        success: true,
        totalRules: rulesToExecute.length,
        successCount,
        failedCount,
        totalTasks,
        executionTime,
      };
    } catch (error) {
      this.logger.error(`定时规则检查失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 判断规则是否应该在当前时间执行
   * @param rule 规则对象
   * @param currentTime 当前时间
   * @returns 是否应该执行
   */
  private shouldExecuteRule(
    rule: FollowupTaskRule,
    currentTime: Date
  ): boolean {
    try {
      if (!rule.cron_expression) {
        this.logger.warn(
          `规则 ${rule.id} (${rule.description}) 没有配置 cron 表达式，跳过执行`
        );
        return false;
      }

      // 获取当前分钟的起始时间（秒和毫秒归零）
      const currentMinute = new Date(
        currentTime.getFullYear(),
        currentTime.getMonth(),
        currentTime.getDate(),
        currentTime.getHours(),
        currentTime.getMinutes(),
        0,
        0
      );

      // 检查是否在这一分钟内已经执行过
      const lastExecutionTime = this.lastExecutionTimes.get(rule.id);
      if (lastExecutionTime) {
        const lastExecutionMinute = new Date(
          lastExecutionTime.getFullYear(),
          lastExecutionTime.getMonth(),
          lastExecutionTime.getDate(),
          lastExecutionTime.getHours(),
          lastExecutionTime.getMinutes(),
          0,
          0
        );

        // 如果上次执行时间和当前时间在同一分钟，跳过执行
        if (lastExecutionMinute.getTime() === currentMinute.getTime()) {
          return false;
        }
      }

      // 解析 cron 表达式，检查当前分钟是否匹配
      const options = {
        currentDate: currentMinute,
        tz: rule.timezone || "Asia/Shanghai",
      };
      console.log("options", options);
      const interval = CronExpressionParser.parse(rule.cron_expression, options);
      console.log("interval", interval);
      // 获取下一次应该执行的时间
      const nextExecution = interval.next().toDate();
      console.log("nextExecution", nextExecution);
      // 如果下一次执行时间就是当前分钟，说明应该执行
      const nextExecutionMinute = new Date(
        nextExecution.getFullYear(),
        nextExecution.getMonth(),
        nextExecution.getDate(),
        nextExecution.getHours(),
        nextExecution.getMinutes(),
        0,
        0
      );

      const shouldExecute =
        nextExecutionMinute.getTime() === currentMinute.getTime();

      if (shouldExecute) {
        this.logger.log(
          `规则 ${rule.id} (${rule.description}) 到达执行时间 [cron: ${rule.cron_expression}]`
        );
      }

      return shouldExecute;
    } catch (error) {
      this.logger.error(
        `解析规则 ${rule.id} (${rule.description}) 的 cron 表达式失败: ${error.message}. cron_expression: ${rule.cron_expression}`
      );
      return false;
    }
  }

  /**
   * 每天凌晨2点执行的规则
   * 适合执行一些重量级的批量任务
   */
  @Cron("0 2 * * *")
  async handleDailyRules() {
    this.logger.log("开始执行每日定时规则...");

    try {
      // 可以在这里添加特定的每日任务逻辑
      // 例如：清理过期日志、生成统计报表等

      this.logger.log("每日定时规则执行完成");
    } catch (error) {
      this.logger.error(`每日定时规则执行失败: ${error.message}`, error.stack);
    }
  }

  /**
   * 手动触发定时规则执行
   * 用于测试或手动触发
   */
  async triggerManually(): Promise<any> {
    this.logger.log("手动触发定时规则执行");
    return await this.handleScheduledRules();
  }
}

import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { RuleExecutorService } from "../services/rule-executor.service";

/**
 * 定时任务处理器
 * 负责定时执行SCHEDULED类型的规则
 */
@Injectable()
export class ScheduledTaskProcessor {
  private readonly logger = new Logger(ScheduledTaskProcessor.name);

  constructor(private readonly ruleExecutor: RuleExecutorService) {}

  /**
   * 每小时执行一次定时规则
   * 可根据实际需求调整执行频率
   */
  @Cron(CronExpression.EVERY_HOUR)
  async handleScheduledRules() {
    this.logger.log("开始执行定时规则...");

    try {
      const startTime = Date.now();

      // 执行所有启用的SCHEDULED类型规则
      const results = await this.ruleExecutor.executeScheduledRules();

      const executionTime = Date.now() - startTime;
      const successCount = results.filter((r) => !r.error).length;
      const failedCount = results.filter((r) => r.error).length;
      const totalTasks = results.reduce((sum, r) => sum + r.tasksGenerated, 0);

      this.logger.log(
        `定时规则执行完成: 成功=${successCount}, 失败=${failedCount}, ` +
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
        totalRules: results.length,
        successCount,
        failedCount,
        totalTasks,
        executionTime,
      };
    } catch (error) {
      this.logger.error(`定时规则执行失败: ${error.message}`, error.stack);
      throw error;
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

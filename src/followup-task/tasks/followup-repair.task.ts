import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { FollowupRepairService } from '../services/followup-repair.service';
import { SystemConfigService } from '../../system-config/system-config.service';

/**
 * 随访任务修复定时任务
 */
@Injectable()
export class FollowupRepairTask {
  private readonly logger = new Logger(FollowupRepairTask.name);

  constructor(
    private readonly repairService: FollowupRepairService,
    private readonly systemConfigService: SystemConfigService,
  ) { }

  /**
   * 定时修复任务 - 每天凌晨5点执行
   * 
   * 注意：此定时任务已注释，需要时取消注释即可启用
   * 
   * Cron表达式说明：
   * - '0 5 * * *'：每天凌晨5点执行
   * - CronExpression.EVERY_DAY_AT_5AM：每天凌晨5点（NestJS提供的常量）
   * 
   * 其他常用时间：
   * - CronExpression.EVERY_HOUR：每小时
   * - CronExpression.EVERY_DAY_AT_MIDNIGHT：每天午夜
   * - '0 *\/6 * * *'：每6小时
   * - '0 0 * * 0'：每周日午夜
   */
  @Cron(CronExpression.EVERY_DAY_AT_5AM)
  async handleAutoRepair(): Promise<void> {
    this.logger.log('========== 开始执行定时修复任务 ==========');

    try {

      // 检查是否开启了自动修复任务
      const workflowConfigs = await this.systemConfigService.findByCategory('workflow');
      const scriptConfig = workflowConfigs.find(c => c.configKey === 'workflow.script');

      // 如果配置存在且值为false，则跳过
      if (scriptConfig) {
        const isEnabled = scriptConfig.configValue === 'true';
        if (!isEnabled) {
          this.logger.log('workflow.script 配置为关闭，跳过定时修复任务');
          return;
        }
      }

      // 修复最近7天的订单
      const stats = await this.repairService.repairOrders(7, false);

      this.logger.log(`
        ========== 定时修复任务完成 ==========
        总订单数: ${stats.total}
        跳过: ${stats.skipped}
        重新生成话术: ${stats.repairScript}
        只生成任务: ${stats.repairTask}
        异常状态: ${stats.abnormal}
        ======================================
      `);

      // 如果有异常订单，可以发送告警通知
      if (stats.abnormal > 0) {
        this.logger.warn(
          `发现${stats.abnormal}个异常订单（有任务无话术），订单ID: ${stats.details.abnormalOrders.join(', ')}`
        );
        // TODO: 发送告警通知（钉钉、邮件等）
      }
    } catch (error) {
      this.logger.error(
        `定时修复任务执行失败: ${error.message}`,
        error.stack
      );
      // TODO: 发送错误告警
    }
  }

  /**
   * 手动触发修复任务（用于测试）
   * 可以通过依赖注入在其他地方调用
   */
  async manualRepair(days: number = 14, dryRun: boolean = false): Promise<any> {
    this.logger.log(`手动触发修复任务 (days=${days}, dryRun=${dryRun})`);
    return await this.repairService.repairOrders(days, dryRun);
  }
}

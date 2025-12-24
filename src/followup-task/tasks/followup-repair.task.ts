import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { FollowupRepairService } from '../services/followup-repair.service';
import { SystemConfigService } from '../../system-config/system-config.service';
import { WorkflowService } from '../../workflow/workflow.service';
import { WorkflowCallSource } from '../../workflow/types/workflow.types';

/**
 * 随访任务修复定时任务
 */
@Injectable()
export class FollowupRepairTask {
  private readonly logger = new Logger(FollowupRepairTask.name);

  constructor(
    private readonly repairService: FollowupRepairService,
    private readonly systemConfigService: SystemConfigService,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly workflowService: WorkflowService,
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

      // 执行AI话术记录处理任务
      await this.processAiScriptRecords();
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

  /**
   * 睡眠等待指定毫秒数
   * @param ms 毫秒数
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 处理AI话术记录 - 查找符合条件的客户并调用统一工作流
   */
  private async processAiScriptRecords(): Promise<void> {
    this.logger.log('========== 开始执行AI话术记录处理任务 ==========');

    try {
      // 一次性查询符合条件的客户及其最新订单ID
      const query = `
        SELECT DISTINCT 
          asr.customer_id,
          o.ID as order_id,
          o.Order_Time as order_time
        FROM ai_script_records asr
        INNER JOIN Orders o ON asr.customer_id = o.Customer_ID
        WHERE asr.created_at >= '2025-12-18'
          AND asr.generated_content NOT LIKE '%每一年的数据变化%'
          AND asr.generated_content IS NOT NULL
          AND o.ID = (
            SELECT ID 
            FROM Orders o2 
            WHERE o2.Customer_ID = asr.customer_id 
            ORDER BY o2.Order_Time DESC 
            LIMIT 1
          )
        ORDER BY asr.customer_id
      `;

      this.logger.log('执行查询SQL:', query);
      const customerOrders = await this.dataSource.query(query);

      this.logger.log(`查询到 ${customerOrders.length} 个符合条件的客户及其最新订单`);

      if (customerOrders.length === 0) {
        this.logger.log('没有找到符合条件的客户订单记录，跳过处理');
        return;
      }

      // 处理每个客户的订单
      let processedCount = 0;
      let errorCount = 0;

      for (let i = 0; i < customerOrders.length; i++) {
        const customerOrder = customerOrders[i];
        const customerId = customerOrder.customer_id;
        const orderId = customerOrder.order_id;

        try {
          this.logger.log(`[${i + 1}/${customerOrders.length}] 客户 ${customerId} 的最新订单ID: ${orderId}`);

          // 调用统一工作流
          await this.workflowService.processUnifiedWorkflow({
            orderId: orderId,
            source: WorkflowCallSource.SCHEDULED_TASK
          });

          processedCount++;
          
          this.logger.log(`✅ 成功处理客户 ${customerId}，订单 ${orderId}`);

        } catch (error) {
          errorCount++;
          this.logger.error(`❌ 处理客户 ${customerId} 失败: ${error.message}`, error.stack);
        }

        // 如果不是最后一个，等待20秒再处理下一个
        if (i < customerOrders.length - 1) {
          this.logger.log(`等待20秒后处理下一个客户...`);
          await this.sleep(20000); // 等待20秒
        }
      }

      this.logger.log(`
        ========== AI话术记录处理任务完成 ==========
        符合条件客户数: ${customerOrders.length}
        处理成功数: ${processedCount}
        错误数: ${errorCount}
        ==========================================
      `);

    } catch (error) {
      this.logger.error(`AI话术记录处理任务执行失败: ${error.message}`, error.stack);
      throw error;
    }
  }
}

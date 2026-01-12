import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { WorkflowService } from '../../workflow/workflow.service';
import { WorkflowCallSource } from '../../workflow/types/workflow.types';
import moment from 'moment';

/**
 * 复查话术重新生成定时任务
 * 每天凌晨0点执行，检查明天的复查任务
 * 如果话术更新时间在 2025-12-21 之前，则重新生成
 */
@Injectable()
export class ReviewScriptRegenerationTask {
    private readonly logger = new Logger(ReviewScriptRegenerationTask.name);
    private readonly BATCH_SIZE = 5; // 并发数
    private readonly RETRY_COUNT = 3; // 重试次数
    private readonly RETRY_DELAY = 1000; // 重试间隔(ms)

    constructor(
        private readonly dataSource: DataSource,
        private readonly workflowService: WorkflowService,
    ) { }

    @Cron('0 0 0 * * *', {
        name: 'review-script-regeneration',
        timeZone: 'Asia/Shanghai',
    })
    async handleReviewScriptRegeneration() {
        this.logger.log('⏰ [定时任务] 开始执行复查话术重新生成检查...');
        const startTime = Date.now();

        try {
            // 1. 获取明天的日期范围
            const tomorrow = moment().add(1, 'days');
            const startOfDay = tomorrow.startOf('day').format('YYYY-MM-DD HH:mm:ss');
            const endOfDay = tomorrow.endOf('day').format('YYYY-MM-DD HH:mm:ss');

            this.logger.log(`📅 检查日期范围: ${startOfDay} 至 ${endOfDay}`);

            // 2. 查询明天的复查任务
            // 需要联表查询 followup_task 和 followup_task_dict
            // 条件：startDateTime 在明天，且任务字典名称包含 '复查'
            const tasks = await this.dataSource.query(
                `
        SELECT 
          t.id as task_id,
          t.customer_id,
          t.order_id,
          d.name as task_name
        FROM followup_task t
        INNER JOIN followup_task_dict d ON t.dict_id = d.id
        WHERE t.startDateTime >= ? 
          AND t.startDateTime <= ?
          AND d.name LIKE '%复查%'
        `,
                [startOfDay, endOfDay],
            );

            this.logger.log(`🔍 找到 ${tasks.length} 个明天的复查任务`);

            if (tasks.length === 0) {
                this.logger.log('✅ 没有需要处理的任务，结束执行');
                return;
            }

            // 3. 筛选需要重新生成话术的任务
            const tasksToProcess = [];
            const thresholdDate = '2025-12-21 00:00:00';

            for (const task of tasks) {
                // 查询该客户最新的 AI 话术记录
                const [latestScript] = await this.dataSource.query(
                    `
          SELECT id, updated_at
          FROM ai_script_records
          WHERE customer_id = ?
          ORDER BY created_at DESC
          LIMIT 1
          `,
                    [task.customer_id],
                );

                if (latestScript) {
                    const updatedAt = moment(latestScript.updated_at).format('YYYY-MM-DD HH:mm:ss');
                    if (updatedAt < thresholdDate) {
                        tasksToProcess.push({
                            ...task,
                            script_updated_at: updatedAt,
                        });
                    }
                }
            }

            this.logger.log(`📋 筛选出 ${tasksToProcess.length} 个需要重新生成话术的任务`);

            if (tasksToProcess.length === 0) {
                this.logger.log('✅ 所有任务的话术都是最新的，无需重新生成');
                return;
            }

            // 4. 并发处理任务
            let processedCount = 0;
            let successCount = 0;
            let failCount = 0;

            // 将任务分批处理，每批 BATCH_SIZE 个
            for (let i = 0; i < tasksToProcess.length; i += this.BATCH_SIZE) {
                const batch = tasksToProcess.slice(i, i + this.BATCH_SIZE);
                const promises = batch.map((task) => this.processTaskWithRetry(task));

                const results = await Promise.all(promises);

                results.forEach((success) => {
                    if (success) successCount++;
                    else failCount++;
                });

                processedCount += batch.length;
                this.logger.log(`⏳ 进度: ${processedCount}/${tasksToProcess.length}`);
            }

            const duration = Date.now() - startTime;
            this.logger.log(
                `✅ [定时任务] 执行完成 (耗时: ${duration}ms)\n` +
                `   总任务数: ${tasksToProcess.length}\n` +
                `   成功: ${successCount}\n` +
                `   失败: ${failCount}`
            );

        } catch (error) {
            const duration = Date.now() - startTime;
            this.logger.error(
                `❌ [定时任务] 执行出错 (耗时: ${duration}ms): ${error.message}`,
                error.stack,
            );
        }
    }

    /**
     * 处理单个任务，带重试机制
     */
    private async processTaskWithRetry(task: any): Promise<boolean> {
        let attempt = 0;

        while (attempt < this.RETRY_COUNT) {
            try {
                if (attempt > 0) {
                    await new Promise((resolve) => setTimeout(resolve, this.RETRY_DELAY));
                }

                this.logger.log(`🔄 [${attempt + 1}/${this.RETRY_COUNT}] 正在处理任务: CustomerID=${task.customer_id}, OrderID=${task.order_id}`);

                // 调用统一工作流
                await this.workflowService.processUnifiedWorkflow({
                    orderId: task.order_id,
                    source: WorkflowCallSource.SCHEDULED_TASK,
                });

                this.logger.log(`✅ 处理成功: CustomerID=${task.customer_id}`);
                return true;

            } catch (error) {
                attempt++;
                this.logger.warn(
                    `⚠️ 处理失败 (尝试 ${attempt}/${this.RETRY_COUNT}): CustomerID=${task.customer_id}, Error=${error.message}`
                );

                if (attempt === this.RETRY_COUNT) {
                    this.logger.error(`❌ 最终失败: CustomerID=${task.customer_id}`);
                    return false;
                }
            }
        }
        return false;
    }
}

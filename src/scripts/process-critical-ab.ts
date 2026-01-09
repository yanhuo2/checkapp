import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { SummaryService } from '../summary/summary.service';
import { WorkflowService } from '../workflow/workflow.service';
import { Logger } from '@nestjs/common';
import { WorkflowCallSource } from '../workflow/types/workflow.types';

async function bootstrap() {
    const logger = new Logger('ProcessCriticalAB');

    try {
        logger.log('🚀 初始化应用上下文...');
        const app = await NestFactory.createApplicationContext(AppModule);

        const summaryService = app.get(SummaryService);
        const workflowService = app.get(WorkflowService);

        logger.log('📦 获取重要异常数据...');

        // 1. 获取重要异常数据
        // 注意：这里直接调用Service方法，不需要通过HTTP接口
        const records = await summaryService.findCriticalSummaries(2); // 默认处理1000条

        logger.log(`✅ 获取成功，共 ${records.length} 条记录`);

        if (records.length === 0) {
            logger.warn('⚠️ 没有需要处理的数据');
            await app.close();
            return;
        }

        // 2. 遍历处理
        let successCount = 0;
        let failCount = 0;

        logger.log('----------------------------------------');

        for (let i = 0; i < records.length; i++) {
            const record = records[i];
            const { order_id, customer_id } = record;

            logger.log(`[${i + 1}/${records.length}] 正在处理订单: ${order_id}, 客户: ${customer_id}`);

            try {
                // 直接调用WorkflowService的方法
                const result = await workflowService.processAbnormalDetection({
                    orderId: order_id,
                    customerId: customer_id,
                    source: WorkflowCallSource.BATCH_SCRIPT_CRITICAL_AB
                });

                if (result.success) {
                    logger.log(`  ✅ 处理成功`);
                    successCount++;
                } else {
                    logger.error(`  ❌ 处理失败: ${result.message}`);
                    failCount++;
                }
            } catch (error: any) {
                logger.error(`  ❌ 处理异常: ${error.message}`, error.stack);
                failCount++;
            }

            // 简单的延时，避免过载
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        logger.log('----------------------------------------');
        logger.log(`处理完成`);
        logger.log(`成功: ${successCount}`);
        logger.log(`失败: ${failCount}`);

        await app.close();
        process.exit(0);

    } catch (error) {
        logger.error('脚本执行出错:', error);
        process.exit(1);
    }
}

bootstrap();

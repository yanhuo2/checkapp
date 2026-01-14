import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { SummaryService } from '../summary/summary.service';
import { WorkflowService } from '../workflow/workflow.service';
import { Logger } from '@nestjs/common';
import { WorkflowCallSource } from '../workflow/types/workflow.types';

import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
    const logger = new Logger('ProcessCriticalAB');

    try {
        logger.log('🚀 初始化应用上下文...');
        const app = await NestFactory.createApplicationContext(AppModule);

        const summaryService = app.get(SummaryService);
        const workflowService = app.get(WorkflowService);

        logger.log('📦 获取重要异常数据...');

        let records = [];
        const jsonPath = path.join(__dirname, 'ab.json');

        // 获取命令行参数 (例如: pnpm script:ab 3 或 pnpm script:ab 2023-01-01 2023-02-01)
        const args = process.argv.slice(2);

        // 尝试解析日期参数 (YYYY-MM-DD 或 YYYY-MM)
        const dateArgs = args.filter(arg => /^\d{4}-\d{2}(-\d{2})?$/.test(arg));
        const monthsArg = args.find(arg => !isNaN(Number(arg)) && !dateArgs.includes(arg));

        if (dateArgs.length > 0) {
            const startDate = dateArgs[0];
            const endDate = dateArgs.length > 1 ? dateArgs[1] : undefined;

            logger.log(`🗓️ 检测到日期范围参数: ${startDate} ${endDate ? '至 ' + endDate : '至今'}`);
            logger.log(`📡 从数据库获取指定时间范围的重要异常数据...`);
            records = await summaryService.findCriticalSummaries(undefined, undefined, startDate, endDate);
        } else if (monthsArg) {
            const months = Number(monthsArg);
            logger.log(`🗓️ 检测到月份参数: 最近 ${months} 个月`);
            logger.log(`📡 从数据库获取最近 ${months} 个月的重要异常数据...`);
            records = await summaryService.findCriticalSummaries(undefined, months);
        } else if (fs.existsSync(jsonPath)) {
            logger.log(`📄 检测到本地数据文件: ${jsonPath}`);
            try {
                const fileContent = fs.readFileSync(jsonPath, 'utf-8');
                records = JSON.parse(fileContent);
                logger.log(`✅ 从本地文件加载成功，共 ${records.length} 条记录`);
            } catch (error) {
                logger.error(`❌ 读取本地文件失败: ${error.message}`);
                // 读取失败时回退到数据库查询
                records = await summaryService.findCriticalSummaries(100);
            }
        } else {
            logger.log('📡 未检测到本地数据文件或命令行参数，从数据库获取默认数据...');
            // 1. 获取重要异常数据
            // 注意：这里直接调用Service方法，不需要通过HTTP接口
            records = await summaryService.findCriticalSummaries(100); // 默认处理100条
        }

        logger.log(`✅ 获取成功，共 ${records.length} 条记录`);

        if (records.length === 0) {
            logger.warn('⚠️ 没有需要处理的数据');
            await app.close();
            return;
        }

        // 2. 并发处理
        const CONCURRENCY = 5;
        let successCount = 0;
        let failCount = 0;
        let processedCount = 0;
        let currentIndex = 0;

        logger.log('----------------------------------------');
        logger.log(`🚀 开始并发处理，并发数: ${CONCURRENCY}`);

        let totalRetryCount = 0;
        let retrySuccessCount = 0;

        const processRecord = async () => {
            while (currentIndex < records.length) {
                // 获取当前要处理的记录索引，并立即递增全局索引
                const index = currentIndex++;
                const record = records[index];
                const { order_id, customer_id } = record;

                logger.log(`[${index + 1}/${records.length}] 正在处理订单: ${order_id}, 客户: ${customer_id}`);

                let retryCount = 0;
                const maxRetries = 3;
                let success = false;

                while (retryCount <= maxRetries && !success) {
                    try {
                        if (retryCount > 0) {
                            logger.warn(`  ⚠️ [${index + 1}] 处理失败，正在进行第 ${retryCount} 次重试...`);
                            totalRetryCount++;
                            // 等待一秒再重试
                            await new Promise(resolve => setTimeout(resolve, 1000));
                        }

                        // 直接调用WorkflowService的方法
                        const result = await workflowService.processAbnormalDetection({
                            orderId: order_id,
                            customerId: customer_id,
                            source: WorkflowCallSource.BATCH_SCRIPT_CRITICAL_AB,
                        });

                        if (result.success) {
                            logger.log(`  ✅ [${index + 1}] 处理成功`);
                            successCount++;
                            if (retryCount > 0) {
                                retrySuccessCount++;
                            }
                            success = true;
                        } else {
                            if (retryCount < maxRetries) {
                                logger.warn(`  ❌ [${index + 1}] 处理失败: ${result.message}`);
                            } else {
                                logger.error(`  ❌ [${index + 1}] 处理失败 (已重试 ${maxRetries} 次): ${result.message}`);
                                failCount++;
                            }
                        }
                    } catch (error: any) {
                        if (retryCount < maxRetries) {
                            logger.error(`  ❌ [${index + 1}] 处理异常: ${error.message}`);
                        } else {
                            logger.error(`  ❌ [${index + 1}] 处理异常 (已重试 ${maxRetries} 次): ${error.message}`, error.stack);
                            failCount++;
                        }
                    }

                    if (!success) {
                        retryCount++;
                    }
                }

                processedCount++;
            }
        };

        // 启动初始并发任务
        const workers = [];
        for (let i = 0; i < Math.min(CONCURRENCY, records.length); i++) {
            workers.push(processRecord());
        }

        // 等待所有任务完成
        await Promise.all(workers);

        logger.log('----------------------------------------');
        logger.log(`处理完成`);
        logger.log(`总记录数: ${records.length}`);
        logger.log(`成功: ${successCount}`);
        logger.log(`  - 直接成功: ${successCount - retrySuccessCount}`);
        logger.log(`  - 重试成功: ${retrySuccessCount}`);
        logger.log(`失败 (重试3次仍失败): ${failCount}`);
        logger.log(`总重试次数: ${totalRetryCount}`);

        await app.close();
        process.exit(0);

    } catch (error) {
        logger.error('脚本执行出错:', error);
        process.exit(1);
    }
}

bootstrap();

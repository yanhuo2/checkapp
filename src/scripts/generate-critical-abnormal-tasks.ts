import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { Logger } from '@nestjs/common';

/**
 * 为包含AB类异常的客户创建重要异常结果随访任务
 * 
 * 运行方式：
 * pnpm script:generate-critical-tasks
 */
async function bootstrap() {
    const logger = new Logger('GenerateCriticalTasks');

    try {
        logger.log('🚀 初始化应用上下文...');
        const app = await NestFactory.createApplicationContext(AppModule);
        const dataSource = app.get(DataSource);

        logger.log('📊 查询包含AB类异常且未创建任务的客户...');

        // 查询所有包含AB类异常但未创建"重要异常结果随访任务"的客户和订单
        const query = `
            SELECT DISTINCT
                acb.customer_id,
                acb.order_id,
                o.Order_Time,
                c.name as customer_name,
                GROUP_CONCAT(DISTINCT acb.classification_type ORDER BY acb.classification_type) as ab_types
            FROM abnormal_classification_batch acb
            LEFT JOIN Orders o ON acb.order_id = o.ID
            LEFT JOIN Customer c ON acb.customer_id = c.ID
            WHERE acb.classification_type IN ('A', 'B')
            AND NOT EXISTS (
                SELECT 1 FROM Followup_Task ft 
                WHERE ft.customer_id = acb.customer_id 
                AND ft.order_id = acb.order_id 
                AND ft.dict_id = 15
            )
            GROUP BY acb.customer_id, acb.order_id, o.Order_Time, c.name
            ORDER BY o.Order_Time DESC
        `;

        const records = await dataSource.query(query);
        logger.log(`✅ 找到 ${records.length} 条需要创建任务的记录`);

        if (records.length === 0) {
            logger.warn('⚠️ 没有需要处理的数据');
            await app.close();
            return;
        }

        // 批量创建随访任务
        let successCount = 0;
        let failCount = 0;

        for (let i = 0; i < records.length; i++) {
            const record = records[i];
            const { customer_id, order_id, Order_Time, customer_name, ab_types } = record;

            logger.log(`[${i + 1}/${records.length}] 为客户 ${customer_name} (ID: ${customer_id}) 创建任务...`);

            try {
                // 使用订单时间作为任务的起止时间（当天）
                const orderDate = new Date(Order_Time);
                const startDateTime = new Date(orderDate);
                startDateTime.setHours(0, 0, 0, 0);
                
                const endDateTime = new Date(orderDate);
                endDateTime.setHours(23, 59, 59, 999);

                // 创建随访任务
                await dataSource.query(`
                    INSERT INTO Followup_Task (
                        dict_id,
                        customer_id,
                        order_id,
                        status,
                        priority,
                        contact_method,
                        notes,
                        startDateTime,
                        endDateTime,
                        weight_score,
                        create_time,
                        update_time
                    ) VALUES (
                        15,
                        ?,
                        ?,
                        'pending',
                        'high',
                        'phone',
                        ?,
                        ?,
                        ?,
                        10,
                        NOW(),
                        NOW()
                    )
                `, [
                    customer_id,
                    order_id,
                    `系统自动创建 - 包含${ab_types}类重要异常结果`,
                    startDateTime,
                    endDateTime
                ]);

                logger.log(`  ✅ [${i + 1}] 创建成功 (AB类型: ${ab_types})`);
                successCount++;

            } catch (error: any) {
                logger.error(`  ❌ [${i + 1}] 创建失败: ${error.message}`);
                failCount++;
            }
        }

        logger.log('----------------------------------------');
        logger.log(`✅ 任务创建完成`);
        logger.log(`总记录数: ${records.length}`);
        logger.log(`成功: ${successCount}`);
        logger.log(`失败: ${failCount}`);

        await app.close();
        process.exit(0);

    } catch (error) {
        logger.error('❌ 脚本执行出错:', error);
        process.exit(1);
    }
}

bootstrap();

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { Logger } from '@nestjs/common';

/**
 * 为包含AB类异常的客户创建（或合并）重要异常结果随访任务
 *
 * 运行方式：
 *   pnpm script:generate-critical-tasks
 *
 * 功能逻辑：
 * 1. 从 System_Config 读取功能开关 followup.enable_ab_classification
 * 2. 从 System_Config 读取 followup.ab_task_dict_code，动态查询对应的 Followup_Task_Dict
 * 3. 对同日已有其他任务的客户，按 merge_priority 决定是否升级任务类型并合并备注
 * 4. 若无同日任务，直接创建新任务
 */
async function bootstrap(): Promise<void> {
    const logger = new Logger('GenerateCriticalTasks');

    try {
        logger.log('🚀 初始化应用上下文...');
        const app = await NestFactory.createApplicationContext(AppModule);
        const dataSource = app.get(DataSource);

        // ── 1. 读系统配置：功能开关 ──────────────────────────────────────
        const enableRow = await dataSource.query<{ config_value: string }[]>(
            `SELECT config_value FROM System_Config WHERE config_key = 'followup.enable_ab_classification' AND is_enable = 1 LIMIT 1`,
        );
        const isEnabled = enableRow.length > 0
            ? (enableRow[0].config_value !== 'false' && enableRow[0].config_value !== '0')
            : true; // 默认启用

        if (!isEnabled) {
            logger.warn('⚠️  AB类异常判定功能已禁用（System_Config: followup.enable_ab_classification=false），脚本退出');
            await app.close();
            process.exit(0);
        }

        // ── 2. 读系统配置：AB类任务的 dict code ─────────────────────────
        const codeRow = await dataSource.query<{ config_value: string }[]>(
            `SELECT config_value FROM System_Config WHERE config_key = 'followup.ab_task_dict_code' AND is_enable = 1 LIMIT 1`,
        );
        const abDictCode = (codeRow.length > 0 && codeRow[0].config_value)
            ? codeRow[0].config_value.trim()
            : 'critical_abnormal_followup';

        // ── 3. 通过 code 查询 Followup_Task_Dict ────────────────────────
        const dictRows = await dataSource.query<{
            id: number;
            code: string;
            name: string;
            merge_priority: number;
            weight_score: number;
        }[]>(
            `SELECT id, code, name, COALESCE(merge_priority, 0) AS merge_priority, COALESCE(weight_score, 10) AS weight_score
             FROM Followup_Task_Dict
             WHERE code = ? AND is_active = 1
             LIMIT 1`,
            [abDictCode],
        );

        if (dictRows.length === 0) {
            logger.error(`❌ 在 Followup_Task_Dict 中未找到 code='${abDictCode}' 的记录，请检查系统配置 followup.ab_task_dict_code`);
            await app.close();
            process.exit(1);
        }

        const abDict = dictRows[0];
        logger.log(`✅ AB类任务字典: ID=${abDict.id}, name=${abDict.name}, merge_priority=${abDict.merge_priority}`);

        // ── 4. 查询需要处理的客户/订单 ──────────────────────────────────
        logger.log('📊 查询包含AB类异常且未创建对应任务的客户...');
        const records = await dataSource.query<{
            customer_id: number;
            order_id: number;
            Order_Time: Date;
            customer_name: string;
            ab_types: string;
        }[]>(`
            SELECT DISTINCT
                acb.customer_id,
                acb.order_id,
                o.Order_Time,
                c.name AS customer_name,
                GROUP_CONCAT(DISTINCT acb.classification_type ORDER BY acb.classification_type) AS ab_types
            FROM abnormal_classification_batch acb
            LEFT JOIN Orders o ON acb.order_id = o.ID
            LEFT JOIN Customer c ON acb.customer_id = c.ID
            WHERE acb.classification_type IN ('A', 'B')
            AND NOT EXISTS (
                SELECT 1 FROM Followup_Task ft
                WHERE ft.customer_id = acb.customer_id
                AND ft.order_id = acb.order_id
                AND ft.dict_id = ?
            )
            GROUP BY acb.customer_id, acb.order_id, o.Order_Time, c.name
            ORDER BY o.Order_Time DESC
        `, [abDict.id]);

        logger.log(`✅ 找到 ${records.length} 条需要处理的记录`);

        if (records.length === 0) {
            logger.warn('⚠️  没有需要处理的数据');
            await app.close();
            return;
        }

        let successCount = 0;
        let mergedCount = 0;
        let failCount = 0;

        for (let i = 0; i < records.length; i++) {
            const record = records[i];
            const { customer_id, order_id, Order_Time, customer_name, ab_types } = record;

            logger.log(`[${i + 1}/${records.length}] 处理客户 ${customer_name} (ID:${customer_id}, 订单:${order_id})`);

            try {
                const orderDate = new Date(Order_Time);
                const dayStart = new Date(orderDate);
                dayStart.setHours(0, 0, 0, 0);
                const dayEnd = new Date(orderDate);
                dayEnd.setHours(23, 59, 59, 999);

                const notes = `系统自动创建 - 包含${ab_types}类重要异常结果`;

                // ── 5. 查找同日已有的其他任务（按 merge_priority 降序取最高） ──
                const existingTasks = await dataSource.query<{
                    id: number;
                    dict_id: number;
                    dict_code: string;
                    dict_name: string;
                    merge_priority: number;
                    status: string;
                    current_notes: string;
                }[]>(`
                    SELECT
                        ft.id,
                        ft.dict_id,
                        ftd.code AS dict_code,
                        ftd.name AS dict_name,
                        COALESCE(ftd.merge_priority, 0) AS merge_priority,
                        ft.status,
                        ft.notes AS current_notes
                    FROM Followup_Task ft
                    INNER JOIN Followup_Task_Dict ftd ON ft.dict_id = ftd.id
                    WHERE ft.customer_id = ?
                    AND ft.order_id = ?
                    AND ft.startDateTime >= ?
                    AND ft.startDateTime <= ?
                    AND ft.status IN ('pending', 'processing')
                    AND ft.dict_id != ?
                    ORDER BY COALESCE(ftd.merge_priority, 0) DESC
                    LIMIT 1
                `, [customer_id, order_id, dayStart, dayEnd, abDict.id]);

                if (existingTasks.length > 0) {
                    const existing = existingTasks[0];
                    // AB类（merge_priority=100）几乎必然高于其他任务，执行合并
                    if (abDict.merge_priority > existing.merge_priority) {
                        // 升级任务类型为 AB 类
                        await dataSource.query(
                            `UPDATE Followup_Task SET dict_id = ?, weight_score = ?, notes = ?, update_time = NOW() WHERE id = ?`,
                            [abDict.id, abDict.weight_score, mergeNotes(existing.current_notes, notes, abDict.name, abDict.merge_priority), existing.id],
                        );
                        // 记录合并来源
                        await dataSource.query(
                            `INSERT INTO Followup_Task_Source (task_id, trigger_type, task_dict_code, task_dict_name, description, create_time)
                             VALUES (?, 'SCRIPT_MERGE', ?, ?, ?, NOW())`,
                            [existing.id, abDict.code, abDict.name, `脚本合并-包含${ab_types}类重要异常结果(订单:${order_id})`],
                        );
                        logger.log(`  ✅ [${i + 1}] 合并升级: 任务 ${existing.id}「${existing.dict_name}」→「${abDict.name}」`);
                        mergedCount++;
                    } else {
                        // 现有任务优先级已经更高（理论上不会发生，因为AB=100），仅合并备注
                        await dataSource.query(
                            `UPDATE Followup_Task SET notes = ?, update_time = NOW() WHERE id = ?`,
                            [mergeNotes(existing.current_notes, notes, abDict.name, abDict.merge_priority), existing.id],
                        );
                        await dataSource.query(
                            `INSERT INTO Followup_Task_Source (task_id, trigger_type, task_dict_code, task_dict_name, description, create_time)
                             VALUES (?, 'SCRIPT_MERGE', ?, ?, ?, NOW())`,
                            [existing.id, abDict.code, abDict.name, `脚本合并备注-包含${ab_types}类重要异常结果(订单:${order_id})`],
                        );
                        logger.log(`  ✅ [${i + 1}] 合并备注到任务 ${existing.id}（已有更高优先级类型「${existing.dict_name}」）`);
                        mergedCount++;
                    }
                    successCount++;
                    continue;
                }

                // ── 6. 无同日任务：直接创建 ─────────────────────────────
                const result = await dataSource.query<{ insertId: number }>(
                    `INSERT INTO Followup_Task (dict_id, customer_id, order_id, status, priority, contact_method, notes, startDateTime, endDateTime, weight_score, create_time, update_time)
                     VALUES (?, ?, ?, 'pending', 'high', 'phone', ?, ?, ?, ?, NOW(), NOW())`,
                    [abDict.id, customer_id, order_id, notes, dayStart, dayEnd, abDict.weight_score],
                );
                const newTaskId = result[0]?.insertId;
                if (newTaskId) {
                    await dataSource.query(
                        `INSERT INTO Followup_Task_Source (task_id, trigger_type, task_dict_code, task_dict_name, description, create_time)
                         VALUES (?, 'SCRIPT_CREATE', ?, ?, ?, NOW())`,
                        [newTaskId, abDict.code, abDict.name, `脚本创建-包含${ab_types}类重要异常结果(订单:${order_id})`],
                    );
                }
                logger.log(`  ✅ [${i + 1}] 创建任务成功 (AB类型: ${ab_types})`);
                successCount++;

            } catch (error: unknown) {
                const message = error instanceof Error ? error.message : String(error);
                logger.error(`  ❌ [${i + 1}] 处理失败: ${message}`);
                failCount++;
            }
        }

        logger.log('----------------------------------------');
        logger.log(`✅ 处理完成`);
        logger.log(`总记录数: ${records.length}`);
        logger.log(`新建: ${successCount - mergedCount}`);
        logger.log(`合并: ${mergedCount}`);
        logger.log(`失败: ${failCount}`);

        await app.close();
        process.exit(0);

    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        new Logger('GenerateCriticalTasks').error('❌ 脚本执行出错:', message);
        process.exit(1);
    }
}

/**
 * 将新备注合并到已有备注（HTML格式，按 merge_priority 排序）
 */
function mergeNotes(existing: string, newNote: string, dictName: string, priority: number): string {
    const borderColor = priority >= 100 ? '#dc3545' : priority >= 5 ? '#ff9800' : '#6c757d';
    const htmlNote = `<div data-priority="${priority}" data-task-name="${dictName}" style="margin-top:4px;padding:4px 8px;background:#f8f9fa;border-left:3px solid ${borderColor};border-radius:2px;font-size:13px;">
      <div style="font-weight:bold;color:#495057;">${dictName}</div>
      <div style="margin-top:2px;color:#212529;">${newNote}</div>
    </div>`;

    if (!existing) return htmlNote;

    // 追加并按 data-priority 降序重排
    const combined = existing + htmlNote;
    const matches = [...combined.matchAll(/<div data-priority="(\d+)"[^>]*>[\s\S]*?(?=<div data-priority="|$)/g)];
    if (matches.length === 0) return combined;

    return matches
        .sort((a, b) => parseInt(b[1]) - parseInt(a[1]))
        .map(m => m[0].trimEnd())
        .join('');
}

bootstrap();

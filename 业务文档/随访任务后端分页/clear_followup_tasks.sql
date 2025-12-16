-- ============================================
-- 快速清除随访任务 SQL 脚本
-- 功能：根据指定日期范围删除随访任务及其关联数据
-- 使用说明：
--   1. 修改下方的日期范围变量
--   2. 先执行预览查询，确认要删除的数据
--   3. 确认无误后，取消注释删除语句执行
-- ============================================
--
-- 【重要】数据影响分析：
-- ✅ 安全：只会删除以下表的数据，不会影响其他业务表
--    - Followup_Task（随访任务主表）
--    - Followup_Record（随访记录表）
--    - Followup_Record_File（随访记录文件表）
--
-- ✅ 不会影响的核心业务表：
--    - Customer（客户表）- 只删除任务，不删除客户
--    - Orders（订单表）- 只删除任务，不删除订单
--    - User（用户表）- 只删除任务，不删除用户
--    - Followup_Task_Dict（任务字典表）- 配置表，不会被删除
--    - 其他所有业务表
--
-- ⚠️ 注意事项：
--    1. 删除后，这些任务的随访记录也会被删除
--    2. 删除后，这些任务的关联文件记录也会被删除
--    3. 建议先备份数据再执行删除
--    4. 使用事务执行，可以随时回滚
-- ============================================

-- ============================================
-- 第一步：设置日期范围（请根据实际需求修改）
-- ============================================
SET @start_date = '2025-11-24 00:00:00';  -- 开始日期（包含）
SET @end_date = '2025-11-25 23:59:59';    -- 结束日期（包含）

-- 或者只删除某一天的数据，可以这样设置：
-- SET @start_date = '2025-11-30 00:00:00';
-- SET @end_date = '2025-11-30 23:59:59';

-- ============================================
-- 第二步：预览要删除的数据（建议先执行此部分）
-- ============================================

-- 预览：统计要删除的任务数量
SELECT 
    COUNT(*) AS '待删除任务总数',
    COUNT(CASE WHEN status = 'pending' THEN 1 END) AS '待处理任务数',
    COUNT(CASE WHEN status = 'processing' THEN 1 END) AS '处理中任务数',
    COUNT(CASE WHEN status = 'completed' THEN 1 END) AS '已完成任务数',
    COUNT(CASE WHEN status = 'cancelled' THEN 1 END) AS '已取消任务数',
    MIN(create_time) AS '最早创建时间',
    MAX(create_time) AS '最晚创建时间'
FROM Followup_Task
WHERE create_time >= @start_date 
  AND create_time <= @end_date;

-- 预览：按任务类型统计
SELECT 
    d.name AS '任务类型',
    d.code AS '任务编码',
    COUNT(*) AS '任务数量',
    COUNT(CASE WHEN t.status = 'pending' THEN 1 END) AS '待处理',
    COUNT(CASE WHEN t.status = 'completed' THEN 1 END) AS '已完成'
FROM Followup_Task t
LEFT JOIN Followup_Task_Dict d ON t.dict_id = d.id
WHERE t.create_time >= @start_date 
  AND t.create_time <= @end_date
GROUP BY d.id, d.name, d.code
ORDER BY COUNT(*) DESC;

-- 预览：统计关联的随访记录数量
SELECT 
    COUNT(*) AS '待删除随访记录总数',
    COUNT(DISTINCT task_id) AS '涉及任务数',
    MIN(create_time) AS '最早创建时间',
    MAX(create_time) AS '最晚创建时间'
FROM Followup_Record
WHERE task_id IN (
    SELECT id FROM Followup_Task 
    WHERE create_time >= @start_date 
      AND create_time <= @end_date
);

-- 预览：统计关联的文件数量
SELECT 
    COUNT(*) AS '待删除文件记录总数'
FROM Followup_Record_File
WHERE record_id IN (
    SELECT id FROM Followup_Record
    WHERE task_id IN (
        SELECT id FROM Followup_Task 
        WHERE create_time >= @start_date 
          AND create_time <= @end_date
    )
);

-- ============================================
-- 第三步：执行删除操作（请谨慎操作！）
-- ============================================
-- 注意：执行删除前请先备份数据！
-- 建议在事务中执行，以便出错时可以回滚

START TRANSACTION;

-- 删除顺序：先删除关联表，再删除主表

-- 3.1 删除随访记录关联的文件
DELETE FROM Followup_Record_File
WHERE record_id IN (
    SELECT id FROM Followup_Record
    WHERE task_id IN (
        SELECT id FROM Followup_Task 
        WHERE create_time >= @start_date 
          AND create_time <= @end_date
    )
);

-- 3.2 删除随访记录
DELETE FROM Followup_Record
WHERE task_id IN (
    SELECT id FROM Followup_Task 
    WHERE create_time >= @start_date 
      AND create_time <= @end_date
);

-- 3.3 删除随访任务
DELETE FROM Followup_Task
WHERE create_time >= @start_date 
  AND create_time <= @end_date;

-- 查看删除结果
SELECT 
    ROW_COUNT() AS '本次删除的任务数量';

-- 如果确认无误，执行 COMMIT；如果需要回滚，执行 ROLLBACK
-- COMMIT;
-- ROLLBACK;

-- ============================================
-- 第四步：验证删除结果（可选）
-- ============================================

-- 验证：确认指定日期范围内的任务已全部删除
SELECT 
    COUNT(*) AS '剩余任务数（应该为0）'
FROM Followup_Task
WHERE create_time >= @start_date 
  AND create_time <= @end_date;

-- ============================================
-- 快速删除脚本（简化版，直接执行删除）
-- ============================================
-- 如果确定要删除，可以直接执行以下语句（请修改日期范围）

/*
SET @start_date = '2025-11-30 00:00:00';
SET @end_date = '2025-11-30 23:59:59';

START TRANSACTION;

DELETE FROM Followup_Record_File
WHERE record_id IN (
    SELECT id FROM Followup_Record
    WHERE task_id IN (
        SELECT id FROM Followup_Task 
        WHERE create_time >= @start_date 
          AND create_time <= @end_date
    )
);

DELETE FROM Followup_Record
WHERE task_id IN (
    SELECT id FROM Followup_Task 
    WHERE create_time >= @start_date 
      AND create_time <= @end_date
);

DELETE FROM Followup_Task
WHERE create_time >= @start_date 
  AND create_time <= @end_date;

COMMIT;
*/

-- ============================================
-- 按状态删除（可选功能）
-- ============================================
-- 如果只想删除特定状态的任务，可以添加状态条件

/*
SET @start_date = '2025-01-01 00:00:00';
SET @end_date = '2025-12-31 23:59:59';
SET @task_status = 'completed';  -- 可选：'pending', 'processing', 'completed', 'cancelled'

START TRANSACTION;

DELETE FROM Followup_Record_File
WHERE record_id IN (
    SELECT id FROM Followup_Record
    WHERE task_id IN (
        SELECT id FROM Followup_Task 
        WHERE create_time >= @start_date 
          AND create_time <= @end_date
          AND status = @task_status
    )
);

DELETE FROM Followup_Record
WHERE task_id IN (
    SELECT id FROM Followup_Task 
    WHERE create_time >= @start_date 
      AND create_time <= @end_date
      AND status = @task_status
);

DELETE FROM Followup_Task
WHERE create_time >= @start_date 
  AND create_time <= @end_date
  AND status = @task_status;

COMMIT;
*/

-- ============================================
-- 按任务类型删除（可选功能）
-- ============================================
-- 如果只想删除特定类型的任务

/*
SET @start_date = '2025-01-01 00:00:00';
SET @end_date = '2025-12-31 23:59:59';
SET @task_code = '普通检后随访任务';  -- 任务编码，从 Followup_Task_Dict 表获取

START TRANSACTION;

DELETE FROM Followup_Record_File
WHERE record_id IN (
    SELECT id FROM Followup_Record
    WHERE task_id IN (
        SELECT t.id FROM Followup_Task t
        INNER JOIN Followup_Task_Dict d ON t.dict_id = d.id
        WHERE t.create_time >= @start_date 
          AND t.create_time <= @end_date
          AND d.code = @task_code
    )
);

DELETE FROM Followup_Record
WHERE task_id IN (
    SELECT t.id FROM Followup_Task t
    INNER JOIN Followup_Task_Dict d ON t.dict_id = d.id
    WHERE t.create_time >= @start_date 
      AND t.create_time <= @end_date
      AND d.code = @task_code
);

DELETE t FROM Followup_Task t
INNER JOIN Followup_Task_Dict d ON t.dict_id = d.id
WHERE t.create_time >= @start_date 
  AND t.create_time <= @end_date
  AND d.code = @task_code;

COMMIT;
*/


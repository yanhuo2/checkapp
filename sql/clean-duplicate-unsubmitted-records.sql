-- ========================================
-- 清理重复的"未提交随访记录"
-- ========================================
-- 说明：删除所有有真实记录的任务中的"未提交随访记录"
-- 执行时间：2026-01-06
-- ========================================

-- 1. 查看需要清理的数据（预览）
SELECT 
  '清理前统计' as 说明,
  COUNT(*) as 需要删除的记录数
FROM Followup_Record fr1
WHERE fr1.content = '未提交随访记录'
  AND EXISTS (
    SELECT 1 
    FROM Followup_Record fr2 
    WHERE fr2.task_id = fr1.task_id 
      AND fr2.content != '未提交随访记录'
  );

-- 2. 查看受影响的任务详情
SELECT 
  fr.task_id as 任务ID,
  COUNT(*) as 总记录数,
  SUM(CASE WHEN fr.content = '未提交随访记录' THEN 1 ELSE 0 END) as 未提交记录数,
  SUM(CASE WHEN fr.content != '未提交随访记录' THEN 1 ELSE 0 END) as 真实记录数,
  GROUP_CONCAT(
    CONCAT('ID:', fr.id, ',内容:', SUBSTRING(fr.content, 1, 20), ',时间:', fr.create_time) 
    ORDER BY fr.create_time 
    SEPARATOR ' | '
  ) as 记录详情
FROM Followup_Record fr
WHERE fr.task_id IN (
  SELECT DISTINCT task_id
  FROM Followup_Record
  WHERE content = '未提交随访记录'
    AND EXISTS (
      SELECT 1 
      FROM Followup_Record fr2 
      WHERE fr2.task_id = Followup_Record.task_id 
        AND fr2.content != '未提交随访记录'
    )
)
GROUP BY fr.task_id
ORDER BY fr.task_id;

-- 3. 备份将要删除的记录（可选，建议执行）
CREATE TABLE IF NOT EXISTS Followup_Record_Backup_20260106 AS
SELECT fr.*, NOW() as backup_time
FROM Followup_Record fr
WHERE fr.content = '未提交随访记录'
  AND EXISTS (
    SELECT 1 
    FROM Followup_Record fr2 
    WHERE fr2.task_id = fr.task_id 
      AND fr2.content != '未提交随访记录'
  );

-- 4. 查看备份的记录数
SELECT 
  '备份统计' as 说明,
  COUNT(*) as 已备份记录数
FROM Followup_Record_Backup_20260106;

-- ========================================
-- ⚠️ 执行删除操作（请谨慎执行）
-- ========================================
-- 删除所有有真实记录的任务中的"未提交随访记录"
DELETE fr1
FROM Followup_Record fr1
WHERE fr1.content = '未提交随访记录'
  AND EXISTS (
    SELECT 1 
    FROM Followup_Record fr2 
    WHERE fr2.task_id = fr1.task_id 
      AND fr2.content != '未提交随访记录'
  );

-- 5. 验证删除结果
SELECT 
  '删除后验证' as 说明,
  COUNT(*) as 剩余未提交记录数,
  COUNT(DISTINCT task_id) as 涉及任务数
FROM Followup_Record
WHERE content = '未提交随访记录';

-- 6. 验证：没有任务同时存在"未提交随访记录"和真实记录
SELECT 
  '最终验证' as 说明,
  task_id as 任务ID,
  COUNT(*) as 记录数,
  GROUP_CONCAT(SUBSTRING(content, 1, 20)) as 记录内容
FROM Followup_Record
GROUP BY task_id
HAVING COUNT(*) > 1 
  AND SUM(CASE WHEN content = '未提交随访记录' THEN 1 ELSE 0 END) > 0;

-- 预期结果：0行（表示没有重复问题）

-- ========================================
-- 统计报告
-- ========================================
SELECT 
  '最终统计' as 说明,
  '所有未提交记录' as 类型,
  COUNT(*) as 记录数,
  COUNT(DISTINCT task_id) as 任务数
FROM Followup_Record
WHERE content = '未提交随访记录'

UNION ALL

SELECT 
  '最终统计' as 说明,
  '所有随访记录' as 类型,
  COUNT(*) as 记录数,
  COUNT(DISTINCT task_id) as 任务数
FROM Followup_Record;


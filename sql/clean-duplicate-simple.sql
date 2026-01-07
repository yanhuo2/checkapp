-- ========================================
-- 清理重复的"未提交随访记录" - 简洁版
-- ========================================
-- 说明：删除所有有真实记录的任务中的"未提交随访记录"
-- 执行日期：2026-01-06
-- ========================================

-- 步骤1：查看将要删除的记录
SELECT 
  fr1.id as 将被删除的记录ID,
  fr1.task_id as 任务ID,
  fr1.content as 记录内容,
  fr1.create_time as 创建时间
FROM Followup_Record fr1
WHERE fr1.content = '未提交随访记录'
  AND EXISTS (
    SELECT 1 
    FROM Followup_Record fr2 
    WHERE fr2.task_id = fr1.task_id 
      AND fr2.content != '未提交随访记录'
  )
ORDER BY fr1.task_id;

-- 步骤2：执行删除（14条记录）
DELETE fr1
FROM Followup_Record fr1
WHERE fr1.content = '未提交随访记录'
  AND EXISTS (
    SELECT 1 
    FROM Followup_Record fr2 
    WHERE fr2.task_id = fr1.task_id 
      AND fr2.content != '未提交随访记录'
  );

-- 步骤3：验证结果（预期：0条）
SELECT 
  COUNT(*) as 剩余重复记录数
FROM Followup_Record fr1
WHERE fr1.content = '未提交随访记录'
  AND EXISTS (
    SELECT 1 
    FROM Followup_Record fr2 
    WHERE fr2.task_id = fr1.task_id 
      AND fr2.content != '未提交随访记录'
  );


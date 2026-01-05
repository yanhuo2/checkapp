-- ========================================
-- 补充关联自动创建的随访记录与录音记录
-- ========================================
-- 用途：为自动创建的随访记录（content='未提交随访记录'）补充录音关联
-- 场景：由于 TCCC webhook 数据同步延迟，部分记录创建时无法立即关联录音
-- 执行时机：建议每天运行一次，或在发现大量未关联记录时手动执行
-- ========================================

-- 1. 查看待处理的记录数量
SELECT 
  '待处理记录数' AS 类型,
  COUNT(*) AS 数量
FROM Followup_Record
WHERE content = '未提交随访记录'
  AND has_recording = 0;

-- 2. 预览将要关联的记录（前10条）
SELECT 
  fr.id AS '随访记录ID',
  fr.task_id AS '任务ID',
  fr.customer_id AS '客户ID',
  c.name AS '客户姓名',
  cp.Phone AS '客户电话',
  CONCAT('0086', cp.Phone) AS '格式化电话',
  fr.create_time AS '记录创建时间',
  tr.id AS '匹配的通话记录ID',
  tr.session_id AS 'SessionID',
  tr.record_id AS '录音ID',
  tr.duration AS '通话时长',
  FROM_UNIXTIME(tr.time) AS '通话时间',
  TIMESTAMPDIFF(SECOND, fr.create_time, FROM_UNIXTIME(tr.time)) AS '时间差(秒)'
FROM Followup_Record fr
INNER JOIN Customer c ON fr.customer_id = c.ID
INNER JOIN Customer_Phone cp ON c.ID = cp.Customer_ID AND cp.is_primary = 1
INNER JOIN Tel_Record tr ON (
  tr.callee = CONCAT('0086', cp.Phone) OR tr.callee = cp.Phone
)
WHERE fr.content = '未提交随访记录'
  AND fr.has_recording = 0
  AND tr.time >= UNIX_TIMESTAMP(fr.create_time) - 300  -- 记录创建前5分钟
  AND tr.time <= UNIX_TIMESTAMP(fr.create_time) + 300  -- 记录创建后5分钟
  AND tr.session_id IS NOT NULL
  AND tr.record_id IS NOT NULL
ORDER BY fr.create_time DESC
LIMIT 10;

-- 3. 执行批量关联（请先确认上面的预览结果正确）
-- 注意：这个操作会更新数据库，请谨慎执行！
-- 如果确认无误，请取消下面的注释执行：

/*
UPDATE Followup_Record fr
INNER JOIN Customer_Phone cp ON fr.customer_id = cp.Customer_ID AND cp.is_primary = 1
INNER JOIN (
  -- 子查询：为每条随访记录找到最匹配的通话记录
  SELECT 
    fr2.id AS followup_record_id,
    tr2.record_id,
    tr2.session_id,
    tr2.duration,
    ROW_NUMBER() OVER (
      PARTITION BY fr2.id 
      ORDER BY ABS(TIMESTAMPDIFF(SECOND, fr2.create_time, FROM_UNIXTIME(tr2.time))) ASC
    ) AS rn
  FROM Followup_Record fr2
  INNER JOIN Customer_Phone cp2 ON fr2.customer_id = cp2.Customer_ID AND cp2.is_primary = 1
  INNER JOIN Tel_Record tr2 ON (
    tr2.callee = CONCAT('0086', cp2.Phone) OR tr2.callee = cp2.Phone
  )
  WHERE fr2.content = '未提交随访记录'
    AND fr2.has_recording = 0
    AND tr2.time >= UNIX_TIMESTAMP(fr2.create_time) - 300
    AND tr2.time <= UNIX_TIMESTAMP(fr2.create_time) + 300
    AND tr2.session_id IS NOT NULL
    AND tr2.record_id IS NOT NULL
) matched ON matched.followup_record_id = fr.id AND matched.rn = 1
SET 
  fr.recording_id = matched.record_id,
  fr.session_id = matched.session_id,
  fr.has_recording = 1,
  fr.call_duration = matched.duration,
  fr.update_time = NOW();
*/

-- 4. 验证关联结果
SELECT 
  '关联后统计' AS 类型,
  COUNT(*) AS 总记录数,
  SUM(CASE WHEN has_recording = 1 THEN 1 ELSE 0 END) AS 有录音数,
  SUM(CASE WHEN has_recording = 0 THEN 1 ELSE 0 END) AS 无录音数,
  ROUND(SUM(CASE WHEN has_recording = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS '关联率(%)'
FROM Followup_Record
WHERE content = '未提交随访记录';

-- 5. 查看关联成功的记录（最近10条）
SELECT 
  fr.id AS '随访记录ID',
  fr.task_id AS '任务ID',
  c.name AS '客户姓名',
  fr.session_id AS 'SessionID',
  fr.recording_id AS '录音ID',
  fr.call_duration AS '通话时长(秒)',
  fr.create_time AS '记录创建时间',
  fr.update_time AS '最后更新时间'
FROM Followup_Record fr
LEFT JOIN Customer c ON fr.customer_id = c.ID
WHERE fr.content = '未提交随访记录'
  AND fr.has_recording = 1
ORDER BY fr.update_time DESC
LIMIT 10;

-- 6. 查看仍未关联的记录（可能是真的没有通话记录）
SELECT 
  fr.id AS '随访记录ID',
  fr.task_id AS '任务ID',
  c.name AS '客户姓名',
  cp.Phone AS '客户电话',
  fr.create_time AS '记录创建时间',
  -- 检查是否有对应的通话记录
  (
    SELECT COUNT(*) 
    FROM Tel_Record tr 
    WHERE (tr.callee = CONCAT('0086', cp.Phone) OR tr.callee = cp.Phone)
      AND tr.time >= UNIX_TIMESTAMP(fr.create_time) - 300
      AND tr.time <= UNIX_TIMESTAMP(fr.create_time) + 300
  ) AS '时间窗口内通话记录数'
FROM Followup_Record fr
LEFT JOIN Customer c ON fr.customer_id = c.ID
LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID AND cp.is_primary = 1
WHERE fr.content = '未提交随访记录'
  AND fr.has_recording = 0
ORDER BY fr.create_time DESC
LIMIT 10;

-- ========================================
-- 使用说明
-- ========================================
-- 1. 先执行步骤1-2，查看待处理的记录和预览结果
-- 2. 确认预览结果正确后，取消步骤3的注释并执行
-- 3. 执行步骤4-6，验证关联结果
-- 4. 建议定期（如每天）执行此脚本，确保录音关联的完整性
-- ========================================

-- ========================================
-- 注意事项
-- ========================================
-- 1. 时间窗口设置为前后5分钟（300秒），可根据实际情况调整
-- 2. 只关联有 session_id 和 record_id 的通话记录
-- 3. 如果一条随访记录匹配到多条通话记录，选择时间最接近的
-- 4. 关联成功后会更新 update_time 字段
-- 5. 执行前请先在测试环境验证
-- ========================================


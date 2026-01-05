-- ========================================
-- 验证自动创建随访记录功能
-- ========================================

-- 1. 查询自动创建的随访记录（最近10条）
SELECT 
  fr.id AS '记录ID',
  fr.task_id AS '任务ID',
  fr.customer_id AS '客户ID',
  fr.staff_id AS '执行人员ID',
  u.Name AS '执行人员',
  fr.content AS '随访内容',
  fr.contact_method AS '联系方式',
  fr.contact_result AS '联系结果',
  fr.has_recording AS '是否有录音',
  fr.recording_id AS '录音ID',
  fr.session_id AS '会话ID',
  fr.call_duration AS '通话时长(秒)',
  fr.create_time AS '创建时间'
FROM Followup_Record fr
LEFT JOIN User u ON fr.staff_id = u.ID
WHERE fr.content = '未提交随访记录'
ORDER BY fr.create_time DESC
LIMIT 10;

-- 2. 统计自动创建的随访记录数量
SELECT 
  COUNT(*) AS '总数',
  SUM(CASE WHEN has_recording = 1 THEN 1 ELSE 0 END) AS '有录音数量',
  SUM(CASE WHEN has_recording = 0 THEN 1 ELSE 0 END) AS '无录音数量',
  ROUND(SUM(CASE WHEN has_recording = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS '录音关联率(%)'
FROM Followup_Record
WHERE content = '未提交随访记录';

-- 3. 查询关联了录音的自动记录（最近10条）
SELECT 
  fr.id AS '记录ID',
  fr.task_id AS '任务ID',
  c.name AS '客户姓名',
  cp.Phone AS '客户电话',
  fr.recording_id AS '录音ID',
  fr.session_id AS '会话ID',
  fr.call_duration AS '通话时长(秒)',
  tr.callee AS '被叫号码',
  tr.duration AS '实际通话时长(秒)',
  FROM_UNIXTIME(tr.time) AS '通话时间',
  fr.create_time AS '记录创建时间'
FROM Followup_Record fr
LEFT JOIN Customer c ON fr.customer_id = c.ID
LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID AND cp.is_primary = 1
LEFT JOIN Tel_Record tr ON fr.session_id = tr.session_id
WHERE fr.content = '未提交随访记录'
  AND fr.has_recording = 1
ORDER BY fr.create_time DESC
LIMIT 10;

-- 4. 按日期统计自动创建的记录
SELECT 
  DATE(create_time) AS '日期',
  COUNT(*) AS '记录数',
  SUM(CASE WHEN has_recording = 1 THEN 1 ELSE 0 END) AS '有录音数',
  ROUND(SUM(CASE WHEN has_recording = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS '录音关联率(%)'
FROM Followup_Record
WHERE content = '未提交随访记录'
  AND create_time >= DATE_SUB(NOW(), INTERVAL 7 DAY)
GROUP BY DATE(create_time)
ORDER BY DATE(create_time) DESC;

-- 5. 按执行人员统计自动创建的记录
SELECT 
  u.Name AS '执行人员',
  COUNT(*) AS '记录数',
  SUM(CASE WHEN fr.has_recording = 1 THEN 1 ELSE 0 END) AS '有录音数',
  ROUND(SUM(CASE WHEN fr.has_recording = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS '录音关联率(%)'
FROM Followup_Record fr
LEFT JOIN User u ON fr.staff_id = u.ID
WHERE fr.content = '未提交随访记录'
  AND fr.create_time >= DATE_SUB(NOW(), INTERVAL 7 DAY)
GROUP BY fr.staff_id, u.Name
ORDER BY COUNT(*) DESC
LIMIT 10;

-- 6. 查询特定任务的随访记录（用于测试）
-- 替换 <任务ID> 为实际的任务ID
-- SELECT 
--   fr.id AS '记录ID',
--   fr.task_id AS '任务ID',
--   fr.customer_id AS '客户ID',
--   fr.staff_id AS '执行人员ID',
--   fr.content AS '随访内容',
--   fr.contact_method AS '联系方式',
--   fr.contact_result AS '联系结果',
--   fr.has_recording AS '是否有录音',
--   fr.recording_id AS '录音ID',
--   fr.session_id AS '会话ID',
--   fr.call_duration AS '通话时长(秒)',
--   fr.create_time AS '创建时间'
-- FROM Followup_Record fr
-- WHERE fr.task_id = <任务ID>
-- ORDER BY fr.create_time DESC;

-- 7. 查询最近5分钟内的通话记录（用于调试录音关联）
SELECT 
  tr.id AS '通话记录ID',
  tr.session_id AS '会话ID',
  tr.record_id AS '录音ID',
  tr.callee AS '被叫号码',
  tr.duration AS '通话时长(秒)',
  FROM_UNIXTIME(tr.time) AS '通话时间',
  tr.end_status AS '结束状态',
  tr.end_status_string AS '状态描述'
FROM Tel_Record tr
WHERE tr.time >= UNIX_TIMESTAMP(DATE_SUB(NOW(), INTERVAL 5 MINUTE))
ORDER BY tr.time DESC
LIMIT 20;

-- 8. 查询待处理的任务（用于测试）
SELECT 
  t.id AS '任务ID',
  t.customer_id AS '客户ID',
  c.name AS '客户姓名',
  cp.Phone AS '客户电话',
  t.staff_id AS '负责人ID',
  u.Name AS '负责人',
  t.status AS '状态',
  t.create_time AS '创建时间'
FROM Followup_Task t
LEFT JOIN Customer c ON t.customer_id = c.ID
LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID AND cp.is_primary = 1
LEFT JOIN User u ON t.staff_id = u.ID
WHERE t.status IN ('pending', 'processing')
ORDER BY t.id DESC
LIMIT 10;


-- 手动关联随访记录 5417 与通话记录
-- 客户：戴奥鑫 (ID: 49342)
-- 电话：18611302740

-- 1. 先查看是否有匹配的通话记录
SELECT 
  tr.id,
  tr.session_id,
  tr.record_id,
  tr.callee,
  tr.duration,
  FROM_UNIXTIME(tr.time) as call_time,
  '2026-01-05 19:08:16' as record_create_time,
  TIMESTAMPDIFF(SECOND, '2026-01-05 19:08:16', FROM_UNIXTIME(tr.time)) as time_diff_seconds
FROM Tel_Record tr
WHERE (tr.callee = '008618611302740' OR tr.callee = '18611302740')
  AND tr.time >= UNIX_TIMESTAMP('2026-01-05 19:03:16')  -- 记录创建前5分钟
  AND tr.time <= UNIX_TIMESTAMP('2026-01-05 19:13:16')  -- 记录创建后5分钟
  AND tr.session_id IS NOT NULL
ORDER BY ABS(TIMESTAMPDIFF(SECOND, '2026-01-05 19:08:16', FROM_UNIXTIME(tr.time))) ASC
LIMIT 5;

-- 2. 如果上面查询到了记录，执行下面的更新（取消注释）
/*
UPDATE Followup_Record fr
INNER JOIN Tel_Record tr ON (
  tr.callee = '008618611302740' OR tr.callee = '18611302740'
)
SET 
  fr.recording_id = tr.record_id,
  fr.session_id = tr.session_id,
  fr.has_recording = 1,
  fr.call_duration = tr.duration,
  fr.update_time = NOW()
WHERE fr.id = 5417
  AND tr.time >= UNIX_TIMESTAMP('2026-01-05 19:03:16')
  AND tr.time <= UNIX_TIMESTAMP('2026-01-05 19:13:16')
  AND tr.session_id IS NOT NULL
ORDER BY ABS(TIMESTAMPDIFF(SECOND, fr.create_time, FROM_UNIXTIME(tr.time))) ASC
LIMIT 1;
*/

-- 3. 验证更新结果
SELECT 
  id,
  task_id,
  customer_id,
  has_recording,
  recording_id,
  session_id,
  call_duration,
  update_time
FROM Followup_Record
WHERE id = 5417;


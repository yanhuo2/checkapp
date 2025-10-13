-- 初始化随访任务字典数据
-- 用于支持随访任务生成功能

-- 清理可能存在的旧数据（可选，生产环境请谨慎使用）
-- DELETE FROM Followup_Task_Dict WHERE code IN ('serious_after_check', 'vip_after_check', 'after_check', 'serious_reminder', 'yearly_reminder');

-- 1. 重大阳性随访任务
INSERT INTO Followup_Task_Dict (
  category, 
  code, 
  name, 
  is_auto, 
  weight_score, 
  sort_order, 
  is_active, 
  parent_id, 
  icon, 
  color, 
  create_time, 
  update_time
) VALUES (
  '检后随访',
  'serious_after_check',
  '重大阳性随访任务',
  1,
  5.0,
  10,
  1,
  NULL,
  'fas fa-exclamation-triangle',
  '#dc3545',
  NOW(),
  NOW()
) ON DUPLICATE KEY UPDATE 
  name = '重大阳性随访任务',
  is_auto = 1,
  weight_score = 5.0,
  sort_order = 10,
  icon = 'fas fa-exclamation-triangle',
  color = '#dc3545',
  update_time = NOW();

-- 2. VIP检后随访任务
INSERT INTO Followup_Task_Dict (
  category, 
  code, 
  name, 
  is_auto, 
  weight_score, 
  sort_order, 
  is_active, 
  parent_id, 
  icon, 
  color, 
  create_time, 
  update_time
) VALUES (
  '检后随访',
  'vip_after_check',
  'VIP检后随访任务',
  1,
  4.0,
  20,
  1,
  NULL,
  'fas fa-star',
  '#ffc107',
  NOW(),
  NOW()
) ON DUPLICATE KEY UPDATE 
  name = 'VIP检后随访任务',
  is_auto = 1,
  weight_score = 4.0,
  sort_order = 20,
  icon = 'fas fa-star',
  color = '#ffc107',
  update_time = NOW();

-- 3. 普通检后随访任务
INSERT INTO Followup_Task_Dict (
  category, 
  code, 
  name, 
  is_auto, 
  weight_score, 
  sort_order, 
  is_active, 
  parent_id, 
  icon, 
  color, 
  create_time, 
  update_time
) VALUES (
  '检后随访',
  'after_check',
  '检后随访任务',
  1,
  3.0,
  30,
  1,
  NULL,
  'fas fa-phone',
  '#28a745',
  NOW(),
  NOW()
) ON DUPLICATE KEY UPDATE 
  name = '检后随访任务',
  is_auto = 1,
  weight_score = 3.0,
  sort_order = 30,
  icon = 'fas fa-phone',
  color = '#28a745',
  update_time = NOW();

-- 4. 重大阳性复查提醒任务
INSERT INTO Followup_Task_Dict (
  category, 
  code, 
  name, 
  is_auto, 
  weight_score, 
  sort_order, 
  is_active, 
  parent_id, 
  icon, 
  color, 
  create_time, 
  update_time
) VALUES (
  '复查提醒',
  'serious_reminder',
  '重大阳性复查提醒',
  1,
  4.5,
  40,
  1,
  NULL,
  'fas fa-bell',
  '#ff6b6b',
  NOW(),
  NOW()
) ON DUPLICATE KEY UPDATE 
  name = '重大阳性复查提醒',
  is_auto = 1,
  weight_score = 4.5,
  sort_order = 40,
  icon = 'fas fa-bell',
  color = '#ff6b6b',
  update_time = NOW();

-- 5. 年度复查提醒任务
INSERT INTO Followup_Task_Dict (
  category, 
  code, 
  name, 
  is_auto, 
  weight_score, 
  sort_order, 
  is_active, 
  parent_id, 
  icon, 
  color, 
  create_time, 
  update_time
) VALUES (
  '复查提醒',
  'yearly_reminder',
  '年度复查提醒',
  1,
  3.5,
  50,
  1,
  NULL,
  'fas fa-calendar-check',
  '#17a2b8',
  NOW(),
  NOW()
) ON DUPLICATE KEY UPDATE 
  name = '年度复查提醒',
  is_auto = 1,
  weight_score = 3.5,
  sort_order = 50,
  icon = 'fas fa-calendar-check',
  color = '#17a2b8',
  update_time = NOW();

-- 查询验证
SELECT 
  id,
  category,
  code,
  name,
  is_auto,
  weight_score,
  sort_order,
  is_active,
  icon,
  color
FROM Followup_Task_Dict
WHERE code IN ('serious_after_check', 'vip_after_check', 'after_check', 'serious_reminder', 'yearly_reminder')
ORDER BY sort_order;


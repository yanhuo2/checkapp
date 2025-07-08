-- =====================================================
-- 客户健康档案数据插入脚本（客户29538 - 赵敏）
-- 目标客户: 赵敏 (ID: 29538) - 女性，22岁，大学生
-- 创建日期: 2025年1月
-- 说明: 插入既往病史、用药信息、生活质量、随访数据
-- 医疗背景: 胃肠手术、抑郁症、营养不良、学生生活
-- =====================================================

-- 设置客户相关变量
SET @CUSTOMER_ID = 30122;
SET @CUSTOMER_NAME = '刘宁';

-- 设置操作人员变量
SET @OPERATOR_USER_ID = 2;  -- 姚俊 (总检医生)
SET @OPERATOR_NAME = '姚俊';
SET @HEALTH_MANAGER_ID = 4;  -- 陈大宏 (健管师)
SET @HEALTH_MANAGER_NAME = '陈大宏';
SET @DEMO_USER_ID = 17;     -- 汉铭 (健管师)
SET @DEMO_USER_NAME = '汉铭';

-- 验证客户是否存在
SELECT '=== 客户信息验证 ===' as '';
SELECT 
  CASE 
    WHEN COUNT(*) > 0 THEN CONCAT('客户存在: ', @CUSTOMER_NAME, ' (ID: ', @CUSTOMER_ID, ')')
    ELSE CONCAT('错误: 客户ID ', @CUSTOMER_ID, ' 不存在')
  END as '验证结果'
FROM Customer 
WHERE ID = @CUSTOMER_ID;

-- 如果客户不存在，停止执行
SET @customer_exists = 0;
SELECT COUNT(*) INTO @customer_exists FROM Customer WHERE ID = @CUSTOMER_ID;

-- 获取字典ID（动态查询，避免硬编码）
SET @SURGERY_ID = 0, @ALLERGY_ID = 0, @CHRONIC_ID = 0, @GENETIC_ID = 0;
SET @LONG_TERM_ID = 0, @VACCINE_ID = 0;
SET @EXERCISE_ID = 0, @DIET_ID = 0, @SLEEP_ID = 0, @MENTAL_ID = 0, @SMOKING_ID = 0, @DRINKING_ID = 0;

-- 获取既往病史字典ID
SELECT id INTO @SURGERY_ID FROM Dictionary WHERE category = 'MEDICAL_HISTORY' AND code = 'SURGERY' LIMIT 1;
SELECT id INTO @ALLERGY_ID FROM Dictionary WHERE category = 'MEDICAL_HISTORY' AND code = 'ALLERGY' LIMIT 1;
SELECT id INTO @CHRONIC_ID FROM Dictionary WHERE category = 'MEDICAL_HISTORY' AND code = 'CHRONIC' LIMIT 1;
SELECT id INTO @GENETIC_ID FROM Dictionary WHERE category = 'MEDICAL_HISTORY' AND code = 'GENETIC' LIMIT 1;

-- 获取用药信息字典ID
SELECT id INTO @LONG_TERM_ID FROM Dictionary WHERE category = 'MEDICATION' AND code = 'LONG_TERM' LIMIT 1;
SELECT id INTO @VACCINE_ID FROM Dictionary WHERE category = 'MEDICATION' AND code = 'VACCINE' LIMIT 1;

-- 获取生活质量字典ID
SELECT id INTO @EXERCISE_ID FROM Dictionary WHERE category = 'LIFESTYLE' AND code = 'EXERCISE' LIMIT 1;
SELECT id INTO @DIET_ID FROM Dictionary WHERE category = 'LIFESTYLE' AND code = 'DIET' LIMIT 1;
SELECT id INTO @SLEEP_ID FROM Dictionary WHERE category = 'LIFESTYLE' AND code = 'SLEEP' LIMIT 1;
SELECT id INTO @MENTAL_ID FROM Dictionary WHERE category = 'LIFESTYLE' AND code = 'MENTAL' LIMIT 1;
SELECT id INTO @SMOKING_ID FROM Dictionary WHERE category = 'LIFESTYLE' AND code = 'SMOKING' LIMIT 1;
SELECT id INTO @DRINKING_ID FROM Dictionary WHERE category = 'LIFESTYLE' AND code = 'DRINKING' LIMIT 1;

-- 获取随访字典ID
SET @PHONE_FOLLOWUP_ID = 0, @WECHAT_FOLLOWUP_ID = 0, @VISIT_FOLLOWUP_ID = 0;
SET @PENDING_STATUS_ID = 0, @DONE_STATUS_ID = 0;

SELECT id INTO @PHONE_FOLLOWUP_ID FROM Followup_Dictionary WHERE category = 'FOLLOWUP_TYPE' AND code = 'PHONE' LIMIT 1;
SELECT id INTO @WECHAT_FOLLOWUP_ID FROM Followup_Dictionary WHERE category = 'FOLLOWUP_TYPE' AND code = 'WECHAT' LIMIT 1;
SELECT id INTO @VISIT_FOLLOWUP_ID FROM Followup_Dictionary WHERE category = 'FOLLOWUP_TYPE' AND code = 'VISIT' LIMIT 1;
SELECT id INTO @PENDING_STATUS_ID FROM Followup_Dictionary WHERE category = 'FOLLOWUP_STATUS' AND code = 'PENDING' LIMIT 1;
SELECT id INTO @DONE_STATUS_ID FROM Followup_Dictionary WHERE category = 'FOLLOWUP_STATUS' AND code = 'DONE' LIMIT 1;

-- 检查是否可以继续执行
SELECT 
  CASE 
    WHEN @customer_exists = 0 THEN '错误: 客户不存在，无法继续执行'
    WHEN @SURGERY_ID = 0 OR @ALLERGY_ID = 0 OR @CHRONIC_ID = 0 OR @GENETIC_ID = 0 THEN '错误: 既往病史字典数据不完整'
    WHEN @LONG_TERM_ID = 0 OR @VACCINE_ID = 0 THEN '错误: 用药信息字典数据不完整'
    WHEN @EXERCISE_ID = 0 OR @DIET_ID = 0 OR @SLEEP_ID = 0 OR @MENTAL_ID = 0 OR @SMOKING_ID = 0 OR @DRINKING_ID = 0 THEN '错误: 生活质量字典数据不完整'
    WHEN @PHONE_FOLLOWUP_ID = 0 OR @WECHAT_FOLLOWUP_ID = 0 OR @VISIT_FOLLOWUP_ID = 0 THEN '错误: 随访类型字典数据不完整'
    WHEN @PENDING_STATUS_ID = 0 OR @DONE_STATUS_ID = 0 THEN '错误: 随访状态字典数据不完整'
    ELSE '数据验证通过，开始插入数据'
  END as '数据验证结果';

-- =====================================================
-- 1. 插入既往病史数据
-- =====================================================

SELECT '=== 开始插入既往病史数据 ===' as '';

-- 手术史
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SURGERY_ID, '2022年急性阑尾炎腹腔镜切除术，术后恢复顺利', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SURGERY_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SURGERY_ID, '2020年智齿拔除术，局麻下拔除4颗阻生智齿', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SURGERY_ID > 0;

-- 过敏史
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @ALLERGY_ID, '对某些抗生素过敏，特别是头孢类药物，使用后有皮疹', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @ALLERGY_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @ALLERGY_ID, '对紫外线过敏，长时间日晒后皮肤红肿瘙痒', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @ALLERGY_ID > 0;

-- 慢性病
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '抑郁症2年，学习压力和人际关系导致，正在心理治疗', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '功能性胃肠病1年，主要表现为消化不良、腹胀', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '营养不良和贫血，BMI偏低，血红蛋白95g/L', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

-- 遗传疾病
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @GENETIC_ID, '家族史：母亲有抑郁症史，外婆有胃肠疾病史', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @GENETIC_ID > 0;

-- =====================================================
-- 2. 插入用药信息数据
-- =====================================================

SELECT '=== 开始插入用药信息数据 ===' as '';

-- 长期用药
INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '舍曲林片 50mg 每日1次，治疗抑郁症', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '右佐匹克隆片 3mg 睡前服用，改善睡眠', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '复合维生素B片，每日2次，补充营养', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '硫酸亚铁片 0.3g 每日3次，治疗缺铁性贫血', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

-- 疫苗接种记录
INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @VACCINE_ID, 'HPV疫苗第一针（四价）- 2023年10月接种', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @VACCINE_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @VACCINE_ID, '流感疫苗 - 2024年9月接种', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @VACCINE_ID > 0;

-- =====================================================
-- 3. 插入生活质量数据
-- =====================================================

SELECT '=== 开始插入生活质量数据 ===' as '';

-- 运动情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @EXERCISE_ID, '运动量很少，主要是偶尔散步，学习任务重缺乏锻炼时间', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @EXERCISE_ID > 0;

-- 饮食习惯
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @DIET_ID, '饮食不规律，经常不吃早餐，喜欢零食和外卖，营养摄入不均衡', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @DIET_ID > 0;

-- 睡眠情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SLEEP_ID, '睡眠严重不足，经常熬夜学习，睡眠质量差，每晚4-5小时', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @SLEEP_ID > 0;

-- 心理状态
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @MENTAL_ID, '学习压力大，社交焦虑，经常情绪低落，正在接受心理咨询', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @MENTAL_ID > 0;

-- 吸烟情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SMOKING_ID, '不吸烟，但室友有吸烟习惯，经常被动吸入二手烟', @DEMO_USER_NAME, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SMOKING_ID > 0;

-- 饮酒情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @DRINKING_ID, '偶尔社交聚会时少量饮酒，但与抗抑郁药物有相互作用需注意', @DEMO_USER_NAME, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @DRINKING_ID > 0;

-- =====================================================
-- 4. 插入随访数据
-- =====================================================

SELECT '=== 开始插入随访数据 ===' as '';

-- 随访记录1：电话随访 - 低BMI健康风险评估
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @PHONE_FOLLOWUP_ID, '健管师', 3, @HEALTH_MANAGER_ID, DATE_SUB(CURDATE(), INTERVAL 7 DAY), 
'电话随访低BMI健康风险评估。患者BMI为16.8kg/m²，显著低于正常范围，与营养不良和贫血相关。建议每天增加500-800卡路里摄入，高蛋白质饮食，每2周体重增加0.5-1kg为宜。', 
DATE_ADD(CURDATE(), INTERVAL 30 DAY), @DONE_STATUS_ID, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @PHONE_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录2：企业微信随访 - BMI与营养状态改善
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @WECHAT_FOLLOWUP_ID, '健管师', 3, @HEALTH_MANAGER_ID, DATE_SUB(CURDATE(), INTERVAL 10 DAY), 
'微信随访BMI与营养状态改善。患者体重增加1.5kg，BMI提升至17.2kg/m²，但仍处于偏低状态。血红蛋白上升至102g/L，仍需继续铁剂补充。提供高能量、高蛋白质且易消化的食物清单，制定分餐计划避免胃肠负担过重。', 
DATE_ADD(CURDATE(), INTERVAL 21 DAY), @DONE_STATUS_ID, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @WECHAT_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录3：门诊随访 - 术后营养与BMI恢复计划
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @VISIT_FOLLOWUP_ID, '总检医生', 2, @OPERATOR_USER_ID, DATE_SUB(CURDATE(), INTERVAL 18 DAY), 
'门诊随访术后营养与BMI恢复计划。阑尾炎术后患者BMI恢复缓慢，需要精细化饮食策略。建议采用小而频的进餐方式，每日5-6餐，优先补充优质蛋白质和微量元素，控制单次进食量减轻胃肠负担，目标3个月内BMI达到18.5kg/m²。', 
DATE_ADD(CURDATE(), INTERVAL 60 DAY), @DONE_STATUS_ID, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @VISIT_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录4：电话随访 - BMI与心理健康互动
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @PHONE_FOLLOWUP_ID, '健管师', 3, @HEALTH_MANAGER_ID, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 
'电话随访BMI与心理健康互动关系。患者抑郁症状与低BMI存在相互影响，食欲下降导致体重减轻，营养不足又加重抑郁表现。制定"营养-心理"双重干预方案，先解决进食障碍，再稳步提升BMI，同时记录情绪和体重变化相关性。', 
DATE_ADD(CURDATE(), INTERVAL 15 DAY), @DONE_STATUS_ID, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @PHONE_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录5：待随访 - 青年学生健康BMI范围评估
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @VISIT_FOLLOWUP_ID, '总检医生', 2, @DEMO_USER_ID, DATE_ADD(CURDATE(), INTERVAL 14 DAY), 
'计划进行青年学生BMI综合评估，设立个性化BMI目标，考虑年龄、体型和学习生活压力因素，制定循序渐进的体重管理方案，改善营养状态，促进健康体重增长，预防BMI过低引起的免疫力下降和疲劳问题。', 
DATE_ADD(CURDATE(), INTERVAL 60 DAY), @PENDING_STATUS_ID, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @VISIT_FOLLOWUP_ID > 0 AND @PENDING_STATUS_ID > 0;

-- =====================================================
-- 5. 验证插入结果
-- =====================================================

SELECT '=== 数据插入完成，验证结果 ===' as '';

-- 查看既往病史
SELECT '=== 既往病史数据 ===' as '';
SELECT 
  cmh.history_id as '记录ID',
  d.name as '类型',
  cmh.content as '内容',
  cmh.operator as '操作人',
  cmh.create_time as '创建时间'
FROM Customer_Medical_History cmh
LEFT JOIN Dictionary d ON cmh.dict_id = d.id
WHERE cmh.customer_id = @CUSTOMER_ID
ORDER BY d.sort_order, cmh.create_time;

-- 查看用药信息
SELECT '=== 用药信息数据 ===' as '';
SELECT 
  cm.medication_id as '记录ID',
  d.name as '类型',
  cm.content as '内容',
  cm.operator as '操作人',
  cm.create_time as '创建时间'
FROM Customer_Medication cm
LEFT JOIN Dictionary d ON cm.dict_id = d.id
WHERE cm.customer_id = @CUSTOMER_ID
ORDER BY d.sort_order, cm.create_time;

-- 查看生活质量
SELECT '=== 生活质量数据 ===' as '';
SELECT 
  cld.detail_id as '记录ID',
  d.name as '类型',
  cld.content as '内容',
  cld.operator as '操作人',
  cld.create_time as '创建时间'
FROM Customer_Lifestyle_Detail cld
LEFT JOIN Dictionary d ON cld.dict_id = d.id
WHERE cld.customer_id = @CUSTOMER_ID
ORDER BY d.sort_order, cld.create_time;

-- 查看随访记录
SELECT '=== 随访记录数据 ===' as '';
SELECT 
  f.ID as '随访ID',
  fd1.name as '随访类型',
  f.followup_date as '随访日期',
  f.content as '随访内容',
  fd2.name as '状态',
  u.Name as '随访人员',
  sp.Name as '角色'
FROM Followup f
LEFT JOIN Followup_Dictionary fd1 ON f.dict_id = fd1.id AND fd1.category = 'FOLLOWUP_TYPE'
LEFT JOIN Followup_Dictionary fd2 ON f.status_dict_id = fd2.id AND fd2.category = 'FOLLOWUP_STATUS'
LEFT JOIN User u ON f.staff_id = u.ID
LEFT JOIN Staff_Position sp ON f.role_id = sp.ID
WHERE f.customer_id = @CUSTOMER_ID
ORDER BY f.followup_date DESC;

-- 统计结果
SELECT '=== 插入统计 ===' as '';
SELECT 
  CONCAT('客户: ', @CUSTOMER_NAME, ' (ID: ', @CUSTOMER_ID, ')') as '客户信息',
  (SELECT COUNT(*) FROM Customer_Medical_History WHERE customer_id = @CUSTOMER_ID) as '既往病史记录数',
  (SELECT COUNT(*) FROM Customer_Medication WHERE customer_id = @CUSTOMER_ID) as '用药信息记录数',
  (SELECT COUNT(*) FROM Customer_Lifestyle_Detail WHERE customer_id = @CUSTOMER_ID) as '生活质量记录数',
  (SELECT COUNT(*) FROM Followup WHERE customer_id = @CUSTOMER_ID) as '随访记录数';

SELECT 'SQL执行完成！如需为其他客户插入数据，请修改脚本开头的 @CUSTOMER_ID 和 @CUSTOMER_NAME 变量。' as '使用说明'; 
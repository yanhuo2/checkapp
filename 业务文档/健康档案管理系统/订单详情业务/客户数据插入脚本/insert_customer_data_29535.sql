-- =====================================================
-- 客户健康档案数据插入脚本（客户29535 - 张建国）
-- 目标客户: 张建国 (ID: 29535) - 男性，68岁，退休教师
-- 创建日期: 2025年1月
-- 说明: 插入既往病史、用药信息、生活质量、随访数据
-- 医疗背景: 心脏搭桥手术、糖尿病、高血脂、规律运动康复
-- =====================================================

-- 设置客户相关变量
SET @CUSTOMER_ID = 30137;
SET @CUSTOMER_NAME = '曹雨辰';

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
SELECT @CUSTOMER_ID, @SURGERY_ID, '2019年冠状动脉搭桥术（CABG），三支病变，术后心功能明显改善', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SURGERY_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SURGERY_ID, '2017年前列腺增生电切术（TURP），术后排尿功能恢复良好', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SURGERY_ID > 0;

-- 过敏史
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @ALLERGY_ID, '对造影剂过敏，曾在心脏造影时出现皮疹', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @ALLERGY_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @ALLERGY_ID, '对青霉素类抗生素过敏，使用后有荨麻疹', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @ALLERGY_ID > 0;

-- 慢性病
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '冠心病病史12年，曾发生心肌梗死，现已行搭桥术治疗', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '2型糖尿病病史15年，血糖控制良好，无明显并发症', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '高脂血症10年，服用他汀类药物控制，定期监测肝功能', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

-- 遗传疾病
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @GENETIC_ID, '家族史：父亲有冠心病史，兄弟有糖尿病史', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @GENETIC_ID > 0;

-- =====================================================
-- 2. 插入用药信息数据
-- =====================================================

SELECT '=== 开始插入用药信息数据 ===' as '';

-- 长期用药
INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '阿托伐他汀钙片 20mg 每晚1次，用于降血脂', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '美托洛尔缓释片 47.5mg 每日1次，用于心率控制', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '格列美脲片 2mg 每日1次，用于血糖控制', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '氯吡格雷片 75mg 每日1次，抗血小板聚集', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

-- 疫苗接种记录
INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @VACCINE_ID, '肺炎球菌疫苗（23价）- 2023年10月接种', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @VACCINE_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @VACCINE_ID, '带状疱疹疫苗 - 2024年6月接种', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @VACCINE_ID > 0;

-- =====================================================
-- 3. 插入生活质量数据
-- =====================================================

SELECT '=== 开始插入生活质量数据 ===' as '';

-- 运动情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @EXERCISE_ID, '每天坚持晨练1小时，包括太极拳和快走，术后康复训练效果良好', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @EXERCISE_ID > 0;

-- 饮食习惯
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @DIET_ID, '严格糖尿病饮食，低盐低脂，按时进餐，血糖监测规律', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @DIET_ID > 0;

-- 睡眠情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SLEEP_ID, '睡眠质量良好，每晚8小时充足睡眠，作息规律', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @SLEEP_ID > 0;

-- 心理状态
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @MENTAL_ID, '退休后心态积极，参加老年大学书法班，心情愉悦，生活充实', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @MENTAL_ID > 0;

-- 吸烟情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SMOKING_ID, '已戒烟5年，之前有20年吸烟史，每日1包，术后彻底戒断', @DEMO_USER_NAME, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SMOKING_ID > 0;

-- 饮酒情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @DRINKING_ID, '已戒酒，之前偶有饮酒习惯，心脏病后完全戒断', @DEMO_USER_NAME, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @DRINKING_ID > 0;

-- =====================================================
-- 4. 插入随访数据
-- =====================================================

SELECT '=== 开始插入随访数据 ===' as '';

-- 随访记录1：门诊随访 - 心脏病患者BMI管理
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @VISIT_FOLLOWUP_ID, '总检医生', 2, @OPERATOR_USER_ID, DATE_SUB(CURDATE(), INTERVAL 15 DAY), 
'门诊评估心脏病患者BMI管理情况。当前BMI为24.8kg/m²，体重维持稳定，对心脏负荷控制良好。心内科建议维持健康体重对术后恢复和预防心血管事件至关重要，继续保持当前饮食和运动方案。', 
DATE_ADD(CURDATE(), INTERVAL 90 DAY), @DONE_STATUS_ID, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @VISIT_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录2：电话随访 - 糖尿病患者BMI监测
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @PHONE_FOLLOWUP_ID, '健管师', 3, @HEALTH_MANAGER_ID, DATE_SUB(CURDATE(), INTERVAL 10 DAY), 
'电话随访糖尿病患者BMI监测。患者体重较6个月前下降3.5kg，BMI从26.2降至24.8，有效改善胰岛素敏感性，血糖控制更稳定。鼓励继续维持健康体重，提醒监测腰围指标。', 
DATE_ADD(CURDATE(), INTERVAL 30 DAY), @DONE_STATUS_ID, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @PHONE_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录3：企业微信随访 - 老年人体重管理
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @WECHAT_FOLLOWUP_ID, '健管师', 3, @HEALTH_MANAGER_ID, DATE_SUB(CURDATE(), INTERVAL 7 DAY), 
'微信随访老年人体重管理。患者BMI稳定在24.8kg/m²的理想范围，对维持心血管健康有利。提供适合老年人的BMI评估标准，强调肌肉量维持的重要性，推荐结合力量训练和有氧运动，预防老年肌少症。', 
DATE_ADD(CURDATE(), INTERVAL 60 DAY), @DONE_STATUS_ID, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @WECHAT_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录4：电话随访 - 体成分分析与BMI指导
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @PHONE_FOLLOWUP_ID, '总检医生', 2, @OPERATOR_USER_ID, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 
'电话随访体成分分析结果解读。患者体脂率降低，肌肉比例增加，虽然BMI未明显变化，但体成分改善有利于代谢健康。建议继续太极拳练习增强核心肌群，提高基础代谢率，维持健康体重。', 
DATE_ADD(CURDATE(), INTERVAL 45 DAY), @DONE_STATUS_ID, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @PHONE_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录5：待随访 - BMI与多种慢性病关系评估
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @VISIT_FOLLOWUP_ID, '总检医生', 2, @DEMO_USER_ID, DATE_ADD(CURDATE(), INTERVAL 20 DAY), 
'计划评估BMI与患者多种慢性病（冠心病、糖尿病、高脂血症）的相互关系，分析体重变化对各项指标的影响，制定精准化的BMI控制目标和策略，提高综合慢病管理效果。', 
DATE_ADD(CURDATE(), INTERVAL 120 DAY), @PENDING_STATUS_ID, @DEMO_USER_ID, NOW()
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
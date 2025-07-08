-- =====================================================
-- 客户健康档案数据插入脚本（客户29537 - 刘强）
-- 目标客户: 刘强 (ID: 29537) - 男性，35岁，退役运动员，现体育教练
-- 创建日期: 2025年1月
-- 说明: 插入既往病史、用药信息、生活质量、随访数据
-- 医疗背景: 运动创伤手术、痛风、肾结石、康复训练
-- =====================================================

-- 设置客户相关变量
SET @CUSTOMER_ID = 30113;
SET @CUSTOMER_NAME = '李梅花';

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
SELECT @CUSTOMER_ID, @SURGERY_ID, '2018年左胫骨骨折内固定术，运动训练中外伤，术后康复良好', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SURGERY_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SURGERY_ID, '2020年右肩关节镜手术，肩袖撕裂修复，术后功能恢复满意', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SURGERY_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SURGERY_ID, '2022年体外冲击波碎石术，治疗右肾结石，术后结石清除完全', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SURGERY_ID > 0;

-- 过敏史
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @ALLERGY_ID, '对某些止痛药物过敏，曾在使用消炎镇痛药后出现胃肠不适', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @ALLERGY_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @ALLERGY_ID, '对某些运动营养补剂过敏，使用后出现皮疹', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @ALLERGY_ID > 0;

-- 慢性病
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '痛风性关节炎4年，主要累及足大趾，饮食控制和药物治疗', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '慢性腰肌劳损2年，长期高强度训练后遗症，定期理疗', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

-- 遗传疾病
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @GENETIC_ID, '家族史：父亲有痛风病史，叔叔有肾结石病史', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @GENETIC_ID > 0;

-- =====================================================
-- 2. 插入用药信息数据
-- =====================================================

SELECT '=== 开始插入用药信息数据 ===' as '';

-- 长期用药
INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '别嘌醇片 100mg 每日1次，预防痛风发作', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '氨基葡萄糖胶囊 750mg 每日2次，保护关节软骨', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '碳酸氢钠片，痛风急性期配合使用，碱化尿液', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '维生素D3胶囊 800IU 每日1次，促进钙吸收', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

-- 疫苗接种记录
INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @VACCINE_ID, '破伤风疫苗加强针 - 2023年7月接种（运动外伤后）', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @VACCINE_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @VACCINE_ID, '乙肝疫苗复查加强针 - 2024年4月接种', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @VACCINE_ID > 0;

-- =====================================================
-- 3. 插入生活质量数据
-- =====================================================

SELECT '=== 开始插入生活质量数据 ===' as '';

-- 运动情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @EXERCISE_ID, '现从事体育教练工作，每天进行康复性训练，避免高强度运动，注重关节保护', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @EXERCISE_ID > 0;

-- 饮食习惯
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @DIET_ID, '严格控制嘌呤摄入，避免高嘌呤食物，多饮水，限制酒精摄入', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @DIET_ID > 0;

-- 睡眠情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SLEEP_ID, '睡眠质量良好，每晚7-8小时，偶因腰部不适影响睡眠', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @SLEEP_ID > 0;

-- 心理状态
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @MENTAL_ID, '退役后适应良好，从事教练工作充实，偶有对竞技状态怀念', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @MENTAL_ID > 0;

-- 吸烟情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SMOKING_ID, '从不吸烟，作为运动员期间就严格控制，现在继续保持', @DEMO_USER_NAME, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SMOKING_ID > 0;

-- 饮酒情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @DRINKING_ID, '已戒酒2年，因痛风病史需要严格控制酒精摄入', @DEMO_USER_NAME, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @DRINKING_ID > 0;

-- =====================================================
-- 4. 插入随访数据
-- =====================================================

SELECT '=== 开始插入随访数据 ===' as '';

-- 随访记录1：电话随访 - BMI异常增高管理
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @PHONE_FOLLOWUP_ID, '总检医生', 2, @OPERATOR_USER_ID, DATE_SUB(CURDATE(), INTERVAL 5 DAY), 
'电话随访BMI异常增高管理。检测到患者BMI达到32.1kg/m²，属于肥胖I级，血脂异常风险明显增加。建议制定减重计划，饮食控制结合运动，目标3个月内BMI降至29以下。', 
DATE_ADD(CURDATE(), INTERVAL 30 DAY), @DONE_STATUS_ID, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @PHONE_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录2：企业微信随访 - 代谢综合征风险评估
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @WECHAT_FOLLOWUP_ID, '健管师', 3, @HEALTH_MANAGER_ID, DATE_SUB(CURDATE(), INTERVAL 10 DAY), 
'微信随访进行代谢综合征风险评估。因BMI持续超标，患者已出现高血压、血脂异常和空腹血糖受损表现。建议坚持低热量饮食，每日记录摄入量，控制碳水化合物比例。', 
DATE_ADD(CURDATE(), INTERVAL 21 DAY), @DONE_STATUS_ID, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @WECHAT_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录3：门诊随访 - 肥胖相关并发症筛查
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @VISIT_FOLLOWUP_ID, '总检医生', 2, @OPERATOR_USER_ID, DATE_SUB(CURDATE(), INTERVAL 20 DAY), 
'门诊随访进行肥胖相关并发症筛查。除BMI超标外，发现轻度脂肪肝、颈动脉内膜增厚和睡眠呼吸暂停风险。建议BMI管理同时治疗相关并发症，必要时考虑专科会诊。', 
DATE_ADD(CURDATE(), INTERVAL 60 DAY), @DONE_STATUS_ID, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @VISIT_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录4：电话随访 - 行为改变指导
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @PHONE_FOLLOWUP_ID, '健管师', 3, @HEALTH_MANAGER_ID, DATE_SUB(CURDATE(), INTERVAL 15 DAY), 
'电话随访进行行为改变指导。针对BMI异常，制定渐进式目标，推荐食物替代策略和情绪管理技巧，建立饮食运动日记，每周回顾进展，强化积极改变。', 
DATE_ADD(CURDATE(), INTERVAL 15 DAY), @DONE_STATUS_ID, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @PHONE_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录5：待随访 - 减重效果评估
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @WECHAT_FOLLOWUP_ID, '健管师', 3, @DEMO_USER_ID, DATE_ADD(CURDATE(), INTERVAL 7 DAY), 
'计划进行减重效果评估，测量体重、腰围和BMI变化，评估饮食运动计划依从性，检测代谢指标改善情况，根据评估结果调整下阶段BMI管理策略。', 
DATE_ADD(CURDATE(), INTERVAL 30 DAY), @PENDING_STATUS_ID, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @WECHAT_FOLLOWUP_ID > 0 AND @PENDING_STATUS_ID > 0;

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
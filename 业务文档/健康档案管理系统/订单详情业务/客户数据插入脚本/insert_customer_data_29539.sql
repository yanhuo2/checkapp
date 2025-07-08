-- =====================================================
-- 客户健康档案数据插入脚本（客户29539 - 孙伟）
-- 目标客户: 孙伟 (ID: 29539) - 男性，48岁，销售经理
-- 创建日期: 2025年1月
-- 说明: 插入既往病史、用药信息、生活质量、随访数据
-- 医疗背景: 肝脏手术、酒精肝、高血压、戒酒康复
-- =====================================================

-- 设置客户相关变量
SET @CUSTOMER_ID = 30130;
SET @CUSTOMER_NAME = '谭长金';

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
SELECT @CUSTOMER_ID, @SURGERY_ID, '2021年肝脏部分切除术，酒精性肝硬化并发肝癌，术后恢复良好', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SURGERY_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SURGERY_ID, '2019年胆囊结石腹腔镜切除术，术后消化功能明显改善', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SURGERY_ID > 0;

-- 过敏史
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @ALLERGY_ID, '对某些解酒药物过敏，使用后出现皮肤瘙痒', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @ALLERGY_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @ALLERGY_ID, '对海鲜过敏，食用后有胃肠道反应', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @ALLERGY_ID > 0;

-- 慢性病
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '酒精性肝病8年，长期饮酒导致，现已戒酒2年', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '高血压病6年，收缩压常在160-180mmHg，规律服药控制', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '慢性胃炎5年，与长期饮酒和不规律饮食有关', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

-- 遗传疾病
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @GENETIC_ID, '家族史：父亲有肝硬化史，兄弟有高血压病史', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @GENETIC_ID > 0;

-- =====================================================
-- 2. 插入用药信息数据
-- =====================================================

SELECT '=== 开始插入用药信息数据 ===' as '';

-- 长期用药
INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '苯磺酸氨氯地平片 5mg 每日1次，控制血压', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '水飞蓟宾胶囊 140mg 每日3次，保护肝功能', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '厄贝沙坦片 150mg 每日1次，降血压', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '复合维生素片，每日1粒，补充营养支持康复', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

-- 疫苗接种记录
INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @VACCINE_ID, '乙肝疫苗加强针 - 2023年6月接种（肝病高危人群）', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @VACCINE_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @VACCINE_ID, '甲肝疫苗 - 2024年2月接种', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @VACCINE_ID > 0;

-- =====================================================
-- 3. 插入生活质量数据
-- =====================================================

SELECT '=== 开始插入生活质量数据 ===' as '';

-- 运动情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @EXERCISE_ID, '戒酒后开始规律运动，每周3次慢跑，体能逐渐恢复', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @EXERCISE_ID > 0;

-- 饮食习惯
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @DIET_ID, '戒酒后饮食规律，低盐低脂饮食，多吃蔬菜水果，避免高蛋白食物', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @DIET_ID > 0;

-- 睡眠情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SLEEP_ID, '戒酒初期失眠严重，现已改善，每晚6-7小时睡眠', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @SLEEP_ID > 0;

-- 心理状态
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @MENTAL_ID, '戒酒过程中情绪波动大，参加戒酒互助会，心理状态逐渐稳定', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @MENTAL_ID > 0;

-- 吸烟情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SMOKING_ID, '同时戒烟1年，之前有15年吸烟史，现完全戒断', @DEMO_USER_NAME, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SMOKING_ID > 0;

-- 饮酒情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @DRINKING_ID, '已完全戒酒2年，之前有20年重度饮酒史，现坚决不碰酒精', @DEMO_USER_NAME, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @DRINKING_ID > 0;

-- =====================================================
-- 4. 插入随访数据
-- =====================================================

SELECT '=== 开始插入随访数据 ===' as '';

-- 随访记录1：门诊随访 - 肝功能改善与BMI优化
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @VISIT_FOLLOWUP_ID, '总检医生', 2, @OPERATOR_USER_ID, DATE_SUB(CURDATE(), INTERVAL 16 DAY), 
'门诊随访肝功能改善与BMI优化。患者BMI从31.2kg/m²下降至28.4kg/m²，肝功能指标明显改善，肝脏脂肪含量减少。戒酒和体重管理双管齐下效果显著，推荐继续控制BMI至标准范围。', 
DATE_ADD(CURDATE(), INTERVAL 90 DAY), @DONE_STATUS_ID, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @VISIT_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录2：电话随访 - 高血压与BMI关系监测
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @PHONE_FOLLOWUP_ID, '健管师', 3, @HEALTH_MANAGER_ID, DATE_SUB(CURDATE(), INTERVAL 11 DAY), 
'电话随访高血压与BMI关系监测。体重每下降2kg，收缩压平均下降4mmHg，患者现BMI为28.4kg/m²，血压稳定在130/85mmHg。制定下一阶段目标：BMI降至27kg/m²，通过减重优化血压控制，有望减少降压药物剂量。', 
DATE_ADD(CURDATE(), INTERVAL 30 DAY), @DONE_STATUS_ID, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @PHONE_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录3：企业微信随访 - BMI与肝脏恢复关系
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @WECHAT_FOLLOWUP_ID, '健管师', 3, @HEALTH_MANAGER_ID, DATE_SUB(CURDATE(), INTERVAL 6 DAY), 
'微信随访BMI与肝脏恢复关系。解释减重对肝细胞再生的积极影响，患者BMI下降趋势良好，腰围减少5.2cm，腹部脂肪明显减少，肝区不适感消失。推荐进一步优化饮食结构，强调低糖饮食对脂肪肝改善的重要性。', 
DATE_ADD(CURDATE(), INTERVAL 21 DAY), @DONE_STATUS_ID, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @WECHAT_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录4：电话随访 - 戒酒后BMI变化管理
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @PHONE_FOLLOWUP_ID, '健管师', 3, @HEALTH_MANAGER_ID, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 
'电话随访戒酒后BMI变化管理。戒酒初期患者体重波动大，现已稳定，运动量增加，BMI下降趋势良好。观察到肌肉力量增强，体脂率下降，新增慢跑训练心率控制在120-135bpm，强调身体成分变化比体重数字更重要。', 
DATE_ADD(CURDATE(), INTERVAL 14 DAY), @DONE_STATUS_ID, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @PHONE_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录5：待随访 - 肝癌风险与BMI综合评估
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @VISIT_FOLLOWUP_ID, '总检医生', 2, @DEMO_USER_ID, DATE_ADD(CURDATE(), INTERVAL 30 DAY), 
'计划进行肝癌风险与BMI综合评估，分析BMI与肝癌风险标志物的关联变化，制定更精准的体重管理方案。安排肝脏MRI检查评估脂肪含量变化，目标半年内BMI降至25kg/m²以下，最大程度降低肝癌发生风险。', 
DATE_ADD(CURDATE(), INTERVAL 180 DAY), @PENDING_STATUS_ID, @DEMO_USER_ID, NOW()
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
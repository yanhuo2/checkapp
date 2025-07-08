-- =====================================================
-- 客户健康档案数据插入脚本（客户29540 - 林志豪）
-- 目标客户: 林志豪 (ID: 29540) - 男性，16岁，高中学生
-- 创建日期: 2025年1月
-- 说明: 插入既往病史、用药信息、生活质量、随访数据
-- 医疗背景: 先天性心脏病、哮喘、发育相关问题
-- =====================================================

-- 设置客户相关变量
SET @CUSTOMER_ID = 30140;
SET @CUSTOMER_NAME = '何梅香';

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
SELECT @CUSTOMER_ID, @SURGERY_ID, '2岁时先天性心脏病房间隔缺损修补术，手术成功', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SURGERY_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SURGERY_ID, '5岁时疝气修补术，腹股沟斜疝，术后恢复良好', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SURGERY_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SURGERY_ID, '14岁时扁桃体切除术，反复扁桃体炎，术后显著改善', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SURGERY_ID > 0;

-- 过敏史
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @ALLERGY_ID, '对青霉素过敏，使用后出现皮疹和呼吸困难', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @ALLERGY_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @ALLERGY_ID, '对花粉过敏，春季易发作过敏性鼻炎', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @ALLERGY_ID > 0;

-- 慢性病
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '支气管哮喘3年，运动诱发为主，季节性发作', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '过敏性鼻炎5年，每年春秋季发作，影响学习', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @CHRONIC_ID, '注意力缺陷多动障碍（ADHD），药物治疗中，学习困难', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @CHRONIC_ID > 0;

-- 遗传疾病
INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @GENETIC_ID, '家族史：母亲有哮喘病史，父亲有先天性心脏病家族史', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @GENETIC_ID > 0;

-- =====================================================
-- 2. 插入用药信息数据
-- =====================================================

SELECT '=== 开始插入用药信息数据 ===' as '';

-- 长期用药
INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '沙丁胺醇气雾剂 按需使用，哮喘急性发作时吸入', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '布地奈德气雾剂 每日2次，预防哮喘发作', @OPERATOR_NAME, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '氯雷他定片 10mg 每日1次，控制过敏症状', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @LONG_TERM_ID, '专注达胶囊 18mg 每日1次，治疗ADHD症状', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @LONG_TERM_ID > 0;

-- 疫苗接种记录
INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @VACCINE_ID, 'HPV疫苗第一针 - 2024年9月接种（预防宫颈癌）', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @VACCINE_ID > 0;

INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @VACCINE_ID, '流感疫苗 - 2024年10月接种（哮喘患者重点接种）', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @VACCINE_ID > 0;

-- =====================================================
-- 3. 插入生活质量数据
-- =====================================================

SELECT '=== 开始插入生活质量数据 ===' as '';

-- 运动情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @EXERCISE_ID, '运动受限，剧烈运动易诱发哮喘，主要进行游泳等低强度运动', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @EXERCISE_ID > 0;

-- 饮食习惯
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @DIET_ID, '避免过敏原食物，饮食营养均衡，学生餐为主，家长监督', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @DIET_ID > 0;

-- 睡眠情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SLEEP_ID, '学习压力大，睡眠时间不足，易失眠，影响第二天注意力', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @SLEEP_ID > 0;

-- 心理状态
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @MENTAL_ID, 'ADHD影响学习表现，容易焦虑和自卑，接受心理疏导', @HEALTH_MANAGER_NAME, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @MENTAL_ID > 0;

-- 吸烟情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @SMOKING_ID, '从不吸烟，学校和家庭教育良好，了解吸烟危害', @DEMO_USER_NAME, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @SMOKING_ID > 0;

-- 饮酒情况
INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, operator_id, create_time)
SELECT @CUSTOMER_ID, @DRINKING_ID, '未成年，无饮酒习惯，健康教育良好', @DEMO_USER_NAME, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @DRINKING_ID > 0;

-- =====================================================
-- 4. 插入随访数据
-- =====================================================

SELECT '=== 开始插入随访数据 ===' as '';

-- 随访记录1：电话随访 - 围绝经期症状评估
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @PHONE_FOLLOWUP_ID, '健管师', 4, @HEALTH_MANAGER_ID, DATE_SUB(CURDATE(), INTERVAL 7 DAY), 
'电话随访围绝经期症状评估。患者反馈近期潮热症状加重，每天发作5-6次，严重影响日常生活和睡眠质量。建议适当增加大豆类食物摄入，考虑低剂量激素替代治疗。', 
DATE_ADD(CURDATE(), INTERVAL 14 DAY), @DONE_STATUS_ID, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @PHONE_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录2：微信随访 - 骨质疏松预防
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @WECHAT_FOLLOWUP_ID, '健管师', 17, @DEMO_USER_ID, DATE_SUB(CURDATE(), INTERVAL 12 DAY), 
'微信随访围绝经期骨质疏松预防。建议患者每日补充钙剂800mg和维生素D 800IU，增加负重运动，定期监测骨密度，预防围绝经期后骨质疏松。', 
DATE_ADD(CURDATE(), INTERVAL 7 DAY), @DONE_STATUS_ID, @DEMO_USER_ID, NOW()
WHERE @customer_exists > 0 AND @WECHAT_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录3：门诊随访 - 激素水平检测
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @VISIT_FOLLOWUP_ID, '总检医生', 2, @OPERATOR_USER_ID, DATE_SUB(CURDATE(), INTERVAL 30 DAY), 
'门诊随访激素水平检测。FSH和E2水平提示处于围绝经期，子宫B超检查正常。讨论了围绝经期相关症状管理策略，建议3个月后复查激素水平。', 
DATE_ADD(CURDATE(), INTERVAL 90 DAY), @DONE_STATUS_ID, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @VISIT_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录4：电话随访 - 情绪管理指导
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @PHONE_FOLLOWUP_ID, '总检医生', 2, @OPERATOR_USER_ID, DATE_SUB(CURDATE(), INTERVAL 45 DAY), 
'电话随访围绝经期情绪管理。患者反映情绪波动明显，易怒易哭，建议进行放松训练和冥想，必要时考虑心理咨询和低剂量抗抑郁药物辅助治疗。', 
DATE_ADD(CURDATE(), INTERVAL 30 DAY), @DONE_STATUS_ID, @OPERATOR_USER_ID, NOW()
WHERE @customer_exists > 0 AND @PHONE_FOLLOWUP_ID > 0 AND @DONE_STATUS_ID > 0;

-- 随访记录5：待处理随访 - 生活方式调整
INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, next_followup_date, status_dict_id, operator_by, operator_at)
SELECT @CUSTOMER_ID, @WECHAT_FOLLOWUP_ID, '健管师', 4, @HEALTH_MANAGER_ID, CURDATE(), 
'计划随访围绝经期生活方式调整。指导饮食结构调整、运动方案制定、睡眠环境优化，帮助缓解围绝经期症状，提高生活质量。', 
DATE_ADD(CURDATE(), INTERVAL 7 DAY), @PENDING_STATUS_ID, @HEALTH_MANAGER_ID, NOW()
WHERE @customer_exists > 0 AND @WECHAT_FOLLOWUP_ID > 0 AND @PENDING_STATUS_ID > 0;

-- =====================================================
-- 数据插入统计
-- =====================================================

SELECT '=== 数据插入完成统计 ===' as '';

-- 统计插入的记录数
SELECT 
  (SELECT COUNT(*) FROM Customer_Medical_History WHERE customer_id = @CUSTOMER_ID) as '既往病史记录数',
  (SELECT COUNT(*) FROM Customer_Medication WHERE customer_id = @CUSTOMER_ID) as '用药信息记录数',
  (SELECT COUNT(*) FROM Customer_Lifestyle_Detail WHERE customer_id = @CUSTOMER_ID) as '生活质量记录数',
  (SELECT COUNT(*) FROM Followup WHERE customer_id = @CUSTOMER_ID) as '随访记录数';

-- 显示插入结果摘要
SELECT 
  CONCAT('客户 ', @CUSTOMER_NAME, ' (ID: ', @CUSTOMER_ID, ') 的健康档案数据插入完成') as '执行结果',
  CONCAT(
    '共插入 ', 
    (SELECT COUNT(*) FROM Customer_Medical_History WHERE customer_id = @CUSTOMER_ID) + 
    (SELECT COUNT(*) FROM Customer_Medication WHERE customer_id = @CUSTOMER_ID) + 
    (SELECT COUNT(*) FROM Customer_Lifestyle_Detail WHERE customer_id = @CUSTOMER_ID) + 
    (SELECT COUNT(*) FROM Followup WHERE customer_id = @CUSTOMER_ID),
    ' 条记录'
  ) as '记录总数';

-- 操作完成提示
SELECT '=== 脚本执行完成 ===' as '';
SELECT CONCAT('客户 ', @CUSTOMER_NAME, ' 的健康档案数据已成功导入系统') as '完成提示'; 
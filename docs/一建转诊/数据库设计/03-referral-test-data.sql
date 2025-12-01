-- =====================================================
-- 转诊管理系统 - 测试数据
-- 版本：v2.1（简化版）
-- 创建日期：2025-01-06
-- 更新日期：2025-01-06
-- 说明：用于开发和测试的模拟数据（单医院版）
-- 警告：仅用于测试环境，生产环境请勿执行
-- =====================================================

-- =====================================================
-- 0. 清理旧测试数据（如果存在）
-- =====================================================
-- 注意：由于外键约束 ON DELETE CASCADE，删除 referral_records 会自动删除相关记录
-- 先删除 AI 建议（因为 adopted_referral_id 是 SET NULL，不会自动删除）
DELETE FROM referral_ai_suggestions WHERE order_id IN (10001, 10002, 10003, 10004, 10005);
-- 删除转诊记录（会自动级联删除 operation_logs 和 reason_analysis）
DELETE FROM referral_records WHERE referral_no LIKE 'REF1704528000%';

-- =====================================================
-- 1. 创建测试用户（假设存在 users 表）
-- =====================================================
-- 注意：这里假设已有用户表，实际需要根据项目调整
-- INSERT INTO users (id, username, real_name, role) VALUES
-- (1, 'dahong', '陈大宏', 'doctor'),
-- (2, 'doctor_zhang', '张医生', 'doctor'),
-- (3, 'doctor_li', '李医生', 'doctor');

-- =====================================================
-- 2. 创建测试转诊记录
-- =====================================================
-- 注意：显式指定 ID，确保后续插入的关联数据能够正确引用

-- 测试转诊1：高血压患者转诊到心血管内科
INSERT INTO referral_records 
(id, referral_no, order_id, customer_id, recommended_dept_id, department_id, doctor_id, 
 referral_date, ai_suggestion, notes, status, created_at)
VALUES
(1, 'REF1704528000001', 10001, 12288, 1, 1, 1,
 '2025-01-10',
 'AI建议：患者血压180/110mmHg，属于高血压3级，建议尽快转诊至心血管内科，进行系统检查和规范治疗。建议24小时动态血压监测，评估靶器官损害情况。',
 '患者自诉头晕、头痛症状明显，需要紧急处理',
 'pending',
 '2025-01-06 10:00:00');

-- 测试转诊2：糖尿病患者转诊到内分泌科
INSERT INTO referral_records 
(id, referral_no, order_id, customer_id, recommended_dept_id, department_id, doctor_id,
 referral_date, ai_suggestion, notes, status, created_at)
VALUES
(2, 'REF1704528000002', 10002, 12289, 2, 2, 1,
 '2025-01-12',
 'AI建议：患者空腹血糖9.8mmol/L，糖化血红蛋白8.5%，血糖控制不佳，建议转诊至内分泌科调整用药方案，加强血糖监测。',
 '患者需要调整降糖药物剂量',
 'pending',
 '2025-01-06 11:30:00');

-- 测试转诊3：脑梗死患者转诊到神经内科（紧急）
INSERT INTO referral_records 
(id, referral_no, order_id, customer_id, recommended_dept_id, department_id, doctor_id,
 referral_date, ai_suggestion, notes, status, created_at)
VALUES
(3, 'REF1704528000003', 10003, 12286, 3, 3, 2,
 '2025-01-08',
 'AI建议：脑CT显示双侧基底节区腔隙性脑梗死，虽为陈旧性病变，但存在再发风险，建议转诊神经内科进行二级预防治疗，控制危险因素。',
 '患者有头晕症状，需要进一步评估',
 'approved',
 '2025-01-06 09:00:00');

-- 测试转诊4：骨质疏松患者转诊到骨科
INSERT INTO referral_records 
(id, referral_no, order_id, customer_id, recommended_dept_id, department_id, doctor_id,
 referral_date, ai_suggestion, notes, status, created_at)
VALUES
(4, 'REF1704528000004', 10004, 12290, 9, 9, 2,
 '2025-01-15',
 'AI建议：骨密度检查显示骨质疏松，T值-2.8，建议转诊骨科评估骨折风险，制定治疗方案，预防骨折发生。',
 '患者腰背疼痛，需要骨科评估',
 'pending',
 '2025-01-06 14:00:00');

-- 测试转诊5：同一订单的第二次转诊（不同科室）
-- 注意：推荐科室ID设为NULL，因为同一订单只能有一个推荐科室（已在转诊1中使用）
-- 第二次转诊是医生自主选择的其他科室，不基于推荐科室
INSERT INTO referral_records 
(id, referral_no, order_id, customer_id, recommended_dept_id, department_id, doctor_id,
 referral_date, notes, status, created_at)
VALUES
(5, 'REF1704528000005', 10001, 12288, NULL, 17, 1,
 '2025-01-20',
 '患者在心血管内科治疗后，希望同时到中医科进行中西医结合治疗',
 'pending',
 '2025-01-06 15:30:00');

-- 测试转诊6：肿瘤患者转诊到肿瘤科
INSERT INTO referral_records 
(id, referral_no, order_id, customer_id, recommended_dept_id, department_id, doctor_id,
 referral_date, ai_suggestion, notes, status, created_at)
VALUES
(6, 'REF1704528000006', 10005, 12291, 7, 7, 1,
 '2025-01-18',
 'AI建议：肿瘤标志物CEA明显升高，影像学检查发现占位性病变，建议尽快转诊肿瘤科进行进一步检查和治疗。',
 '高度怀疑恶性肿瘤，需要及时处理',
 'pending',
 '2025-01-06 16:00:00');

-- 重置自增ID，确保下次插入从7开始
ALTER TABLE referral_records AUTO_INCREMENT = 7;

-- =====================================================
-- 3. 创建测试转诊原因
-- =====================================================

-- 转诊1的原因（高血压患者）
INSERT INTO referral_reason_analysis 
(referral_id, reason_description, severity, source, health_indicator_type, health_indicator_value, sort_order, created_by)
VALUES
(1, '血压严重升高，收缩压180mmHg，舒张压110mmHg，远超正常范围', 'high', 'system', '血压', '180/110mmHg', 1, 1),
(1, '血脂异常，总胆固醇6.8mmol/L，低密度脂蛋白4.2mmol/L', 'medium', 'system', '血脂', '总胆固醇6.8', 2, 1),
(1, '患者主诉持续头晕、头痛，影响日常生活', 'medium', 'manual', '症状', '头晕头痛', 3, 1);

-- 转诊2的原因（糖尿病患者）
INSERT INTO referral_reason_analysis 
(referral_id, reason_description, severity, source, health_indicator_type, health_indicator_value, sort_order, created_by)
VALUES
(2, '空腹血糖9.8mmol/L，明显高于正常值', 'high', 'system', '血糖', '9.8mmol/L', 1, 1),
(2, '糖化血红蛋白8.5%，提示近3个月血糖控制不佳', 'high', 'system', '糖化血红蛋白', '8.5%', 2, 1),
(2, 'BMI 28.5，属于超重，需要控制体重', 'medium', 'ai', 'BMI', '28.5', 3, 1);

-- 转诊3的原因（脑梗死患者）
INSERT INTO referral_reason_analysis 
(referral_id, reason_description, severity, source, health_indicator_type, health_indicator_value, sort_order, created_by)
VALUES
(3, '脑CT显示双侧基底节区腔隙性脑梗死', 'high', 'system', '影像检查', '脑梗死', 1, 2),
(3, '存在脑血管疾病高危因素，需要二级预防', 'high', 'ai', '风险评估', '高危', 2, 2);

-- 转诊4的原因（骨质疏松患者）
INSERT INTO referral_reason_analysis 
(referral_id, reason_description, severity, source, health_indicator_type, health_indicator_value, sort_order, created_by)
VALUES
(4, '骨密度T值-2.8，诊断为骨质疏松症', 'medium', 'system', '骨密度', 'T值-2.8', 1, 2),
(4, '患者年龄65岁，存在跌倒和骨折风险', 'medium', 'manual', '年龄风险', '65岁', 2, 2);

-- 转诊6的原因（肿瘤患者）
INSERT INTO referral_reason_analysis 
(referral_id, reason_description, severity, source, health_indicator_type, health_indicator_value, sort_order, created_by)
VALUES
(6, 'CEA肿瘤标志物升高至85.2ng/ml，远超正常范围', 'high', 'system', '肿瘤标志物', 'CEA 85.2', 1, 1),
(6, 'CT检查发现肺部占位性病变，约3.5cm×2.8cm', 'high', 'system', '影像检查', '肺部占位', 2, 1),
(6, '患者有长期吸烟史，属于肺癌高危人群', 'medium', 'ai', '风险因素', '吸烟史30年', 3, 1);

-- =====================================================
-- 4. 创建测试AI建议
-- =====================================================

-- AI建议1：高血压患者
INSERT INTO referral_ai_suggestions 
(order_id, customer_id, suggestion_text, recommended_dept_ids, confidence_score, risk_level,
 ai_model, ai_version, generation_time, input_data, is_adopted, adopted_referral_id, created_at)
VALUES
(10001, 12288,
 '根据患者健康数据分析，血压180/110mmHg属于高血压3级，存在心脑血管事件高风险。建议立即转诊至心血管内科，进行以下检查和治疗：\n1. 24小时动态血压监测\n2. 心电图和心脏超声检查\n3. 评估靶器官损害情况\n4. 调整降压药物方案\n5. 制定长期管理计划',
 '[1, 3]',
 87.50,
 'high',
 'Claude-3.5',
 'v1.0',
 1250,
 '{"bloodPressure": {"systolic": 180, "diastolic": 110}, "cholesterol": 6.8, "age": 68, "gender": "female"}',
 TRUE,
 1,
 '2025-01-06 09:50:00');

-- AI建议2：糖尿病患者
INSERT INTO referral_ai_suggestions 
(order_id, customer_id, suggestion_text, recommended_dept_ids, confidence_score, risk_level,
 ai_model, ai_version, generation_time, input_data, is_adopted, adopted_referral_id, created_at)
VALUES
(10002, 12289,
 '患者空腹血糖9.8mmol/L，糖化血红蛋白8.5%，血糖控制不理想。建议转诊至内分泌科进行规范管理：\n1. 评估糖尿病并发症（视网膜病变、肾病、神经病变）\n2. 调整降糖药物方案，必要时启用胰岛素治疗\n3. 制定个性化饮食和运动方案\n4. 加强血糖监测和健康教育',
 '[2]',
 92.30,
 'medium',
 'Claude-3.5',
 'v1.0',
 1180,
 '{"bloodSugar": 9.8, "hba1c": 8.5, "bmi": 28.5, "age": 62, "gender": "male"}',
 TRUE,
 2,
 '2025-01-06 11:20:00');

-- AI建议3：脑梗死患者
INSERT INTO referral_ai_suggestions 
(order_id, customer_id, suggestion_text, recommended_dept_ids, confidence_score, risk_level,
 ai_model, ai_version, generation_time, input_data, is_adopted, adopted_referral_id, created_at)
VALUES
(10003, 12286,
 '脑CT显示陈旧性脑梗死，需要神经内科专科评估和治疗。建议：\n1. 完善脑血管造影或MRA检查\n2. 评估脑血管狭窄程度\n3. 制定二级预防方案（抗血小板、他汀类药物）\n4. 控制危险因素（血压、血糖、血脂）\n5. 定期随访复查',
 '[3]',
 89.70,
 'high',
 'Claude-3.5',
 'v1.0',
 1320,
 '{"brainCT": "腔隙性脑梗死", "bloodPressure": {"systolic": 150, "diastolic": 95}, "age": 70}',
 TRUE,
 3,
 '2025-01-06 08:50:00');

-- AI建议4：肿瘤患者
INSERT INTO referral_ai_suggestions 
(order_id, customer_id, suggestion_text, recommended_dept_ids, confidence_score, risk_level,
 ai_model, ai_version, generation_time, input_data, is_adopted, adopted_referral_id, created_at)
VALUES
(10005, 12291,
 '肿瘤标志物CEA显著升高，CT检查发现肺部占位性病变，高度怀疑肺恶性肿瘤。建议紧急转诊肿瘤科：\n1. 完善PET-CT检查明确病灶范围\n2. 进行病理学检查确诊\n3. 评估肿瘤分期\n4. 制定个体化治疗方案（手术、化疗、靶向治疗等）\n5. 多学科会诊（MDT）',
 '[7]',
 94.80,
 'critical',
 'Claude-3.5',
 'v1.0',
 1450,
 '{"CEA": 85.2, "CT": "肺部占位3.5×2.8cm", "smokingHistory": "30年", "age": 65}',
 TRUE,
 6,
 '2025-01-06 15:50:00');

-- =====================================================
-- 5. 创建测试操作日志
-- =====================================================

-- 转诊1的操作日志
INSERT INTO referral_operation_logs 
(referral_id, operation_type, operation_content, operator_id, operator_name, operator_role, ip_address, created_at)
VALUES
(1, 'create', '{"action": "创建转诊单", "details": "客户12288，转诊至心血管内科"}', 1, '陈大宏', 'doctor', '192.168.1.100', '2025-01-06 10:00:00'),
(1, 'add_reason', '{"action": "添加转诊原因", "reason": "血压严重升高"}', 1, '陈大宏', 'doctor', '192.168.1.100', '2025-01-06 10:05:00'),
(1, 'update', '{"action": "更新备注", "notes": "患者自诉头晕、头痛症状明显"}', 1, '陈大宏', 'doctor', '192.168.1.100', '2025-01-06 10:10:00');

-- 转诊3的操作日志（包含审批）
INSERT INTO referral_operation_logs 
(referral_id, operation_type, operation_content, operator_id, operator_name, operator_role, ip_address, created_at)
VALUES
(3, 'create', '{"action": "创建转诊单", "details": "客户12286，转诊至神经内科"}', 2, '张医生', 'doctor', '192.168.1.101', '2025-01-06 09:00:00'),
(3, 'approve', '{"action": "审批通过", "approver": "主任医师", "notes": "同意转诊，建议尽快安排"}', 2, '张医生', 'chief_doctor', '192.168.1.101', '2025-01-06 09:30:00'),
(3, 'print', '{"action": "打印转诊单", "print_time": "2025-01-06 09:35:00"}', 2, '张医生', 'doctor', '192.168.1.101', '2025-01-06 09:35:00');

-- 转诊6的操作日志（肿瘤患者，紧急）
INSERT INTO referral_operation_logs 
(referral_id, operation_type, operation_content, operator_id, operator_name, operator_role, ip_address, created_at)
VALUES
(6, 'create', '{"action": "创建转诊单", "details": "客户12291，紧急转诊至肿瘤科", "priority": "urgent"}', 1, '陈大宏', 'doctor', '192.168.1.100', '2025-01-06 16:00:00'),
(6, 'add_reason', '{"action": "添加转诊原因", "reason": "CEA升高，肺部占位"}', 1, '陈大宏', 'doctor', '192.168.1.100', '2025-01-06 16:05:00');

-- =====================================================
-- 测试数据说明
-- =====================================================

/*
测试数据包含（v2.1 简化版）：

1. 转诊记录：6条
   - 不同科室转诊
   - 不同状态（pending, approved）
   - 包含同一订单多次转诊的场景
   - 涵盖常见疾病类型

2. 转诊原因：12条
   - 不同严重程度（low, medium, high）
   - 不同来源（手动、AI、系统）
   - 关联不同健康指标

3. AI建议：4条
   - 包含推荐科室、置信度
   - 不同风险等级（medium, high, critical）
   - 已采纳状态

4. 操作日志：8条
   - 不同操作类型
   - 完整的操作链路

测试场景：
- 场景1：高血压患者首次转诊（心血管内科）
- 场景2：糖尿病患者转诊（内分泌科）
- 场景3：脑梗死患者转诊（神经内科，含审批）
- 场景4：骨质疏松患者转诊（骨科）
- 场景5：同一患者二次转诊（中医科，中西医结合）
- 场景6：肿瘤患者紧急转诊（肿瘤科）

使用方法：
1. 先执行 01-referral-tables.sql 创建表结构
2. 再执行 02-referral-init-data.sql 初始化基础数据
3. 最后执行本文件创建测试数据
4. 测试完成后可以清空测试数据：
   TRUNCATE TABLE referral_operation_logs;
   TRUNCATE TABLE referral_reason_analysis;
   DELETE FROM referral_records WHERE referral_no LIKE 'REF1704528000%';
   DELETE FROM referral_ai_suggestions WHERE order_id IN (10001, 10002, 10003, 10004, 10005);
*/

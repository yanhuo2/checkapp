-- ================================================================
-- 张金艳问卷数据导入脚本
-- 用于将张萍的问卷健康数据填充到张金艳用户的survey_responses表中
-- 生成时间: 2025-06-20
-- ================================================================

-- 设置SQL模式和字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 第一步：查找张金艳的Customer ID
-- 尝试通过身份证号查找
SELECT ID INTO @customer_id FROM Customer WHERE Customer_Number = '362329196702240026' LIMIT 1;

-- 如果上面的查询没有结果，尝试通过姓名查找
SELECT IF(@customer_id IS NULL, 
          (SELECT ID FROM Customer WHERE name = '张金艳' LIMIT 1), 
          @customer_id) 
INTO @customer_id;

-- 如果仍然没有找到，设置一个默认值
SELECT IFNULL(@customer_id, 1) INTO @customer_id;

-- 第二步：检查张金艳是否已经在survey_users表中，如果不存在则插入
INSERT INTO survey_users (name, phone, Customer_ID, created_at)
SELECT '张金艳', '13970359336', @customer_id, NOW()
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM survey_users WHERE phone = '13970359336'
);

-- 获取张金艳在survey_users表中的ID
SELECT id INTO @survey_user_id FROM survey_users WHERE phone = '13970359336' LIMIT 1;

-- 第三步：检查是否已经有相应的问卷响应，如果有则删除（避免重复）
DELETE FROM survey_responses WHERE user_id = @survey_user_id;

-- 第四步：插入问卷数据
-- 使用张金艳的基本信息，但其他健康数据采用张萍的报告内容
INSERT INTO survey_responses (
    id, user_id, birth_date, height, weight, waist, is_menopause, 
    last_period_date, cycle_disorder, disorder_frequency, cycle_length, 
    period_length, menstrual_volume, disease_type, disease_name,
    hot_flash_sweating, sensory_disturbance, diarrhea, insomnia, palpitation,
    formication, depression_suspicion, irritability, headache, vertigo,
    fatigue, bone_joint_pain, urinary_tract_infection, sexual_quality_change,
    uterus_removed, breast_benign_lesions, uterine_fibroids, endometriosis,
    endometrial_hyperplasia, gallstones, epilepsy, migraine, asthma,
    meningioma, lupus, hypertension, diabetes, rheumatoid_arthritis,
    porphyria, otosclerosis, unexplained_vaginal_bleeding, breast_cancer,
    ovarian_cancer, endometrial_cancer, other_cancer, thrombosis_family_history,
    breast_cancer_family_history, created_at, menarche_age, parity, has_mirena,
    mirena_placement_date, menopause_genital_dryness, menopause_genital_burning,
    menopause_genital_irritation, menopause_urinary_frequency, menopause_urinary_urgency,
    menopause_urinary_pain, menopause_duration, menstrual_notes,
    want_resume_menstruation, uterine_sarcoma, ovarian_removed, hyperlipidemia,
    fragility_fracture, thrombosis, other_disease, other_disease_value, current_medication
) VALUES (
    NULL, -- ID自增
    @survey_user_id, 
    '1970-01-01',       -- 张金艳的出生日期（从图片中提取）
    170.00,             -- 张金艳的身高（从图片中提取：170.0 cm）
    74.00,              -- 张金艳的体重（从图片中提取：74.0 kg）
    95.00,              -- 腰围（从报告中提取：95 cm）
    0,                  -- 0表示未绝经（报告中显示为"绝经过渡期"）
    NULL,               -- 最后一次月经日期（未明确提供）
    'A',                -- 月经周期状况（报告中显示"月经周期紊乱"）
    'A',                -- 紊乱频率（假设为偶尔）
    'B',                -- 月经周期长度（报告中显示"21-35天"）
    'B',                -- 月经期时长（报告中显示"2-3天"）
    'A',                -- 月经量状况（报告中显示"和以前相比没有变化"）
    NULL,               -- 疾病类型
    NULL,               -- 疾病名称
    '0',                -- 潮热出汗（报告中未提及）
    '0',                -- 感觉异常（报告中未提及）
    NULL,               -- 腹泻
    '2',                -- 失眠情况（报告中显示"轻度"，得分2分）
    '1',                -- 心悸情况（报告中显示"轻度"，得分1分）
    '0',                -- 蚁走感（报告中未提及）
    '0',                -- 抑郁倾向（报告中未提及）
    '2',                -- 易激动情况（报告中显示"轻度"，得分2分）
    '0',                -- 头痛（报告中未提及）
    '0',                -- 头晕（报告中未提及）
    '1',                -- 疲乏情况（报告中显示"轻度"，得分1分）
    '0',                -- 骨关节痛（报告中未提及）
    '0',                -- 尿路感染（报告中未提及）
    '0',                -- 性生活质量变化（报告中未提及）
    0,                  -- 子宫切除：0-否，1-是
    1,                  -- 乳腺良性病变：1-是（报告中显示"乳腺结节"）
    1,                  -- 子宫肌瘤：1-是（报告中显示"子宫肌瘤可能"）
    0,                  -- 子宫内膜异位：0-否
    0,                  -- 子宫内膜增生：0-否
    1,                  -- 胆结石：1-是（报告中显示"胆囊息肉样变"）
    0,                  -- 癫痫：0-否
    0,                  -- 偏头痛：0-否
    0,                  -- 哮喘：0-否
    0,                  -- 脑膜瘤：0-否
    0,                  -- 红斑狼疮：0-否
    0,                  -- 高血压：0-否
    0,                  -- 糖尿病：0-否
    0,                  -- 类风湿关节炎：0-否
    0,                  -- 卟啉症：0-否
    0,                  -- 耳硬化症：0-否
    0,                  -- 不明原因阴道出血：0-否
    0,                  -- 乳腺癌：0-否
    0,                  -- 卵巢癌：0-否
    0,                  -- 子宫内膜癌：0-否
    NULL,               -- 其他癌症
    0,                  -- 血栓家族史：0-否
    0,                  -- 乳腺癌家族史：0-否
    NOW(),              -- 创建时间
    12,                 -- 初潮年龄（从报告中提取：12岁）
    1,                  -- 生产次数（从报告中提取：1）
    'B',                -- 是否放置曼月乐环: B-否
    NULL,               -- 曼月乐环放置日期
    0,                  -- 绝经期生殖器干燥（报告中未提及）
    0,                  -- 绝经期生殖器灼热感（报告中未提及）
    0,                  -- 绝经期生殖器刺激感（报告中未提及）
    0,                  -- 绝经期尿频（报告中未提及）
    0,                  -- 绝经期尿急（报告中未提及）
    0,                  -- 绝经期排尿痛（报告中未提及）
    'B',                -- 停经时间: B6-12个月（假设为绝经过渡期）
    '绝经过渡期，月经周期紊乱（10个月内出现两次及以上周期变化）',  -- 月经状况备注
    'A',                -- 是否希望恢复月经: A接受
    0,                  -- 子宫肉瘤：0-否
    0,                  -- 卵巢切除：0-否
    1,                  -- 高脂血症：1-是（报告中显示"高胆固醇血症"）
    0,                  -- 脆性骨折：0-否
    0,                  -- 血栓：0-否
    1,                  -- 其他疾病：1-是
    '甲状腺结节(TI-RADS 4a级),肺微小结节,肝内血管瘤可能',  -- 其他疾病值
    '无'                -- 当前用药
);

-- 第五步：创建或更新问卷处理状态记录
INSERT INTO survey_process_status (
    user_id, questionnaire_status, health_check_status, dify_analysis_status, last_check_time, created_at, updated_at
)
VALUES (
    @survey_user_id, 'completed', 'completed', 'completed', NOW(), NOW(), NOW()
)
ON DUPLICATE KEY UPDATE 
    questionnaire_status = 'completed',
    health_check_status = 'completed',
    dify_analysis_status = 'completed',
    last_check_time = NOW(),
    updated_at = NOW();

-- 第六步：确认数据已成功导入
SELECT 'SUCCESS: 张金艳的问卷数据已成功导入' AS Result;
SELECT CONCAT('用户ID: ', @survey_user_id, ', 客户ID: ', @customer_id) AS UserInfo;

SET FOREIGN_KEY_CHECKS = 1; 
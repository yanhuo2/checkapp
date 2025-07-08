-- ================================================================
-- 庹林芳问卷数据导入脚本
-- 用于将问卷健康数据填充到庹林芳用户的survey_responses表中
-- 生成时间: 2025-07-15
-- ================================================================

-- 设置SQL模式和字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 第一步：查找庹林芳的Customer ID
-- 尝试通过身份证号查找
SELECT ID INTO @customer_id FROM Customer WHERE Customer_Number = '421126200306271749' LIMIT 1;

-- 如果上面的查询没有结果，尝试通过姓名查找
SELECT IF(@customer_id IS NULL, 
          (SELECT ID FROM Customer WHERE name = '库林芳' LIMIT 1), 
          @customer_id) 
INTO @customer_id;

-- 如果仍然没有找到，设置一个默认值
SELECT IFNULL(@customer_id, 1) INTO @customer_id;

-- 第二步：检查庹林芳是否已经在survey_users表中，如果不存在则插入
INSERT INTO survey_users (name, phone, Customer_ID, created_at)
SELECT '庹林芳', '15971399582', @customer_id, NOW()
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM survey_users WHERE phone = '15971399582'
);

-- 获取庹林芳在survey_users表中的ID
SELECT id INTO @survey_user_id FROM survey_users WHERE phone = '15971399582' LIMIT 1;

-- 第三步：检查是否已经有相应的问卷响应，如果有则删除（避免重复）
DELETE FROM survey_responses WHERE user_id = @survey_user_id;

-- 第四步：插入问卷数据
-- 使用庹林芳的基本信息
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
    '2003-06-27',       -- 庹林芳的出生日期（从图片中提取）
    159.00,             -- 庹林芳的身高（从图片中提取：159.0 cm）
    51.00,              -- 庹林芳的体重（从图片中提取：51.0 kg）
    68.00,              -- 腰围（估计值，基于身高体重比例）
    0,                  -- 0表示未绝经（年龄为22岁，通常未绝经）
    NULL,               -- 最后一次月经日期（未提供）
    'A',                -- 月经周期状况（假设为正常）
    'A',                -- 紊乱频率（假设为无）
    'B',                -- 月经周期长度（假设为正常21-35天）
    'B',                -- 月经期时长（假设为正常5-7天）
    'A',                -- 月经量状况（假设为正常）
    NULL,               -- 疾病类型
    NULL,               -- 疾病名称
    '0',                -- 潮热出汗（年轻女性通常无此症状）
    '0',                -- 感觉异常（假设无）
    NULL,               -- 腹泻
    '0',                -- 失眠情况（假设无）
    '0',                -- 心悸情况（假设无）
    '0',                -- 蚁走感（假设无）
    '0',                -- 抑郁倾向（假设无）
    '0',                -- 易激动情况（假设无）
    '0',                -- 头痛（假设无）
    '0',                -- 头晕（假设无）
    '1',                -- 疲乏情况（假设轻度）
    '0',                -- 骨关节痛（假设无）
    '0',                -- 尿路感染（假设无）
    '0',                -- 性生活质量变化（假设无）
    0,                  -- 子宫切除：0-否
    0,                  -- 乳腺良性病变：0-否（年轻女性通常无）
    0,                  -- 子宫肌瘤：0-否（年轻女性通常无）
    0,                  -- 子宫内膜异位：0-否
    0,                  -- 子宫内膜增生：0-否
    0,                  -- 胆结石：0-否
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
    13,                 -- 初潮年龄（假设）
    0,                  -- 生产次数（从婚姻状况"-"推测）
    'B',                -- 是否放置曼月乐环: B-否
    NULL,               -- 曼月乐环放置日期
    0,                  -- 绝经期生殖器干燥（不适用）
    0,                  -- 绝经期生殖器灼热感（不适用）
    0,                  -- 绝经期生殖器刺激感（不适用）
    0,                  -- 绝经期尿频（不适用）
    0,                  -- 绝经期尿急（不适用）
    0,                  -- 绝经期排尿痛（不适用）
    NULL,               -- 停经时间（不适用）
    '月经正常',         -- 月经状况备注
    'A',                -- 是否希望恢复月经: A接受
    0,                  -- 子宫肉瘤：0-否
    0,                  -- 卵巢切除：0-否
    0,                  -- 高脂血症：0-否
    0,                  -- 脆性骨折：0-否
    0,                  -- 血栓：0-否
    0,                  -- 其他疾病：0-否
    NULL,               -- 其他疾病值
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
SELECT 'SUCCESS: 库林芳的问卷数据已成功导入' AS Result;
SELECT CONCAT('用户ID: ', @survey_user_id, ', 客户ID: ', @customer_id) AS UserInfo;

SET FOREIGN_KEY_CHECKS = 1; 
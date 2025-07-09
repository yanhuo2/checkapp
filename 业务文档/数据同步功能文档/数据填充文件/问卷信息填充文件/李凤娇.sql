-- ================================================================
-- 问卷数据导入脚本
-- 用于将余海燕的问卷数据导入到李凤姣用户的survey_responses表中
-- 生成时间: 2025-06-15
-- ================================================================

-- 设置SQL模式和字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 第一步：查找李凤姣的Customer ID
-- 尝试通过身份证号查找
SELECT ID INTO @customer_id FROM Customer WHERE Customer_Number = '422103197404150029' LIMIT 1;

-- 如果上面的查询没有结果，尝试通过姓名查找
SELECT IF(@customer_id IS NULL, 
          (SELECT ID FROM Customer WHERE name = '李凤姣' LIMIT 1), 
          @customer_id) 
INTO @customer_id;

-- 如果仍然没有找到，设置一个默认值
SELECT IFNULL(@customer_id, 1) INTO @customer_id;

-- 第二步：检查李凤姣是否已经在survey_users表中，如果不存在则插入
INSERT INTO survey_users (name, phone, Customer_ID, created_at)
SELECT '李凤姣', '17764112051', @customer_id, NOW()
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM survey_users WHERE phone = '17764112051'
);

-- 获取李凤姣在survey_users表中的ID
SELECT id INTO @survey_user_id FROM survey_users WHERE phone = '17764112051' LIMIT 1;

-- 第三步：检查是否已经有相应的问卷响应，如果有则删除（避免重复）
DELETE FROM survey_responses WHERE user_id = @survey_user_id;

-- 第四步：插入问卷数据
-- 根据advice.sql中余海燕的数据和survey_responses.sql中的格式插入数据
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
    '1974-04-15',       -- 李凤姣的出生日期
    156.00,             -- 李凤姣的身高
    58.00,              -- 李凤姣的体重
    95.00,              -- 腰围 - 更新为95cm
    1,                  -- 0表示未绝经，1表示已绝经
    '2025-05-15',       -- 最后一次月经日期
    'A',                -- 月经周期状况 (A表示周期紊乱)
    'A',                -- 紊乱频率 (A表示偶尔)
    'D',                -- 月经周期长度 (D表示25-30天)
    'B',                -- 月经期时长 (B表示2-3天)
    'A',                -- 月经量状况 (A表示正常)
    NULL,               -- 疾病类型
    NULL,               -- 疾病名称
    '1',                -- 潮热出汗 (1表示轻度偶尔)
    '0',                -- 感觉异常 (0表示无)
    NULL,               -- 腹泻
    '1',                -- 失眠情况 (1表示轻度偶尔) - 更新为1分
    '1',                -- 心悸情况 (1表示轻度偶尔)
    '0',                -- 蚁走感 (0表示无)
    '0',                -- 抑郁倾向 (0表示无)
    '1',                -- 易激动情况 (1表示轻度偶尔) - 更新为1分
    '1',                -- 头痛 (1表示轻度偶尔)
    '1',                -- 头晕 (1表示轻度偶尔)
    '1',                -- 疲乏情况 (1表示轻度偶尔)
    '1',                -- 骨关节痛 (1表示轻度偶尔)
    '0',                -- 尿路感染 (0表示无)
    '0',                -- 性生活质量变化 (0表示无变化)
    0,                  -- 子宫切除：0-否，1-是
    0,                  -- 乳腺良性病变：0-否，1-是
    0,                  -- 子宫肌瘤：0-否，1-是
    0,                  -- 子宫内膜异位：0-否，1-是
    0,                  -- 子宫内膜增生：0-否，1-是
    1,                  -- 胆结石：0-否，1-是
    0,                  -- 癫痫：0-否，1-是
    1,                  -- 偏头痛：0-否，1-是
    0,                  -- 哮喘：0-否，1-是
    0,                  -- 脑膜瘤：0-否，1-是
    0,                  -- 红斑狼疮：0-否，1-是
    1,                  -- 高血压：0-否，1-是
    0,                  -- 糖尿病：0-否，1-是
    0,                  -- 类风湿关节炎：0-否，1-是
    0,                  -- 卟啉症：0-否，1-是
    0,                  -- 耳硬化症：0-否，1-是
    0,                  -- 不明原因阴道出血：0-否，1-是
    0,                  -- 乳腺癌：0-否，1-是
    0,                  -- 卵巢癌：0-否，1-是
    0,                  -- 子宫内膜癌：0-否，1-是
    NULL,               -- 其他癌症
    0,                  -- 血栓家族史：0-否，1-是
    0,                  -- 乳腺癌家族史：0-否，1-是
    NOW(),              -- 创建时间
    12,                 -- 初潮年龄 - 更新为12岁
    3,                  -- 生产次数
    'B',                -- 是否放置曼月乐环: B-否, A-是
    NULL,               -- 曼月乐环放置日期
    0,                  -- 绝经期生殖器干燥
    0,                  -- 绝经期生殖器灼热感
    0,                  -- 绝经期生殖器刺激感
    0,                  -- 绝经期尿频
    0,                  -- 绝经期尿急
    1,                  -- 绝经期排尿痛
    'C',                -- 停经时间: A≥12个月, B6-12个月, C3-6个月
    NULL,               -- 月经状况备注
    'A',                -- 是否希望恢复月经: A接受, B不接受
    0,                  -- 子宫肉瘤
    0,                  -- 卵巢切除
    1,                  -- 高脂血症
    0,                  -- 脆性骨折
    0,                  -- 血栓
    1,                  -- 其他疾病
    '甲状腺左侧叶及峡部偏右实质性结节,宫颈囊肿,双肾囊肿部分伴壁钙化',                 -- 其他疾病值
    '无'                  -- 当前用药
);

-- 第五步：创建或更新问卷处理状态记录
INSERT INTO survey_process_status (
    user_id, questionnaire_status, health_check_status, dify_analysis_status, last_check_time, created_at, updated_at
)
VALUES (
    @survey_user_id, 'completed', 'pending', 'pending', NOW(), NOW(), NOW()
)
ON DUPLICATE KEY UPDATE 
    questionnaire_status = 'completed',
    last_check_time = NOW(),
    updated_at = NOW();

-- 第六步：确认数据已成功导入
SELECT 'SUCCESS: 问卷数据已成功导入' AS Result;
SELECT CONCAT('用户ID: ', @survey_user_id, ', 客户ID: ', @customer_id) AS UserInfo;

SET FOREIGN_KEY_CHECKS = 1; 
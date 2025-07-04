-- 用户5数据填充脚本 - 孔现堂
-- 第一部分：基础信息设置

-- 调试信息：检查数据库表和相关字段是否存在
SELECT 
    'TABLES_CHECK' as check_point,
    COUNT(CASE WHEN TABLE_NAME = 'Checkin_Type' THEN 1 END) as has_checkin_type,
    COUNT(CASE WHEN TABLE_NAME = 'Checkin_Unit' THEN 1 END) as has_checkin_unit,
    COUNT(CASE WHEN TABLE_NAME = 'Checkin_Goal' THEN 1 END) as has_checkin_goal,
    COUNT(CASE WHEN TABLE_NAME = 'Checkin_Record' THEN 1 END) as has_checkin_record,
    COUNT(CASE WHEN TABLE_NAME = 'Diet_Record' THEN 1 END) as has_diet_record,
    COUNT(CASE WHEN TABLE_NAME = 'Meal_Type' THEN 1 END) as has_meal_type
FROM information_schema.tables 
WHERE TABLE_SCHEMA = DATABASE();

-- 检查打卡类型是否存在
SELECT 'PRECHECK' as check_point, 'Checkin_Type' as table_name, 
       COUNT(*) as total_types,
       SUM(CASE WHEN Name = '走路' THEN 1 ELSE 0 END) as has_walking,
       SUM(CASE WHEN Name = '快走' THEN 1 ELSE 0 END) as has_fast_walking,
       SUM(CASE WHEN Name = '饮食' THEN 1 ELSE 0 END) as has_diet
FROM Checkin_Type;

-- 更新用户初始体检记录
UPDATE Physical_Exam_Record 
SET height = 172.0,
    weight = 90.0,
    bmi = ROUND(90.0 / POWER(172.0/100, 2), 1),
    bust = 98.0,
    waist = 85.0,
    hip = 96.0,
    systolic_pressure = 128,
    diastolic_pressure = 82,
    update_time = '2025-04-20 10:38:23'
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '410527197202235453'
)
AND exam_date = '2025-04-20';

-- 插入体重目标（BMI=22，身高172cm，目标体重65.1kg，目标日期2025-11-15）
INSERT INTO Weight_Target (
    Customer_ID,
    target_weight,
    target_date,
    created_at,
    updated_at
)
SELECT 
    ID as Customer_ID,
    65.1 as target_weight,
    '2025-11-15' as target_date,
    '2025-04-20 10:38:23' as created_at,
    '2025-04-20 10:38:23' as updated_at
FROM Customer 
WHERE Customer_Number = '410527197202235453'
ON DUPLICATE KEY UPDATE
    target_weight = 65.1,
    target_date = '2025-11-15',
    updated_at = '2025-04-20 10:38:23';

-- 插入生活方式信息
INSERT INTO Customer_Lifestyle (
    customer_id,
    smoking_status,
    drinking_status,
    exercise_frequency,
    exercise_duration,
    sleep_quality,
    sleep_duration,
    diet_habit,
    psychological_status,
    stress_level,
    update_time
)
SELECT 
    ID as customer_id,
    1 as smoking_status,      -- 偶尔吸烟
    1 as drinking_status,     -- 偶尔饮酒
    2 as exercise_frequency,  -- 规律运动
    40 as exercise_duration,  -- 适中运动时长
    2 as sleep_quality,      -- 睡眠质量一般
    7.0 as sleep_duration,   -- 睡眠时间适中
    '注重营养均衡，适量运动' as diet_habit,
    2 as psychological_status, -- 心理状态良好
    2 as stress_level,        -- 工作压力适中
    '2025-04-20 10:38:23' as update_time
FROM Customer 
WHERE Customer_Number = '410527197202235453'
ON DUPLICATE KEY UPDATE
    exercise_frequency = VALUES(exercise_frequency),
    exercise_duration = VALUES(exercise_duration),
    diet_habit = VALUES(diet_habit),
    update_time = VALUES(update_time);

-- 第二部分：设置打卡目标
-- 删除现有的打卡目标（避免重复）
DELETE FROM Checkin_Goal 
WHERE Customer_ID = (
    SELECT ID FROM Customer 
    WHERE Customer_Number = '410527197202235453'
);

-- 设置运动打卡目标（太极和跑步）
INSERT INTO Checkin_Goal (
    Customer_ID,
    Checkin_Type_ID,
    Quantity,
    Unit_ID,
    Interval_ID,
    comparison_operator,
    is_quantity_required
)
SELECT 
    c.ID as Customer_ID,
    ct.ID as Checkin_Type_ID,
    CASE ct.Name
        WHEN '太极' THEN 40.00   -- 40分钟太极
        WHEN '跑步' THEN 2.50    -- 2.5公里跑步
    END as Quantity,
    cu.ID as Unit_ID,
    1 as Interval_ID,
    '>=' as comparison_operator,
    1 as is_quantity_required
FROM Customer c
CROSS JOIN (
    SELECT ID, Name 
    FROM Checkin_Type 
    WHERE Name IN ('太极', '跑步')
) ct
INNER JOIN (
    SELECT ID, Name 
    FROM Checkin_Unit 
    WHERE Name IN ('分钟', '公里')
) cu ON 
    (ct.Name = '太极' AND cu.Name = '分钟') OR
    (ct.Name = '跑步' AND cu.Name = '公里')
WHERE c.Customer_Number = '410527197202235453';

-- 设置饮食打卡目标
INSERT INTO Checkin_Goal (
    Customer_ID,
    Checkin_Type_ID,
    Quantity,
    Unit_ID,
    Interval_ID,
    comparison_operator,
    is_quantity_required
)
SELECT 
    c.ID,
    ct.ID,
    2000.00,
    cu.ID,
    1,
    '<=',
    1
FROM Customer c
CROSS JOIN (
    SELECT ID, Name 
    FROM Checkin_Type 
    WHERE Name = '饮食'
) ct
CROSS JOIN (
    SELECT ID, Name 
    FROM Checkin_Unit 
    WHERE Name = '千卡'
) cu
WHERE c.Customer_Number = '410527197202235453';

-- 创建日期临时表（供后续使用）
DROP TEMPORARY TABLE IF EXISTS temp_dates;
CREATE TEMPORARY TABLE temp_dates (date DATE);
INSERT INTO temp_dates (date)
WITH RECURSIVE dates AS (
    SELECT '2025-04-20' as date
    UNION ALL
    SELECT date + INTERVAL 1 DAY
    FROM dates
    WHERE date < '2025-05-20'
)
SELECT date FROM dates;

-- 第三部分：生成运动记录
-- 创建临时表存储用户运动数据
DROP TEMPORARY TABLE IF EXISTS temp_customer_data;
CREATE TEMPORARY TABLE temp_customer_data (
    Customer_ID INT,
    Checkin_Type_ID INT,
    Activity_Name VARCHAR(50),
    Met_Value DECIMAL(4,1),
    Unit_ID INT
);

INSERT INTO temp_customer_data
SELECT 
    c.ID as Customer_ID,
    ct.ID as Checkin_Type_ID,
    ct.Name as Activity_Name,
    ct.Met as Met_Value,
    cu.ID as Unit_ID
FROM Customer c
CROSS JOIN Checkin_Type ct
INNER JOIN Checkin_Unit cu ON 
    (ct.Name = '太极' AND cu.Name = '分钟') OR
    (ct.Name = '跑步' AND cu.Name = '公里')
WHERE c.Customer_Number = '410527197202235453'
AND ct.Name IN ('太极', '跑步');

-- 生成运动记录（30天，5天未达标，热量严格按公式计算，打卡时间随机分布，且每天至少有一项运动打卡）
DROP TEMPORARY TABLE IF EXISTS temp_weight_trend;
CREATE TEMPORARY TABLE temp_weight_trend AS
SELECT 
    d.date,
    ROUND(90.0 - (DATEDIFF(d.date, '2025-04-20') * (7.0/30)) + 
        CASE WHEN WEEKDAY(d.date) IN (5, 6) THEN (RAND() * 0.8)
             ELSE (RAND() * 0.4 - 0.2) END, 1) as weight
FROM temp_dates d;

-- 标记未达标的5天（只完成一项或一项减半），其余天全部达标
DROP TEMPORARY TABLE IF EXISTS temp_checkin_flag;
CREATE TEMPORARY TABLE temp_checkin_flag AS
SELECT d.date,
       CASE WHEN ROW_NUMBER() OVER (ORDER BY d.date) IN (3, 8, 15, 22, 28) THEN 1 ELSE 0 END as is_miss
FROM temp_dates d;

-- 达标天：两项都完成且数量达标；未达标天：只完成一项或一项减半（但每天都有打卡）
INSERT INTO Checkin_Record (
    Customer_ID,
    Checkin_Type_ID,
    Quantity,
    calories,
    Unit_ID,
    Completion_Time
)
SELECT 
    cd.Customer_ID,
    cd.Checkin_Type_ID,
    CASE 
        WHEN cf.is_miss = 0 AND cd.Activity_Name = '太极' THEN 40.00
        WHEN cf.is_miss = 0 AND cd.Activity_Name = '跑步' THEN 2.50
        -- 未达标天：只完成太极（40分钟），跑步不打卡
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '太极' AND cf.date % 2 = 1 THEN 40.00
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '跑步' AND cf.date % 2 = 1 THEN NULL
        -- 未达标天：只完成跑步（2.5公里），太极不打卡
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '太极' AND cf.date % 2 = 0 THEN NULL
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '跑步' AND cf.date % 2 = 0 THEN 2.50
        -- 或者一项减半
        -- WHEN cf.is_miss = 1 AND cd.Activity_Name = '太极' THEN 20.00
        -- WHEN cf.is_miss = 1 AND cd.Activity_Name = '跑步' THEN 1.25
        ELSE NULL
    END as Quantity,
    CASE 
        WHEN cf.is_miss = 0 AND cd.Activity_Name = '太极' THEN ROUND(3.5 * (40.0/60) * wt.weight * 1.05)
        WHEN cf.is_miss = 0 AND cd.Activity_Name = '跑步' THEN ROUND(8.0 * (2.5/10) * wt.weight * 1.05)
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '太极' AND cf.date % 2 = 1 THEN ROUND(3.5 * (40.0/60) * wt.weight * 1.05)
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '跑步' AND cf.date % 2 = 1 THEN NULL
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '太极' AND cf.date % 2 = 0 THEN NULL
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '跑步' AND cf.date % 2 = 0 THEN ROUND(8.0 * (2.5/10) * wt.weight * 1.05)
        -- WHEN cf.is_miss = 1 AND cd.Activity_Name = '太极' THEN ROUND(3.5 * (20.0/60) * wt.weight * 1.05)
        -- WHEN cf.is_miss = 1 AND cd.Activity_Name = '跑步' THEN ROUND(8.0 * (1.25/10) * wt.weight * 1.05)
        ELSE NULL
    END as calories,
    cd.Unit_ID,
    DATE_ADD(DATE_ADD(cf.date, INTERVAL 17 + FLOOR(RAND() * 3) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE) as Completion_Time
FROM temp_checkin_flag cf
CROSS JOIN temp_customer_data cd
JOIN temp_weight_trend wt ON cf.date = wt.date
WHERE (
    (cf.is_miss = 0) OR
    (cf.is_miss = 1 AND ((cd.Activity_Name = '太极' AND cf.date % 2 = 1) OR (cd.Activity_Name = '跑步' AND cf.date % 2 = 0)))
);

-- 第四部分：生成饮食记录
-- 创建临时表存储饮食模板
DROP TEMPORARY TABLE IF EXISTS temp_meal_templates;
CREATE TEMPORARY TABLE temp_meal_templates (
    meal_type_id INT,
    description VARCHAR(255),
    base_calories INT,
    day_type VARCHAR(10)
);

-- 插入饮食模板数据（适合中年人的饮食）
INSERT INTO temp_meal_templates VALUES
    -- 早餐模板（营养均衡）
    (1, '全麦面包+牛奶+水煮蛋', 380, 'workday'),
    (1, '燕麦粥+鸡蛋+水果', 350, 'workday'),
    (1, '包子+豆浆+鸡蛋', 400, 'workday'),
    (1, '小米粥+咸鸭蛋+油条', 420, 'workday'),
    (1, '牛角包+牛奶+水果', 430, 'workday'),
    (1, '三明治+牛奶+水果', 420, 'weekend'),
    (1, '肉包+豆浆+鸡蛋', 450, 'weekend'),
    (1, '煎饼果子+豆浆', 470, 'weekend'),
    (1, '全麦吐司+牛油果+鸡蛋', 390, 'weekend'),
    
    -- 午餐模板（注重营养均衡，适量）
    (2, '糙米饭+红烧肉+青菜', 550, 'workday'),
    (2, '米饭+清蒸鱼+时蔬', 500, 'workday'),
    (2, '米饭+炖牛肉+青菜', 580, 'workday'),
    (2, '面条+炒青菜+汤', 480, 'workday'),
    (2, '轻食沙拉+全麦面包', 420, 'workday'),
    (2, '三文鱼+藜麦+蔬菜', 500, 'workday'),
    (2, '牛肉面+小菜', 550, 'workday'),
    (2, '饺子+青菜+汤', 520, 'weekend'),
    (2, '米饭+红烧排骨+青菜', 600, 'weekend'),
    (2, '烤鸡腿+蔬菜+米饭', 630, 'weekend'),
    (2, '石锅拌饭+泡菜汤', 580, 'weekend'),
    
    -- 晚餐模板（适量，清淡）
    (3, '米饭+清炒时蔬+鱼汤', 400, 'workday'),
    (3, '面条+青菜+鸡蛋', 380, 'workday'),
    (3, '粥+青菜+豆腐', 350, 'workday'),
    (3, '馒头+炒青菜+汤', 420, 'workday'),
    (3, '水煮青菜+豆腐+米饭', 370, 'workday'),
    (3, '鸡胸肉沙拉+全麦面包', 390, 'workday'),
    (3, '米饭+红烧鱼+青菜', 480, 'weekend'),
    (3, '面条+炒肉+青菜', 500, 'weekend'),
    (3, '火锅（少量肉+多种蔬菜）', 550, 'weekend'),
    (3, '寿司+味增汤', 520, 'weekend');

-- 生成每日总热量，10-20%天数超标
DROP TEMPORARY TABLE IF EXISTS temp_daily_calories;
CREATE TEMPORARY TABLE temp_daily_calories AS
SELECT d.date,
       CASE WHEN ROW_NUMBER() OVER (ORDER BY d.date) IN (4, 10, 16, 23, 29) THEN FLOOR(2200 + RAND()*200) ELSE FLOOR(1600 + RAND()*400) END as total_calories,
       CASE WHEN ROW_NUMBER() OVER (ORDER BY d.date) IN (4, 10, 16, 23, 29) THEN 1 ELSE 0 END as is_over_calorie
FROM temp_dates d;

-- 标记未达标的5天（只记录一餐或两餐或热量超标），其余天全部达标
DROP TEMPORARY TABLE IF EXISTS temp_diet_flag;
CREATE TEMPORARY TABLE temp_diet_flag AS
SELECT d.date,
       CASE WHEN ROW_NUMBER() OVER (ORDER BY d.date) IN (4, 10, 16, 23, 29) THEN 1 ELSE 0 END as is_miss
FROM temp_dates d;

-- 达标天：三餐都记录且总热量≤目标；未达标天：只记录一餐或两餐或热量超标（但每天都有饮食打卡）
INSERT INTO Diet_Record (
    Customer_ID,
    meal_type_id,
    description,
    calories,
    record_time,
    created_at,
    updated_at
)
SELECT 
    c.ID as Customer_ID,
    t.meal_type_id,
    t.description,
    CASE t.meal_type_id
        WHEN 1 THEN FLOOR(t.total_calories * (0.25 + RAND()*0.05))
        WHEN 2 THEN FLOOR(t.total_calories * (0.37 + RAND()*0.03))
        WHEN 3 THEN t.total_calories - t.breakfast_cal - t.lunch_cal
    END as calories,
    CASE t.meal_type_id
        WHEN 1 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 7 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN 2 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 12 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN 3 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 18 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
    END as record_time,
    NOW() as created_at,
    NOW() as updated_at
FROM (
    SELECT d.date, mt.meal_type_id, mt.description, mt.base_calories, mt.day_type, dc.total_calories, dc.is_over_calorie, df.is_miss,
           FLOOR(dc.total_calories * (0.25 + RAND()*0.05)) as breakfast_cal,
           FLOOR(dc.total_calories * (0.37 + RAND()*0.03)) as lunch_cal,
           ROW_NUMBER() OVER (PARTITION BY d.date, mt.meal_type_id ORDER BY RAND()) as rn
    FROM temp_dates d
    JOIN temp_meal_templates mt ON (CASE WHEN WEEKDAY(d.date) < 5 THEN 'workday' ELSE 'weekend' END) = mt.day_type
    JOIN temp_daily_calories dc ON d.date = dc.date
    JOIN temp_diet_flag df ON d.date = df.date
) t
CROSS JOIN Customer c
WHERE c.Customer_Number = '410527197202235453'
  AND t.rn = 1
  AND (
    (t.is_miss = 0) -- 达标天，三餐都记录
    OR
    (t.is_miss = 1 AND (
        (t.meal_type_id = 1 AND RAND() < 0.5) -- 未达标天，随机只记录早餐
        OR (t.meal_type_id = 2 AND RAND() < 0.5) -- 或只记录午餐
        OR (t.meal_type_id = 3 AND RAND() < 0.5) -- 或只记录晚餐
        OR t.is_over_calorie = 1 -- 或热量超标
    ))
  );

-- 第五部分：生成体重记录
INSERT INTO Physical_Exam_Record (
    Customer_ID,
    exam_date,
    height,
    weight,
    bmi,
    bust,
    waist,
    hip,
    systolic_pressure,
    diastolic_pressure,
    create_time,
    update_time
)
SELECT 
    c.ID as Customer_ID,
    d.date as exam_date,
    172.0 as height,
    wt.weight as weight,
    ROUND(wt.weight / POWER(172.0/100, 2), 1) as bmi,
    ROUND(98.0 - (DATEDIFF(d.date, '2025-04-20') * 0.1), 1) as bust,
    ROUND(85.0 - (DATEDIFF(d.date, '2025-04-20') * 0.1), 1) as waist,
    ROUND(96.0 - (DATEDIFF(d.date, '2025-04-20') * 0.05), 1) as hip,
    ROUND(128 - RAND() * 4) as systolic_pressure,
    ROUND(82 - RAND() * 3) as diastolic_pressure,
    d.date as create_time,
    d.date as update_time
FROM temp_dates d
JOIN temp_weight_trend wt ON d.date = wt.date
CROSS JOIN Customer c
WHERE c.Customer_Number = '410527197202235453'
AND (
    d.date IN ('2025-05-19', '2025-05-12', '2025-05-05', '2025-04-28')
    OR RAND() < CASE 
        WHEN WEEKDAY(d.date) < 5 THEN 0.85
        ELSE 0.75
    END
);

-- 清理所有临时表
DROP TEMPORARY TABLE IF EXISTS temp_dates;
DROP TEMPORARY TABLE IF EXISTS temp_customer_data;
DROP TEMPORARY TABLE IF EXISTS temp_meal_templates;

-- 验证数据填充结果
SELECT 'Checkin_Goal' as table_name, COUNT(*) as record_count,
    SUM(CASE WHEN ct.Name = '走路' THEN 1 ELSE 0 END) as walking_goals,
    SUM(CASE WHEN ct.Name = '快走' THEN 1 ELSE 0 END) as fast_walking_goals,
    SUM(CASE WHEN ct.Name = '饮食' THEN 1 ELSE 0 END) as diet_goals,
    NULL as date
FROM Checkin_Goal cg
JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
JOIN Customer c ON cg.Customer_ID = c.ID
WHERE c.Customer_Number = '410527197202235453'
UNION ALL
SELECT 'Checkin_Record', COUNT(*),
    SUM(CASE WHEN ct.Name = '走路' THEN 1 ELSE 0 END),
    SUM(CASE WHEN ct.Name = '快走' THEN 1 ELSE 0 END),
    0,
    NULL
FROM Checkin_Record cr
JOIN Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
JOIN Customer c ON cr.Customer_ID = c.ID
WHERE c.Customer_Number = '410527197202235453'
UNION ALL
SELECT 'Diet_Record', COUNT(*), 0, 0, 0, NULL
FROM Diet_Record dr
JOIN Customer c ON dr.Customer_ID = c.ID
WHERE c.Customer_Number = '410527197202235453';

-- 检查每日热量摄入情况
SELECT 'Daily Calorie Check' as table_name, 
    COUNT(*) as record_count,
    0 as walking_goals, 
    0 as fast_walking_goals,
    SUM(dr.calories) as total_calories,
    DATE(dr.record_time) as date
FROM Diet_Record dr
JOIN Customer c ON dr.Customer_ID = c.ID
WHERE c.Customer_Number = '410527197202235453'
GROUP BY DATE(dr.record_time)
ORDER BY DATE(dr.record_time); 
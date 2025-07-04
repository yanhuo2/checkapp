-- 用户6数据填充脚本 - 龚伟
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
       SUM(CASE WHEN Name = '跑步' THEN 1 ELSE 0 END) as has_running,
       SUM(CASE WHEN Name = '饮食' THEN 1 ELSE 0 END) as has_diet
FROM Checkin_Type;

-- 更新用户初始体检记录
UPDATE Physical_Exam_Record 
SET height = 175.0,
    weight = 88.0,
    bmi = ROUND(88.0 / POWER(175.0/100, 2), 1),
    bust = 95.0,
    waist = 82.0,
    hip = 98.0,
    systolic_pressure = 120,
    diastolic_pressure = 78,
    update_time = '2025-04-20 08:55:50'
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420704199007245776'
)
AND exam_date = '2025-04-20';

-- 插入体重目标（BMI=22，身高175cm，目标体重67.4kg，目标日期2025-11-20）
INSERT INTO Weight_Target (
    Customer_ID,
    target_weight,
    target_date,
    created_at,
    updated_at
)
SELECT 
    ID as Customer_ID,
    67.4 as target_weight,
    '2025-11-20' as target_date,
    '2025-04-20 08:55:50' as created_at,
    '2025-04-20 08:55:50' as updated_at
FROM Customer 
WHERE Customer_Number = '420704199007245776'
ON DUPLICATE KEY UPDATE
    target_weight = 67.4,
    target_date = '2025-11-20',
    updated_at = '2025-04-20 08:55:50';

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
    0 as smoking_status,      -- 不吸烟
    1 as drinking_status,     -- 偶尔饮酒
    3 as exercise_frequency,  -- 经常运动
    60 as exercise_duration,  -- 运动时间较长
    1 as sleep_quality,      -- 睡眠质量好
    7.5 as sleep_duration,   -- 睡眠时间充足
    '喜欢健身，注重营养摄入' as diet_habit,
    1 as psychological_status, -- 心理状态良好
    2 as stress_level,        -- 工作压力适中
    '2025-04-20 08:55:50' as update_time
FROM Customer 
WHERE Customer_Number = '420704199007245776'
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
    WHERE Customer_Number = '420704199007245776'
);

-- 检查Checkin_Type表中是否存在所需的打卡类型
SELECT 'CHECKING_TYPES' as operation, 
       COUNT(*) as total_types,
       SUM(CASE WHEN Name = '走路' THEN 1 ELSE 0 END) as walking_type_exists,
       SUM(CASE WHEN Name = '快走' THEN 1 ELSE 0 END) as fast_walking_type_exists,
       SUM(CASE WHEN Name = '饮食' THEN 1 ELSE 0 END) as diet_type_exists
FROM Checkin_Type;

-- 检查Checkin_Unit表中是否存在所需的单位
SELECT 'CHECKING_UNITS' as operation, 
       COUNT(*) as total_units,
       SUM(CASE WHEN Name = '步' THEN 1 ELSE 0 END) as steps_unit_exists,
       SUM(CASE WHEN Name = '分钟' THEN 1 ELSE 0 END) as minutes_unit_exists,
       SUM(CASE WHEN Name = '千卡' THEN 1 ELSE 0 END) as kcal_unit_exists
FROM Checkin_Unit;

-- 设置运动打卡目标（游泳和骑行）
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
        WHEN '游泳' THEN 30.00   -- 30分钟游泳
        WHEN '骑行' THEN 5.00    -- 5公里骑行
    END as Quantity,
    cu.ID as Unit_ID,
    1 as Interval_ID,
    '>=' as comparison_operator,
    1 as is_quantity_required
FROM Customer c
CROSS JOIN (
    SELECT ID, Name 
    FROM Checkin_Type 
    WHERE Name IN ('游泳', '骑行')
) ct
INNER JOIN (
    SELECT ID, Name 
    FROM Checkin_Unit 
    WHERE Name IN ('分钟', '公里')
) cu ON 
    (ct.Name = '游泳' AND cu.Name = '分钟') OR
    (ct.Name = '骑行' AND cu.Name = '公里')
WHERE c.Customer_Number = '420704199007245776';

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
WHERE c.Customer_Number = '420704199007245776';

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
    (ct.Name = '游泳' AND cu.Name = '分钟') OR
    (ct.Name = '骑行' AND cu.Name = '公里')
WHERE c.Customer_Number = '420704199007245776'
AND ct.Name IN ('游泳', '骑行');

-- 生成运动记录（30天，5天未达标，热量严格按公式计算，打卡时间随机分布，且每天至少有一项运动打卡）
DROP TEMPORARY TABLE IF EXISTS temp_weight_trend;
CREATE TEMPORARY TABLE temp_weight_trend AS
SELECT 
    d.date,
    ROUND(88.0 - (DATEDIFF(d.date, '2025-04-20') * (8.0/30)) + 
        CASE WHEN WEEKDAY(d.date) IN (5, 6) THEN (RAND() * 0.8)
             ELSE (RAND() * 0.4 - 0.2) END, 1) as weight
FROM temp_dates d;

DROP TEMPORARY TABLE IF EXISTS temp_checkin_flag;
CREATE TEMPORARY TABLE temp_checkin_flag AS
SELECT d.date,
       CASE WHEN ROW_NUMBER() OVER (ORDER BY d.date) IN (3, 8, 15, 22, 28) THEN 1 ELSE 0 END as is_miss
FROM temp_dates d;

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
        WHEN cf.is_miss = 0 AND cd.Activity_Name = '游泳' THEN 30.00
        WHEN cf.is_miss = 0 AND cd.Activity_Name = '骑行' THEN 5.00
        -- 未达标天：只完成游泳（30分钟），骑行不打卡
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '游泳' AND cf.date % 2 = 1 THEN 30.00
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '骑行' AND cf.date % 2 = 1 THEN NULL
        -- 未达标天：只完成骑行（5公里），游泳不打卡
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '游泳' AND cf.date % 2 = 0 THEN NULL
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '骑行' AND cf.date % 2 = 0 THEN 5.00
        ELSE NULL
    END as Quantity,
    CASE 
        WHEN cf.is_miss = 0 AND cd.Activity_Name = '游泳' THEN ROUND(5.0 * (30.0/60) * wt.weight * 1.05)
        WHEN cf.is_miss = 0 AND cd.Activity_Name = '骑行' THEN ROUND(5.0 * (5.0/10) * wt.weight * 1.05)
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '游泳' AND cf.date % 2 = 1 THEN ROUND(5.0 * (30.0/60) * wt.weight * 1.05)
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '骑行' AND cf.date % 2 = 1 THEN NULL
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '游泳' AND cf.date % 2 = 0 THEN NULL
        WHEN cf.is_miss = 1 AND cd.Activity_Name = '骑行' AND cf.date % 2 = 0 THEN ROUND(5.0 * (5.0/10) * wt.weight * 1.05)
        ELSE NULL
    END as calories,
    cd.Unit_ID,
    DATE_ADD(DATE_ADD(cf.date, INTERVAL 17 + FLOOR(RAND() * 3) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE) as Completion_Time
FROM temp_checkin_flag cf
CROSS JOIN temp_customer_data cd
JOIN temp_weight_trend wt ON cf.date = wt.date
WHERE (
    (cf.is_miss = 0) OR
    (cf.is_miss = 1 AND ((cd.Activity_Name = '游泳' AND cf.date % 2 = 1) OR (cd.Activity_Name = '骑行' AND cf.date % 2 = 0)))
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

-- 插入饮食模板数据（年轻人的健身饮食）
INSERT INTO temp_meal_templates VALUES
    -- 早餐模板（高蛋白，碳水适中）
    (1, '全麦面包+蛋白奶昔+香蕉', 450, 'workday'),
    (1, '燕麦+酸奶+蛋白粉+蓝莓', 420, 'workday'),
    (1, '鸡胸肉三明治+牛奶', 480, 'workday'),
    (1, '能量棒+蛋白奶昔+水果', 400, 'workday'),
    (1, '全麦吐司+牛油果+鸡蛋', 430, 'workday'),
    (1, '希腊酸奶+水果+坚果', 390, 'workday'),
    (1, '健身餐包+蛋白粉', 450, 'weekend'),
    (1, '蛋白松饼+蓝莓+酸奶', 480, 'weekend'),
    (1, '牛角包+鸡蛋+水果', 500, 'weekend'),
    (1, '三明治+鸡蛋+牛奶', 470, 'weekend'),
    
    -- 午餐模板（高蛋白，碳水充足）
    (2, '鸡胸肉+糙米饭+西兰花', 650, 'workday'),
    (2, '三文鱼+藜麦+牛油果', 600, 'workday'),
    (2, '牛肉+红薯+青菜', 680, 'workday'),
    (2, '健身餐盒-鸡胸肉套餐', 580, 'workday'),
    (2, '米饭+清蒸鱼+时蔬', 580, 'workday'),
    (2, '米饭+炖牛肉+青菜', 650, 'workday'),
    (2, '面条+炒青菜+蛋', 520, 'workday'),
    (2, '轻食沙拉+全麦面包', 420, 'workday'),
    (2, '健身餐厅-牛排套餐', 750, 'weekend'),
    (2, '健身餐厅-三文鱼套餐', 680, 'weekend'),
    (2, '石锅拌饭+泡菜汤', 700, 'weekend'),
    (2, '寿司套餐+味增汤', 750, 'weekend'),
    (2, '米饭+烤肉+蔬菜', 800, 'weekend'),
    
    -- 晚餐模板（高蛋白，低碳水）
    (3, '水煮鸡胸肉+沙拉', 450, 'workday'),
    (3, '金枪鱼+鸡蛋+蔬菜', 420, 'workday'),
    (3, '蒸鸡胸+西兰花+豆腐', 480, 'workday'),
    (3, '轻食沙拉+蛋白棒', 380, 'workday'),
    (3, '全麦面包+蔬菜沙拉+牛奶', 420, 'workday'),
    (3, '豆腐+鱼片+青菜', 380, 'workday'),
    (3, '鳕鱼+西兰花+藜麦', 450, 'workday'),
    (3, '烤鸡胸+牛油果沙拉', 520, 'weekend'),
    (3, '健身餐-鸡胸肉套餐', 550, 'weekend'),
    (3, '牛肉+土豆+蔬菜', 650, 'weekend'),
    (3, '三文鱼+芦笋+藜麦', 580, 'weekend'),
    
    -- 加餐模板
    (4, '蛋白奶昔', 150, 'workday'),
    (4, '能量棒+酸奶', 180, 'workday'),
    (4, '坚果+水果', 200, 'workday'),
    (4, '蛋白质棒', 120, 'workday'),
    (4, '水果+坚果', 180, 'workday'),
    (4, '蛋白粉+香蕉', 200, 'workday'),
    (4, '酸奶+蓝莓', 150, 'weekend'),
    (4, '蛋白质奶昔', 180, 'weekend'),
    (4, '能量棒+果汁', 200, 'weekend');

-- 生成饮食记录（30天，5天未达标，打卡时间随机分布，且每天至少有一餐饮食打卡）
DROP TEMPORARY TABLE IF EXISTS temp_daily_calories;
CREATE TEMPORARY TABLE temp_daily_calories AS
SELECT d.date,
       CASE WHEN ROW_NUMBER() OVER (ORDER BY d.date) IN (4, 10, 16, 23, 29) THEN FLOOR(2200 + RAND()*200) ELSE FLOOR(1600 + RAND()*400) END as total_calories,
       CASE WHEN ROW_NUMBER() OVER (ORDER BY d.date) IN (4, 10, 16, 23, 29) THEN 1 ELSE 0 END as is_over_calorie
FROM temp_dates d;

DROP TEMPORARY TABLE IF EXISTS temp_diet_flag;
CREATE TEMPORARY TABLE temp_diet_flag AS
SELECT d.date,
       CASE WHEN ROW_NUMBER() OVER (ORDER BY d.date) IN (4, 10, 16, 23, 29) THEN 1 ELSE 0 END as is_miss
FROM temp_dates d;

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
           ROW_NUMBER() OVER (PARTITION BY d.date, mt.meal_type_id ORDER BY RAND()) as rn,
           FLOOR(1 + RAND()*3) as must_meal
    FROM temp_dates d
    JOIN temp_meal_templates mt ON (CASE WHEN WEEKDAY(d.date) < 5 THEN 'workday' ELSE 'weekend' END) = mt.day_type
    JOIN temp_daily_calories dc ON d.date = dc.date
    JOIN temp_diet_flag df ON d.date = df.date
) t
CROSS JOIN Customer c
WHERE c.Customer_Number = '420704199007245776'
  AND t.rn = 1
  AND (
    (t.is_miss = 0)
    OR
    (t.is_miss = 1 AND (
        t.meal_type_id = t.must_meal
        OR (t.meal_type_id != t.must_meal AND RAND() < 0.5)
        OR t.is_over_calorie = 1
    ))
  )
  AND t.meal_type_id IN (1,2,3)
;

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
    175.0 as height,
    wt.weight as weight,
    ROUND(wt.weight / POWER(175.0/100, 2), 1) as bmi,
    ROUND(95.0 - (DATEDIFF(d.date, '2025-04-20') * 0.15), 1) as bust,
    ROUND(82.0 - (DATEDIFF(d.date, '2025-04-20') * 0.15), 1) as waist,
    ROUND(98.0 - (DATEDIFF(d.date, '2025-04-20') * 0.12), 1) as hip,
    ROUND(120 - RAND() * 3) as systolic_pressure,
    ROUND(78 - RAND() * 2) as diastolic_pressure,
    d.date as create_time,
    d.date as update_time
FROM temp_dates d
JOIN temp_weight_trend wt ON d.date = wt.date
CROSS JOIN Customer c
WHERE c.Customer_Number = '420704199007245776'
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
DROP TEMPORARY TABLE IF EXISTS temp_weight_trend;
DROP TEMPORARY TABLE IF EXISTS temp_checkin_flag;
DROP TEMPORARY TABLE IF EXISTS temp_daily_calories;
DROP TEMPORARY TABLE IF EXISTS temp_diet_flag;

-- 验证数据填充结果
SELECT 'Checkin_Goal' as table_name, COUNT(*) as record_count,
    SUM(CASE WHEN ct.Name = '走路' THEN 1 ELSE 0 END) as walking_goals,
    SUM(CASE WHEN ct.Name = '快走' THEN 1 ELSE 0 END) as fast_walking_goals,
    SUM(CASE WHEN ct.Name = '饮食' THEN 1 ELSE 0 END) as diet_goals,
    NULL as date
FROM Checkin_Goal cg
JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
JOIN Customer c ON cg.Customer_ID = c.ID
WHERE c.Customer_Number = '420704199007245776'
UNION ALL
SELECT 'Checkin_Record', COUNT(*),
    SUM(CASE WHEN ct.Name = '走路' THEN 1 ELSE 0 END),
    SUM(CASE WHEN ct.Name = '快走' THEN 1 ELSE 0 END),
    0,
    NULL
FROM Checkin_Record cr
JOIN Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
JOIN Customer c ON cr.Customer_ID = c.ID
WHERE c.Customer_Number = '420704199007245776'
UNION ALL
SELECT 'Diet_Record', COUNT(*), 0, 0, 0, NULL
FROM Diet_Record dr
JOIN Customer c ON dr.Customer_ID = c.ID
WHERE c.Customer_Number = '420704199007245776';

-- 检查每日热量摄入情况
SELECT 'Daily Calorie Check' as table_name, 
    COUNT(*) as record_count,
    0 as walking_goals, 
    0 as fast_walking_goals,
    SUM(dr.calories) as total_calories,
    DATE(dr.record_time) as date
FROM Diet_Record dr
JOIN Customer c ON dr.Customer_ID = c.ID
WHERE c.Customer_Number = '420704199007245776'
GROUP BY DATE(dr.record_time)
ORDER BY DATE(dr.record_time);

-- 检查每日热量收支情况（摄入减去消耗）
SELECT 
    'Daily Calorie Balance' as table_name,
    DATE(COALESCE(dr.record_time, cr.Completion_Time)) as date,
    SUM(COALESCE(dr.calories, 0)) as total_intake,
    SUM(COALESCE(cr.calories, 0)) as total_burned,
    SUM(COALESCE(dr.calories, 0)) - SUM(COALESCE(cr.calories, 0)) as net_calories,
    CASE WHEN SUM(COALESCE(dr.calories, 0)) - SUM(COALESCE(cr.calories, 0)) <= 2000 THEN '达标' ELSE '未达标' END as status
FROM Customer c
LEFT JOIN (
    SELECT Customer_ID, record_time, calories, DATE(record_time) as record_date 
    FROM Diet_Record
) dr ON c.ID = dr.Customer_ID
LEFT JOIN (
    SELECT Customer_ID, Completion_Time, calories, DATE(Completion_Time) as completion_date 
    FROM Checkin_Record
) cr ON c.ID = cr.Customer_ID AND dr.record_date = cr.completion_date
WHERE c.Customer_Number = '420704199007245776'
GROUP BY DATE(COALESCE(dr.record_time, cr.Completion_Time))
ORDER BY DATE(COALESCE(dr.record_time, cr.Completion_Time)); 
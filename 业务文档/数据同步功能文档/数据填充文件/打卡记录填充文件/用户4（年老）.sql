-- 用户4数据填充脚本 - 朱金海
-- 第一部分：基础信息设置

-- 预检查：确保数据库中存在所需的运动类型
SELECT 'PRECHECK' as check_point, 'Checkin_Type' as table_name, 
       COUNT(*) as total_types,
       SUM(CASE WHEN Name = '走路' THEN 1 ELSE 0 END) as has_walking,
       SUM(CASE WHEN Name = '快走' THEN 1 ELSE 0 END) as has_fast_walking,
       SUM(CASE WHEN Name = '饮食' THEN 1 ELSE 0 END) as has_diet
FROM Checkin_Type;

-- 更新用户初始体检记录
UPDATE Physical_Exam_Record 
SET height = 168.0,
    weight = 85.0,
    bmi = ROUND(85.0 / POWER(168.0/100, 2), 1),
    bust = 95.0,
    waist = 88.0,
    hip = 98.0,
    systolic_pressure = 135,
    diastolic_pressure = 85,
    update_time = '2025-06-01 08:28:45'
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '422121197107230826'
)
AND exam_date = '2025-06-01';

-- 插入体重目标
INSERT INTO Weight_Target (
    Customer_ID,
    target_weight,
    target_date,
    created_at,
    updated_at
)
SELECT 
    ID as Customer_ID,
    60.7 as target_weight,  -- BMI=21.5, height=168cm
    '2025-12-01' as target_date,
    '2025-06-01 08:28:45' as created_at,
    '2025-06-01 08:28:45' as updated_at
FROM Customer 
WHERE Customer_Number = '422121197107230826'
ON DUPLICATE KEY UPDATE
    target_weight = 60.7,
    target_date = '2025-12-01',
    updated_at = '2025-06-01 08:28:45';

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
    45 as exercise_duration,  -- 适度运动时长
    2 as sleep_quality,      -- 睡眠质量一般
    7.5 as sleep_duration,   -- 睡眠时间充足
    '清淡饮食，注意控制盐分' as diet_habit,
    2 as psychological_status, -- 心理状态良好
    1 as stress_level,        -- 压力较小
    '2025-06-01 08:28:45' as update_time
FROM Customer 
WHERE Customer_Number = '422121197107230826'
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
    WHERE Customer_Number = '422121197107230826'
);

-- 设置运动打卡目标（仅太极和走路）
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
        WHEN '走路' THEN 6000.00
        WHEN '太极' THEN 30.00
    END as Quantity,
    cu.ID as Unit_ID,
    1 as Interval_ID,
    '>=' as comparison_operator,
    1 as is_quantity_required
FROM Customer c
CROSS JOIN (
    SELECT ID, Name 
    FROM Checkin_Type 
    WHERE Name IN ('走路', '太极')
) ct
INNER JOIN (
    SELECT ID, Name 
    FROM Checkin_Unit 
    WHERE Name IN ('步', '分钟')
) cu ON 
    (ct.Name = '走路' AND cu.Name = '步') OR
    (ct.Name = '太极' AND cu.Name = '分钟')
WHERE c.Customer_Number = '422121197107230826';

-- 查看插入结果（调试用）
SELECT 'INITIAL_CHECK' as check_point, ct.Name as activity_type, cg.Quantity as target, cu.Name as unit
FROM Checkin_Goal cg
JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
JOIN Checkin_Unit cu ON cg.Unit_ID = cu.ID
JOIN Customer c ON cg.Customer_ID = c.ID
WHERE c.Customer_Number = '422121197107230826'
AND ct.Name IN ('走路', '太极', '饮食');

-- 设置饮食打卡目标（每日总热量≤2000千卡）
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
    SELECT ID FROM Checkin_Type WHERE Name = '饮食'
) ct
CROSS JOIN (
    SELECT ID FROM Checkin_Unit WHERE Name = '千卡'
) cu
WHERE c.Customer_Number = '422121197107230826';

-- 创建日期临时表并标记5天未达标/超标
DROP TEMPORARY TABLE IF EXISTS temp_dates;
CREATE TEMPORARY TABLE temp_dates (date DATE, is_undone TINYINT DEFAULT 0);
INSERT INTO temp_dates (date, is_undone)
SELECT
    d.date,
    CASE WHEN d.rn <= 5 THEN 1 ELSE 0 END as is_undone
FROM (
    SELECT
        date,
        ROW_NUMBER() OVER (ORDER BY RAND()) as rn
    FROM (
        WITH RECURSIVE dates AS (
            SELECT '2025-06-01' as date
            UNION ALL
            SELECT date + INTERVAL 1 DAY FROM dates WHERE date < '2025-07-01'
        )
        SELECT date FROM dates
    ) all_dates
) d;

-- 第三部分：生成运动记录
-- 创建临时表存储用户运动数据（仅太极和走路）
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
    CASE ct.Name
        WHEN '走路' THEN 2.5
        WHEN '太极' THEN 3.5
    END as Met_Value,
    cu.ID as Unit_ID
FROM Customer c
CROSS JOIN Checkin_Type ct
INNER JOIN Checkin_Unit cu ON 
    (ct.Name = '走路' AND cu.Name = '步') OR
    (ct.Name = '太极' AND cu.Name = '分钟')
WHERE c.Customer_Number = '422121197107230826'
AND ct.Name IN ('走路', '太极');

-- 生成运动记录（仅太极和走路，严格用MET公式，未达标天数5天，其余全部达标）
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
        WHEN d.is_undone = 1 THEN ROUND(goal.Quantity * 0.5, 2)
        ELSE goal.Quantity
    END as Quantity,
    CASE 
        WHEN d.is_undone = 1 AND cd.Activity_Name = '走路' THEN ROUND(2.5 * (goal.Quantity * 0.5 / 6000) * 70 * 1.05)
        WHEN d.is_undone = 1 AND cd.Activity_Name = '太极' THEN ROUND(3.5 * (goal.Quantity * 0.5 / 60) * 70 * 1.05)
        WHEN cd.Activity_Name = '走路' THEN ROUND(2.5 * (goal.Quantity / 6000) * 70 * 1.05)
        WHEN cd.Activity_Name = '太极' THEN ROUND(3.5 * (goal.Quantity / 60) * 70 * 1.05)
        ELSE NULL
    END as calories,
    cd.Unit_ID,
    CASE 
        WHEN cd.Activity_Name = '走路' THEN 
            DATE_ADD(DATE_ADD(d.date, INTERVAL 8 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN cd.Activity_Name = '太极' THEN 
            DATE_ADD(DATE_ADD(d.date, INTERVAL 9 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        ELSE NULL
    END as Completion_Time
FROM temp_dates d
CROSS JOIN temp_customer_data cd
JOIN (
    SELECT 
        ct.ID as Checkin_Type_ID,
        CASE ct.Name
            WHEN '走路' THEN 6000.00
            WHEN '太极' THEN 30.00
        END as Quantity
    FROM Checkin_Type ct
    WHERE ct.Name IN ('走路', '太极')
) goal ON cd.Checkin_Type_ID = goal.Checkin_Type_ID;

-- 检查运动记录插入情况
SELECT 'SPORT_RECORDS_CHECK' as check_point, 
       ct.Name as activity_type, 
       COUNT(*) as record_count,
       AVG(cr.calories) as avg_calories
FROM Checkin_Record cr
JOIN Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
JOIN Customer c ON cr.Customer_ID = c.ID
WHERE c.Customer_Number = '422121197107230826'
AND ct.Name IN ('走路', '太极')
GROUP BY ct.Name;

-- 第四部分：生成饮食记录
-- 创建临时表存储饮食模板
DROP TEMPORARY TABLE IF EXISTS temp_meal_templates;
CREATE TEMPORARY TABLE temp_meal_templates (
    meal_type_id INT,
    description VARCHAR(255),
    base_calories INT,
    day_type VARCHAR(10)
);

-- 插入饮食模板数据（适合老年人的饮食，丰富组合）
INSERT INTO temp_meal_templates VALUES
    -- 早餐模板（清淡营养）
    (1, '小米粥+鸡蛋+拌黄瓜', 320, 'workday'),
    (1, '燕麦粥+牛奶+全麦面包', 340, 'workday'),
    (1, '南瓜粥+花卷+豆浆', 330, 'workday'),
    (1, '玉米粥+蒸蛋+苹果', 310, 'workday'),
    (1, '馒头+豆腐脑+青菜', 300, 'workday'),
    (1, '全麦面包+低脂奶酪+番茄', 350, 'workday'),
    (1, '杂粮粥+煮花生+香蕉', 330, 'workday'),
    (1, '馒头+鸡蛋+粥', 330, 'weekend'),
    (1, '包子+豆浆+水果', 340, 'weekend'),
    (1, '燕麦粥+牛奶+全麦面包', 340, 'weekend'),
    (1, '小米粥+蒸蛋+苹果', 310, 'weekend'),
    (1, '南瓜粥+花卷+豆浆', 330, 'weekend'),
    -- 午餐模板（营养均衡，清淡少油）
    (2, '糙米饭+清蒸鱼+炒菠菜', 420, 'workday'),
    (2, '杂粮饭+炖豆腐+西兰花', 400, 'workday'),
    (2, '小米饭+蒸鸡胸肉+胡萝卜', 410, 'workday'),
    (2, '玉米饭+番茄炒蛋+炒油麦菜', 430, 'workday'),
    (2, '杂粮饭+清炖牛腩+青菜', 450, 'workday'),
    (2, '红薯饭+蒸南瓜+炒蘑菇', 420, 'workday'),
    (2, '杂粮饭+炖排骨+冬瓜汤', 480, 'workday'),
    (2, '阳春面+青菜+汤', 400, 'weekend'),
    (2, '蒸饺+青菜+汤', 450, 'weekend'),
    (2, '糙米饭+清炒青菜+蒸鱼', 450, 'weekend'),
    (2, '燕麦饭+炖排骨+青菜', 500, 'weekend'),
    (2, '糙米饭+清蒸鸡肉+汤', 480, 'weekend'),
    (2, '杂粮饭+清炒时蔬+豆腐', 420, 'weekend'),
    -- 晚餐模板（清淡为主）
    (3, '小米粥+凉拌苦瓜+蒸南瓜', 280, 'workday'),
    (3, '杂粮粥+炒青菜+豆腐', 300, 'workday'),
    (3, '玉米粥+拌海带丝+蒸蛋', 310, 'workday'),
    (3, '红薯粥+炒西葫芦+煮虾仁', 320, 'workday'),
    (3, '杂粮粥+拌菠菜+蒸茄子', 290, 'workday'),
    (3, '南瓜粥+炒豆苗+炖蛋', 300, 'workday'),
    (3, '白粥+咸鸭蛋+青菜', 350, 'weekend'),
    (3, '面条+青菜+汤', 380, 'weekend'),
    (3, '小米粥+清炒青菜', 300, 'weekend'),
    (3, '杂粮粥+凉拌黄瓜', 280, 'weekend'),
    (3, '燕麦粥+水煮蛋+青菜', 320, 'weekend'),
    (3, '素菜汤+馒头', 300, 'weekend');

-- 生成每日总热量，5天超标，其余全部达标
DROP TEMPORARY TABLE IF EXISTS temp_daily_calories;
CREATE TEMPORARY TABLE temp_daily_calories AS
SELECT d.date,
       CASE WHEN d.is_undone = 1 THEN FLOOR(2100 + RAND()*400) ELSE FLOOR(1600 + RAND()*400) END as total_calories,
       CASE WHEN d.is_undone = 1 THEN 1 ELSE 0 END as is_over_calorie
FROM temp_dates d;

-- 生成饮食记录，按每日总热量分配到三餐，打卡时间为小时+随机分钟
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
        WHEN 1 THEN FLOOR(t.total_calories * (0.27 + RAND()*0.03))
        WHEN 2 THEN FLOOR(t.total_calories * (0.38 + RAND()*0.02))
        WHEN 3 THEN t.total_calories - t.breakfast_cal - t.lunch_cal
    END as calories,
    CASE t.meal_type_id
        WHEN 1 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 6 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN 2 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 11 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN 3 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 17 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
    END as record_time,
    NOW() as created_at,
    NOW() as updated_at
FROM (
    SELECT d.date, mt.meal_type_id, mt.description, mt.base_calories, mt.day_type, dc.total_calories, dc.is_over_calorie,
           FLOOR(dc.total_calories * (0.27 + RAND()*0.03)) as breakfast_cal,
           FLOOR(dc.total_calories * (0.38 + RAND()*0.02)) as lunch_cal,
           ROW_NUMBER() OVER (PARTITION BY d.date, mt.meal_type_id ORDER BY RAND()) as rn
    FROM temp_dates d
    JOIN temp_meal_templates mt ON (CASE WHEN WEEKDAY(d.date) < 5 THEN 'workday' ELSE 'weekend' END) = mt.day_type
    JOIN temp_daily_calories dc ON d.date = dc.date
) t
CROSS JOIN Customer c
WHERE c.Customer_Number = '422121197107230826'
  AND t.rn = 1
  AND RAND() < CASE 
    WHEN t.meal_type_id = 1 THEN 0.98
    WHEN t.meal_type_id = 2 THEN 0.95
    WHEN t.meal_type_id = 3 THEN 0.90
END;

-- 清理每日热量临时表
DROP TEMPORARY TABLE IF EXISTS temp_daily_calories;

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
    168.0 as height,
    ROUND(85.0 - (DATEDIFF(d.date, '2025-06-01') * (8.0/30)) + 
    CASE 
        WHEN WEEKDAY(d.date) IN (5, 6) THEN (RAND() * 0.6 - 0.2)  -- 周末波动大
        ELSE (RAND() * 0.3 - 0.1)  -- 工作日波动小
    END, 1) as weight,
    ROUND(
        ROUND(85.0 - (DATEDIFF(d.date, '2025-06-01') * (8.0/30)) + 
        CASE 
            WHEN WEEKDAY(d.date) IN (5, 6) THEN (RAND() * 0.6 - 0.2)
            ELSE (RAND() * 0.3 - 0.1)
        END, 1) / POWER(168.0/100, 2),
        1
    ) as bmi,  -- 正确计算BMI = 体重(kg) / (身高(m)^2)
    ROUND(95.0 - (DATEDIFF(d.date, '2025-06-01') * 0.2), 1) as bust,
    ROUND(88.0 - (DATEDIFF(d.date, '2025-06-01') * 0.2), 1) as waist,
    ROUND(98.0 - (DATEDIFF(d.date, '2025-06-01') * 0.1), 1) as hip,
    ROUND(135 - RAND() * 5) as systolic_pressure,   -- 血压有小幅波动
    ROUND(85 - RAND() * 3) as diastolic_pressure,
    d.date as create_time,
    d.date as update_time
FROM temp_dates d
CROSS JOIN Customer c
WHERE c.Customer_Number = '422121197107230826'
AND (
    d.date IN ('2025-05-19', '2025-05-12', '2025-05-05', '2025-04-28')  -- 特定日期必定记录
    OR RAND() < CASE 
        WHEN WEEKDAY(d.date) < 5 THEN 0.85  -- 工作日记录率85%
        ELSE 0.75  -- 周末记录率75%
    END
);

-- 清理所有临时表
DROP TEMPORARY TABLE IF EXISTS temp_dates;
DROP TEMPORARY TABLE IF EXISTS temp_customer_data;
DROP TEMPORARY TABLE IF EXISTS temp_meal_templates;

-- 验证数据填充结果
SELECT 'Checkin_Goal' as table_name, COUNT(*) as record_count
FROM Checkin_Goal 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '422121197107230826')
UNION ALL
SELECT 'Checkin_Record', COUNT(*)
FROM Checkin_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '422121197107230826')
UNION ALL
SELECT 'Diet_Record', COUNT(*)
FROM Diet_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '422121197107230826')
UNION ALL
SELECT 'Physical_Exam_Record', COUNT(*)
FROM Physical_Exam_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '422121197107230826');

-- 额外验证和调试信息
-- 检查所有表格的数据插入情况（脚本末尾添加）
SELECT 'FINAL_VERIFICATION' as check_point, 'Checkin_Goal' as table_name, COUNT(*) as record_count,
    SUM(CASE WHEN ct.Name = '走路' THEN 1 ELSE 0 END) as walking_goals,
    SUM(CASE WHEN ct.Name = '太极' THEN 1 ELSE 0 END) as tai_chi_goals,
    SUM(CASE WHEN ct.Name = '饮食' THEN 1 ELSE 0 END) as diet_goals
FROM Checkin_Goal cg
JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
JOIN Customer c ON cg.Customer_ID = c.ID
WHERE c.Customer_Number = '422121197107230826'
UNION ALL
SELECT 'FINAL_VERIFICATION', 'Checkin_Record', COUNT(*),
    SUM(CASE WHEN ct.Name = '走路' THEN 1 ELSE 0 END),
    SUM(CASE WHEN ct.Name = '太极' THEN 1 ELSE 0 END),
    0
FROM Checkin_Record cr
JOIN Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
JOIN Customer c ON cr.Customer_ID = c.ID
WHERE c.Customer_Number = '422121197107230826'
UNION ALL
SELECT 'FINAL_VERIFICATION', 'Diet_Record', COUNT(*), 0, 0, 0
FROM Diet_Record dr
JOIN Customer c ON dr.Customer_ID = c.ID
WHERE c.Customer_Number = '422121197107230826'
UNION ALL
SELECT 'FINAL_VERIFICATION', 'Physical_Exam_Record', COUNT(*), 0, 0, 0
FROM Physical_Exam_Record per
JOIN Customer c ON per.Customer_ID = c.ID
WHERE c.Customer_Number = '422121197107230826'
AND per.exam_date >= '2025-06-01';

-- 验证每日饮食摄入热量是否符合目标要求（≤2000千卡）
SELECT 'DAILY_CALORIE_CHECK' as check_point, 
    DATE(dr.record_time) as date,
    SUM(dr.calories) as total_daily_calories,
    CASE WHEN SUM(dr.calories) <= 2000 THEN 'Compliant' ELSE 'Exceeds Target' END as calorie_status
FROM Diet_Record dr
JOIN Customer c ON dr.Customer_ID = c.ID
WHERE c.Customer_Number = '422121197107230826'
GROUP BY DATE(dr.record_time)
ORDER BY DATE(dr.record_time); 
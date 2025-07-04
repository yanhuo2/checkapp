-- 完整数据填充脚本

-- 第一部分：基础信息设置
-- 更新用户的身高体重基础信息（调整为BMI偏高）
UPDATE Physical_Exam_Record 
SET height = 170.0,
    weight = 90.0,  -- 体重90kg，BMI超重
    bmi = 31.1,    -- BMI > 28
    bust = 100.0,
    waist = 95.0,
    hip = 105.0,
    systolic_pressure = 120,
    diastolic_pressure = 80,
    update_time = '2025-04-20 08:00:00'
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420106200309164029'
);

-- 插入体重目标（BMI正常体重，目标日期2025-12-01）
INSERT INTO Weight_Target (
    Customer_ID,
    target_weight,
    target_date,
    created_at,
    updated_at
)
SELECT 
    ID as Customer_ID,
    63.6 as target_weight,  -- BMI=22，身高170cm
    '2025-12-01' as target_date,
    '2025-04-20 08:00:00' as created_at,
    '2025-04-20 08:00:00' as updated_at
FROM Customer
WHERE Customer_Number = '420106200309164029';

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
    0 as smoking_status,
    0 as drinking_status,
    2 as exercise_frequency,
    30 as exercise_duration,
    2 as sleep_quality,
    7.0 as sleep_duration,
    '三餐不规律，喜欢甜食' as diet_habit,
    1 as psychological_status,
    2 as stress_level,
    '2025-04-20 08:00:00' as update_time
FROM Customer
WHERE Customer_Number = '420106200309164029'
ON DUPLICATE KEY UPDATE
    smoking_status = VALUES(smoking_status),
    drinking_status = VALUES(drinking_status),
    exercise_frequency = VALUES(exercise_frequency),
    exercise_duration = VALUES(exercise_duration),
    sleep_quality = VALUES(sleep_quality),
    sleep_duration = VALUES(sleep_duration),
    diet_habit = VALUES(diet_habit),
    psychological_status = VALUES(psychological_status),
    stress_level = VALUES(stress_level),
    update_time = VALUES(update_time);

-- 第二部分：设置打卡目标
-- 删除现有的打卡目标（避免重复）
DELETE FROM Checkin_Goal 
WHERE Customer_ID = (
    SELECT ID FROM Customer 
    WHERE Customer_Number = '420106200309164029'
);

-- 设置运动打卡目标（仅跑步和快走）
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
    CASE ct.Name
        WHEN '跑步' THEN 3.00
        WHEN '快走' THEN 6000.00
    END,
    cu.ID,
    1,
    '>=',
    1
FROM Customer c
CROSS JOIN (
    SELECT ID, Name 
    FROM Checkin_Type 
    WHERE Name IN ('跑步', '快走')
) ct
INNER JOIN (
    SELECT ID, Name 
    FROM Checkin_Unit 
    WHERE Name IN ('公里', '步')
) cu ON 
    (ct.Name = '跑步' AND cu.Name = '公里') OR
    (ct.Name = '快走' AND cu.Name = '步')
WHERE c.Customer_Number = '420106200309164029';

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
    2000.00,  -- 每日总热量目标2000千卡
    cu.ID,
    1,        -- 每天
    '<=',     -- 小于等于
    1         -- 数量必填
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
WHERE c.Customer_Number = '420106200309164029';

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
    (ct.Name = '跑步' AND cu.Name = '公里') OR
    (ct.Name = '快走' AND cu.Name = '步')
WHERE c.Customer_Number = '420106200309164029'
AND ct.Name IN ('跑步', '快走');

-- 生成运动记录（只插入运动量大于0的记录，热量严格与运动量区间挂钩，偶尔缺卡）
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
    -- 运动量
    CASE 
        WHEN cd.Activity_Name = '跑步' THEN
            CASE 
                WHEN rand_day < 0.13 THEN ROUND(goal.Quantity * (0.5 + RAND() * 0.2),2)
                ELSE ROUND(goal.Quantity * (1.0 + RAND() * 0.2),2)
            END
        WHEN cd.Activity_Name = '快走' THEN
            CASE 
                WHEN rand_day < 0.13 THEN ROUND(goal.Quantity * (0.5 + RAND() * 0.2))
                ELSE ROUND(goal.Quantity * (1.0 + RAND() * 0.2))
            END
        ELSE NULL
    END as Quantity,
    -- 热量分配严格与运动量区间挂钩
    CASE 
        WHEN cd.Activity_Name = '跑步' THEN
            CASE 
                WHEN (
                    CASE 
                        WHEN rand_day < 0.13 THEN ROUND(goal.Quantity * (0.5 + RAND() * 0.2),2)
                        ELSE ROUND(goal.Quantity * (1.0 + RAND() * 0.2),2)
                    END
                ) <= 3 THEN ROUND(300 + RAND() * 100)
                ELSE ROUND(400 + RAND() * 200)
            END
        WHEN cd.Activity_Name = '快走' THEN
            CASE 
                WHEN (
                    CASE 
                        WHEN rand_day < 0.13 THEN ROUND(goal.Quantity * (0.5 + RAND() * 0.2))
                        ELSE ROUND(goal.Quantity * (1.0 + RAND() * 0.2))
                    END
                ) <= 6000 THEN ROUND(150 + RAND() * 100)
                WHEN (
                    CASE 
                        WHEN rand_day < 0.13 THEN ROUND(goal.Quantity * (0.5 + RAND() * 0.2))
                        ELSE ROUND(goal.Quantity * (1.0 + RAND() * 0.2))
                    END
                ) <= 10000 THEN ROUND(250 + RAND() * 150)
                ELSE ROUND(400 + RAND() * 200)
            END
        ELSE NULL
    END as calories,
    cd.Unit_ID,
    -- 运动打卡 Completion_Time 随机小时+随机分钟
    CASE 
        WHEN cd.Activity_Name = '跑步' THEN 
            DATE_ADD(DATE_ADD(d.date, INTERVAL 17 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN cd.Activity_Name = '快走' THEN 
            DATE_ADD(DATE_ADD(d.date, INTERVAL 18 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        ELSE NULL
    END as Completion_Time
FROM (
    SELECT date, RAND() as rand_day FROM temp_dates
) d
CROSS JOIN temp_customer_data cd
JOIN (
    SELECT 
        ct.ID as Checkin_Type_ID,
        CASE ct.Name
            WHEN '跑步' THEN 3.00
            WHEN '快走' THEN 6000.00
        END as Quantity
    FROM Checkin_Type ct
    WHERE ct.Name IN ('跑步', '快走')
) goal ON cd.Checkin_Type_ID = goal.Checkin_Type_ID
WHERE
    -- 只插入运动量大于0的记录，偶尔缺卡
    (
        (cd.Activity_Name = '跑步' AND (
            CASE 
                WHEN rand_day < 0.13 THEN ROUND(goal.Quantity * (0.5 + RAND() * 0.2),2)
                ELSE ROUND(goal.Quantity * (1.0 + RAND() * 0.2),2)
            END
        ) > 0)
        OR
        (cd.Activity_Name = '快走' AND (
            CASE 
                WHEN rand_day < 0.13 THEN ROUND(goal.Quantity * (0.5 + RAND() * 0.2))
                ELSE ROUND(goal.Quantity * (1.0 + RAND() * 0.2))
            END
        ) > 0)
    );

-- 生成每日总热量，10-20%天数超标
DROP TEMPORARY TABLE IF EXISTS temp_daily_calories;
CREATE TEMPORARY TABLE temp_daily_calories AS
SELECT d.date,
       CASE WHEN RAND() < 0.15 THEN FLOOR(2100 + RAND()*400) ELSE FLOOR(1600 + RAND()*400) END as total_calories,
       CASE WHEN RAND() < 0.15 THEN 1 ELSE 0 END as is_over_calorie
FROM temp_dates d;

-- 创建饮食模板（BMI偏高，喜欢甜食，三餐不规律）
DROP TEMPORARY TABLE IF EXISTS temp_meal_templates;
CREATE TEMPORARY TABLE temp_meal_templates (
    meal_type_id INT,
    description VARCHAR(255),
    base_calories INT,
    day_type VARCHAR(10)
);

INSERT INTO temp_meal_templates VALUES
    -- 早餐模板
    (1, '牛奶+全麦面包+水煮蛋', 280, 'workday'),
    (1, '燕麦片+酸奶+香蕉', 300, 'workday'),
    (1, '奶茶+面包+水果', 350, 'workday'),
    (1, '蛋挞+牛奶', 320, 'workday'),
    (1, '煎饼果子+豆浆', 350, 'workday'),
    (1, '全麦吐司+花生酱+牛奶', 330, 'workday'),
    (1, '水果沙拉+坚果+酸奶', 290, 'weekend'),
    (1, '蒸蛋+蔬菜+豆浆', 270, 'weekend'),
    (1, '牛角包+牛奶+水果', 350, 'weekend'),
    (1, '杂粮粥+鸡蛋+小菜', 280, 'weekend'),
    (1, '全麦松饼+酸奶+水果', 320, 'weekend'),
    -- 午餐模板
    (2, '米饭+鸡胸肉+蔬菜', 500, 'workday'),
    (2, '米饭+红烧肉+青菜', 600, 'workday'),
    (2, '意面+蔬菜沙拉', 550, 'workday'),
    (2, '三文鱼+牛油果+蔬菜', 480, 'workday'),
    (2, '牛肉面+小菜', 550, 'workday'),
    (2, '汉堡+薯条+可乐', 800, 'workday'),
    (2, '寿司+味增汤', 600, 'weekend'),
    (2, '烤鸡腿+蔬菜+米饭', 700, 'weekend'),
    (2, '石锅拌饭+泡菜汤', 650, 'weekend'),
    (2, '牛排+蔬菜+土豆泥', 900, 'weekend'),
    (2, '意面+蔬菜沙拉', 700, 'weekend'),
    -- 晚餐模板
    (3, '小米粥+青菜+煎蛋', 350, 'workday'),
    (3, '全麦面包+蔬菜沙拉+牛奶', 320, 'workday'),
    (3, '水果沙拉+酸奶', 300, 'workday'),
    (3, '水煮青菜+豆腐+米饭', 350, 'workday'),
    (3, '蛋糕+牛奶', 400, 'workday'),
    (3, '寿司套餐', 600, 'workday'),
    (3, '火锅+蔬菜', 800, 'workday'),
    (3, '生鱼片套餐（限量米饭）', 1000, 'weekend'),
    (3, '韩式烤肉（选用牛里脊）', 1200, 'weekend'),
    (3, '烤肉套餐', 1200, 'weekend'),
    (3, '蔬菜炖牛肉+米饭', 700, 'weekend'),
    (3, '番茄鸡蛋面+蔬菜', 500, 'weekend'),
    -- 加餐模板
    (4, '水果拼盘', 150, 'workday'),
    (4, '奶茶+蛋糕', 350, 'workday'),
    (4, '坚果+牛奶', 200, 'workday'),
    (4, '酸奶+全麦饼干', 180, 'workday'),
    (4, '能量棒+酸奶', 200, 'workday'),
    (4, '蔬菜棒+酸奶', 120, 'workday'),
    (4, '低脂酸奶+水果', 160, 'workday'),
    (4, '水果沙拉', 120, 'weekend'),
    (4, '酸奶+坚果', 180, 'weekend'),
    (4, '全麦面包+牛奶', 200, 'weekend'),
    (4, '能量棒+水果', 180, 'weekend'),
    (4, '蛋白棒+酸奶', 160, 'weekend');

-- 生成每日饮食记录，按每日总热量分配到三餐和加餐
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
    -- 按三餐分配热量，早餐20-25%，午餐35-40%，晚餐25-30%，加餐剩余
    CASE t.meal_type_id
        WHEN 1 THEN FLOOR(t.total_calories * (0.22 + RAND()*0.03))
        WHEN 2 THEN FLOOR(t.total_calories * (0.37 + RAND()*0.03))
        WHEN 3 THEN FLOOR(t.total_calories * (0.27 + RAND()*0.03))
        WHEN 4 THEN t.total_calories - t.breakfast_cal - t.lunch_cal - t.dinner_cal
    END as calories,
    -- 饮食打卡 record_time 随机小时+随机分钟
    CASE t.meal_type_id
        WHEN 1 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 7 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN 2 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 12 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN 3 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 18 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN 4 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 15 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
    END as record_time,
    NOW() as created_at,
    NOW() as updated_at
FROM (
    SELECT d.date, mt.meal_type_id, mt.description, mt.base_calories, mt.day_type, dc.total_calories, dc.is_over_calorie,
           -- 先分配早餐、午餐、晚餐热量，加餐用总热量减去前三餐
           FLOOR(dc.total_calories * (0.22 + RAND()*0.03)) as breakfast_cal,
           FLOOR(dc.total_calories * (0.37 + RAND()*0.03)) as lunch_cal,
           FLOOR(dc.total_calories * (0.27 + RAND()*0.03)) as dinner_cal,
           ROW_NUMBER() OVER (PARTITION BY d.date, mt.meal_type_id ORDER BY RAND()) as rn
    FROM temp_dates d
    JOIN temp_meal_templates mt ON (CASE WHEN WEEKDAY(d.date) < 5 THEN 'workday' ELSE 'weekend' END) = mt.day_type
    JOIN temp_daily_calories dc ON d.date = dc.date
) t
CROSS JOIN Customer c
WHERE c.Customer_Number = '420106200309164029'
  AND t.rn = 1
  AND RAND() < CASE 
    WHEN t.meal_type_id = 1 THEN 0.95  -- 早餐记录率95%
    WHEN t.meal_type_id = 2 THEN 0.95  -- 午餐记录率95%
    WHEN t.meal_type_id = 3 THEN 0.95  -- 晚餐记录率95%
    WHEN t.meal_type_id = 4 THEN 0.60  -- 加餐记录率60%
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
    170.0 as height,
    ROUND(90.0 - (DATEDIFF(d.date, '2025-04-20') * (7/30)) + 
    CASE 
        WHEN WEEKDAY(d.date) IN (5, 6) THEN (RAND() * 0.8)
        ELSE (RAND() * 0.4 - 0.2)
    END, 1) as weight,
    ROUND((90.0 - (DATEDIFF(d.date, '2025-04-20') * (7/30))) / (1.7 * 1.7), 1) as bmi,
    ROUND(100.0 - (DATEDIFF(d.date, '2025-04-20') * (5/30)), 1) as bust,
    ROUND(95.0 - (DATEDIFF(d.date, '2025-04-20') * (4/30)), 1) as waist,
    ROUND(105.0 - (DATEDIFF(d.date, '2025-04-20') * (3/30)), 1) as hip,
    120 as systolic_pressure,
    80 as diastolic_pressure,
    d.date as create_time,
    d.date as update_time
FROM temp_dates d
CROSS JOIN Customer c
WHERE c.Customer_Number = '420106200309164029'
AND (
    (WEEKDAY(d.date) < 5 AND RAND() < 0.8) OR
    (WEEKDAY(d.date) >= 5 AND RAND() < 0.7)
);

-- 清理最后的临时表
DROP TEMPORARY TABLE IF EXISTS temp_dates; 


-- 用户2数据填充脚本 - 刘莎琪
-- 第一部分：基础信息设置

-- 更新用户初始体检记录
UPDATE Physical_Exam_Record 
SET height = 163.0,
    weight = 85.0,
    bmi = ROUND(85.0 / POWER(163.0/100, 2), 1),
    bust = 98.0,
    waist = 88.0,
    hip = 108.0,
    systolic_pressure = 120,
    diastolic_pressure = 78,
    update_time = '2025-04-20 10:18:42'
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '650105200104292226'
)
AND exam_date = '2025-04-20';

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
    58.5 as target_weight,
    '2025-12-01' as target_date,
    '2025-04-20 10:18:42' as created_at,
    '2025-04-20 10:18:42' as updated_at
FROM Customer 
WHERE Customer_Number = '650105200104292226'
ON DUPLICATE KEY UPDATE
    target_weight = 58.5,
    target_date = '2025-12-01',
    updated_at = '2025-04-20 10:18:42';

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
    0 as smoking_status,
    0 as drinking_status,
    2 as exercise_frequency,
    45 as exercise_duration,
    2 as sleep_quality,
    7.5 as sleep_duration,
    '均衡饮食，注重营养' as diet_habit,
    2 as psychological_status,
    2 as stress_level,
    '2025-04-20 10:18:42' as update_time
FROM Customer 
WHERE Customer_Number = '650105200104292226'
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
    WHERE Customer_Number = '650105200104292226'
);

-- 设置运动打卡目标（仅游泳和瑜伽）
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
        WHEN '游泳' THEN 0.5
        WHEN '瑜伽' THEN 45.0
    END as Quantity,
    cu.ID as Unit_ID,
    1 as Interval_ID,
    '>=' as comparison_operator,
    1 as is_quantity_required
FROM Customer c
CROSS JOIN (
    SELECT ID, Name 
    FROM Checkin_Type 
    WHERE Name IN ('游泳', '瑜伽')
) ct
INNER JOIN (
    SELECT ID, Name 
    FROM Checkin_Unit 
    WHERE Name IN ('公里', '分钟')
) cu ON 
    (ct.Name = '游泳' AND cu.Name = '公里') OR
    (ct.Name = '瑜伽' AND cu.Name = '分钟')
WHERE c.Customer_Number = '650105200104292226';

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
    SELECT ID, Name 
    FROM Checkin_Type 
    WHERE Name = '饮食'
) ct
CROSS JOIN (
    SELECT ID, Name 
    FROM Checkin_Unit 
    WHERE Name = '千卡'
) cu
WHERE c.Customer_Number = '650105200104292226';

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
            SELECT '2025-04-20' as date
            UNION ALL
            SELECT date + INTERVAL 1 DAY FROM dates WHERE date < '2025-05-20'
        )
        SELECT date FROM dates
    ) all_dates
) d;

-- 创建临时表存储用户运动数据（仅游泳和瑜伽）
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
    (ct.Name = '游泳' AND cu.Name = '公里') OR
    (ct.Name = '瑜伽' AND cu.Name = '分钟')
WHERE c.Customer_Number = '650105200104292226'
AND ct.Name IN ('游泳', '瑜伽');

-- 生成运动记录（仅游泳和瑜伽，严格用MET公式，未达标天数5天，其余全部达标）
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
        WHEN d.is_undone = 1 AND cd.Activity_Name = '游泳' THEN ROUND(5.0 * 0.25 * 85 * 1.05)
        WHEN d.is_undone = 1 AND cd.Activity_Name = '瑜伽' THEN ROUND(3.0 * 22.5/60 * 85 * 1.05)
        WHEN cd.Activity_Name = '游泳' THEN ROUND(5.0 * 0.5 * 85 * 1.05)
        WHEN cd.Activity_Name = '瑜伽' THEN ROUND(3.0 * 45/60 * 85 * 1.05)
        ELSE NULL
    END as calories,
    cd.Unit_ID,
    CASE 
        WHEN cd.Activity_Name = '游泳' THEN 
            DATE_ADD(DATE_ADD(d.date, INTERVAL 19 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN cd.Activity_Name = '瑜伽' THEN 
            DATE_ADD(DATE_ADD(d.date, INTERVAL 20 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        ELSE NULL
    END as Completion_Time
FROM temp_dates d
CROSS JOIN temp_customer_data cd
JOIN (
    SELECT 
        ct.ID as Checkin_Type_ID,
        CASE ct.Name
            WHEN '游泳' THEN 0.5
            WHEN '瑜伽' THEN 45.0
        END as Quantity
    FROM Checkin_Type ct
    WHERE ct.Name IN ('游泳', '瑜伽')
) goal ON cd.Checkin_Type_ID = goal.Checkin_Type_ID;

-- 生成每日总热量，5天超标，其余全部达标
DROP TEMPORARY TABLE IF EXISTS temp_daily_calories;
CREATE TEMPORARY TABLE temp_daily_calories AS
SELECT d.date,
       CASE WHEN d.is_undone = 1 THEN FLOOR(2100 + RAND()*400) ELSE FLOOR(1600 + RAND()*400) END as total_calories,
       CASE WHEN d.is_undone = 1 THEN 1 ELSE 0 END as is_over_calorie
FROM temp_dates d;

-- 创建饮食模板（均衡饮食，适合68kg女性）
DROP TEMPORARY TABLE IF EXISTS temp_meal_templates;
CREATE TEMPORARY TABLE temp_meal_templates (
    meal_type_id INT,
    description VARCHAR(255),
    base_calories INT,
    day_type VARCHAR(10)
);

INSERT INTO temp_meal_templates VALUES
    -- 早餐模板
    (1, '牛奶+全麦面包+水煮蛋', 280, 'workday'),
    (1, '燕麦片+酸奶+香蕉', 300, 'workday'),
    (1, '包子+豆浆+鸡蛋', 320, 'workday'),
    (1, '三明治+牛奶+水果', 320, 'workday'),
    (1, '煎饼果子+豆浆', 350, 'workday'),
    (1, '蔬菜蛋饼+牛奶', 310, 'workday'),
    (1, '粥+咸菜+鸡蛋', 270, 'workday'),
    (1, '蛋白奶昔+全麦吐司', 280, 'workday'),
    (1, '水果沙拉+坚果+酸奶', 290, 'weekend'),
    (1, '蒸水蛋+蔬菜+豆浆', 270, 'weekend'),
    (1, '牛角包+牛奶+水果', 350, 'weekend'),
    (1, '杂粮粥+鸡蛋+小菜', 280, 'weekend'),
    (1, '全麦松饼+酸奶+水果', 320, 'weekend'),
    -- 午餐模板
    (2, '轻食沙拉+全麦面包', 420, 'workday'),
    (2, '米饭+鸡胸肉+蔬菜', 500, 'workday'),
    (2, '米饭+红烧肉+青菜', 600, 'workday'),
    (2, '意面+蔬菜沙拉', 550, 'workday'),
    (2, '三文鱼+牛油果+蔬菜', 480, 'workday'),
    (2, '牛肉面+小菜', 550, 'workday'),
    (2, '寿司+味增汤', 600, 'weekend'),
    (2, '烤鸡腿+蔬菜+米饭', 700, 'weekend'),
    (2, '石锅拌饭+泡菜汤', 650, 'weekend'),
    (2, '牛排+蔬菜+土豆泥', 900, 'weekend'),
    (2, '意面+蔬菜沙拉', 700, 'weekend'),
    -- 晚餐模板
    (3, '小米粥+青菜+煎蛋', 350, 'workday'),
    (3, '全麦面包+蔬菜沙拉+牛奶', 320, 'workday'),
    (3, '水果沙拉+酸奶', 300, 'workday'),
    (3, '水煮青菜+豆腐+米饭', 350, 'workday'),
    (3, '寿司套餐', 600, 'workday'),
    (3, '火锅+蔬菜', 800, 'workday'),
    (3, '生鱼片套餐（限量米饭）', 1000, 'weekend'),
    (3, '韩式烤肉（选用牛里脊）', 1200, 'weekend'),
    (3, '烤肉套餐', 1200, 'weekend'),
    (3, '蔬菜炖牛肉+米饭', 700, 'weekend'),
    (3, '番茄鸡蛋面+蔬菜', 500, 'weekend'),
    -- 加餐模板
    (4, '水果拼盘', 150, 'workday'),
    (4, '酸奶+全麦饼干', 180, 'workday'),
    (4, '坚果+牛奶', 200, 'workday'),
    (4, '能量棒+酸奶', 200, 'workday'),
    (4, '蔬菜棒+酸奶', 120, 'workday'),
    (4, '低脂酸奶+水果', 160, 'workday'),
    (4, '水果沙拉', 120, 'weekend'),
    (4, '酸奶+坚果', 180, 'weekend'),
    (4, '全麦面包+牛奶', 200, 'weekend'),
    (4, '能量棒+水果', 180, 'weekend'),
    (4, '蛋白棒+酸奶', 160, 'weekend');

-- 生成每日饮食记录，按每日总热量分配到三餐和加餐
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
    -- 按三餐分配热量，早餐20-25%，午餐35-40%，晚餐25-30%，加餐剩余
    CASE t.meal_type_id
        WHEN 1 THEN FLOOR(t.total_calories * (0.22 + RAND()*0.03))
        WHEN 2 THEN FLOOR(t.total_calories * (0.37 + RAND()*0.03))
        WHEN 3 THEN FLOOR(t.total_calories * (0.27 + RAND()*0.03))
        WHEN 4 THEN t.total_calories - t.breakfast_cal - t.lunch_cal - t.dinner_cal
    END as calories,
    CASE t.meal_type_id
        WHEN 1 THEN DATE_ADD(t.date, INTERVAL 7 + FLOOR(RAND() * 2) HOUR)
        WHEN 2 THEN DATE_ADD(t.date, INTERVAL 12 + FLOOR(RAND() * 2) HOUR)
        WHEN 3 THEN DATE_ADD(t.date, INTERVAL 18 + FLOOR(RAND() * 2) HOUR)
        WHEN 4 THEN DATE_ADD(t.date, INTERVAL 15 + FLOOR(RAND() * 2) HOUR)
    END as record_time,
    NOW() as created_at,
    NOW() as updated_at
FROM (
    SELECT d.date, mt.meal_type_id, mt.description, mt.base_calories, mt.day_type, dc.total_calories, dc.is_over_calorie,
           -- 先分配早餐、午餐、晚餐热量，加餐用总热量减去前三餐
           FLOOR(dc.total_calories * (0.22 + RAND()*0.03)) as breakfast_cal,
           FLOOR(dc.total_calories * (0.37 + RAND()*0.03)) as lunch_cal,
           FLOOR(dc.total_calories * (0.27 + RAND()*0.03)) as dinner_cal,
           ROW_NUMBER() OVER (PARTITION BY d.date, mt.meal_type_id ORDER BY RAND()) as rn
    FROM temp_dates d
    JOIN temp_meal_templates mt ON (CASE WHEN WEEKDAY(d.date) < 5 THEN 'workday' ELSE 'weekend' END) = mt.day_type
    JOIN temp_daily_calories dc ON d.date = dc.date
) t
CROSS JOIN Customer c
WHERE c.Customer_Number = '650105200104292226'
  AND t.rn = 1
  AND RAND() < CASE 
    WHEN t.meal_type_id = 1 THEN 0.95  -- 早餐记录率95%
    WHEN t.meal_type_id = 2 THEN 0.90  -- 午餐记录率90%
    WHEN t.meal_type_id = 3 THEN 0.90  -- 晚餐记录率90%
    WHEN t.meal_type_id = 4 THEN 0.60  -- 加餐记录率60%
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
    163.0 as height,
    ROUND(85.0 - (DATEDIFF(d.date, '2025-04-20') * (3.0/30)) + 
    CASE 
        WHEN WEEKDAY(d.date) IN (5, 6) THEN (RAND() * 0.6 - 0.2)  -- 周末波动大
        ELSE (RAND() * 0.3 - 0.1)  -- 工作日波动小
    END, 1) as weight,
    NULL as bmi,  -- BMI将通过触发器计算
    ROUND(98.0 - (DATEDIFF(d.date, '2025-04-20') * 0.2), 1) as bust,
    ROUND(88.0 - (DATEDIFF(d.date, '2025-04-20') * 0.2), 1) as waist,
    ROUND(108.0 - (DATEDIFF(d.date, '2025-04-20') * 0.1), 1) as hip,
    120 as systolic_pressure,
    78 as diastolic_pressure,
    d.date as create_time,
    d.date as update_time
FROM temp_dates d
CROSS JOIN Customer c
WHERE c.Customer_Number = '650105200104292226'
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
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '650105200104292226')
UNION ALL
SELECT 'Checkin_Record', COUNT(*)
FROM Checkin_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '650105200104292226')
UNION ALL
SELECT 'Diet_Record', COUNT(*)
FROM Diet_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '650105200104292226')
UNION ALL
SELECT 'Physical_Exam_Record', COUNT(*)
FROM Physical_Exam_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '650105200104292226'); 


-- 用户3数据填充脚本 - 王心怡
-- 第一部分：基础信息设置

-- 更新用户初始体检记录
UPDATE Physical_Exam_Record 
SET height = 160.0,
    weight = 80.0,
    bmi = ROUND(80.0 / POWER(160.0/100, 2), 1),
    bust = 87.0,
    waist = 73.0,
    hip = 92.0,
    systolic_pressure = 110,
    diastolic_pressure = 70,
    update_time = '2025-04-20 10:18:42'
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420621200302135429'
)
AND exam_date = '2025-04-20';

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
    51.2 as target_weight,  -- BMI=20, height=160cm
    '2025-12-01' as target_date,
    '2025-04-20 10:18:42' as created_at,
    '2025-04-20 10:18:42' as updated_at
FROM Customer 
WHERE Customer_Number = '420621200302135429'
ON DUPLICATE KEY UPDATE
    target_weight = 51.2,
    target_date = '2025-12-01',
    updated_at = '2025-04-20 10:18:42';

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
    0 as smoking_status,
    0 as drinking_status,
    2 as exercise_frequency,
    30 as exercise_duration,
    3 as sleep_quality,
    6.5 as sleep_duration,
    '饮食不规律，喜欢甜食' as diet_habit,
    3 as psychological_status,
    3 as stress_level,
    '2025-04-20 10:18:42' as update_time
FROM Customer 
WHERE Customer_Number = '420621200302135429'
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
    WHERE Customer_Number = '420621200302135429'
);

-- 设置运动打卡目标（仅骑行和跑步）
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
        WHEN '骑行' THEN 5.0
        WHEN '跑步' THEN 2.0
    END as Quantity,
    cu.ID as Unit_ID,
    1 as Interval_ID,
    '>=' as comparison_operator,
    1 as is_quantity_required
FROM Customer c
CROSS JOIN (
    SELECT ID, Name 
    FROM Checkin_Type 
    WHERE Name IN ('骑行', '跑步')
) ct
INNER JOIN (
    SELECT ID, Name 
    FROM Checkin_Unit 
    WHERE Name IN ('公里')
) cu ON 
    (ct.Name = '骑行' AND cu.Name = '公里') OR
    (ct.Name = '跑步' AND cu.Name = '公里')
WHERE c.Customer_Number = '420621200302135429';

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
WHERE c.Customer_Number = '420621200302135429';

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
            SELECT '2025-04-20' as date
            UNION ALL
            SELECT date + INTERVAL 1 DAY FROM dates WHERE date < '2025-05-20'
        )
        SELECT date FROM dates
    ) all_dates
) d;

-- 创建临时表存储用户运动数据（仅骑行和跑步）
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
    (ct.Name = '骑行' AND cu.Name = '公里') OR
    (ct.Name = '跑步' AND cu.Name = '公里')
WHERE c.Customer_Number = '420621200302135429'
AND ct.Name IN ('骑行', '跑步');

-- 生成运动记录（仅骑行和跑步，严格用MET公式，未达标天数5天，其余全部达标）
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
        WHEN d.is_undone = 1 AND cd.Activity_Name = '骑行' THEN ROUND(5.0 * 2.5 * 65 * 1.05)
        WHEN d.is_undone = 1 AND cd.Activity_Name = '跑步' THEN ROUND(8.0 * 1.0 * 65 * 1.05)
        WHEN cd.Activity_Name = '骑行' THEN ROUND(5.0 * 5.0 * 65 * 1.05)
        WHEN cd.Activity_Name = '跑步' THEN ROUND(8.0 * 2.0 * 65 * 1.05)
        ELSE NULL
    END as calories,
    cd.Unit_ID,
    CASE 
        WHEN cd.Activity_Name = '骑行' THEN 
            DATE_ADD(DATE_ADD(d.date, INTERVAL 17 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN cd.Activity_Name = '跑步' THEN 
            DATE_ADD(DATE_ADD(d.date, INTERVAL 18 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        ELSE NULL
    END as Completion_Time
FROM temp_dates d
CROSS JOIN temp_customer_data cd
JOIN (
    SELECT 
        ct.ID as Checkin_Type_ID,
        CASE ct.Name
            WHEN '骑行' THEN 5.0
            WHEN '跑步' THEN 2.0
        END as Quantity
    FROM Checkin_Type ct
    WHERE ct.Name IN ('骑行', '跑步')
) goal ON cd.Checkin_Type_ID = goal.Checkin_Type_ID;

-- 生成每日总热量，5天超标，其余全部达标
DROP TEMPORARY TABLE IF EXISTS temp_daily_calories;
CREATE TEMPORARY TABLE temp_daily_calories AS
SELECT d.date,
       CASE WHEN d.is_undone = 1 THEN FLOOR(2100 + RAND()*400) ELSE FLOOR(1600 + RAND()*400) END as total_calories,
       CASE WHEN d.is_undone = 1 THEN 1 ELSE 0 END as is_over_calorie
FROM temp_dates d;

-- 创建饮食模板（更贴合年轻女性、喜欢甜食、饮食不规律）
DROP TEMPORARY TABLE IF EXISTS temp_meal_templates;
CREATE TEMPORARY TABLE temp_meal_templates (
    meal_type_id INT,
    description VARCHAR(255),
    base_calories INT,
    day_type VARCHAR(10)
);

INSERT INTO temp_meal_templates VALUES
    -- 早餐模板
    (1, '牛奶+全麦面包+水煮蛋', 280, 'workday'),
    (1, '燕麦片+酸奶+香蕉', 300, 'workday'),
    (1, '奶茶+面包+水果', 350, 'workday'),
    (1, '水果沙拉+酸奶+坚果', 320, 'workday'),
    (1, '蛋挞+牛奶', 320, 'workday'),
    (1, '煎饼果子+豆浆', 350, 'workday'),
    (1, '全麦吐司+花生酱+牛奶', 330, 'workday'),
    (1, '水果沙拉+坚果+酸奶', 290, 'weekend'),
    (1, '蒸蛋+蔬菜+豆浆', 270, 'weekend'),
    (1, '牛角包+牛奶+水果', 350, 'weekend'),
    (1, '杂粮粥+鸡蛋+小菜', 280, 'weekend'),
    (1, '全麦松饼+酸奶+水果', 320, 'weekend'),
    -- 午餐模板
    (2, '轻食沙拉+全麦面包', 420, 'workday'),
    (2, '米饭+鸡胸肉+蔬菜', 500, 'workday'),
    (2, '米饭+红烧肉+青菜', 600, 'workday'),
    (2, '意面+蔬菜沙拉', 550, 'workday'),
    (2, '三文鱼+牛油果+蔬菜', 480, 'workday'),
    (2, '牛肉面+小菜', 550, 'workday'),
    (2, '汉堡+薯条+可乐', 800, 'workday'),
    (2, '寿司+味增汤', 600, 'weekend'),
    (2, '烤鸡腿+蔬菜+米饭', 700, 'weekend'),
    (2, '石锅拌饭+泡菜汤', 650, 'weekend'),
    (2, '牛排+蔬菜+土豆泥', 900, 'weekend'),
    (2, '意面+蔬菜沙拉', 700, 'weekend'),
    -- 晚餐模板
    (3, '小米粥+青菜+煎蛋', 350, 'workday'),
    (3, '全麦面包+蔬菜沙拉+牛奶', 320, 'workday'),
    (3, '水果沙拉+酸奶', 300, 'workday'),
    (3, '水煮青菜+豆腐+米饭', 350, 'workday'),
    (3, '蛋糕+牛奶', 400, 'workday'),
    (3, '寿司套餐', 600, 'workday'),
    (3, '火锅+蔬菜', 800, 'workday'),
    (3, '生鱼片套餐（限量米饭）', 1000, 'weekend'),
    (3, '韩式烤肉（选用牛里脊）', 1200, 'weekend'),
    (3, '烤肉套餐', 1200, 'weekend'),
    (3, '蔬菜炖牛肉+米饭', 700, 'weekend'),
    (3, '番茄鸡蛋面+蔬菜', 500, 'weekend'),
    -- 加餐模板
    (4, '水果拼盘', 150, 'workday'),
    (4, '奶茶+蛋糕', 350, 'workday'),
    (4, '坚果+牛奶', 200, 'workday'),
    (4, '酸奶+全麦饼干', 180, 'workday'),
    (4, '能量棒+酸奶', 200, 'workday'),
    (4, '蔬菜棒+酸奶', 120, 'workday'),
    (4, '低脂酸奶+水果', 160, 'workday'),
    (4, '水果沙拉', 120, 'weekend'),
    (4, '酸奶+坚果', 180, 'weekend'),
    (4, '全麦面包+牛奶', 200, 'weekend'),
    (4, '能量棒+水果', 180, 'weekend'),
    (4, '蛋白棒+酸奶', 160, 'weekend');

-- 生成每日饮食记录，按每日总热量分配到三餐和加餐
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
    -- 按三餐分配热量，早餐20-25%，午餐35-40%，晚餐25-30%，加餐剩余
    CASE t.meal_type_id
        WHEN 1 THEN FLOOR(t.total_calories * (0.22 + RAND()*0.03))
        WHEN 2 THEN FLOOR(t.total_calories * (0.37 + RAND()*0.03))
        WHEN 3 THEN FLOOR(t.total_calories * (0.27 + RAND()*0.03))
        WHEN 4 THEN t.total_calories - t.breakfast_cal - t.lunch_cal - t.dinner_cal
    END as calories,
    -- 饮食打卡 record_time 随机小时+随机分钟，避免整点
    CASE t.meal_type_id
        WHEN 1 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 7 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN 2 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 12 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN 3 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 18 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
        WHEN 4 THEN DATE_ADD(DATE_ADD(t.date, INTERVAL 15 + FLOOR(RAND() * 2) HOUR), INTERVAL FLOOR(RAND() * 60) MINUTE)
    END as record_time,
    NOW() as created_at,
    NOW() as updated_at
FROM (
    SELECT d.date, mt.meal_type_id, mt.description, mt.base_calories, mt.day_type, dc.total_calories, dc.is_over_calorie,
           -- 先分配早餐、午餐、晚餐热量，加餐用总热量减去前三餐
           FLOOR(dc.total_calories * (0.22 + RAND()*0.03)) as breakfast_cal,
           FLOOR(dc.total_calories * (0.37 + RAND()*0.03)) as lunch_cal,
           FLOOR(dc.total_calories * (0.27 + RAND()*0.03)) as dinner_cal,
           ROW_NUMBER() OVER (PARTITION BY d.date, mt.meal_type_id ORDER BY RAND()) as rn
    FROM temp_dates d
    JOIN temp_meal_templates mt ON (CASE WHEN WEEKDAY(d.date) < 5 THEN 'workday' ELSE 'weekend' END) = mt.day_type
    JOIN temp_daily_calories dc ON d.date = dc.date
) t
CROSS JOIN Customer c
WHERE c.Customer_Number = '420621200302135429'
  AND t.rn = 1
  AND RAND() < CASE 
    WHEN t.meal_type_id = 1 THEN 0.80  -- 早餐记录率80%
    WHEN t.meal_type_id = 2 THEN 0.95  -- 午餐记录率95%
    WHEN t.meal_type_id = 3 THEN 0.90  -- 晚餐记录率90%
    WHEN t.meal_type_id = 4 THEN 0.70  -- 加餐记录率70%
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
    160.0 as height,
    ROUND(80.0 - (DATEDIFF(d.date, '2025-04-20') * (8.0/30)) + 
    CASE 
        WHEN WEEKDAY(d.date) IN (5, 6) THEN (RAND() * 0.6 - 0.2)  -- 周末波动大
        ELSE (RAND() * 0.3 - 0.1)  -- 工作日波动小
    END, 1) as weight,
    NULL as bmi,  -- BMI将通过触发器计算
    ROUND(87.0 - (DATEDIFF(d.date, '2025-04-20') * 0.2), 1) as bust,
    ROUND(73.0 - (DATEDIFF(d.date, '2025-04-20') * 0.2), 1) as waist,
    ROUND(92.0 - (DATEDIFF(d.date, '2025-04-20') * 0.1), 1) as hip,
    110 as systolic_pressure,
    70 as diastolic_pressure,
    d.date as create_time,
    d.date as update_time
FROM temp_dates d
CROSS JOIN Customer c
WHERE c.Customer_Number = '420621200302135429'
AND (
    d.date IN ('2025-05-19', '2025-05-12', '2025-05-05', '2025-04-28')  -- 特定日期必定记录
    OR RAND() < CASE 
        WHEN WEEKDAY(d.date) < 5 THEN 0.80  -- 工作日记录率80%
        ELSE 0.70  -- 周末记录率70%
    END
);

-- 清理所有临时表
DROP TEMPORARY TABLE IF EXISTS temp_dates;
DROP TEMPORARY TABLE IF EXISTS temp_customer_data;
DROP TEMPORARY TABLE IF EXISTS temp_meal_templates;

-- 验证数据填充结果
SELECT 'Checkin_Goal' as table_name, COUNT(*) as record_count
FROM Checkin_Goal 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420621200302135429')
UNION ALL
SELECT 'Checkin_Record', COUNT(*)
FROM Checkin_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420621200302135429')
UNION ALL
SELECT 'Diet_Record', COUNT(*)
FROM Diet_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420621200302135429')
UNION ALL
SELECT 'Physical_Exam_Record', COUNT(*)
FROM Physical_Exam_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420621200302135429'); 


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
    update_time = '2025-04-20 08:28:45'
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329195806228617'
)
AND exam_date = '2025-04-20';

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
    '2025-04-20 08:28:45' as created_at,
    '2025-04-20 08:28:45' as updated_at
FROM Customer 
WHERE Customer_Number = '362329195806228617'
ON DUPLICATE KEY UPDATE
    target_weight = 60.7,
    target_date = '2025-12-01',
    updated_at = '2025-04-20 08:28:45';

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
    '2025-04-20 08:28:45' as update_time
FROM Customer 
WHERE Customer_Number = '362329195806228617'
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
    WHERE Customer_Number = '362329195806228617'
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
WHERE c.Customer_Number = '362329195806228617';

-- 查看插入结果（调试用）
SELECT 'INITIAL_CHECK' as check_point, ct.Name as activity_type, cg.Quantity as target, cu.Name as unit
FROM Checkin_Goal cg
JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
JOIN Checkin_Unit cu ON cg.Unit_ID = cu.ID
JOIN Customer c ON cg.Customer_ID = c.ID
WHERE c.Customer_Number = '362329195806228617'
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
WHERE c.Customer_Number = '362329195806228617';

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
            SELECT '2025-04-20' as date
            UNION ALL
            SELECT date + INTERVAL 1 DAY FROM dates WHERE date < '2025-05-20'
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
WHERE c.Customer_Number = '362329195806228617'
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
WHERE c.Customer_Number = '362329195806228617'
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
WHERE c.Customer_Number = '362329195806228617'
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
    ROUND(85.0 - (DATEDIFF(d.date, '2025-04-20') * (8.0/30)) + 
    CASE 
        WHEN WEEKDAY(d.date) IN (5, 6) THEN (RAND() * 0.6 - 0.2)  -- 周末波动大
        ELSE (RAND() * 0.3 - 0.1)  -- 工作日波动小
    END, 1) as weight,
    ROUND(
        ROUND(85.0 - (DATEDIFF(d.date, '2025-04-20') * (8.0/30)) + 
        CASE 
            WHEN WEEKDAY(d.date) IN (5, 6) THEN (RAND() * 0.6 - 0.2)
            ELSE (RAND() * 0.3 - 0.1)
        END, 1) / POWER(168.0/100, 2),
        1
    ) as bmi,  -- 正确计算BMI = 体重(kg) / (身高(m)^2)
    ROUND(95.0 - (DATEDIFF(d.date, '2025-04-20') * 0.2), 1) as bust,
    ROUND(88.0 - (DATEDIFF(d.date, '2025-04-20') * 0.2), 1) as waist,
    ROUND(98.0 - (DATEDIFF(d.date, '2025-04-20') * 0.1), 1) as hip,
    ROUND(135 - RAND() * 5) as systolic_pressure,   -- 血压有小幅波动
    ROUND(85 - RAND() * 3) as diastolic_pressure,
    d.date as create_time,
    d.date as update_time
FROM temp_dates d
CROSS JOIN Customer c
WHERE c.Customer_Number = '362329195806228617'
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
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '362329195806228617')
UNION ALL
SELECT 'Checkin_Record', COUNT(*)
FROM Checkin_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '362329195806228617')
UNION ALL
SELECT 'Diet_Record', COUNT(*)
FROM Diet_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '362329195806228617')
UNION ALL
SELECT 'Physical_Exam_Record', COUNT(*)
FROM Physical_Exam_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '362329195806228617');

-- 额外验证和调试信息
-- 检查所有表格的数据插入情况（脚本末尾添加）
SELECT 'FINAL_VERIFICATION' as check_point, 'Checkin_Goal' as table_name, COUNT(*) as record_count,
    SUM(CASE WHEN ct.Name = '走路' THEN 1 ELSE 0 END) as walking_goals,
    SUM(CASE WHEN ct.Name = '太极' THEN 1 ELSE 0 END) as tai_chi_goals,
    SUM(CASE WHEN ct.Name = '饮食' THEN 1 ELSE 0 END) as diet_goals
FROM Checkin_Goal cg
JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
JOIN Customer c ON cg.Customer_ID = c.ID
WHERE c.Customer_Number = '362329195806228617'
UNION ALL
SELECT 'FINAL_VERIFICATION', 'Checkin_Record', COUNT(*),
    SUM(CASE WHEN ct.Name = '走路' THEN 1 ELSE 0 END),
    SUM(CASE WHEN ct.Name = '太极' THEN 1 ELSE 0 END),
    0
FROM Checkin_Record cr
JOIN Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
JOIN Customer c ON cr.Customer_ID = c.ID
WHERE c.Customer_Number = '362329195806228617'
UNION ALL
SELECT 'FINAL_VERIFICATION', 'Diet_Record', COUNT(*), 0, 0, 0
FROM Diet_Record dr
JOIN Customer c ON dr.Customer_ID = c.ID
WHERE c.Customer_Number = '362329195806228617'
UNION ALL
SELECT 'FINAL_VERIFICATION', 'Physical_Exam_Record', COUNT(*), 0, 0, 0
FROM Physical_Exam_Record per
JOIN Customer c ON per.Customer_ID = c.ID
WHERE c.Customer_Number = '362329195806228617'
AND per.exam_date >= '2025-04-20';

-- 验证每日饮食摄入热量是否符合目标要求（≤2000千卡）
SELECT 'DAILY_CALORIE_CHECK' as check_point, 
    DATE(dr.record_time) as date,
    SUM(dr.calories) as total_daily_calories,
    CASE WHEN SUM(dr.calories) <= 2000 THEN 'Compliant' ELSE 'Exceeds Target' END as calorie_status
FROM Diet_Record dr
JOIN Customer c ON dr.Customer_ID = c.ID
WHERE c.Customer_Number = '362329195806228617'
GROUP BY DATE(dr.record_time)
ORDER BY DATE(dr.record_time); 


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
USE check_in_app;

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
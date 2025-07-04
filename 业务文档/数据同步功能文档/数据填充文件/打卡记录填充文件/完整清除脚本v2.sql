-- 数据清除脚本
-- 按照外键约束的顺序删除数据

-- 清除运动打卡记录
DELETE FROM Checkin_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420106200309164029'
);

-- 清除饮食记录
DELETE FROM Diet_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420106200309164029'
);

-- 清除打卡目标
DELETE FROM Checkin_Goal 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420106200309164029'
);

-- 清除体重目标
DELETE FROM Weight_Target 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420106200309164029'
);

-- 清除生活方式信息
DELETE FROM Customer_Lifestyle 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420106200309164029'
);

-- 清除体检记录（保留最初的一条记录）
DELETE FROM Physical_Exam_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420106200309164029'
)
AND exam_date > '2025-04-20';

-- 重置最初的体检记录到初始状态
UPDATE Physical_Exam_Record 
SET height = 165.0,
    weight = 62.0,
    bmi = 22.8,
    bust = 88.0,
    waist = 72.0,
    hip = 95.0,
    systolic_pressure = 118,
    diastolic_pressure = 75,
    update_time = '2025-04-20 08:00:00'
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420106200309164029'
)
AND exam_date = '2025-04-20';

-- 验证清除结果
SELECT 'Checkin_Record' as table_name, COUNT(*) as remaining_records
FROM Checkin_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420106200309164029')
UNION ALL
SELECT 'Diet_Record', COUNT(*)
FROM Diet_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420106200309164029')
UNION ALL
SELECT 'Checkin_Goal', COUNT(*)
FROM Checkin_Goal 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420106200309164029')
UNION ALL
SELECT 'Weight_Target', COUNT(*)
FROM Weight_Target 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420106200309164029')
UNION ALL
SELECT 'Customer_Lifestyle', COUNT(*)
FROM Customer_Lifestyle 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420106200309164029')
UNION ALL
SELECT 'Physical_Exam_Record', COUNT(*)
FROM Physical_Exam_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420106200309164029'); 

-- 用户2数据清除脚本 - 刘莎琪

-- 清除运动打卡记录
DELETE FROM Checkin_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '650105200104292226'
);

-- 清除饮食记录
DELETE FROM Diet_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '650105200104292226'
);

-- 清除打卡目标
DELETE FROM Checkin_Goal 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '650105200104292226'
);

-- 清除体重目标
DELETE FROM Weight_Target 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '650105200104292226'
);

-- 清除生活方式信息
DELETE FROM Customer_Lifestyle 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '650105200104292226'
);

-- 清除体检记录（保留最初的一条记录）
DELETE FROM Physical_Exam_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '650105200104292226'
)
AND exam_date > '2025-04-21';

-- 重置最初的体检记录到初始状态
UPDATE Physical_Exam_Record 
SET height = 163.0,
    weight = 58.0,
    bmi = ROUND(58.0 / POWER(163.0/100, 2), 1),
    bust = 84.0,
    waist = 68.0,
    hip = 92.0,
    systolic_pressure = 115,
    diastolic_pressure = 72,
    update_time = '2025-04-21 10:18:42'
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '650105200104292226'
)
AND exam_date = '2025-04-21';

-- 验证清除结果
SELECT 'Checkin_Record' as table_name, COUNT(*) as remaining_records
FROM Checkin_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '650105200104292226')
UNION ALL
SELECT 'Diet_Record', COUNT(*)
FROM Diet_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '650105200104292226')
UNION ALL
SELECT 'Checkin_Goal', COUNT(*)
FROM Checkin_Goal 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '650105200104292226')
UNION ALL
SELECT 'Weight_Target', COUNT(*)
FROM Weight_Target 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '650105200104292226')
UNION ALL
SELECT 'Customer_Lifestyle', COUNT(*)
FROM Customer_Lifestyle 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '650105200104292226')
UNION ALL
SELECT 'Physical_Exam_Record', COUNT(*)
FROM Physical_Exam_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '650105200104292226'); 

-- 用户3数据清除脚本 - 王心怡

-- 删除打卡记录
DELETE FROM Checkin_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420621200302135429'
);

-- 删除饮食记录
DELETE FROM Diet_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420621200302135429'
);

-- 删除打卡目标
DELETE FROM Checkin_Goal 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420621200302135429'
);

-- 删除体重目标
DELETE FROM Weight_Target 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420621200302135429'
);

-- 删除生活方式信息
DELETE FROM Customer_Lifestyle 
WHERE customer_id = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420621200302135429'
);

-- 删除多余的体检记录，保留初始记录
DELETE FROM Physical_Exam_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420621200302135429'
)
AND exam_date != '2025-04-20';

-- 重置初始体检记录到原始状态
UPDATE Physical_Exam_Record 
SET height = 160.0,
    weight = 52.0,
    bmi = ROUND(52.0 / POWER(160.0/100, 2), 1),
    bust = 82.0,
    waist = 64.0,
    hip = 88.0,
    systolic_pressure = 110,
    diastolic_pressure = 70,
    update_time = '2025-04-20 10:18:42'
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420621200302135429'
)
AND exam_date = '2025-04-20';

-- 验证清除结果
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


-- 用户4数据清除脚本 - 朱金海

-- 删除打卡记录
DELETE FROM Checkin_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329195806228617'
);

-- 删除饮食记录
DELETE FROM Diet_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329195806228617'
);

-- 删除打卡目标
DELETE FROM Checkin_Goal 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329195806228617'
);

-- 删除体重目标
DELETE FROM Weight_Target 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329195806228617'
);

-- 删除生活方式信息
DELETE FROM Customer_Lifestyle 
WHERE customer_id = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329195806228617'
);

-- 删除多余的体检记录，保留初始记录
DELETE FROM Physical_Exam_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329195806228617'
)
AND exam_date != '2025-04-20';

-- 重置初始体检记录到原始状态
UPDATE Physical_Exam_Record 
SET height = 168.0,
    weight = 70.0,
    bmi = ROUND(70.0 / POWER(168.0/100, 2), 1),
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

-- 验证清除结果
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


-- 用户5数据清除脚本 - 孔现堂

-- 按照外键关系顺序删除数据
-- 删除打卡记录
DELETE FROM Checkin_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '410527197202235453'
);

-- 删除饮食记录
DELETE FROM Diet_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '410527197202235453'
);

-- 删除打卡目标
DELETE FROM Checkin_Goal 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '410527197202235453'
);

-- 删除体重目标
DELETE FROM Weight_Target 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '410527197202235453'
);

-- 删除生活方式信息
DELETE FROM Customer_Lifestyle 
WHERE customer_id = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '410527197202235453'
);

-- 删除多余的体检记录，保留初始记录
DELETE FROM Physical_Exam_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '410527197202235453'
)
AND exam_date != '2025-04-20';

-- 重置初始体检记录到原始状态
UPDATE Physical_Exam_Record 
SET height = 172.0,
    weight = 75.0,
    bmi = ROUND(75.0 / POWER(172.0/100, 2), 1),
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

-- 验证清除结果
SELECT 'Checkin_Record' as table_name, COUNT(*) as record_count
FROM Checkin_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '410527197202235453')
UNION ALL
SELECT 'Diet_Record', COUNT(*)
FROM Diet_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '410527197202235453')
UNION ALL
SELECT 'Checkin_Goal', COUNT(*)
FROM Checkin_Goal 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '410527197202235453')
UNION ALL
SELECT 'Weight_Target', COUNT(*)
FROM Weight_Target 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '410527197202235453')
UNION ALL
SELECT 'Customer_Lifestyle', COUNT(*)
FROM Customer_Lifestyle 
WHERE customer_id = (SELECT ID FROM Customer WHERE Customer_Number = '410527197202235453')
UNION ALL
SELECT 'Physical_Exam_Record', COUNT(*)
FROM Physical_Exam_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '410527197202235453'); 


-- 用户6数据清除脚本 - 龚伟

-- 按照外键关系顺序删除数据
-- 删除打卡记录
DELETE FROM Checkin_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420704199007245776'
);

-- 删除饮食记录
DELETE FROM Diet_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420704199007245776'
);

-- 删除打卡目标
DELETE FROM Checkin_Goal 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420704199007245776'
);

-- 删除体重目标
DELETE FROM Weight_Target 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420704199007245776'
);

-- 删除生活方式信息
DELETE FROM Customer_Lifestyle 
WHERE customer_id = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420704199007245776'
);

-- 删除多余的体检记录，保留初始记录
DELETE FROM Physical_Exam_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '420704199007245776'
)
AND exam_date != '2025-04-20';

-- 重置初始体检记录到原始状态
UPDATE Physical_Exam_Record 
SET height = 175.0,
    weight = 78.0,
    bmi = ROUND(78.0 / POWER(175.0/100, 2), 1),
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

-- 验证清除结果
SELECT 'Checkin_Record' as table_name, COUNT(*) as record_count
FROM Checkin_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420704199007245776')
UNION ALL
SELECT 'Diet_Record', COUNT(*)
FROM Diet_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420704199007245776')
UNION ALL
SELECT 'Checkin_Goal', COUNT(*)
FROM Checkin_Goal 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420704199007245776')
UNION ALL
SELECT 'Weight_Target', COUNT(*)
FROM Weight_Target 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420704199007245776')
UNION ALL
SELECT 'Customer_Lifestyle', COUNT(*)
FROM Customer_Lifestyle 
WHERE customer_id = (SELECT ID FROM Customer WHERE Customer_Number = '420704199007245776')
UNION ALL
SELECT 'Physical_Exam_Record', COUNT(*)
FROM Physical_Exam_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '420704199007245776'); 
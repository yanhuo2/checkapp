-- 用户2数据清除脚本 - 刘莎琪

-- 清除运动打卡记录
DELETE FROM Checkin_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329199810251148'
);

-- 清除饮食记录
DELETE FROM Diet_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329199810251148'
);

-- 清除打卡目标
DELETE FROM Checkin_Goal 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329199810251148'
);

-- 清除体重目标
DELETE FROM Weight_Target 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329199810251148'
);

-- 清除生活方式信息
DELETE FROM Customer_Lifestyle 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329199810251148'
);

-- 清除体检记录（保留最初的一条记录）
DELETE FROM Physical_Exam_Record 
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329199810251148'
)
AND exam_date > '2025-06-01';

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
    update_time = '2025-06-01 10:18:42'
WHERE Customer_ID = (
    SELECT ID 
    FROM Customer 
    WHERE Customer_Number = '362329199810251148'
)
AND exam_date = '2025-06-01';

-- 验证清除结果
SELECT 'Checkin_Record' as table_name, COUNT(*) as remaining_records
FROM Checkin_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '362329199810251148')
UNION ALL
SELECT 'Diet_Record', COUNT(*)
FROM Diet_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '362329199810251148')
UNION ALL
SELECT 'Checkin_Goal', COUNT(*)
FROM Checkin_Goal 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '362329199810251148')
UNION ALL
SELECT 'Weight_Target', COUNT(*)
FROM Weight_Target 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '362329199810251148')
UNION ALL
SELECT 'Customer_Lifestyle', COUNT(*)
FROM Customer_Lifestyle 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '362329199810251148')
UNION ALL
SELECT 'Physical_Exam_Record', COUNT(*)
FROM Physical_Exam_Record 
WHERE Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = '362329199810251148'); 
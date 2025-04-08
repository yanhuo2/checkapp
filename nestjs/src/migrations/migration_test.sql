-- 迁移测试脚本
-- 注意：此脚本仅用于验证迁移过程，不会实际修改数据

-- 检查Hospital表是否存在和数据完整性
SELECT 
    'Hospital表检查' AS check_name,
    CASE 
        WHEN COUNT(*) > 0 THEN '通过'
        ELSE '失败 - 表为空'
    END AS status,
    COUNT(*) AS record_count
FROM 
    Hospital;

-- 检查Hospital_System表是否存在和数据完整性
SELECT 
    'Hospital_System表检查' AS check_name,
    CASE 
        WHEN COUNT(*) > 0 THEN '通过'
        ELSE '失败 - 表为空'
    END AS status,
    COUNT(*) AS record_count
FROM 
    Hospital_System;

-- 检查Hospital_System_Api表是否存在和数据完整性
SELECT 
    'Hospital_System_Api表检查' AS check_name,
    CASE 
        WHEN COUNT(*) > 0 THEN '通过'
        ELSE '失败 - 表为空'
    END AS status,
    COUNT(*) AS record_count
FROM 
    Hospital_System_Api;

-- 检查Customer表是否有hospital_id和system_id字段
SELECT 
    'Customer表结构检查' AS check_name,
    CASE 
        WHEN COUNT(*) > 0 THEN '通过'
        ELSE '失败 - 缺少hospital_id或system_id字段'
    END AS status
FROM 
    information_schema.COLUMNS 
WHERE 
    TABLE_NAME = 'Customer' 
    AND TABLE_SCHEMA = DATABASE()
    AND COLUMN_NAME IN ('hospital_id', 'system_id', 'api_id');

-- 模拟Customer表的更新（不实际执行）
SELECT 
    'Customer表数据更新模拟' AS operation,
    c.ID,
    c.customer_id,
    c.name,
    1 AS new_hospital_id,
    1 AS new_system_id,
    hsa.ID AS new_api_id
FROM 
    Customer c
LEFT JOIN 
    Hospital_System_Api hsa ON hsa.hospital_id = 1 AND hsa.system_id = 1
LIMIT 5;

-- 检查实体关联关系
SELECT 
    'Orders表结构检查' AS check_name,
    CASE 
        WHEN COUNT(*) > 0 THEN '通过'
        ELSE '失败 - 缺少hospital_id或system_id字段'
    END AS status
FROM 
    information_schema.COLUMNS 
WHERE 
    TABLE_NAME = 'Orders' 
    AND TABLE_SCHEMA = DATABASE()
    AND COLUMN_NAME IN ('hospital_id', 'system_id', 'api_id');

-- 显示系统现有配置
SELECT 
    h.ID AS hospital_id, 
    h.name AS hospital_name,
    hs.ID AS system_id,
    hs.name AS system_name,
    hsa.ID AS api_id,
    hsa.name AS api_name,
    hsa.tag AS api_tag
FROM 
    Hospital h
JOIN 
    Hospital_System_Api hsa ON h.ID = hsa.hospital_id
JOIN 
    Hospital_System hs ON hs.ID = hsa.system_id
LIMIT 10; 
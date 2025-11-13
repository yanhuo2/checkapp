-- ============================================
-- 查询没有话术记录的客户SQL
-- ============================================

-- 1. 统计没有话术记录的客户数量
SELECT 
    COUNT(*) as customers_without_script
FROM Customer c
LEFT JOIN Ai_Script_Records asr ON c.ID = asr.customer_id
WHERE asr.customer_id IS NULL;

-- 2. 查询所有没有话术记录的客户ID
SELECT 
    c.ID as customer_id
FROM Customer c
LEFT JOIN Ai_Script_Records asr ON c.ID = asr.customer_id
WHERE asr.customer_id IS NULL
ORDER BY c.ID;

-- 3. 查询所有没有话术记录的客户ID（带基本信息）
SELECT 
    c.ID as customer_id,
    c.name as customer_name,
    c.gender,
    c.birthday,
    GROUP_CONCAT(DISTINCT cp.Phone SEPARATOR '; ') as phones
FROM Customer c
LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
LEFT JOIN Ai_Script_Records asr ON c.ID = asr.customer_id
WHERE asr.customer_id IS NULL
GROUP BY c.ID, c.name, c.gender, c.birthday
ORDER BY c.ID;

-- 4. 查询没有话术记录且有订单的客户ID
SELECT 
    c.ID as customer_id,
    c.name as customer_name,
    COUNT(DISTINCT o.ID) as order_count,
    GROUP_CONCAT(DISTINCT cp.Phone SEPARATOR '; ') as phones
FROM Customer c
LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
LEFT JOIN Orders o ON c.ID = o.Customer_ID
LEFT JOIN Ai_Script_Records asr ON c.ID = asr.customer_id
WHERE asr.customer_id IS NULL 
    AND o.ID IS NOT NULL
GROUP BY c.ID, c.name
HAVING order_count > 0
ORDER BY order_count DESC, c.ID;

-- 5. 只查询客户ID列表（用于批量处理）
SELECT c.ID
FROM Customer c
LEFT JOIN Ai_Script_Records asr ON c.ID = asr.customer_id
WHERE asr.customer_id IS NULL
ORDER BY c.ID;


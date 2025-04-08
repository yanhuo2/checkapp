-- 在Orders表中添加api_id字段，用于存储Hospital_System_Api的ID
ALTER TABLE Orders 
ADD COLUMN api_id INT NULL AFTER data_source,
ADD CONSTRAINT fk_orders_api FOREIGN KEY (api_id) REFERENCES Hospital_System_Api(ID) ON DELETE SET NULL ON UPDATE CASCADE;

-- 更新Orders表中的api_id字段，根据当前data_source和hospital_id设置正确的api_id
UPDATE Orders o
JOIN Hospital_System_Api hsa ON hsa.tag = o.data_source AND hsa.hospital_id = o.hospital_id
SET o.api_id = hsa.ID
WHERE o.data_source IS NOT NULL;

-- 查看更新结果
SELECT 
    COUNT(*) AS total_orders,
    SUM(CASE WHEN api_id IS NOT NULL THEN 1 ELSE 0 END) AS orders_with_api_id,
    SUM(CASE WHEN data_source IS NOT NULL THEN 1 ELSE 0 END) AS orders_with_data_source
FROM 
    Orders;

-- 显示示例数据
SELECT 
    o.ID, 
    o.OrderID, 
    o.data_source, 
    o.api_id, 
    hsa.tag AS api_tag, 
    hsa.name AS api_name,
    o.hospital_id, 
    h.name AS hospital_name,
    o.system_id, 
    hs.name AS system_name
FROM 
    Orders o
LEFT JOIN 
    Hospital_System_Api hsa ON o.api_id = hsa.ID
LEFT JOIN 
    Hospital h ON o.hospital_id = h.ID
LEFT JOIN 
    Hospital_System hs ON o.system_id = hs.ID
LIMIT 5; 
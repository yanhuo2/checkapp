-- 此脚本在确认api_id字段完全投入使用后执行，移除旧的data_source字段
-- 警告：执行此脚本前，确保所有代码都已修改为使用api_id而不是data_source

-- 首先确认所有Orders记录都已正确设置api_id
SELECT COUNT(*) AS total_orders, 
       SUM(CASE WHEN api_id IS NULL THEN 1 ELSE 0 END) AS orders_without_api_id
FROM Orders;

-- 如果没有缺失api_id的记录，则移除data_source字段
ALTER TABLE Orders DROP COLUMN data_source;

-- 添加索引以提高查询性能
ALTER TABLE Orders ADD INDEX idx_api_id (api_id);
ALTER TABLE Review ADD INDEX idx_api_id (api_id);
ALTER TABLE Order_Review ADD INDEX idx_api_id (api_id);
ALTER TABLE Order_Summary ADD INDEX idx_api_id (api_id);
ALTER TABLE Summary ADD INDEX idx_api_id (api_id);

-- 创建视图以方便查询每个医院的数据源记录
CREATE OR REPLACE VIEW v_hospital_data_sources AS
SELECT 
    h.ID AS hospital_id,
    h.name AS hospital_name,
    hs.ID AS system_id,
    hs.name AS system_name,
    hsa.ID AS api_id,
    hsa.tag AS api_tag,
    hsa.name AS api_name,
    hsa.is_enable
FROM 
    Hospital h
JOIN 
    Hospital_System_Api hsa ON h.ID = hsa.hospital_id
JOIN 
    Hospital_System hs ON hs.ID = hsa.system_id
WHERE 
    hsa.is_enable = 1
ORDER BY 
    h.ID, hs.ID, hsa.ID; 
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
ORDER BY 
    h.ID, hs.ID, hsa.ID;

-- 查询视图
SELECT * FROM v_hospital_data_sources; 
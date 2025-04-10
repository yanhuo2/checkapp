-- 为Review表添加api_id字段
ALTER TABLE Review 
ADD COLUMN api_id INT NULL AFTER ReportURL,
ADD CONSTRAINT fk_review_api FOREIGN KEY (api_id) REFERENCES Hospital_System_Api(ID) ON DELETE SET NULL ON UPDATE CASCADE;

-- 为Order_Review表添加api_id字段
ALTER TABLE Order_Review 
ADD COLUMN api_id INT NULL AFTER ReviewID,
ADD CONSTRAINT fk_order_review_api FOREIGN KEY (api_id) REFERENCES Hospital_System_Api(ID) ON DELETE SET NULL ON UPDATE CASCADE;

-- 为Order_Summary表添加api_id字段
ALTER TABLE Order_Summary 
ADD COLUMN api_id INT NULL AFTER SummaryID,
ADD CONSTRAINT fk_order_summary_api FOREIGN KEY (api_id) REFERENCES Hospital_System_Api(ID) ON DELETE SET NULL ON UPDATE CASCADE;

-- 为Summary表添加api_id字段
ALTER TABLE Summary 
ADD COLUMN api_id INT NULL AFTER consultAdvise,
ADD CONSTRAINT fk_summary_api FOREIGN KEY (api_id) REFERENCES Hospital_System_Api(ID) ON DELETE SET NULL ON UPDATE CASCADE;

-- 更新Review表中的api_id
UPDATE Review r
SET r.api_id = (
    SELECT hsa.ID 
    FROM Hospital_System_Api hsa 
    WHERE hsa.hospital_id = r.hospital_id AND hsa.system_id = r.system_id
    LIMIT 1
)
WHERE r.hospital_id IS NOT NULL AND r.system_id IS NOT NULL;

-- 更新Order_Review表中的api_id
UPDATE Order_Review or_
SET or_.api_id = (
    SELECT hsa.ID 
    FROM Hospital_System_Api hsa 
    WHERE hsa.hospital_id = or_.hospital_id AND hsa.system_id = or_.system_id
    LIMIT 1
)
WHERE or_.hospital_id IS NOT NULL AND or_.system_id IS NOT NULL;

-- 更新Order_Summary表中的api_id
UPDATE Order_Summary os
SET os.api_id = (
    SELECT hsa.ID 
    FROM Hospital_System_Api hsa 
    WHERE hsa.hospital_id = os.hospital_id AND hsa.system_id = os.system_id
    LIMIT 1
)
WHERE os.hospital_id IS NOT NULL AND os.system_id IS NOT NULL;

-- 更新Summary表中的api_id
UPDATE Summary s
SET s.api_id = (
    SELECT hsa.ID 
    FROM Hospital_System_Api hsa 
    WHERE hsa.hospital_id = s.hospital_id AND hsa.system_id = s.system_id
    LIMIT 1
)
WHERE s.hospital_id IS NOT NULL AND s.system_id IS NOT NULL;

-- 查看更新结果
SELECT 'Review表' AS table_name, COUNT(*) AS total, SUM(CASE WHEN api_id IS NOT NULL THEN 1 ELSE 0 END) AS with_api_id FROM Review
UNION
SELECT 'Order_Review表', COUNT(*), SUM(CASE WHEN api_id IS NOT NULL THEN 1 ELSE 0 END) FROM Order_Review
UNION
SELECT 'Order_Summary表', COUNT(*), SUM(CASE WHEN api_id IS NOT NULL THEN 1 ELSE 0 END) FROM Order_Summary
UNION
SELECT 'Summary表', COUNT(*), SUM(CASE WHEN api_id IS NOT NULL THEN 1 ELSE 0 END) FROM Summary; 
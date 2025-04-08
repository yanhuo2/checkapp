-- 医院数据库结构调整完整脚本
-- 作用：通过医院ID+系统ID+数据ID实现数据唯一性

-- 第一部分：创建新表结构
-- =============================================

-- 创建医院表
CREATE TABLE IF NOT EXISTS Hospital (
  ID INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL COMMENT '医院名称',
  code VARCHAR(50) COMMENT '医院代码',
  address VARCHAR(255) COMMENT '医院地址',
  contact_person VARCHAR(50) COMMENT '联系人',
  contact_phone VARCHAR(20) COMMENT '联系电话',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='医院信息表';

-- 创建系统提供商表
CREATE TABLE IF NOT EXISTS Hospital_System (
  ID INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL COMMENT '系统提供商名称',
  code VARCHAR(50) COMMENT '系统提供商代码',
  system_type VARCHAR(50) COMMENT '系统类型',
  contact_person VARCHAR(50) COMMENT '联系人',
  contact_phone VARCHAR(20) COMMENT '联系电话',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='医院系统提供商表';

-- 创建Hospital_System_Api表 (data_source的替代表)
CREATE TABLE IF NOT EXISTS Hospital_System_Api (
  ID INT AUTO_INCREMENT PRIMARY KEY,
  hospital_id INT COMMENT '关联的医院ID',
  system_id INT COMMENT '关联的系统ID',
  tag VARCHAR(100) COMMENT '标签',
  name VARCHAR(100) NOT NULL COMMENT 'API名称',
  api_tenant_id VARCHAR(100) COMMENT '租户ID',
  api_tenant_url TEXT COMMENT '租户URL',
  api_client_id VARCHAR(255) COMMENT '客户端ID',
  api_client_secret VARCHAR(255) COMMENT '客户端密钥',
  is_enable INT DEFAULT 1 COMMENT '是否启用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_hospital FOREIGN KEY (hospital_id) REFERENCES Hospital(ID) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_system FOREIGN KEY (system_id) REFERENCES Hospital_System(ID) ON DELETE SET NULL ON UPDATE CASCADE
) COMMENT='医院系统API接口表';

-- 第二部分：添加默认数据
-- =============================================

-- 插入默认医院记录
INSERT INTO Hospital (ID, name, code, address, contact_person, contact_phone)
SELECT 1, '默认医院', 'DEFAULT', '默认地址', '管理员', '10000000000'
FROM dual
WHERE NOT EXISTS (SELECT 1 FROM Hospital WHERE ID = 1);

-- 插入更多医院记录（用于处理重复数据）
INSERT INTO Hospital (ID, name, code, contact_person)
WITH RECURSIVE numbers AS (
    SELECT 2 AS n
    UNION ALL
    SELECT n + 1
    FROM numbers
    WHERE n < 20
)
SELECT n, CONCAT('医院', n), CONCAT('HOSP', n), '管理员'
FROM numbers
WHERE n NOT IN (SELECT ID FROM Hospital);

-- 插入默认系统提供商记录
INSERT INTO Hospital_System (ID, name, code, system_type)
SELECT 1, '默认系统提供商', 'DEFAULT', '体检管理系统'
FROM dual
WHERE NOT EXISTS (SELECT 1 FROM Hospital_System WHERE ID = 1);

-- 插入更多系统提供商记录
INSERT INTO Hospital_System (ID, name, code, system_type)
WITH RECURSIVE numbers AS (
    SELECT 2 AS n
    UNION ALL
    SELECT n + 1
    FROM numbers
    WHERE n < 5
)
SELECT n, CONCAT('系统', n), CONCAT('SYS', n), '体检管理系统'
FROM numbers
WHERE n NOT IN (SELECT ID FROM Hospital_System);

-- 为每家医院添加Excel导入数据来源记录
INSERT INTO Hospital_System_Api (hospital_id, system_id, tag, name, is_enable)
SELECT h.ID, 1, CONCAT('EXCEL_', h.ID), CONCAT(h.name, ' Excel导入数据'), 1
FROM Hospital h
ON DUPLICATE KEY UPDATE 
    name = CONCAT(h.name, ' Excel导入数据'),
    is_enable = 1;

-- 第三部分：修改现有表结构
-- =============================================

-- 在Orders表中添加字段
ALTER TABLE Orders 
ADD COLUMN hospital_id INT NOT NULL DEFAULT 1 COMMENT '医院ID',
ADD COLUMN system_id INT NOT NULL DEFAULT 1 COMMENT '系统ID';

-- 在Review表中添加字段
ALTER TABLE Review
ADD COLUMN hospital_id INT NOT NULL DEFAULT 1 COMMENT '医院ID',
ADD COLUMN system_id INT NOT NULL DEFAULT 1 COMMENT '系统ID';

-- 在Summary表中添加字段
ALTER TABLE Summary
ADD COLUMN hospital_id INT NOT NULL DEFAULT 1 COMMENT '医院ID',
ADD COLUMN system_id INT NOT NULL DEFAULT 1 COMMENT '系统ID';

-- 在Order_Review表中添加字段
ALTER TABLE Order_Review
ADD COLUMN hospital_id INT NOT NULL DEFAULT 1 COMMENT '医院ID',
ADD COLUMN system_id INT NOT NULL DEFAULT 1 COMMENT '系统ID';

-- 在Order_Summary表中添加字段
ALTER TABLE Order_Summary
ADD COLUMN hospital_id INT NOT NULL DEFAULT 1 COMMENT '医院ID',
ADD COLUMN system_id INT NOT NULL DEFAULT 1 COMMENT '系统ID';

-- 第四部分：数据迁移和处理重复数据
-- =============================================

-- 将原data_source表数据迁移到Hospital_System_Api表
INSERT IGNORE INTO Hospital_System_Api (
    id, hospital_id, system_id, tag, name, 
    api_tenant_id, api_tenant_url, api_client_id, api_client_secret, is_enable
)
SELECT 
    id, 1, 1, tag, name,
    api_tenant_id, api_tenant_url, api_client_id, api_client_secret, is_enable
FROM data_source
WHERE id NOT IN (SELECT id FROM Hospital_System_Api WHERE id IS NOT NULL);

-- 更新Orders表中从data_source引用的记录
UPDATE Orders o
JOIN Hospital_System_Api hsa ON o.data_source = hsa.id
SET o.hospital_id = hsa.hospital_id,
    o.system_id = hsa.system_id
WHERE o.data_source IS NOT NULL AND o.data_source REGEXP '^[0-9]+$';

-- 处理Orders表中的重复数据
CREATE TEMPORARY TABLE temp_duplicate_orders AS
SELECT Order_Code
FROM Orders
WHERE hospital_id = 1 AND system_id = 1
GROUP BY Order_Code
HAVING COUNT(*) > 1;

-- 为重复订单分配不同的hospital_id
UPDATE Orders o1
JOIN Orders o2 ON o1.Order_Code = o2.Order_Code
SET o1.hospital_id = 2
WHERE o1.ID > o2.ID
AND o1.Order_Code IN (SELECT Order_Code FROM temp_duplicate_orders)
AND o1.hospital_id = 1 AND o1.system_id = 1;

-- 处理剩余的重复数据（如果还有）
CREATE TEMPORARY TABLE remaining_duplicates AS
SELECT hospital_id, system_id, Order_Code
FROM Orders
GROUP BY hospital_id, system_id, Order_Code
HAVING COUNT(*) > 1;

-- 直接修改hospital_id为唯一值
UPDATE Orders o
JOIN (
    SELECT o1.ID, o1.hospital_id, o1.Order_Code,
           ROW_NUMBER() OVER (PARTITION BY o1.hospital_id, o1.system_id, o1.Order_Code ORDER BY o1.ID) as row_num
    FROM Orders o1
    JOIN remaining_duplicates rd 
    ON o1.hospital_id = rd.hospital_id AND o1.system_id = rd.system_id AND o1.Order_Code = rd.Order_Code
) ranked ON o.ID = ranked.ID
SET o.hospital_id = o.hospital_id + ranked.row_num - 1
WHERE ranked.row_num > 1;

-- 处理Review表中的重复数据
CREATE TEMPORARY TABLE temp_duplicate_reviews AS
SELECT hospital_id, system_id, reviewId
FROM Review
GROUP BY hospital_id, system_id, reviewId
HAVING COUNT(*) > 1;

-- 为重复记录分配不同的hospital_id
UPDATE Review r1
JOIN (
    SELECT r.ID, r.reviewId,
           ROW_NUMBER() OVER (PARTITION BY r.hospital_id, r.system_id, r.reviewId ORDER BY r.ID) as row_num
    FROM Review r
    JOIN temp_duplicate_reviews td 
    ON r.hospital_id = td.hospital_id AND r.system_id = td.system_id AND r.reviewId = td.reviewId
) ranked ON r1.ID = ranked.ID
SET r1.hospital_id = r1.hospital_id + ranked.row_num - 1
WHERE ranked.row_num > 1;

-- 同步关联表的字段值
-- 更新Order_Review表
UPDATE Order_Review o_r
JOIN Orders o ON o_r.OrderID = o.OrderID
SET o_r.hospital_id = o.hospital_id,
    o_r.system_id = o.system_id;

-- 更新Order_Summary表
UPDATE Order_Summary o_s
JOIN Orders o ON o_s.OrderID = o.OrderID
SET o_s.hospital_id = o.hospital_id,
    o_s.system_id = o.system_id;

-- 更新Review表
UPDATE Review r
JOIN Order_Review o_r ON r.reviewId = o_r.ReviewID
SET r.hospital_id = o_r.hospital_id,
    r.system_id = o_r.system_id;

-- 更新Summary表
UPDATE Summary s
JOIN Order_Summary o_s ON s.summaryID = o_s.SummaryID
SET s.hospital_id = o_s.hospital_id,
    s.system_id = o_s.system_id;

-- 清理临时表
DROP TEMPORARY TABLE IF EXISTS temp_duplicate_orders;
DROP TEMPORARY TABLE IF EXISTS remaining_duplicates;
DROP TEMPORARY TABLE IF EXISTS temp_duplicate_reviews;

-- 第五部分：添加约束
-- =============================================

-- 添加Orders表约束
ALTER TABLE Orders 
ADD CONSTRAINT fk_orders_hospital FOREIGN KEY (hospital_id) REFERENCES Hospital(ID),
ADD CONSTRAINT fk_orders_system FOREIGN KEY (system_id) REFERENCES Hospital_System(ID),
ADD CONSTRAINT uk_hospital_system_order_code UNIQUE (hospital_id, system_id, Order_Code);

-- 添加Review表约束
ALTER TABLE Review
ADD CONSTRAINT fk_review_hospital FOREIGN KEY (hospital_id) REFERENCES Hospital(ID),
ADD CONSTRAINT fk_review_system FOREIGN KEY (system_id) REFERENCES Hospital_System(ID),
ADD CONSTRAINT uk_hospital_system_review_id UNIQUE (hospital_id, system_id, reviewId);

-- 添加Summary表约束
ALTER TABLE Summary
ADD CONSTRAINT fk_summary_hospital FOREIGN KEY (hospital_id) REFERENCES Hospital(ID),
ADD CONSTRAINT fk_summary_system FOREIGN KEY (system_id) REFERENCES Hospital_System(ID),
ADD CONSTRAINT uk_hospital_system_summary_id UNIQUE (hospital_id, system_id, summaryID);

-- 添加Order_Review关联表约束
ALTER TABLE Order_Review
ADD CONSTRAINT fk_order_review_hospital FOREIGN KEY (hospital_id) REFERENCES Hospital(ID),
ADD CONSTRAINT fk_order_review_system FOREIGN KEY (system_id) REFERENCES Hospital_System(ID),
ADD CONSTRAINT uk_hospital_system_order_review UNIQUE (hospital_id, system_id, OrderID, ReviewID);

-- 添加Order_Summary关联表约束
ALTER TABLE Order_Summary
ADD CONSTRAINT fk_order_summary_hospital FOREIGN KEY (hospital_id) REFERENCES Hospital(ID),
ADD CONSTRAINT fk_order_summary_system FOREIGN KEY (system_id) REFERENCES Hospital_System(ID),
ADD CONSTRAINT uk_hospital_system_order_summary UNIQUE (hospital_id, system_id, OrderID, SummaryID); 
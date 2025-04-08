-- Customer表结构调整脚本

-- 第一部分：添加字段
-- =============================================

-- 在Customer表中添加字段
ALTER TABLE Customer 
ADD COLUMN hospital_id INT NOT NULL DEFAULT 1 COMMENT '医院ID',
ADD COLUMN system_id INT NOT NULL DEFAULT 1 COMMENT '系统ID',
ADD COLUMN api_id INT NULL COMMENT '数据来源API ID';

-- 第二部分：添加约束和索引
-- =============================================

-- 添加外键约束
ALTER TABLE Customer 
ADD CONSTRAINT fk_customer_hospital FOREIGN KEY (hospital_id) REFERENCES Hospital(ID),
ADD CONSTRAINT fk_customer_system FOREIGN KEY (system_id) REFERENCES Hospital_System(ID),
ADD CONSTRAINT fk_customer_api FOREIGN KEY (api_id) REFERENCES Hospital_System_Api(ID) ON DELETE SET NULL ON UPDATE CASCADE;

-- 添加复合唯一索引，确保客户ID在同一医院和系统内唯一
ALTER TABLE Customer
ADD CONSTRAINT uk_hospital_system_customer_id UNIQUE (hospital_id, system_id, customer_id);

-- 添加查询索引
CREATE INDEX idx_customer_hospital_system ON Customer(hospital_id, system_id);
CREATE INDEX idx_customer_api_id ON Customer(api_id);

-- 第三部分：更新数据
-- =============================================

-- 更新客户记录的api_id字段，根据医院和系统设置
UPDATE Customer c
SET c.api_id = (
    SELECT hsa.ID 
    FROM Hospital_System_Api hsa 
    WHERE hsa.hospital_id = c.hospital_id AND hsa.system_id = c.system_id
    LIMIT 1
)
WHERE c.hospital_id IS NOT NULL AND c.system_id IS NOT NULL;

-- 查看更新结果
SELECT 
    COUNT(*) AS total_customers,
    SUM(CASE WHEN api_id IS NOT NULL THEN 1 ELSE 0 END) AS customers_with_api_id
FROM 
    Customer; 
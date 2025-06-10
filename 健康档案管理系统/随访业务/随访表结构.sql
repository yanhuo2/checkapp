-- 随访业务表结构和数据初始化脚本（修改版）
-- 作者：系统管理员
-- 说明：本脚本用于创建随访业务相关的表结构和初始化数据
-- 修改日期：2023-07-15

-- 设置SQL模式，避免某些错误
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- --------------------------------------------------------
-- 1. 确保随访字典表存在
-- --------------------------------------------------------

-- 创建随访字典表（如果不存在）
CREATE TABLE IF NOT EXISTS Followup_Dictionary (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  category VARCHAR(50) NOT NULL COMMENT '类别:FOLLOWUP_TYPE-随访类型,FOLLOWUP_STATUS-随访状态',
  code VARCHAR(50) NOT NULL COMMENT '类型编码',
  name VARCHAR(100) NOT NULL COMMENT '类型名称',
  description TEXT COMMENT '类型描述',
  sort_order INT DEFAULT 0 COMMENT '排序顺序',
  is_active TINYINT DEFAULT 1 COMMENT '是否启用',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_category_code (category, code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='随访通用字典表';

-- --------------------------------------------------------
-- 2. 检查Customer表是否存在测试数据
-- --------------------------------------------------------

-- 检查客户表是否有数据，如果没有则插入测试数据
SET @customer_count = 0;
SELECT COUNT(*) INTO @customer_count FROM Customer;

-- 如果没有客户数据，插入一条测试数据
SET @customer_sql = CONCAT('INSERT INTO Customer (Customer_Number, name, gender) VALUES ("TEST001", "测试客户", "男")');
SELECT IF(COUNT(*) = 0, @customer_sql, 'SELECT 1') INTO @stmt_text FROM Customer;
PREPARE stmt FROM @stmt_text;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- --------------------------------------------------------
-- 3. 创建随访记录表（如果不存在）
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS Followup (
    ID INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL COMMENT '客户ID（外键，关联Customer.ID）',
    dict_id BIGINT NOT NULL COMMENT '字典类型ID（外键，关联Followup_Dictionary表，存储随访类型）',
    followup_role VARCHAR(50) COMMENT '随访角色（如医生、健管师等）【已弃用，保留向后兼容】',
    role_id INT COMMENT '角色ID（关联系统角色表）',
    staff_id INT COMMENT '人员ID（关联系统用户表）',
    followup_date DATE NOT NULL COMMENT '随访日期',
    content LONGTEXT COMMENT '随访内容',
    next_followup_date DATE COMMENT '下次随访日期（可选，非必填）',
    status_dict_id BIGINT NOT NULL COMMENT '字典类型ID（外键，关联Followup_Dictionary表，存储随访状态）',
    operator_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
    operator_by INT COMMENT '操作人ID（关联系统用户表，不再存储用户名）',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_customer_id (customer_id),
    INDEX idx_dict_id (dict_id),
    INDEX idx_status_dict_id (status_dict_id),
    INDEX idx_role_id (role_id),
    INDEX idx_staff_id (staff_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户随访记录表';

-- 添加外键约束（如果不存在）
-- 使用动态SQL处理外键约束
SELECT IF(
    COUNT(*) = 0, 
    'ALTER TABLE Followup ADD CONSTRAINT FK_Followup_Customer FOREIGN KEY (customer_id) REFERENCES Customer(ID)',
    'SELECT 1'
) INTO @fk_sql 
FROM information_schema.TABLE_CONSTRAINTS 
WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'Followup' AND CONSTRAINT_NAME = 'FK_Followup_Customer';

PREPARE stmt FROM @fk_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT IF(
    COUNT(*) = 0, 
    'ALTER TABLE Followup ADD CONSTRAINT FK_Followup_Dict FOREIGN KEY (dict_id) REFERENCES Followup_Dictionary(id)',
    'SELECT 1'
) INTO @fk_sql 
FROM information_schema.TABLE_CONSTRAINTS 
WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'Followup' AND CONSTRAINT_NAME = 'FK_Followup_Dict';

PREPARE stmt FROM @fk_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT IF(
    COUNT(*) = 0, 
    'ALTER TABLE Followup ADD CONSTRAINT FK_Followup_Status_Dict FOREIGN KEY (status_dict_id) REFERENCES Followup_Dictionary(id)',
    'SELECT 1'
) INTO @fk_sql 
FROM information_schema.TABLE_CONSTRAINTS 
WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'Followup' AND CONSTRAINT_NAME = 'FK_Followup_Status_Dict';

PREPARE stmt FROM @fk_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- --------------------------------------------------------
-- 4. 插入随访类型字典数据（如果不存在）
-- --------------------------------------------------------

-- 随访类型数据
INSERT IGNORE INTO Followup_Dictionary (category, code, name, sort_order) 
VALUES ('FOLLOWUP_TYPE', 'PHONE', '电话随访', 1);

INSERT IGNORE INTO Followup_Dictionary (category, code, name, sort_order) 
VALUES ('FOLLOWUP_TYPE', 'WECHAT', '企业微信随访', 2);

INSERT IGNORE INTO Followup_Dictionary (category, code, name, sort_order) 
VALUES ('FOLLOWUP_TYPE', 'VISIT', '门诊随访', 3);

INSERT IGNORE INTO Followup_Dictionary (category, code, name, sort_order) 
VALUES ('FOLLOWUP_TYPE', 'HOME', '上门随访', 4);

-- 随访状态数据
INSERT IGNORE INTO Followup_Dictionary (category, code, name, sort_order) 
VALUES ('FOLLOWUP_STATUS', 'PENDING', '待随访', 1);

INSERT IGNORE INTO Followup_Dictionary (category, code, name, sort_order) 
VALUES ('FOLLOWUP_STATUS', 'DONE', '已随访', 2);

INSERT IGNORE INTO Followup_Dictionary (category, code, name, sort_order) 
VALUES ('FOLLOWUP_STATUS', 'COMPLETED', '已完成', 3);

INSERT IGNORE INTO Followup_Dictionary (category, code, name, sort_order) 
VALUES ('FOLLOWUP_STATUS', 'CANCELLED', '已取消', 4);

INSERT IGNORE INTO Followup_Dictionary (category, code, name, sort_order) 
VALUES ('FOLLOWUP_STATUS', 'REJECTED', '拒绝参与', 5);

-- --------------------------------------------------------
-- 5. 迁移旧数据（如果存在）
-- --------------------------------------------------------

-- 检查旧的Dictionary表是否存在并迁移数据
SELECT IF(
    COUNT(*) > 0,
    'INSERT INTO Followup_Dictionary (category, code, name, description, sort_order, is_active, create_time, update_time)
    SELECT category, code, name, description, sort_order, is_active, create_time, update_time
    FROM Dictionary
    WHERE category IN ("FOLLOWUP_TYPE", "FOLLOWUP_STATUS")
    ON DUPLICATE KEY UPDATE Followup_Dictionary.id = Followup_Dictionary.id',
    'SELECT 1'
) INTO @migrate_sql
FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Dictionary';

PREPARE stmt FROM @migrate_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- --------------------------------------------------------
-- 6. 添加测试数据
-- --------------------------------------------------------

-- 获取字典ID
SET @followup_phone_id = 0;
SET @followup_status_done_id = 0;

SELECT id INTO @followup_phone_id FROM Followup_Dictionary 
WHERE category = 'FOLLOWUP_TYPE' AND code = 'PHONE' LIMIT 1;

SELECT id INTO @followup_status_done_id FROM Followup_Dictionary 
WHERE category = 'FOLLOWUP_STATUS' AND code = 'DONE' LIMIT 1;

-- 检查是否已有随访记录，如果没有则插入测试数据
SELECT IF(
    COUNT(*) = 0,
    CONCAT('INSERT INTO Followup (customer_id, dict_id, followup_role, role_id, staff_id, followup_date, content, status_dict_id, operator_by)
    SELECT 
        (SELECT ID FROM Customer LIMIT 1),
        ', @followup_phone_id, ',
        "测试医生",
        1, -- 默认角色ID
        1, -- 默认人员ID
        CURDATE(),
        "这是一条测试随访记录内容",
        ', @followup_status_done_id, ',
        1  -- 默认操作人ID为1（系统管理员）
        '),
    'SELECT 1'
) INTO @insert_sql
FROM Followup;

PREPARE stmt FROM @insert_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- --------------------------------------------------------
-- 7. 数据迁移：将operator_by从用户名转为用户ID
-- --------------------------------------------------------

-- 创建临时表存储用户名到ID的映射
CREATE TEMPORARY TABLE IF NOT EXISTS temp_user_mapping (
    username VARCHAR(50),
    user_id INT
);

-- 插入系统中已知的用户名和ID映射
-- 注意：实际使用时，应该从系统用户表中获取真实数据
INSERT INTO temp_user_mapping (username, user_id) VALUES 
('管理员', 1),
('系统管理员', 1);

-- 更新随访记录的operator_by字段
-- 1. 将已知用户名转为对应的用户ID
UPDATE Followup f
JOIN temp_user_mapping m ON f.operator_by = m.username
SET f.operator_by = m.user_id
WHERE f.operator_by IS NOT NULL AND f.operator_by REGEXP '^[0-9]+$' = 0;

-- 2. 将未知用户名或空值设为NULL
UPDATE Followup
SET operator_by = NULL
WHERE operator_by IS NOT NULL AND operator_by REGEXP '^[0-9]+$' = 0;

-- 3. 修改operator_by列类型为INT
ALTER TABLE Followup MODIFY COLUMN operator_by INT COMMENT '操作人ID（关联系统用户表）';

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS temp_user_mapping;

COMMIT;

-- 脚本执行完毕
SELECT 'Followup database structure updated successfully' AS Result; 
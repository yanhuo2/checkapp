-- 医院权限控制系统表结构和数据初始化脚本
-- 作者：系统管理员
-- 创建日期：2025-04-15
-- 说明：本脚本用于创建医院权限控制相关的表结构和初始化数据

-- 设置SQL模式，避免某些错误
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- --------------------------------------------------------
-- 1. 确保通用字典表存在
-- --------------------------------------------------------

-- 检查字典表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Dictionary';

-- 如果不存在则创建
IF @table_exists = 0 THEN
    CREATE TABLE Dictionary (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      category VARCHAR(50) NOT NULL COMMENT '类别:ASSIGNMENT_TYPE-分配类型',
      code VARCHAR(50) NOT NULL COMMENT '类型编码',
      name VARCHAR(100) NOT NULL COMMENT '类型名称',
      description TEXT COMMENT '类型描述',
      sort_order INT DEFAULT 0 COMMENT '排序顺序',
      is_active TINYINT DEFAULT 1 COMMENT '是否启用',
      create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uk_category_code (category, code)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通用字典表';
END IF;

-- --------------------------------------------------------
-- 2. 为Customer表添加医院关联字段（如果不存在）
-- --------------------------------------------------------

-- 检查Customer表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Customer';

-- 如果表存在，检查是否需要添加医院ID字段
IF @table_exists > 0 THEN
    -- 检查Hospital_ID字段是否存在
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Customer' AND column_name = 'Hospital_ID';
    
    -- 如果Hospital_ID字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Customer 
        ADD COLUMN Hospital_ID INT NULL COMMENT '所属医院ID';
        
        -- 检查Hospital表是否存在
        SET @hospital_exists = 0;
        SELECT COUNT(*) INTO @hospital_exists FROM information_schema.tables 
        WHERE table_schema = DATABASE() AND table_name = 'Hospital';
        
        -- 如果Hospital表存在，则添加外键约束
        IF @hospital_exists > 0 THEN
            ALTER TABLE Customer
            ADD CONSTRAINT FK_Customer_Hospital FOREIGN KEY (Hospital_ID) REFERENCES Hospital(ID);
        END IF;
    END IF;
END IF;

-- --------------------------------------------------------
-- 3. 为Hospital表添加院区关联字段（如果不存在）
-- --------------------------------------------------------

-- 检查Hospital表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Hospital';

-- 如果表存在，检查是否需要添加院区ID字段
IF @table_exists > 0 THEN
    -- 检查Campus_ID字段是否存在
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Hospital' AND column_name = 'Campus_ID';
    
    -- 如果Campus_ID字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Hospital 
        ADD COLUMN Campus_ID INT NULL COMMENT '所属院区ID';
        
        -- 检查Campus表是否存在
        SET @campus_exists = 0;
        SELECT COUNT(*) INTO @campus_exists FROM information_schema.tables 
        WHERE table_schema = DATABASE() AND table_name = 'Campus';
        
        -- 如果Campus表存在，则添加外键约束
        IF @campus_exists > 0 THEN
            ALTER TABLE Hospital
            ADD CONSTRAINT FK_Hospital_Campus FOREIGN KEY (Campus_ID) REFERENCES Campus(ID);
        END IF;
    END IF;
END IF;

-- --------------------------------------------------------
-- 4. 创建用户-客户分配关系表
-- --------------------------------------------------------

-- 检查用户-客户分配关系表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'User_Customer_Assignment';

-- 如果表不存在，则创建
IF @table_exists = 0 THEN
    CREATE TABLE User_Customer_Assignment (
        ID INT PRIMARY KEY AUTO_INCREMENT,
        User_ID INT NOT NULL COMMENT '用户ID',
        Customer_ID INT NOT NULL COMMENT '客户ID',
        Assignment_Time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '分配时间',
        dict_id BIGINT NOT NULL COMMENT '分配类型ID（关联Dictionary表）',
        Expiry_Time DATETIME NULL COMMENT '临时分配的过期时间',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        INDEX idx_user_id (User_ID),
        INDEX idx_customer_id (Customer_ID),
        INDEX idx_dict_id (dict_id),
        CONSTRAINT FK_Assignment_User FOREIGN KEY (User_ID) REFERENCES User(ID),
        CONSTRAINT FK_Assignment_Customer FOREIGN KEY (Customer_ID) REFERENCES Customer(ID),
        CONSTRAINT FK_Assignment_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id),
        UNIQUE KEY UQ_User_Customer (User_ID, Customer_ID)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户客户分配关系表';
ELSE
    -- 检查表是否需要更新
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'User_Customer_Assignment' AND column_name = 'dict_id';
    
    -- 如果dict_id字段不存在，则进行表结构更新
    IF @column_exists = 0 THEN
        -- 备份旧表
        CREATE TABLE User_Customer_Assignment_Backup LIKE User_Customer_Assignment;
        INSERT INTO User_Customer_Assignment_Backup SELECT * FROM User_Customer_Assignment;
        
        -- 添加新字段
        ALTER TABLE User_Customer_Assignment 
        ADD COLUMN dict_id BIGINT COMMENT '分配类型ID（关联Dictionary表）',
        ADD COLUMN create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        ADD COLUMN update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间';
        
        -- 创建外键关联
        ALTER TABLE User_Customer_Assignment
        ADD CONSTRAINT FK_Assignment_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id);
        
        -- 添加索引
        ALTER TABLE User_Customer_Assignment
        ADD INDEX idx_dict_id (dict_id);
    END IF;
END IF;

-- --------------------------------------------------------
-- 5. 插入分配类型字典数据（如果不存在）
-- --------------------------------------------------------

-- 分配类型数据
INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'ASSIGNMENT_TYPE', 'PRIMARY_DOCTOR', '主责医生', 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'ASSIGNMENT_TYPE' AND code = 'PRIMARY_DOCTOR'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'ASSIGNMENT_TYPE', 'PRIMARY_SERVICE', '主责客服', 2
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'ASSIGNMENT_TYPE' AND code = 'PRIMARY_SERVICE'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'ASSIGNMENT_TYPE', 'TEMPORARY', '临时分配', 3
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'ASSIGNMENT_TYPE' AND code = 'TEMPORARY'
);

-- --------------------------------------------------------
-- 6. 如果存在旧数据，进行数据迁移
-- --------------------------------------------------------

-- 检查Assignment_Type字段是否存在
SET @column_exists = 0;
SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
WHERE table_schema = DATABASE() AND table_name = 'User_Customer_Assignment' AND column_name = 'Assignment_Type';

-- 如果存在旧字段，则进行数据迁移
IF @column_exists > 0 THEN
    -- 迁移分配类型数据
    UPDATE User_Customer_Assignment a
    LEFT JOIN Dictionary d ON 
      d.category = 'ASSIGNMENT_TYPE' AND
      CASE 
        WHEN a.Assignment_Type = 1 THEN d.code = 'PRIMARY_DOCTOR'
        WHEN a.Assignment_Type = 2 THEN d.code = 'PRIMARY_SERVICE'
        WHEN a.Assignment_Type = 3 THEN d.code = 'TEMPORARY'
        ELSE d.code = 'TEMPORARY' -- 默认为临时分配
      END
    SET a.dict_id = d.id
    WHERE a.dict_id IS NULL;
END IF;

-- --------------------------------------------------------
-- 7. 创建医院-用户-客户关联视图（如果不存在）
-- --------------------------------------------------------

-- 检查视图是否存在
SET @view_exists = 0;
SELECT COUNT(*) INTO @view_exists FROM information_schema.views
WHERE table_schema = DATABASE() AND table_name = 'View_Hospital_User_Customer';

-- 如果视图不存在，则创建
IF @view_exists = 0 THEN
    CREATE OR REPLACE VIEW View_Hospital_User_Customer AS
    SELECT 
      u.ID AS User_ID,
      u.Name AS User_Name,
      c.ID AS Campus_ID,
      c.Name AS Campus_Name,
      g.ID AS Group_ID,
      g.Name AS Group_Name,
      h.ID AS Hospital_ID,
      h.name AS Hospital_Name,
      o.ID AS Order_ID,
      o.OrderID AS Order_Number,
      cust.ID AS Customer_ID,
      cust.name AS Customer_Name
    FROM 
      User u
      JOIN Campus c ON u.CampusID = c.ID
      JOIN `Groups` g ON c.GroupID = g.ID
      LEFT JOIN Hospital h ON c.ID = h.Campus_ID
      LEFT JOIN Orders o ON h.ID = o.hospital_id
      LEFT JOIN Customer cust ON o.Customer_ID = cust.ID;
END IF;

COMMIT;

-- 脚本执行完毕
SELECT 'Hospital permission control database structure updated successfully' AS Result; 
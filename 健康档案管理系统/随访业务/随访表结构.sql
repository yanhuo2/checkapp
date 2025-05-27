-- 随访业务表结构和数据初始化脚本
-- 作者：系统管理员
-- 创建日期：2025-04-15
-- 说明：本脚本用于创建随访业务相关的表结构和初始化数据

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
      category VARCHAR(50) NOT NULL COMMENT '类别:FOLLOWUP_TYPE-随访类型,FOLLOWUP_STATUS-随访状态',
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
-- 2. 创建或修改随访记录表
-- --------------------------------------------------------

-- 检查随访记录表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Followup';

-- 如果表不存在，则创建
IF @table_exists = 0 THEN
    CREATE TABLE Followup (
        ID INT PRIMARY KEY AUTO_INCREMENT,
        customer_id INT NOT NULL COMMENT '客户ID（外键，关联Customer.ID）',
        dict_id BIGINT NOT NULL COMMENT '字典类型ID（外键，关联Dictionary表，存储随访类型）',
        followup_role VARCHAR(50) COMMENT '随访角色（如医生、健管师等）',
        followup_date DATE NOT NULL COMMENT '随访日期',
        content TEXT COMMENT '随访内容',
        next_followup_date DATE COMMENT '下次随访日期（可选，非必填）',
        status_dict_id BIGINT NOT NULL COMMENT '字典类型ID（外键，关联Dictionary表，存储随访状态）',
        operator_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
        operator_by VARCHAR(50) COMMENT '操作人',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        INDEX idx_customer_id (customer_id),
        INDEX idx_dict_id (dict_id),
        INDEX idx_status_dict_id (status_dict_id),
        CONSTRAINT FK_Followup_Customer FOREIGN KEY (customer_id) REFERENCES Customer(ID),
        CONSTRAINT FK_Followup_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id),
        CONSTRAINT FK_Followup_Status_Dict FOREIGN KEY (status_dict_id) REFERENCES Dictionary(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户随访记录表';
ELSE
    -- 检查表是否需要更新
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Followup' AND column_name = 'dict_id';
    
    -- 如果dict_id字段不存在，则进行表结构更新
    IF @column_exists = 0 THEN
        -- 备份旧表
        CREATE TABLE Followup_Backup LIKE Followup;
        INSERT INTO Followup_Backup SELECT * FROM Followup;
        
        -- 添加新字段
        ALTER TABLE Followup 
        ADD COLUMN dict_id BIGINT COMMENT '字典类型ID（关联Dictionary表，存储随访类型）',
        ADD COLUMN status_dict_id BIGINT COMMENT '字典类型ID（关联Dictionary表，存储随访状态）',
        ADD COLUMN create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        ADD COLUMN update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间';
        
        -- 创建外键关联
        ALTER TABLE Followup
        ADD CONSTRAINT FK_Followup_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id),
        ADD CONSTRAINT FK_Followup_Status_Dict FOREIGN KEY (status_dict_id) REFERENCES Dictionary(id);
        
        -- 添加索引
        ALTER TABLE Followup
        ADD INDEX idx_dict_id (dict_id),
        ADD INDEX idx_status_dict_id (status_dict_id);
    END IF;
END IF;

-- --------------------------------------------------------
-- 3. 插入随访类型字典数据（如果不存在）
-- --------------------------------------------------------

-- 随访类型数据
INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'FOLLOWUP_TYPE', 'PHONE', '电话随访', 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'FOLLOWUP_TYPE' AND code = 'PHONE'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'FOLLOWUP_TYPE', 'WECHAT', '企业微信随访', 2
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'FOLLOWUP_TYPE' AND code = 'WECHAT'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'FOLLOWUP_TYPE', 'VISIT', '门诊随访', 3
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'FOLLOWUP_TYPE' AND code = 'VISIT'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'FOLLOWUP_TYPE', 'HOME', '上门随访', 4
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'FOLLOWUP_TYPE' AND code = 'HOME'
);

-- 随访状态数据
INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'FOLLOWUP_STATUS', 'PENDING', '待随访', 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'FOLLOWUP_STATUS' AND code = 'PENDING'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'FOLLOWUP_STATUS', 'DONE', '已随访', 2
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'FOLLOWUP_STATUS' AND code = 'DONE'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'FOLLOWUP_STATUS', 'COMPLETED', '已完成', 3
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'FOLLOWUP_STATUS' AND code = 'COMPLETED'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'FOLLOWUP_STATUS', 'CANCELLED', '已取消', 4
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'FOLLOWUP_STATUS' AND code = 'CANCELLED'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'FOLLOWUP_STATUS', 'REJECTED', '拒绝参与', 5
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'FOLLOWUP_STATUS' AND code = 'REJECTED'
);

-- --------------------------------------------------------
-- 4. 如果存在旧数据，进行数据迁移
-- --------------------------------------------------------

-- 检查followup_type字段是否存在
SET @column_exists = 0;
SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
WHERE table_schema = DATABASE() AND table_name = 'Followup' AND column_name = 'followup_type';

-- 如果存在旧字段，则进行数据迁移
IF @column_exists > 0 THEN
    -- 迁移随访类型数据
    UPDATE Followup f
    LEFT JOIN Dictionary d ON 
      d.category = 'FOLLOWUP_TYPE' AND
      CASE 
        WHEN f.followup_type = '电话' THEN d.code = 'PHONE'
        WHEN f.followup_type = '企业微信' THEN d.code = 'WECHAT'
        WHEN f.followup_type = '门诊' THEN d.code = 'VISIT'
        WHEN f.followup_type = '上门' THEN d.code = 'HOME'
        ELSE d.code = 'PHONE' -- 默认为电话随访
      END
    SET f.dict_id = d.id
    WHERE f.dict_id IS NULL;
    
    -- 检查status字段是否存在
    SET @status_exists = 0;
    SELECT COUNT(*) INTO @status_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Followup' AND column_name = 'status';
    
    -- 如果存在status字段，则迁移随访状态数据
    IF @status_exists > 0 THEN
        UPDATE Followup f
        LEFT JOIN Dictionary d ON 
          d.category = 'FOLLOWUP_STATUS' AND
          CASE 
            WHEN f.status = '待随访' THEN d.code = 'PENDING'
            WHEN f.status = '已随访' THEN d.code = 'DONE'
            WHEN f.status = '已完成' THEN d.code = 'COMPLETED'
            WHEN f.status = '已取消' THEN d.code = 'CANCELLED'
            WHEN f.status = '拒绝参与' THEN d.code = 'REJECTED'
            ELSE d.code = 'PENDING' -- 默认为待随访
          END
        SET f.status_dict_id = d.id
        WHERE f.status_dict_id IS NULL;
    END IF;
END IF;

COMMIT;

-- 脚本执行完毕
SELECT 'Followup database structure updated successfully' AS Result; 
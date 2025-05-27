-- 建议模块业务表结构和数据初始化脚本
-- 作者：系统管理员
-- 创建日期：2025-05-27
-- 说明：本脚本用于创建建议模块相关的表结构和初始化数据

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
      category VARCHAR(50) NOT NULL COMMENT '类别:ADVICE_MODULE-建议模块,ADVICE_TYPE-建议类型',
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
-- 2. 创建或修改建议内容表
-- --------------------------------------------------------

-- 检查建议内容表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Advice';

-- 如果表不存在，则创建
IF @table_exists = 0 THEN
    CREATE TABLE Advice (
        ID INT PRIMARY KEY AUTO_INCREMENT,
        Customer_ID INT NOT NULL COMMENT '关联客户ID',
        Advice_Module_ID INT NULL COMMENT '关联建议模块ID（已废弃，使用dict_id代替）',
        Advice_Type_ID INT NULL COMMENT '关联建议类型ID（已废弃，使用type_dict_id代替）',
        dict_id BIGINT NOT NULL COMMENT '建议模块ID（关联Dictionary表）',
        type_dict_id BIGINT NOT NULL COMMENT '建议类型ID（关联Dictionary表）',
        Advice_Text TEXT NOT NULL COMMENT '建议内容',
        Assign_User_ID INT COMMENT '分配人ID',
        Advice_User_ID INT COMMENT '建议人ID',
        datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        Enable TINYINT DEFAULT 0 COMMENT '启用状态（0:待审核 1:已审核通过 2:审核不通过）',
        Audit_User_ID INT NULL COMMENT '审核人ID',
        Audit_Time TIMESTAMP NULL COMMENT '审核时间',
        Audit_Remark TEXT NULL COMMENT '审核备注',
        AI_Created TINYINT DEFAULT 0 COMMENT '是否AI生成',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_customer_id (Customer_ID),
        INDEX idx_dict_id (dict_id),
        INDEX idx_type_dict_id (type_dict_id),
        CONSTRAINT FK_Advice_Customer FOREIGN KEY (Customer_ID) REFERENCES Customer(ID),
        CONSTRAINT FK_Advice_Module_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id),
        CONSTRAINT FK_Advice_Type_Dict FOREIGN KEY (type_dict_id) REFERENCES Dictionary(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='建议内容表';
ELSE
    -- 检查表是否需要更新
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Advice' AND column_name = 'dict_id';
    
    -- 如果dict_id字段不存在，则添加新字段
    IF @column_exists = 0 THEN
        ALTER TABLE Advice 
        ADD COLUMN dict_id BIGINT COMMENT '建议模块ID（关联Dictionary表）',
        ADD COLUMN type_dict_id BIGINT COMMENT '建议类型ID（关联Dictionary表）',
        ADD COLUMN Audit_User_ID INT NULL COMMENT '审核人ID',
        ADD COLUMN Audit_Time TIMESTAMP NULL COMMENT '审核时间',
        ADD COLUMN Audit_Remark TEXT NULL COMMENT '审核备注',
        ADD COLUMN create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
        
        -- 创建外键关联
        ALTER TABLE Advice
        ADD CONSTRAINT FK_Advice_Module_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id),
        ADD CONSTRAINT FK_Advice_Type_Dict FOREIGN KEY (type_dict_id) REFERENCES Dictionary(id);
        
        -- 添加索引
        ALTER TABLE Advice
        ADD INDEX idx_dict_id (dict_id),
        ADD INDEX idx_type_dict_id (type_dict_id);
    END IF;
    
    -- 检查Customer_ID字段是否存在
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Advice' AND column_name = 'Customer_ID';
    
    -- 如果Customer_ID字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Advice 
        ADD COLUMN Customer_ID INT NOT NULL COMMENT '关联客户ID' AFTER ID;
        
        -- 创建外键关联
        ALTER TABLE Advice
        ADD CONSTRAINT FK_Advice_Customer FOREIGN KEY (Customer_ID) REFERENCES Customer(ID);
        
        -- 添加索引
        ALTER TABLE Advice
        ADD INDEX idx_customer_id (Customer_ID);
        
        -- 从Orders表中获取Customer_ID填充到Advice表中
        UPDATE Advice a
        JOIN Orders o ON a.OrderID = o.ID
        SET a.Customer_ID = o.Customer_ID
        WHERE a.Customer_ID IS NULL OR a.Customer_ID = 0;
    END IF;
END IF;

-- --------------------------------------------------------
-- 3. 创建或修改建议编辑日志表
-- --------------------------------------------------------

-- 检查建议编辑日志表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Advice_Edit_Log';

-- 如果表不存在，则创建
IF @table_exists = 0 THEN
    CREATE TABLE Advice_Edit_Log (
        ID INT PRIMARY KEY AUTO_INCREMENT,
        Advice_ID INT NOT NULL COMMENT '关联建议ID',
        Advice_Text TEXT NOT NULL COMMENT '编辑内容',
        Advice_Type_ID INT NULL COMMENT '关联建议类型ID（已废弃，使用type_dict_id代替）',
        type_dict_id BIGINT NOT NULL COMMENT '建议类型ID（关联Dictionary表）',
        Submit_User_ID INT COMMENT '编辑人ID',
        Submit_Time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '编辑时间',
        Is_AI_Generated TINYINT DEFAULT 0 COMMENT '是否AI生成',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_advice_id (Advice_ID),
        INDEX idx_type_dict_id (type_dict_id),
        CONSTRAINT FK_Edit_Log_Advice FOREIGN KEY (Advice_ID) REFERENCES Advice(ID),
        CONSTRAINT FK_Edit_Log_Type_Dict FOREIGN KEY (type_dict_id) REFERENCES Dictionary(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='建议编辑日志表';
ELSE
    -- 检查表是否需要更新
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Advice_Edit_Log' AND column_name = 'type_dict_id';
    
    -- 如果type_dict_id字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Advice_Edit_Log 
        ADD COLUMN type_dict_id BIGINT COMMENT '建议类型ID（关联Dictionary表）',
        ADD COLUMN create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
        
        -- 创建外键关联
        ALTER TABLE Advice_Edit_Log
        ADD CONSTRAINT FK_Edit_Log_Type_Dict FOREIGN KEY (type_dict_id) REFERENCES Dictionary(id);
        
        -- 添加索引
        ALTER TABLE Advice_Edit_Log
        ADD INDEX idx_type_dict_id (type_dict_id);
    END IF;
END IF;

-- --------------------------------------------------------
-- 4. 插入建议模块和建议类型字典数据（如果不存在）
-- --------------------------------------------------------

-- 建议模块数据
INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'ADVICE_MODULE', 'BMI', 'BMI管理', 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'ADVICE_MODULE' AND code = 'BMI'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'ADVICE_MODULE', 'BLOOD_LIPID', '血脂管理', 2
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'ADVICE_MODULE' AND code = 'BLOOD_LIPID'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'ADVICE_MODULE', 'PERIMENOPAUSE', '围绝经期管理', 3
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'ADVICE_MODULE' AND code = 'PERIMENOPAUSE'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'ADVICE_MODULE', 'OVARY', '卵巢管理', 4
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'ADVICE_MODULE' AND code = 'OVARY'
);

-- 建议类型数据
INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'ADVICE_TYPE', 'HEALTH', '健康建议', 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'ADVICE_TYPE' AND code = 'HEALTH'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'ADVICE_TYPE', 'DIET', '饮食建议', 2
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'ADVICE_TYPE' AND code = 'DIET'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'ADVICE_TYPE', 'EXERCISE', '运动建议', 3
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'ADVICE_TYPE' AND code = 'EXERCISE'
);

-- --------------------------------------------------------
-- 5. 如果存在旧数据，进行数据迁移
-- --------------------------------------------------------

-- 检查Advice_Module_ID字段是否存在且有数据
SET @column_exists = 0;
SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
WHERE table_schema = DATABASE() AND table_name = 'Advice' AND column_name = 'Advice_Module_ID';

-- 如果存在旧字段且dict_id已添加，则进行数据迁移
IF @column_exists > 0 THEN
    -- 检查dict_id字段是否存在
    SET @dict_exists = 0;
    SELECT COUNT(*) INTO @dict_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Advice' AND column_name = 'dict_id';
    
    IF @dict_exists > 0 THEN
        -- 迁移建议模块数据
        UPDATE Advice a
        JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
        JOIN Dictionary d ON d.category = 'ADVICE_MODULE' AND 
            CASE 
                WHEN am.Name = 'BMI管理' THEN d.code = 'BMI'
                WHEN am.Name = '血脂管理' THEN d.code = 'BLOOD_LIPID'
                WHEN am.Name = '围绝经期管理' THEN d.code = 'PERIMENOPAUSE'
                WHEN am.Name = '卵巢管理' THEN d.code = 'OVARY'
                ELSE d.code = 'BMI' -- 默认为BMI管理
            END
        SET a.dict_id = d.id
        WHERE a.dict_id IS NULL AND a.Advice_Module_ID IS NOT NULL;
        
        -- 迁移建议类型数据
        UPDATE Advice a
        JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
        JOIN Dictionary d ON d.category = 'ADVICE_TYPE' AND 
            CASE 
                WHEN at.Name = '健康建议' THEN d.code = 'HEALTH'
                WHEN at.Name = '饮食建议' THEN d.code = 'DIET'
                WHEN at.Name = '运动建议' THEN d.code = 'EXERCISE'
                ELSE d.code = 'HEALTH' -- 默认为健康建议
            END
        SET a.type_dict_id = d.id
        WHERE a.type_dict_id IS NULL AND a.Advice_Type_ID IS NOT NULL;
    END IF;
END IF;

-- 检查Advice_Edit_Log表中的Advice_Type_ID字段是否存在且有数据
SET @column_exists = 0;
SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
WHERE table_schema = DATABASE() AND table_name = 'Advice_Edit_Log' AND column_name = 'Advice_Type_ID';

-- 如果存在旧字段且type_dict_id已添加，则进行数据迁移
IF @column_exists > 0 THEN
    -- 检查type_dict_id字段是否存在
    SET @dict_exists = 0;
    SELECT COUNT(*) INTO @dict_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Advice_Edit_Log' AND column_name = 'type_dict_id';
    
    IF @dict_exists > 0 THEN
        -- 迁移建议类型数据
        UPDATE Advice_Edit_Log ael
        JOIN Advice_Type at ON ael.Advice_Type_ID = at.ID
        JOIN Dictionary d ON d.category = 'ADVICE_TYPE' AND 
            CASE 
                WHEN at.Name = '健康建议' THEN d.code = 'HEALTH'
                WHEN at.Name = '饮食建议' THEN d.code = 'DIET'
                WHEN at.Name = '运动建议' THEN d.code = 'EXERCISE'
                ELSE d.code = 'HEALTH' -- 默认为健康建议
            END
        SET ael.type_dict_id = d.id
        WHERE ael.type_dict_id IS NULL AND ael.Advice_Type_ID IS NOT NULL;
    END IF;
END IF;

COMMIT;

-- 脚本执行完毕
SELECT 'Advice module database structure updated successfully' AS Result; 
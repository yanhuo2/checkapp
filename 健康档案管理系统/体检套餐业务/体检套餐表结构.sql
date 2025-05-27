-- 体检套餐业务表结构和数据初始化脚本
-- 作者：系统管理员
-- 创建日期：2025-04-15
-- 说明：本脚本用于创建体检套餐相关的表结构和初始化数据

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
      category VARCHAR(50) NOT NULL COMMENT '类别:PACKAGE_TYPE-套餐类型,EXAM_CATEGORY-检查项目类别',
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
-- 2. 创建或修改体检套餐表
-- --------------------------------------------------------

-- 检查体检套餐表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Package';

-- 如果表不存在，则创建
IF @table_exists = 0 THEN
    CREATE TABLE Package (
        ID INT PRIMARY KEY AUTO_INCREMENT,
        Package_Name VARCHAR(255) NOT NULL COMMENT '套餐名称',
        Description TEXT COMMENT '套餐描述',
        dict_id BIGINT COMMENT '套餐类型ID（关联Dictionary表）',
        Price DECIMAL(10,2) COMMENT '套餐价格',
        is_active TINYINT DEFAULT 1 COMMENT '是否启用',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_dict_id (dict_id),
        CONSTRAINT FK_Package_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='体检套餐表';
ELSE
    -- 检查表是否需要更新
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Package' AND column_name = 'dict_id';
    
    -- 如果dict_id字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Package 
        ADD COLUMN dict_id BIGINT COMMENT '套餐类型ID（关联Dictionary表）',
        ADD COLUMN is_active TINYINT DEFAULT 1 COMMENT '是否启用',
        ADD COLUMN create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
        
        -- 创建外键关联
        ALTER TABLE Package
        ADD CONSTRAINT FK_Package_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id);
        
        -- 添加索引
        ALTER TABLE Package
        ADD INDEX idx_dict_id (dict_id);
    END IF;
END IF;

-- --------------------------------------------------------
-- 3. 创建或修改体检项目表
-- --------------------------------------------------------

-- 检查体检项目表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Exam';

-- 如果表不存在，则创建（注意：实际情况中这个表可能已经存在）
IF @table_exists = 0 THEN
    CREATE TABLE Exam (
        ID INT PRIMARY KEY AUTO_INCREMENT,
        Exam_ID VARCHAR(255) NOT NULL COMMENT '项目编码',
        Exam_Name VARCHAR(255) NOT NULL COMMENT '项目名称',
        dict_id BIGINT COMMENT '项目类别ID（关联Dictionary表）',
        Description TEXT COMMENT '项目描述',
        is_active TINYINT DEFAULT 1 COMMENT '是否启用',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_dict_id (dict_id),
        CONSTRAINT FK_Exam_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='体检项目表';
ELSE
    -- 检查表是否需要更新
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Exam' AND column_name = 'dict_id';
    
    -- 如果dict_id字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Exam 
        ADD COLUMN dict_id BIGINT COMMENT '项目类别ID（关联Dictionary表）',
        ADD COLUMN is_active TINYINT DEFAULT 1 COMMENT '是否启用',
        ADD COLUMN create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
        
        -- 创建外键关联
        ALTER TABLE Exam
        ADD CONSTRAINT FK_Exam_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id);
        
        -- 添加索引
        ALTER TABLE Exam
        ADD INDEX idx_dict_id (dict_id);
    END IF;
END IF;

-- --------------------------------------------------------
-- 4. 创建或修改套餐-项目关联表
-- --------------------------------------------------------

-- 检查套餐-项目关联表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Package_Exam';

-- 如果表不存在，则创建
IF @table_exists = 0 THEN
    CREATE TABLE Package_Exam (
        ID INT PRIMARY KEY AUTO_INCREMENT,
        package_id INT NOT NULL COMMENT '体检套餐ID',
        exam_id INT NOT NULL COMMENT '体检项目ID',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_package_id (package_id),
        INDEX idx_exam_id (exam_id),
        CONSTRAINT FK_Package_Exam_Package FOREIGN KEY (package_id) REFERENCES Package(ID),
        CONSTRAINT FK_Package_Exam_Exam FOREIGN KEY (exam_id) REFERENCES Exam(ID),
        UNIQUE KEY UQ_Package_Exam (package_id, exam_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='套餐-项目关联表';
ELSE
    -- 检查表是否需要更新
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Package_Exam' AND column_name = 'create_time';
    
    -- 如果create_time字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Package_Exam 
        ADD COLUMN create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
    END IF;
END IF;

-- --------------------------------------------------------
-- 5. 修改Orders表，添加package_id字段（如果不存在）
-- --------------------------------------------------------

-- 检查Orders表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Orders';

-- 如果表存在，检查是否需要添加package_id字段
IF @table_exists > 0 THEN
    -- 检查package_id字段是否存在
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Orders' AND column_name = 'package_id';
    
    -- 如果package_id字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Orders 
        ADD COLUMN package_id INT COMMENT '体检套餐ID';
        
        -- 创建外键关联
        ALTER TABLE Orders
        ADD CONSTRAINT FK_Orders_Package FOREIGN KEY (package_id) REFERENCES Package(ID);
        
        -- 添加索引
        ALTER TABLE Orders
        ADD INDEX idx_package_id (package_id);
    END IF;
END IF;

-- --------------------------------------------------------
-- 6. 插入套餐类型字典数据（如果不存在）
-- --------------------------------------------------------

-- 套餐类型数据
INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'PACKAGE_TYPE', 'BASIC', '基础套餐', 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'PACKAGE_TYPE' AND code = 'BASIC'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'PACKAGE_TYPE', 'ADVANCED', '高级套餐', 2
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'PACKAGE_TYPE' AND code = 'ADVANCED'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'PACKAGE_TYPE', 'PREMIUM', '尊享套餐', 3
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'PACKAGE_TYPE' AND code = 'PREMIUM'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'PACKAGE_TYPE', 'CUSTOMIZED', '定制套餐', 4
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'PACKAGE_TYPE' AND code = 'CUSTOMIZED'
);

-- 检查项目类别数据
INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'EXAM_CATEGORY', 'BLOOD', '血液检查', 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'EXAM_CATEGORY' AND code = 'BLOOD'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'EXAM_CATEGORY', 'IMAGING', '影像检查', 2
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'EXAM_CATEGORY' AND code = 'IMAGING'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'EXAM_CATEGORY', 'FUNCTION', '功能检查', 3
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'EXAM_CATEGORY' AND code = 'FUNCTION'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'EXAM_CATEGORY', 'SPECIALIZED', '专科检查', 4
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'EXAM_CATEGORY' AND code = 'SPECIALIZED'
);

-- --------------------------------------------------------
-- 7. 示例数据插入（如果需要）
-- --------------------------------------------------------

-- 插入示例套餐（如果不存在）
SET @basic_package_exists = 0;
SELECT COUNT(*) INTO @basic_package_exists FROM Package WHERE Package_Name = '基础体检套餐';

IF @basic_package_exists = 0 THEN
    -- 获取基础套餐类型ID
    SET @basic_type_id = NULL;
    SELECT id INTO @basic_type_id FROM Dictionary WHERE category = 'PACKAGE_TYPE' AND code = 'BASIC' LIMIT 1;
    
    IF @basic_type_id IS NOT NULL THEN
        INSERT INTO Package (Package_Name, Description, dict_id, Price, is_active)
        VALUES ('基础体检套餐', '包含基础体检项目', @basic_type_id, 299.00, 1);
    END IF;
END IF;

COMMIT;

-- 脚本执行完毕
SELECT 'Package exam database structure updated successfully' AS Result; 
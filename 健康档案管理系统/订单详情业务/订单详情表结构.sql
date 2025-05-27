-- 订单详情业务表结构和数据初始化脚本
-- 作者：系统管理员
-- 创建日期：2025-04-15
-- 说明：本脚本用于创建订单详情中既往病史、用药信息、生活质量三大块的表结构和初始化数据

-- 设置SQL模式，避免某些错误
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- --------------------------------------------------------
-- 1. 创建通用字典表（如果不存在）
-- --------------------------------------------------------

-- 检查字典表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Dictionary';

-- 如果不存在则创建
SET @create_dict_table = CONCAT("
CREATE TABLE IF NOT EXISTS `Dictionary` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
  `category` VARCHAR(50) NOT NULL COMMENT '类别:MEDICAL_HISTORY-病史类型,MEDICATION-用药类型,LIFESTYLE-生活方式类型',
  `code` VARCHAR(50) NOT NULL COMMENT '类型编码',
  `name` VARCHAR(100) NOT NULL COMMENT '类型名称',
  `description` TEXT COMMENT '类型描述',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `is_active` TINYINT DEFAULT 1 COMMENT '是否启用',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_category_code` (`category`, `code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通用字典表';");

PREPARE stmt FROM @create_dict_table;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- --------------------------------------------------------
-- 2. 创建或修改既往病史表
-- --------------------------------------------------------

-- 检查既往病史表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Customer_Medical_History';

-- 如果表存在，检查是否需要添加新字段
IF @table_exists > 0 THEN
    -- 检查dict_id字段是否存在
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Customer_Medical_History' AND column_name = 'dict_id';
    
    -- 如果dict_id字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Customer_Medical_History 
        ADD COLUMN dict_id BIGINT COMMENT '字典类型ID',
        ADD COLUMN operator VARCHAR(50) COMMENT '操作人';
        
        -- 创建外键关联
        ALTER TABLE Customer_Medical_History
        ADD CONSTRAINT FK_Medical_History_Dict
        FOREIGN KEY (dict_id) REFERENCES Dictionary(id);
    END IF;
ELSE
    -- 如果表不存在，则创建
    CREATE TABLE Customer_Medical_History (
        history_id BIGINT PRIMARY KEY AUTO_INCREMENT,
        customer_id BIGINT NOT NULL COMMENT '客户ID',
        dict_id BIGINT NOT NULL COMMENT '字典类型ID',
        content TEXT NOT NULL COMMENT '内容描述',
        operator VARCHAR(50) COMMENT '操作人',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_customer_id (customer_id),
        INDEX idx_dict_id (dict_id),
        CONSTRAINT FK_Customer_Medical_History FOREIGN KEY (customer_id) REFERENCES Customer(ID),
        CONSTRAINT FK_Medical_History_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户既往病史表';
END IF;

-- --------------------------------------------------------
-- 3. 创建或修改用药信息表
-- --------------------------------------------------------

-- 检查用药信息表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Customer_Medication';

-- 如果表存在，检查是否需要添加新字段
IF @table_exists > 0 THEN
    -- 检查dict_id字段是否存在
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Customer_Medication' AND column_name = 'dict_id';
    
    -- 如果dict_id字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Customer_Medication 
        ADD COLUMN dict_id BIGINT COMMENT '字典类型ID',
        ADD COLUMN operator VARCHAR(50) COMMENT '操作人';
        
        -- 创建外键关联
        ALTER TABLE Customer_Medication
        ADD CONSTRAINT FK_Medication_Dict
        FOREIGN KEY (dict_id) REFERENCES Dictionary(id);
    END IF;
ELSE
    -- 如果表不存在，则创建
    CREATE TABLE Customer_Medication (
        medication_id BIGINT PRIMARY KEY AUTO_INCREMENT,
        customer_id BIGINT NOT NULL COMMENT '客户ID',
        dict_id BIGINT NOT NULL COMMENT '字典类型ID',
        content TEXT NOT NULL COMMENT '内容描述',
        operator VARCHAR(50) COMMENT '操作人',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_customer_id (customer_id),
        INDEX idx_dict_id (dict_id),
        CONSTRAINT FK_Customer_Medication FOREIGN KEY (customer_id) REFERENCES Customer(ID),
        CONSTRAINT FK_Medication_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户用药信息表';
END IF;

-- --------------------------------------------------------
-- 4. 创建生活质量明细表（新表）
-- --------------------------------------------------------

-- 检查生活质量明细表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Customer_Lifestyle_Detail';

-- 如果表不存在，则创建
IF @table_exists = 0 THEN
    CREATE TABLE Customer_Lifestyle_Detail (
        detail_id BIGINT PRIMARY KEY AUTO_INCREMENT,
        customer_id BIGINT NOT NULL COMMENT '客户ID',
        dict_id BIGINT NOT NULL COMMENT '字典类型ID',
        content TEXT NOT NULL COMMENT '内容描述',
        operator VARCHAR(50) COMMENT '操作人',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_customer_id (customer_id),
        INDEX idx_dict_id (dict_id),
        CONSTRAINT FK_Customer_Lifestyle FOREIGN KEY (customer_id) REFERENCES Customer(ID),
        CONSTRAINT FK_Lifestyle_Dict FOREIGN KEY (dict_id) REFERENCES Dictionary(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户生活质量明细表';
END IF;

-- --------------------------------------------------------
-- 5. 插入字典数据（如果不存在）
-- --------------------------------------------------------

-- 病史类型数据
INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'MEDICAL_HISTORY', 'SURGERY', '手术史', 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'MEDICAL_HISTORY' AND code = 'SURGERY'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'MEDICAL_HISTORY', 'ALLERGY', '过敏史', 2
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'MEDICAL_HISTORY' AND code = 'ALLERGY'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'MEDICAL_HISTORY', 'CHRONIC', '慢性病', 3
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'MEDICAL_HISTORY' AND code = 'CHRONIC'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'MEDICAL_HISTORY', 'GENETIC', '遗传疾病', 4
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'MEDICAL_HISTORY' AND code = 'GENETIC'
);

-- 用药类型数据
INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'MEDICATION', 'LONG_TERM', '长期用药', 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'MEDICATION' AND code = 'LONG_TERM'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'MEDICATION', 'VACCINE', '疫苗接种记录', 2
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'MEDICATION' AND code = 'VACCINE'
);

-- 生活方式类型数据
INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'LIFESTYLE', 'EXERCISE', '运动情况', 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'LIFESTYLE' AND code = 'EXERCISE'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'LIFESTYLE', 'DIET', '饮食习惯', 2
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'LIFESTYLE' AND code = 'DIET'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'LIFESTYLE', 'SLEEP', '睡眠情况', 3
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'LIFESTYLE' AND code = 'SLEEP'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'LIFESTYLE', 'MENTAL', '心理状态', 4
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'LIFESTYLE' AND code = 'MENTAL'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'LIFESTYLE', 'SMOKING', '吸烟情况', 5
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'LIFESTYLE' AND code = 'SMOKING'
);

INSERT INTO Dictionary (category, code, name, sort_order) 
SELECT 'LIFESTYLE', 'DRINKING', '饮酒情况', 6
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Dictionary 
    WHERE category = 'LIFESTYLE' AND code = 'DRINKING'
);

-- 如果存在旧数据，进行数据迁移
-- 根据现有history_type字段填充dict_id（如果表存在且有旧数据）
SET @column_exists = 0;
SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
WHERE table_schema = DATABASE() AND table_name = 'Customer_Medical_History' AND column_name = 'history_type';

IF @column_exists > 0 THEN
    UPDATE Customer_Medical_History m
    JOIN Dictionary d ON 
      d.category = 'MEDICAL_HISTORY' AND
      CASE 
        WHEN m.history_type = 1 THEN d.code = 'SURGERY'
        WHEN m.history_type = 2 THEN d.code = 'ALLERGY'
        WHEN m.history_type = 3 THEN d.code = 'CHRONIC'
        WHEN m.history_type = 4 THEN d.code = 'GENETIC'
      END
    SET m.dict_id = d.id
    WHERE m.dict_id IS NULL;
END IF;

-- 根据现有medication_type字段填充dict_id（如果表存在且有旧数据）
SET @column_exists = 0;
SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
WHERE table_schema = DATABASE() AND table_name = 'Customer_Medication' AND column_name = 'medication_type';

IF @column_exists > 0 THEN
    UPDATE Customer_Medication m
    JOIN Dictionary d ON 
      d.category = 'MEDICATION' AND
      CASE 
        WHEN m.medication_type = 1 THEN d.code = 'LONG_TERM'
        WHEN m.medication_type = 2 THEN d.code = 'VACCINE'
      END
    SET m.dict_id = d.id
    WHERE m.dict_id IS NULL;
END IF;

COMMIT;

-- 脚本执行完毕
SELECT 'Database structure updated successfully' AS Result; 
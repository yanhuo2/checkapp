-- 建议模块业务表结构和数据初始化脚本
-- 作者：系统管理员
-- 创建日期：2025-05-27
-- 说明：本脚本用于创建建议模块相关的表结构和初始化数据

-- 设置SQL模式，避免某些错误
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- --------------------------------------------------------
-- 1. 创建或修改建议模块表
-- --------------------------------------------------------

-- 检查建议模块表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Advice_Module';

-- 如果表不存在，则创建
IF @table_exists = 0 THEN
    CREATE TABLE Advice_Module (
        ID INT PRIMARY KEY AUTO_INCREMENT,
        Name VARCHAR(100) NOT NULL COMMENT '模块名称',
        Description TEXT COMMENT '模块描述',
        sort_order INT DEFAULT 0 COMMENT '排序顺序',
        is_active TINYINT DEFAULT 1 COMMENT '是否启用',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='建议模块表';
ELSE
    -- 检查表是否需要更新
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Advice_Module' AND column_name = 'sort_order';
    
    -- 如果sort_order字段不存在，则添加新字段
    IF @column_exists = 0 THEN
        ALTER TABLE Advice_Module 
        ADD COLUMN sort_order INT DEFAULT 0 COMMENT '排序顺序',
        ADD COLUMN is_active TINYINT DEFAULT 1 COMMENT '是否启用',
        ADD COLUMN create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
    END IF;
END IF;

-- --------------------------------------------------------
-- 2. 创建或修改建议类型表
-- --------------------------------------------------------

-- 检查建议类型表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Advice_Type';

-- 如果表不存在，则创建
IF @table_exists = 0 THEN
    CREATE TABLE Advice_Type (
        ID INT PRIMARY KEY AUTO_INCREMENT,
        Name VARCHAR(100) NOT NULL COMMENT '类型名称',
        Description TEXT COMMENT '类型描述',
        sort_order INT DEFAULT 0 COMMENT '排序顺序',
        is_active TINYINT DEFAULT 1 COMMENT '是否启用',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='建议类型表';
ELSE
    -- 检查表是否需要更新
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Advice_Type' AND column_name = 'sort_order';
    
    -- 如果sort_order字段不存在，则添加新字段
    IF @column_exists = 0 THEN
        ALTER TABLE Advice_Type 
        ADD COLUMN sort_order INT DEFAULT 0 COMMENT '排序顺序',
        ADD COLUMN is_active TINYINT DEFAULT 1 COMMENT '是否启用',
        ADD COLUMN create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
    END IF;
END IF;

-- --------------------------------------------------------
-- 3. 创建或修改模块-类型多对多关系表
-- --------------------------------------------------------

-- 检查模块-类型多对多关系表是否存在
SET @table_exists = 0;
SELECT COUNT(*) INTO @table_exists FROM information_schema.tables 
WHERE table_schema = DATABASE() AND table_name = 'Advice_Module_Advice_Type';

-- 如果表不存在，则创建
IF @table_exists = 0 THEN
    CREATE TABLE Advice_Module_Advice_Type (
        Advice_Module_ID INT NOT NULL,
        Advice_Type_ID INT NOT NULL,
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (Advice_Module_ID, Advice_Type_ID),
        CONSTRAINT FK_Advice_Module_Rel FOREIGN KEY (Advice_Module_ID) REFERENCES Advice_Module(ID),
        CONSTRAINT FK_Advice_Type_Rel FOREIGN KEY (Advice_Type_ID) REFERENCES Advice_Type(ID)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='模块-类型多对多关系表';
ELSE
    -- 检查表是否需要更新
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Advice_Module_Advice_Type' AND column_name = 'create_time';
    
    -- 如果create_time字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Advice_Module_Advice_Type 
        ADD COLUMN create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
    END IF;
END IF;

-- --------------------------------------------------------
-- 4. 创建或修改建议内容表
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
        OrderID INT COMMENT '关联订单ID',
        Advice_Module_ID INT NOT NULL COMMENT '关联建议模块ID',
        Advice_Type_ID INT NOT NULL COMMENT '关联建议类型ID',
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
        INDEX idx_order_id (OrderID),
        INDEX idx_module_id (Advice_Module_ID),
        INDEX idx_type_id (Advice_Type_ID),
        CONSTRAINT FK_Advice_Customer FOREIGN KEY (Customer_ID) REFERENCES Customer(ID),
        CONSTRAINT FK_Advice_Order FOREIGN KEY (OrderID) REFERENCES Orders(ID),
        CONSTRAINT FK_Advice_Module FOREIGN KEY (Advice_Module_ID) REFERENCES Advice_Module(ID),
        CONSTRAINT FK_Advice_Type FOREIGN KEY (Advice_Type_ID) REFERENCES Advice_Type(ID)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='建议内容表';
ELSE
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
    
    -- 检查审核相关字段是否存在
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Advice' AND column_name = 'Audit_User_ID';
    
    -- 如果Audit_User_ID字段不存在，则添加审核相关字段
    IF @column_exists = 0 THEN
        ALTER TABLE Advice 
        ADD COLUMN Audit_User_ID INT NULL COMMENT '审核人ID',
        ADD COLUMN Audit_Time TIMESTAMP NULL COMMENT '审核时间',
        ADD COLUMN Audit_Remark TEXT NULL COMMENT '审核备注';
    END IF;
    
    -- 检查create_time字段是否存在
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Advice' AND column_name = 'create_time';
    
    -- 如果create_time字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Advice 
        ADD COLUMN create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
    END IF;
END IF;

-- --------------------------------------------------------
-- 5. 创建或修改建议编辑日志表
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
        Advice_Type_ID INT NOT NULL COMMENT '关联建议类型ID',
        Submit_User_ID INT COMMENT '编辑人ID',
        Submit_Time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '编辑时间',
        Is_AI_Generated TINYINT DEFAULT 0 COMMENT '是否AI生成',
        create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_advice_id (Advice_ID),
        INDEX idx_type_id (Advice_Type_ID),
        CONSTRAINT FK_Edit_Log_Advice FOREIGN KEY (Advice_ID) REFERENCES Advice(ID),
        CONSTRAINT FK_Edit_Log_Type FOREIGN KEY (Advice_Type_ID) REFERENCES Advice_Type(ID)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='建议编辑日志表';
ELSE
    -- 检查create_time字段是否存在
    SET @column_exists = 0;
    SELECT COUNT(*) INTO @column_exists FROM information_schema.columns 
    WHERE table_schema = DATABASE() AND table_name = 'Advice_Edit_Log' AND column_name = 'create_time';
    
    -- 如果create_time字段不存在，则添加
    IF @column_exists = 0 THEN
        ALTER TABLE Advice_Edit_Log 
        ADD COLUMN create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
    END IF;
END IF;

-- --------------------------------------------------------
-- 6. 插入建议模块数据（如果不存在）
-- --------------------------------------------------------

-- 建议模块数据
INSERT INTO Advice_Module (Name, sort_order) 
SELECT 'BMI管理', 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Advice_Module 
    WHERE Name = 'BMI管理'
);

INSERT INTO Advice_Module (Name, sort_order) 
SELECT '血脂管理', 2
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Advice_Module 
    WHERE Name = '血脂管理'
);

INSERT INTO Advice_Module (Name, sort_order) 
SELECT '围绝经期管理', 3
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Advice_Module 
    WHERE Name = '围绝经期管理'
);

INSERT INTO Advice_Module (Name, sort_order) 
SELECT '卵巢管理', 4
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Advice_Module 
    WHERE Name = '卵巢管理'
);

-- --------------------------------------------------------
-- 7. 插入建议类型数据（如果不存在）
-- --------------------------------------------------------

-- 建议类型数据
INSERT INTO Advice_Type (Name, sort_order) 
SELECT '健康建议', 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Advice_Type 
    WHERE Name = '健康建议'
);

INSERT INTO Advice_Type (Name, sort_order) 
SELECT '饮食建议', 2
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Advice_Type 
    WHERE Name = '饮食建议'
);

INSERT INTO Advice_Type (Name, sort_order) 
SELECT '运动建议', 3
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM Advice_Type 
    WHERE Name = '运动建议'
);

-- --------------------------------------------------------
-- 8. 插入模块-类型关联数据（如果不存在）
-- --------------------------------------------------------

-- 获取模块ID
SET @bmi_id = NULL;
SET @blood_lipid_id = NULL;
SET @perimenopause_id = NULL;
SET @ovary_id = NULL;

SELECT ID INTO @bmi_id FROM Advice_Module WHERE Name = 'BMI管理' LIMIT 1;
SELECT ID INTO @blood_lipid_id FROM Advice_Module WHERE Name = '血脂管理' LIMIT 1;
SELECT ID INTO @perimenopause_id FROM Advice_Module WHERE Name = '围绝经期管理' LIMIT 1;
SELECT ID INTO @ovary_id FROM Advice_Module WHERE Name = '卵巢管理' LIMIT 1;

-- 获取类型ID
SET @health_id = NULL;
SET @diet_id = NULL;
SET @exercise_id = NULL;

SELECT ID INTO @health_id FROM Advice_Type WHERE Name = '健康建议' LIMIT 1;
SELECT ID INTO @diet_id FROM Advice_Type WHERE Name = '饮食建议' LIMIT 1;
SELECT ID INTO @exercise_id FROM Advice_Type WHERE Name = '运动建议' LIMIT 1;

-- 插入关联数据
-- BMI管理 - 所有类型
IF @bmi_id IS NOT NULL AND @health_id IS NOT NULL THEN
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT @bmi_id, @health_id
    FROM DUAL
    WHERE NOT EXISTS (
        SELECT 1 FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = @bmi_id AND Advice_Type_ID = @health_id
    );
END IF;

IF @bmi_id IS NOT NULL AND @diet_id IS NOT NULL THEN
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT @bmi_id, @diet_id
    FROM DUAL
    WHERE NOT EXISTS (
        SELECT 1 FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = @bmi_id AND Advice_Type_ID = @diet_id
    );
END IF;

IF @bmi_id IS NOT NULL AND @exercise_id IS NOT NULL THEN
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT @bmi_id, @exercise_id
    FROM DUAL
    WHERE NOT EXISTS (
        SELECT 1 FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = @bmi_id AND Advice_Type_ID = @exercise_id
    );
END IF;

-- 血脂管理 - 所有类型
IF @blood_lipid_id IS NOT NULL AND @health_id IS NOT NULL THEN
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT @blood_lipid_id, @health_id
    FROM DUAL
    WHERE NOT EXISTS (
        SELECT 1 FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = @blood_lipid_id AND Advice_Type_ID = @health_id
    );
END IF;

IF @blood_lipid_id IS NOT NULL AND @diet_id IS NOT NULL THEN
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT @blood_lipid_id, @diet_id
    FROM DUAL
    WHERE NOT EXISTS (
        SELECT 1 FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = @blood_lipid_id AND Advice_Type_ID = @diet_id
    );
END IF;

IF @blood_lipid_id IS NOT NULL AND @exercise_id IS NOT NULL THEN
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT @blood_lipid_id, @exercise_id
    FROM DUAL
    WHERE NOT EXISTS (
        SELECT 1 FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = @blood_lipid_id AND Advice_Type_ID = @exercise_id
    );
END IF;

-- 围绝经期管理 - 所有类型
IF @perimenopause_id IS NOT NULL AND @health_id IS NOT NULL THEN
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT @perimenopause_id, @health_id
    FROM DUAL
    WHERE NOT EXISTS (
        SELECT 1 FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = @perimenopause_id AND Advice_Type_ID = @health_id
    );
END IF;

IF @perimenopause_id IS NOT NULL AND @diet_id IS NOT NULL THEN
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT @perimenopause_id, @diet_id
    FROM DUAL
    WHERE NOT EXISTS (
        SELECT 1 FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = @perimenopause_id AND Advice_Type_ID = @diet_id
    );
END IF;

IF @perimenopause_id IS NOT NULL AND @exercise_id IS NOT NULL THEN
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT @perimenopause_id, @exercise_id
    FROM DUAL
    WHERE NOT EXISTS (
        SELECT 1 FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = @perimenopause_id AND Advice_Type_ID = @exercise_id
    );
END IF;

-- 卵巢管理 - 所有类型
IF @ovary_id IS NOT NULL AND @health_id IS NOT NULL THEN
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT @ovary_id, @health_id
    FROM DUAL
    WHERE NOT EXISTS (
        SELECT 1 FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = @ovary_id AND Advice_Type_ID = @health_id
    );
END IF;

IF @ovary_id IS NOT NULL AND @diet_id IS NOT NULL THEN
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT @ovary_id, @diet_id
    FROM DUAL
    WHERE NOT EXISTS (
        SELECT 1 FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = @ovary_id AND Advice_Type_ID = @diet_id
    );
END IF;

IF @ovary_id IS NOT NULL AND @exercise_id IS NOT NULL THEN
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT @ovary_id, @exercise_id
    FROM DUAL
    WHERE NOT EXISTS (
        SELECT 1 FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = @ovary_id AND Advice_Type_ID = @exercise_id
    );
END IF;

COMMIT;

-- 脚本执行完毕
SELECT 'Advice module database structure updated successfully' AS Result; 
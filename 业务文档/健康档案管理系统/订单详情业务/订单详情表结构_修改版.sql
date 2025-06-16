-- 订单详情业务表结构和数据初始化脚本
-- 作者：系统管理员
-- 创建日期：2025-05-27
-- 说明：本脚本用于创建订单详情中既往病史、用药信息、生活质量三大块的表结构和初始化数据

-- 设置SQL模式，避免某些错误
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- --------------------------------------------------------
-- 1. 创建通用字典表
-- --------------------------------------------------------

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通用字典表';

-- --------------------------------------------------------
-- 2. 创建既往病史表
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `Customer_Medical_History` (
  `history_id` BIGINT PRIMARY KEY AUTO_INCREMENT,
  `customer_id` INT NOT NULL COMMENT '客户ID',
  `dict_id` BIGINT NOT NULL COMMENT '字典类型ID',
  `content` TEXT NOT NULL COMMENT '内容描述',
  `operator` VARCHAR(50) COMMENT '操作人',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_customer_id` (`customer_id`),
  INDEX `idx_dict_id` (`dict_id`),
  CONSTRAINT `FK_Customer_Medical_History` FOREIGN KEY (`customer_id`) REFERENCES `Customer`(`ID`),
  CONSTRAINT `FK_Medical_History_Dict` FOREIGN KEY (`dict_id`) REFERENCES `Dictionary`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户既往病史表';

-- --------------------------------------------------------
-- 3. 创建用药信息表
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `Customer_Medication` (
  `medication_id` BIGINT PRIMARY KEY AUTO_INCREMENT,
  `customer_id` INT NOT NULL COMMENT '客户ID',
  `dict_id` BIGINT NOT NULL COMMENT '字典类型ID',
  `content` TEXT NOT NULL COMMENT '内容描述',
  `operator` VARCHAR(50) COMMENT '操作人',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_customer_id` (`customer_id`),
  INDEX `idx_dict_id` (`dict_id`),
  CONSTRAINT `FK_Customer_Medication` FOREIGN KEY (`customer_id`) REFERENCES `Customer`(`ID`),
  CONSTRAINT `FK_Medication_Dict` FOREIGN KEY (`dict_id`) REFERENCES `Dictionary`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户用药信息表';

-- --------------------------------------------------------
-- 4. 创建生活质量明细表
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `Customer_Lifestyle_Detail` (
  `detail_id` BIGINT PRIMARY KEY AUTO_INCREMENT,
  `customer_id` INT NOT NULL COMMENT '客户ID',
  `dict_id` BIGINT NOT NULL COMMENT '字典类型ID',
  `content` TEXT NOT NULL COMMENT '内容描述',
  `operator` VARCHAR(50) COMMENT '操作人',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_customer_id` (`customer_id`),
  INDEX `idx_dict_id` (`dict_id`),
  CONSTRAINT `FK_Customer_Lifestyle` FOREIGN KEY (`customer_id`) REFERENCES `Customer`(`ID`),
  CONSTRAINT `FK_Lifestyle_Dict` FOREIGN KEY (`dict_id`) REFERENCES `Dictionary`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户生活质量明细表';

-- --------------------------------------------------------
-- 5. 插入字典数据
-- --------------------------------------------------------

-- 病史类型数据
INSERT IGNORE INTO Dictionary (category, code, name, sort_order) 
VALUES ('MEDICAL_HISTORY', 'SURGERY', '手术史', 1);

INSERT IGNORE INTO Dictionary (category, code, name, sort_order) 
VALUES ('MEDICAL_HISTORY', 'ALLERGY', '过敏史', 2);

INSERT IGNORE INTO Dictionary (category, code, name, sort_order) 
VALUES ('MEDICAL_HISTORY', 'CHRONIC', '慢性病', 3);

INSERT IGNORE INTO Dictionary (category, code, name, sort_order) 
VALUES ('MEDICAL_HISTORY', 'GENETIC', '遗传疾病', 4);

-- 用药类型数据
INSERT IGNORE INTO Dictionary (category, code, name, sort_order) 
VALUES ('MEDICATION', 'LONG_TERM', '长期用药', 1);

INSERT IGNORE INTO Dictionary (category, code, name, sort_order) 
VALUES ('MEDICATION', 'VACCINE', '疫苗接种记录', 2);

-- 生活方式类型数据
INSERT IGNORE INTO Dictionary (category, code, name, sort_order) 
VALUES ('LIFESTYLE', 'EXERCISE', '运动情况', 1);

INSERT IGNORE INTO Dictionary (category, code, name, sort_order) 
VALUES ('LIFESTYLE', 'DIET', '饮食习惯', 2);

INSERT IGNORE INTO Dictionary (category, code, name, sort_order) 
VALUES ('LIFESTYLE', 'SLEEP', '睡眠情况', 3);

INSERT IGNORE INTO Dictionary (category, code, name, sort_order) 
VALUES ('LIFESTYLE', 'MENTAL', '心理状态', 4);

INSERT IGNORE INTO Dictionary (category, code, name, sort_order) 
VALUES ('LIFESTYLE', 'SMOKING', '吸烟情况', 5);

INSERT IGNORE INTO Dictionary (category, code, name, sort_order) 
VALUES ('LIFESTYLE', 'DRINKING', '饮酒情况', 6);

COMMIT;

-- 脚本执行完毕
SELECT 'Database structure updated successfully' AS Result; 
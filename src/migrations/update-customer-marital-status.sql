-- 修改Customer表中的marital_status字段类型
-- 作者：系统管理员
-- 创建日期：2025-06-06
-- 说明：本脚本用于将Customer表中的marital_status字段类型从tinyint修改为varchar(20)

-- 设置SQL模式，避免某些错误
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- 修改字段类型
ALTER TABLE `Customer` MODIFY COLUMN `marital_status` VARCHAR(20) DEFAULT NULL COMMENT '婚姻状况(未婚、已婚、离异、丧偶)';

-- 添加注释到insurance_type字段
ALTER TABLE `Customer` MODIFY COLUMN `insurance_type` TINYINT DEFAULT NULL COMMENT '医保类型(1-城镇职工 2-城乡居民 3-商业保险 4-自费)';

COMMIT;

-- 脚本执行完毕
SELECT 'Customer table marital_status field updated successfully' AS Result; 
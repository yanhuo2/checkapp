-- 删除转诊记录的审批和状态相关字段（安全版本）
-- 创建时间: 2025-11-07
-- 描述: 移除转诊单的审批流程和状态管理功能

-- 方法1: 使用存储过程删除索引（如果存在）
DELIMITER $$

DROP PROCEDURE IF EXISTS drop_index_if_exists$$
CREATE PROCEDURE drop_index_if_exists()
BEGIN
    DECLARE index_exists INT DEFAULT 0;
    
    -- 检查索引是否存在
    SELECT COUNT(*) INTO index_exists
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name = 'referral_records'
      AND index_name = 'IDX_referral_records_status';
    
    -- 如果存在则删除
    IF index_exists > 0 THEN
        ALTER TABLE `referral_records` DROP INDEX `IDX_referral_records_status`;
    END IF;
END$$

DELIMITER ;

-- 执行存储过程
CALL drop_index_if_exists();

-- 删除临时存储过程
DROP PROCEDURE IF EXISTS drop_index_if_exists;

-- 方法2: 使用存储过程删除字段（如果存在）
DELIMITER $$

DROP PROCEDURE IF EXISTS drop_columns_if_exist$$
CREATE PROCEDURE drop_columns_if_exist()
BEGIN
    -- 删除 approved_by 字段
    IF EXISTS (
        SELECT * FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'referral_records'
          AND column_name = 'approved_by'
    ) THEN
        ALTER TABLE `referral_records` DROP COLUMN `approved_by`;
    END IF;
    
    -- 删除 approved_at 字段
    IF EXISTS (
        SELECT * FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'referral_records'
          AND column_name = 'approved_at'
    ) THEN
        ALTER TABLE `referral_records` DROP COLUMN `approved_at`;
    END IF;
    
    -- 删除 approval_notes 字段
    IF EXISTS (
        SELECT * FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'referral_records'
          AND column_name = 'approval_notes'
    ) THEN
        ALTER TABLE `referral_records` DROP COLUMN `approval_notes`;
    END IF;
    
    -- 删除 status 字段
    IF EXISTS (
        SELECT * FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'referral_records'
          AND column_name = 'status'
    ) THEN
        ALTER TABLE `referral_records` DROP COLUMN `status`;
    END IF;
END$$

DELIMITER ;

-- 执行存储过程
CALL drop_columns_if_exist();

-- 删除临时存储过程
DROP PROCEDURE IF EXISTS drop_columns_if_exist;

-- 说明：
-- 1. 此脚本会永久删除转诊单的审批和状态相关数据
-- 2. 执行前请确保已备份数据库
-- 3. 如需保留历史数据，请先导出相关字段数据
-- 4. 可以使用 TypeORM migration 自动执行: npm run migration:run


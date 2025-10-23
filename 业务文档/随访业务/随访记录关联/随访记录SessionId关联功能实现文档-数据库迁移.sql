-- ========================================
-- 随访记录 SessionId 关联功能 - 数据库迁移
-- ========================================
-- 功能：为 Followup_Record 表添加 session_id 字段
-- 用途：通过 session_id 关联 Tel_Record 表的录音记录
-- 创建日期：2025-10-23
-- ========================================

-- 1. 添加 session_id 字段
ALTER TABLE `Followup_Record` 
ADD COLUMN `session_id` VARCHAR(128) NULL 
COMMENT '通话会话ID，用于关联录音记录表 Tel_Record.session_id' 
AFTER `recording_id`;

-- 2. 添加索引以提升查询性能
ALTER TABLE `Followup_Record` 
ADD INDEX `idx_session_id` (`session_id`);

-- ========================================
-- 验证 SQL（执行完成后运行以下查询验证）
-- ========================================

-- 验证字段已添加
SHOW COLUMNS FROM `Followup_Record` LIKE 'session_id';

-- 验证索引已创建
SHOW INDEX FROM `Followup_Record` WHERE Key_name = 'idx_session_id';

-- 查看表结构
DESCRIBE `Followup_Record`;

-- ========================================
-- 回滚 SQL（如需回滚，执行以下语句）
-- ========================================

-- 删除索引
-- ALTER TABLE `Followup_Record` DROP INDEX `idx_session_id`;

-- 删除字段
-- ALTER TABLE `Followup_Record` DROP COLUMN `session_id`;

-- ========================================
-- 测试查询（验证关联功能）
-- ========================================

-- 查询有 session_id 的随访记录
-- SELECT 
--   id,
--   task_id,
--   customer_id,
--   session_id,
--   create_time
-- FROM Followup_Record
-- WHERE session_id IS NOT NULL
-- ORDER BY create_time DESC
-- LIMIT 10;

-- 查询随访记录与录音记录的关联情况
-- SELECT 
--   fr.id AS followup_record_id,
--   fr.session_id,
--   fr.customer_id,
--   fr.create_time,
--   tr.record_id,
--   tr.duration,
--   tr.caller,
--   tr.callee
-- FROM Followup_Record fr
-- LEFT JOIN Tel_Record tr ON fr.session_id = tr.session_id
-- WHERE fr.session_id IS NOT NULL
-- ORDER BY fr.create_time DESC
-- LIMIT 10;


-- 删除转诊记录的审批和状态相关字段
-- 创建时间: 2025-11-07
-- 描述: 移除转诊单的审批流程和状态管理功能
-- 兼容性: MySQL 5.7+

-- 删除审批相关字段（会自动删除相关索引）
-- 注意: 如果字段不存在会报错，请根据实际情况执行
ALTER TABLE `referral_records` 
  DROP COLUMN `approved_by`,
  DROP COLUMN `approved_at`,
  DROP COLUMN `approval_notes`;

-- 删除状态字段
ALTER TABLE `referral_records` 
  DROP COLUMN `status`;

-- 说明：
-- 1. 此脚本会永久删除转诊单的审批和状态相关数据
-- 2. 执行前请确保已备份数据库
-- 3. 如需保留历史数据，请先导出相关字段数据
-- 4. 如果某些字段不存在，可以注释掉对应的 DROP COLUMN 语句
-- 5. 推荐使用安全版本: remove-referral-approval-and-status-safe.sql


-- 添加随访记录新字段：随访详情、支付方式、金额
-- 执行日期：2025-01-22

USE health_records;

-- 添加随访详情字段（二级联动选项）
ALTER TABLE `Followup_Record` 
ADD COLUMN `followup_detail` TEXT NULL COMMENT '随访详情（二级联动选项）' AFTER `recording_id`;

-- 添加支付方式字段（三级联动选项）
ALTER TABLE `Followup_Record` 
ADD COLUMN `payment_method` VARCHAR(50) NULL COMMENT '支付方式（三级联动选项）' AFTER `followup_detail`;

-- 添加金额字段
ALTER TABLE `Followup_Record` 
ADD COLUMN `amount` DECIMAL(10,2) NULL COMMENT '金额（元）' AFTER `payment_method`;

-- 验证字段是否添加成功
SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_COMMENT 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'health_records' 
  AND TABLE_NAME = 'Followup_Record'
  AND COLUMN_NAME IN ('followup_detail', 'payment_method', 'amount');

-- =============================================
-- AB类异常检出统计功能 - 数据库表创建脚本
-- 创建时间: 2026-01-07
-- 直接执行即可创建表
-- =============================================

-- 创建主表: abnormal_classification_batch (异常分类批次表)
CREATE TABLE IF NOT EXISTS `abnormal_classification_batch` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `order_id` INT NOT NULL COMMENT '订单ID',
  `customer_id` INT NOT NULL COMMENT '客户ID',
  `classification_type` ENUM('A', 'B') NOT NULL COMMENT '分类类型:A类/B类',
  `exam_category` ENUM('lab', 'imaging') NOT NULL COMMENT '检查类别:lab-检验/imaging-影像',
  `ai_thinking_process` TEXT COMMENT 'AI思考过程(用于debug)',
  `created_by` VARCHAR(50) DEFAULT 'system' COMMENT '创建人',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_classification_type` (`classification_type`),
  KEY `idx_exam_category` (`exam_category`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AB类异常分类批次表-存储AI一次推理的批次信息';

-- 创建明细表: abnormal_classification_item (异常分类项目明细表)
CREATE TABLE IF NOT EXISTS `abnormal_classification_item` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `batch_id` INT NOT NULL COMMENT '关联批次表ID',
  `item_name` VARCHAR(255) NOT NULL COMMENT '检查项目名称',
  `result` TEXT NOT NULL COMMENT '检查结果',
  `reason` TEXT NOT NULL COMMENT '分类原因',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_batch_id` (`batch_id`),
  KEY `idx_item_name` (`item_name`),
  CONSTRAINT `fk_item_batch` FOREIGN KEY (`batch_id`) 
    REFERENCES `abnormal_classification_batch` (`id`) 
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AB类异常分类项目明细表-存储每个异常项目的详细信息';

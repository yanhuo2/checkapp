-- =============================================
-- AB类异常检出统计功能 - 数据库迁移脚本
-- 创建时间: 2026-01-07
-- 说明: 创建主表abnormal_classification_batch和明细表abnormal_classification_item
-- =============================================

-- 创建主表: abnormal_classification_batch (异常分类批次表)
-- 用途: 存储AI一次推理的批次信息,包含思考过程
CREATE TABLE `abnormal_classification_batch` (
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
-- 用途: 存储每个异常项目的详细信息
CREATE TABLE `abnormal_classification_item` (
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

-- 插入测试数据(可选,用于开发测试)
-- INSERT INTO `abnormal_classification_batch` 
--   (`order_id`, `customer_id`, `classification_type`, `exam_category`, `ai_thinking_process`, `created_by`)
-- VALUES
--   (1001, 5001, 'A', 'lab', '检测到空腹血糖偏高,建议复查...', 'system'),
--   (1002, 5002, 'A', 'imaging', '肺部CT发现小结节影...', 'system'),
--   (1003, 5003, 'B', 'lab', '血脂轻度异常...', 'system');

-- INSERT INTO `abnormal_classification_item`
--   (`batch_id`, `item_name`, `result`, `reason`)
-- VALUES
--   (1, '空腹血糖', '8.5 mmol/L', '超过正常范围,建议复查血糖及糖化血红蛋白'),
--   (2, '肺部CT', '右肺下叶见小结节影,直径约5mm', '需要定期复查,排除恶性可能'),
--   (3, '总胆固醇', '6.2 mmol/L', '轻度升高,建议调整饮食');

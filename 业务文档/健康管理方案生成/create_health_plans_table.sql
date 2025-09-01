-- 创建健康管理方案表
CREATE TABLE IF NOT EXISTS `health_plans` (
  `id` int NOT NULL AUTO_INCREMENT,
  `customer_id` int NOT NULL COMMENT '客户ID',
  `type` enum('cardiovascular','cancer','metabolism','musculoskeletal','menopause') NOT NULL COMMENT '方案类型',
  `title` text NOT NULL COMMENT '方案标题',
  `content` longtext NOT NULL COMMENT '方案内容',
  `status` enum('draft','pending_review','approved','rejected') NOT NULL DEFAULT 'draft' COMMENT '方案状态',
  `version` int NOT NULL DEFAULT 1 COMMENT '版本号',
  `remark` text NULL COMMENT '备注',
  `created_by` varchar(100) NOT NULL COMMENT '创建人',
  `updated_by` varchar(100) NOT NULL COMMENT '更新人',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_type`(`type` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  CONSTRAINT `fk_health_plans_customer` FOREIGN KEY (`customer_id`) REFERENCES `Customer` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '健康管理方案表' ROW_FORMAT = Dynamic;

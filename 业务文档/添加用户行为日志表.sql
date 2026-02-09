CREATE TABLE IF NOT EXISTS `user_activity_log` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `customer_id` int DEFAULT NULL COMMENT '客户ID',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  
  -- 行为类型（带映射备注）
  `action_type` varchar(50) NOT NULL COMMENT '行为类型：login-登录, logout-登出, page_view-页面浏览, button_click-按钮点击, form_submit-表单提交, api_call-API调用, share-分享, scan-扫码',
  
  -- 平台（带映射备注）
  `platform` varchar(30) DEFAULT NULL COMMENT '平台：miniprogram-小程序, web-网页, app-APP, backend-后台',
  
  `page_path` varchar(255) DEFAULT NULL COMMENT '页面路径',
  `referrer` varchar(255) DEFAULT NULL COMMENT '来源页面',
  `extra_data` json DEFAULT NULL COMMENT '扩展信息',
  
  `action_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '记录创建时间',
  
  PRIMARY KEY (`id`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_phone` (`phone`),
  KEY `idx_action_type` (`action_type`),
  KEY `idx_action_time` (`action_time`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户行为日志表';
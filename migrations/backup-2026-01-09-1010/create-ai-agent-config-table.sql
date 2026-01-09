-- AI智能体配置表
CREATE TABLE IF NOT EXISTS `Ai_Agent_Configs` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `aiAgentId` int NOT NULL COMMENT 'AI智能体ID',
  `name` varchar(200) NOT NULL COMMENT '配置名称',
  `description` text COMMENT '配置描述',
  `requiredFields` text COMMENT '必选字段列表，以逗号分隔',
  `isActive` tinyint(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_aiAgentId` (`aiAgentId`),
  KEY `idx_isActive` (`isActive`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI智能体配置表';


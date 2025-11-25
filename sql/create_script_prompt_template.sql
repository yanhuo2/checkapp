-- 创建话术提示词模板表
CREATE TABLE `Script_Prompt_Template` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `version_name` varchar(100) NOT NULL COMMENT '版本名称',
  `main_prompt` text NOT NULL COMMENT '主提示词（话术提示词）',
  `style_prompt` text DEFAULT NULL COMMENT '样式提示词',
  `is_official` tinyint(1) NOT NULL DEFAULT 0 COMMENT '是否设置为正式版本（0-否，1-是）',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_version_name` (`version_name`) COMMENT '版本名称唯一索引',
  KEY `idx_is_official` (`is_official`) COMMENT '正式版本索引',
  KEY `idx_create_time` (`create_time`) COMMENT '创建时间索引'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='话术提示词模板表';
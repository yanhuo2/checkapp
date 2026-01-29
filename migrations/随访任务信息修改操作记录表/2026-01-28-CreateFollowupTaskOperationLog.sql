-- Migration: Create Followup_Task_Operation_Log
-- Date: 2026-01-28
-- Purpose: 审计表，用于记录随访任务状态变更等操作

CREATE TABLE IF NOT EXISTS `Followup_Task_Operation_Log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `task_id` int DEFAULT NULL COMMENT '关联的随访任务ID',
  `operator_id` int DEFAULT NULL COMMENT '操作人ID',
  `operator_name` varchar(100) DEFAULT NULL COMMENT '操作人姓名',
  `description` text DEFAULT NULL COMMENT '操作描述（记录用户修改的字段和前后值）',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  PRIMARY KEY (`id`),
  KEY `idx_followup_task_operation_log_task_id` (`task_id`),
  KEY `idx_followup_task_operation_log_operator_id` (`operator_id`),
  KEY `idx_followup_task_operation_log_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='随访任务操作日志（审计）';

-- Optional: grant read to analytics role (uncomment and adjust as needed)
-- GRANT SELECT ON `Followup_Task_Operation_Log` TO 'analytics'@'%';



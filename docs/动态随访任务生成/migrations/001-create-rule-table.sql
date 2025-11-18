-- ============================================
-- 随访任务规则引擎 - 数据库迁移脚本
-- 版本：v1.0
-- 创建日期：2025-11-18
-- 说明：创建规则配置表和执行日志表
-- ============================================

-- 1. 创建规则配置表
CREATE TABLE IF NOT EXISTS `Followup_Task_Rule` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '规则ID',
  `task_dict_id` INT NOT NULL COMMENT '关联的任务类型ID',
  `description` TEXT COMMENT '规则描述',
  `trigger_type` ENUM('ORDER_SYNC', 'SCHEDULED') NOT NULL COMMENT '触发类型：订单同步/定时任务',
  `priority` INT DEFAULT 100 COMMENT '执行优先级（越小越优先）',
  `stop_on_match` BOOLEAN DEFAULT TRUE COMMENT '匹配后是否停止执行后续规则',
  `enabled` BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  
  -- 任务去重配置
  `deduplication_strategy` ENUM('NONE', 'CHECK_TODAY', 'CHECK_TODAY_SAME_TYPE', 'CHECK_TODAY_ANY_TYPE') 
    DEFAULT 'CHECK_TODAY_SAME_TYPE' COMMENT '去重策略',
  `check_task_codes` JSON COMMENT '需要检查的任务类型编码列表',
  
  -- 数据源配置（支持聚合、JOIN、COUNT等）
  `data_source_config` JSON NOT NULL COMMENT '数据源配置',
  `script` TEXT NOT NULL COMMENT 'JavaScript脚本',
  `security_config` JSON COMMENT '安全配置（超时、内存限制等）',
  
  -- 定时任务配置
  `cron_expression` VARCHAR(100) COMMENT 'Cron表达式',
  `timezone` VARCHAR(50) DEFAULT 'Asia/Shanghai' COMMENT '时区',
  
  -- 审计字段
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `created_by` VARCHAR(50) DEFAULT 'system' COMMENT '创建人',
  `updated_by` VARCHAR(50) COMMENT '更新人',
  `version` INT DEFAULT 1 COMMENT '版本号',
  
  -- 索引
  KEY `idx_task_dict` (`task_dict_id`),
  KEY `idx_trigger_enabled` (`trigger_type`, `enabled`, `priority`),
  KEY `idx_created_at` (`created_at`),
  
  -- 外键约束
  CONSTRAINT `fk_rule_task_dict` FOREIGN KEY (`task_dict_id`) 
    REFERENCES `Followup_Task_Dict` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='随访任务规则配置表';

-- 2. 创建规则执行日志表
CREATE TABLE IF NOT EXISTS `Followup_Task_Rule_Execution_Log` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '日志ID',
  `rule_id` INT NOT NULL COMMENT '规则ID',
  `trigger_type` VARCHAR(20) NOT NULL COMMENT '触发类型',
  `trigger_id` INT COMMENT '触发ID（订单ID或批次ID）',
  `execution_time` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '执行时间',
  `execution_duration` INT COMMENT '执行时长（毫秒）',
  `status` ENUM('SUCCESS', 'FAILED', 'SKIPPED') NOT NULL COMMENT '执行状态',
  `matched` BOOLEAN DEFAULT FALSE COMMENT '是否匹配',
  `tasks_generated` INT DEFAULT 0 COMMENT '生成的任务数量',
  `error_message` TEXT COMMENT '错误信息',
  `context_data` JSON COMMENT '执行上下文快照（用于调试）',
  
  -- 索引
  KEY `idx_rule_time` (`rule_id`, `execution_time`),
  KEY `idx_trigger` (`trigger_type`, `trigger_id`),
  KEY `idx_status` (`status`, `execution_time`),
  KEY `idx_execution_time` (`execution_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='规则执行日志表';

-- 3. 创建规则版本历史表（可选，用于版本管理）
CREATE TABLE IF NOT EXISTS `Followup_Task_Rule_Version` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '版本ID',
  `rule_id` INT NOT NULL COMMENT '规则ID',
  `version` INT NOT NULL COMMENT '版本号',
  `task_dict_id` INT NOT NULL COMMENT '任务类型ID',
  `description` TEXT COMMENT '规则描述',
  `trigger_type` VARCHAR(20) NOT NULL COMMENT '触发类型',
  `priority` INT COMMENT '优先级',
  `stop_on_match` BOOLEAN COMMENT '是否停止',
  `enabled` BOOLEAN COMMENT '是否启用',
  `deduplication_strategy` VARCHAR(50) COMMENT '去重策略',
  `check_task_codes` JSON COMMENT '检查任务编码',
  `data_source_config` JSON COMMENT '数据源配置',
  `script` TEXT COMMENT 'JavaScript脚本',
  `security_config` JSON COMMENT '安全配置',
  `cron_expression` VARCHAR(100) COMMENT 'Cron表达式',
  `timezone` VARCHAR(50) COMMENT '时区',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `created_by` VARCHAR(50) COMMENT '创建人',
  `change_note` TEXT COMMENT '变更说明',
  
  -- 索引
  KEY `idx_rule_version` (`rule_id`, `version`),
  KEY `idx_created_at` (`created_at`),
  
  -- 唯一约束
  UNIQUE KEY `uk_rule_version` (`rule_id`, `version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='规则版本历史表';

-- 4. 插入初始数据（示例规则）
-- 注意：实际使用时需要根据具体业务调整

-- 示例：重大阳性检后随访规则
INSERT INTO `Followup_Task_Rule` (
  `task_dict_id`,
  `description`,
  `trigger_type`,
  `priority`,
  `stop_on_match`,
  `enabled`,
  `deduplication_strategy`,
  `check_task_codes`,
  `data_source_config`,
  `script`,
  `security_config`,
  `created_by`
) VALUES (
  (SELECT id FROM Followup_Task_Dict WHERE code = 'after_check_critical' LIMIT 1),
  '重大阳性检后随访规则：检测到重大阳性小结时自动生成随访任务',
  'ORDER_SYNC',
  3,
  TRUE,
  TRUE,
  'CHECK_TODAY_ANY_TYPE',
  '["after_check_critical", "after_check_vip", "after_check_normal"]',
  '{
    "baseEntity": "Order",
    "baseAlias": "o",
    "relations": [
      {
        "entity": "Summary",
        "alias": "s",
        "joinType": "INNER",
        "condition": "o.ID = os.OrderID AND os.SummaryID = s.ID",
        "select": ["ID", "diagnosisName", "isCritical", "recheckItems"]
      },
      {
        "entity": "Customer",
        "alias": "c",
        "joinType": "LEFT",
        "condition": "o.Customer_ID = c.ID"
      }
    ]
  }',
  'const { order, summaries, customer } = context;

const criticalSummaries = summaries.filter(s => s.isCritical === 1);

if (criticalSummaries.length > 0) {
  const diagnosisNames = criticalSummaries.map(s => s.diagnosisName).join(''、'');
  const recheckItems = criticalSummaries
    .filter(s => s.recheckItems)
    .map(s => s.recheckItems)
    .join(''、'');
  
  return {
    matched: true,
    tasks: [{
      taskTypeCode: ''after_check_critical'',
      priority: ''high'',
      notes: `重大阳性发现：${diagnosisNames}${recheckItems ? ''，建议复查：'' + recheckItems : ''''}`,
      customerId: customer.ID,
      metadata: {
        summaryIds: criticalSummaries.map(s => s.ID),
        criticalCount: criticalSummaries.length
      }
    }]
  };
}

return { matched: false, tasks: [] };',
  '{
    "timeout": 5000,
    "memoryLimit": "128MB",
    "allowedServices": []
  }',
  'system'
);

-- 5. 创建视图（可选，方便查询）
CREATE OR REPLACE VIEW `v_followup_task_rule_detail` AS
SELECT 
  r.id,
  r.description,
  d.name AS task_type_name,
  d.code AS task_type_code,
  r.trigger_type,
  r.priority,
  r.stop_on_match,
  r.enabled,
  r.deduplication_strategy,
  r.created_at,
  r.updated_at,
  r.created_by,
  r.updated_by,
  r.version
FROM Followup_Task_Rule r
LEFT JOIN Followup_Task_Dict d ON r.task_dict_id = d.id;

-- 6. 添加注释
ALTER TABLE `Followup_Task_Rule` COMMENT = '随访任务规则配置表 - 用于存储可配置的任务生成规则';
ALTER TABLE `Followup_Task_Rule_Execution_Log` COMMENT = '规则执行日志表 - 记录每次规则执行的详细信息';
ALTER TABLE `Followup_Task_Rule_Version` COMMENT = '规则版本历史表 - 记录规则的所有历史版本';

-- 7. 验证表结构
SELECT 
  TABLE_NAME,
  TABLE_ROWS,
  CREATE_TIME,
  TABLE_COMMENT
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME IN ('Followup_Task_Rule', 'Followup_Task_Rule_Execution_Log', 'Followup_Task_Rule_Version');

-- 迁移完成
SELECT '规则引擎数据库迁移完成！' AS message;

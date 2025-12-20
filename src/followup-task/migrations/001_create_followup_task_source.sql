CREATE TABLE `Followup_Task_Source` (
  `id` int NOT NULL AUTO_INCREMENT,
  `task_id` int NOT NULL COMMENT '关联的主随访任务ID',
  `rule_id` int NULL COMMENT '触发的规则ID',
  `trigger_type` varchar(50) NULL COMMENT '触发类型: ORDER_SYNC, SCHEDULED等',
  `task_dict_code` varchar(50) NOT NULL COMMENT '该来源对应的任务类型编码',
  `task_dict_name` varchar(100) NOT NULL COMMENT '该来源对应的任务类型名称',
  `description` text NULL COMMENT '来源描述或规则描述',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '记录创建时间',
  PRIMARY KEY (`id`),
  KEY `IDX_Task_Source_TaskID` (`task_id`),
  KEY `IDX_Task_Source_RuleID` (`rule_id`),
  CONSTRAINT `FK_Followup_Task_Source_Task` FOREIGN KEY (`task_id`) REFERENCES `Followup_Task` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='随访任务来源记录表';

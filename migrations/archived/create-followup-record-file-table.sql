-- 创建随访记录文件表
CREATE TABLE IF NOT EXISTS `Followup_Record_File` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `record_id` int NOT NULL COMMENT '关联的随访记录ID',
  `file_name` varchar(255) NOT NULL COMMENT '原始文件名',
  `file_path` varchar(500) NOT NULL COMMENT '文件存储路径',
  `file_size` bigint NOT NULL COMMENT '文件大小（字节）',
  `file_type` varchar(100) NOT NULL COMMENT '文件类型（MIME类型）',
  `uuid_name` varchar(100) NOT NULL COMMENT 'UUID编码的文件名',
  `upload_time` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  `create_time` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `IDX_followup_record_file_record_id` (`record_id`),
  KEY `IDX_followup_record_file_upload_time` (`upload_time`),
  CONSTRAINT `FK_followup_record_file_record_id` FOREIGN KEY (`record_id`) REFERENCES `Followup_Record` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='随访记录文件表';

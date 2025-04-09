-- 数据库更新脚本

-- ======================================================
-- 1. 为Summary表增加自增ID主键
-- ======================================================

-- 备份Summary表
CREATE TABLE IF NOT EXISTS Summary_backup (
  summaryID VARCHAR(50) NOT NULL,
  diagnosisCode VARCHAR(50) NOT NULL,
  diagnosisName VARCHAR(200) NOT NULL,
  summaryAdvise LONGTEXT NOT NULL,
  consultAdvise LONGTEXT NOT NULL,
  api_id INT NULL,
  hospital_id INT NOT NULL DEFAULT 1,
  system_id INT NOT NULL DEFAULT 1
);

-- 清空备份表并重新复制数据
TRUNCATE TABLE Summary_backup;
INSERT INTO Summary_backup
SELECT * FROM Summary;

-- 检查Summary表是否有外键引用，如果有则先解除
CREATE TEMPORARY TABLE IF NOT EXISTS temp_summary_fk (
  constraint_name VARCHAR(64),
  table_name VARCHAR(64),
  column_name VARCHAR(64),
  referenced_column_name VARCHAR(64)
);

TRUNCATE TABLE temp_summary_fk;
INSERT INTO temp_summary_fk
SELECT 
  r.CONSTRAINT_NAME,
  r.TABLE_NAME,
  k.COLUMN_NAME,
  k.REFERENCED_COLUMN_NAME
FROM information_schema.REFERENTIAL_CONSTRAINTS r
JOIN information_schema.KEY_COLUMN_USAGE k ON r.CONSTRAINT_NAME = k.CONSTRAINT_NAME
WHERE k.REFERENCED_TABLE_NAME = 'Summary'
AND k.CONSTRAINT_SCHEMA = DATABASE();

-- 动态删除外键约束
SET @drop_fk_sql = '';
SELECT GROUP_CONCAT(CONCAT('ALTER TABLE ', table_name, ' DROP FOREIGN KEY ', constraint_name, ';') SEPARATOR ' ') 
INTO @drop_fk_sql
FROM temp_summary_fk;

SET @drop_fk_msg = CONCAT('删除Summary表外键约束: ', @drop_fk_sql);
SELECT IF(@drop_fk_sql != '', @drop_fk_msg, '没有Summary表外键约束需要删除') AS message;

-- 执行删除外键约束的SQL，增加判断确保不执行空查询
SET @drop_fk_sql = IFNULL(@drop_fk_sql, '');
SET @exec_sql = CASE WHEN @drop_fk_sql != '' THEN @drop_fk_sql ELSE 'SELECT 1' END;
PREPARE stmt FROM @exec_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 删除旧表并创建新表
DROP TABLE IF EXISTS Summary;

CREATE TABLE Summary (
  ID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  summaryID VARCHAR(50) NOT NULL,
  diagnosisCode VARCHAR(50) NOT NULL,
  diagnosisName VARCHAR(200) NOT NULL,
  summaryAdvise LONGTEXT NOT NULL,
  consultAdvise LONGTEXT NOT NULL,
  api_id INT NULL,
  hospital_id INT NOT NULL DEFAULT 1,
  system_id INT NOT NULL DEFAULT 1,
  INDEX idx_summaryID (summaryID),
  UNIQUE INDEX uk_hospital_system_summary (hospital_id, system_id, summaryID),
  FOREIGN KEY (api_id) REFERENCES Hospital_System_Api(ID) ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (hospital_id) REFERENCES Hospital(ID),
  FOREIGN KEY (system_id) REFERENCES Hospital_System(ID)
);

-- 恢复数据到新表
INSERT INTO Summary (summaryID, diagnosisCode, diagnosisName, summaryAdvise, consultAdvise, api_id, hospital_id, system_id)
SELECT summaryID, diagnosisCode, diagnosisName, summaryAdvise, consultAdvise, api_id, hospital_id, system_id 
FROM Summary_backup;

-- 恢复外键约束
SET @restore_fk_sql = '';
SELECT GROUP_CONCAT(CONCAT('ALTER TABLE ', table_name, ' ADD CONSTRAINT ', constraint_name, ' FOREIGN KEY (', column_name, ') REFERENCES Summary(', referenced_column_name, ');') SEPARATOR ' ')
INTO @restore_fk_sql
FROM temp_summary_fk;

SET @restore_fk_msg = CONCAT('恢复Summary表外键约束: ', @restore_fk_sql);
SELECT IF(@restore_fk_sql != '', @restore_fk_msg, '没有Summary表外键约束需要恢复') AS message;

-- 执行恢复外键约束的SQL，增加判断确保不执行空查询
SET @restore_fk_sql = IFNULL(@restore_fk_sql, '');
SET @exec_sql = CASE WHEN @restore_fk_sql != '' THEN @restore_fk_sql ELSE 'SELECT 1' END;
PREPARE stmt FROM @exec_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 清理临时表
DROP TABLE IF EXISTS temp_summary_fk;
DROP TABLE IF EXISTS Summary_backup;

-- ======================================================
-- 2. 删除Review表的OrderID字段
-- ======================================================

-- 创建临时表存储Review表的外键信息
CREATE TEMPORARY TABLE IF NOT EXISTS temp_review_fk (
  constraint_name VARCHAR(64),
  table_name VARCHAR(64),
  column_name VARCHAR(64),
  referenced_column_name VARCHAR(64)
);

-- 清空临时表
TRUNCATE TABLE temp_review_fk;

-- 查找引用Review表的外键
INSERT INTO temp_review_fk
SELECT 
  r.CONSTRAINT_NAME,
  r.TABLE_NAME,
  k.COLUMN_NAME,
  k.REFERENCED_COLUMN_NAME
FROM information_schema.REFERENTIAL_CONSTRAINTS r
JOIN information_schema.KEY_COLUMN_USAGE k ON r.CONSTRAINT_NAME = k.CONSTRAINT_NAME
WHERE k.REFERENCED_TABLE_NAME = 'Review'
AND k.CONSTRAINT_SCHEMA = DATABASE();

-- 动态生成删除外键的SQL
SET @drop_fk_sql = '';
SELECT GROUP_CONCAT(CONCAT('ALTER TABLE ', table_name, ' DROP FOREIGN KEY ', constraint_name, ';') SEPARATOR ' ') 
INTO @drop_fk_sql
FROM temp_review_fk;

SET @drop_fk_msg = CONCAT('删除Review表外键约束: ', @drop_fk_sql);
SELECT IF(@drop_fk_sql != '', @drop_fk_msg, '没有Review表外键约束需要删除') AS message;

-- 执行删除外键的SQL，增加判断确保不执行空查询
SET @drop_fk_sql = IFNULL(@drop_fk_sql, '');
SET @exec_sql = CASE WHEN @drop_fk_sql != '' THEN @drop_fk_sql ELSE 'SELECT 1' END;
PREPARE stmt FROM @exec_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 创建备份表
CREATE TABLE IF NOT EXISTS Review_backup AS SELECT * FROM Review;
-- 如果表已存在，清空数据
TRUNCATE TABLE Review_backup;
-- 重新填充数据
INSERT INTO Review_backup SELECT * FROM Review;

-- 删除原表并创建新表结构
DROP TABLE IF EXISTS Review;

CREATE TABLE Review (
  ID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  reviewId VARCHAR(50) NOT NULL,
  ReportURL TEXT NOT NULL,
  api_id INT NULL,
  hospital_id INT NOT NULL DEFAULT 1,
  system_id INT NOT NULL DEFAULT 1,
  UNIQUE INDEX uk_reviewId (reviewId),
  UNIQUE INDEX uk_hospital_system_review (hospital_id, system_id, reviewId),
  FOREIGN KEY (api_id) REFERENCES Hospital_System_Api(ID) ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (hospital_id) REFERENCES Hospital(ID),
  FOREIGN KEY (system_id) REFERENCES Hospital_System(ID)
);

-- 恢复数据（不包含OrderID字段）
INSERT INTO Review (ID, reviewId, ReportURL, api_id, hospital_id, system_id)
SELECT ID, reviewId, ReportURL, api_id, hospital_id, system_id FROM Review_backup;

-- 恢复外键约束
SET @restore_fk_sql = '';
SELECT GROUP_CONCAT(CONCAT('ALTER TABLE ', table_name, ' ADD CONSTRAINT ', constraint_name, ' FOREIGN KEY (', column_name, ') REFERENCES Review(', referenced_column_name, ');') SEPARATOR ' ')
INTO @restore_fk_sql
FROM temp_review_fk;

SET @restore_fk_msg = CONCAT('恢复Review表外键约束: ', @restore_fk_sql);
SELECT IF(@restore_fk_sql != '', @restore_fk_msg, '没有Review表外键约束需要恢复') AS message;

-- 执行恢复外键约束的SQL，增加判断确保不执行空查询
SET @restore_fk_sql = IFNULL(@restore_fk_sql, '');
SET @exec_sql = CASE WHEN @restore_fk_sql != '' THEN @restore_fk_sql ELSE 'SELECT 1' END;
PREPARE stmt FROM @exec_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 清理临时表和备份表
DROP TABLE IF EXISTS temp_review_fk;
DROP TABLE IF EXISTS Review_backup;

-- ======================================================
-- 3. 删除Exam表和Summary_Exam表
-- ======================================================

-- 创建临时表存储要删除表的外键信息
CREATE TEMPORARY TABLE IF NOT EXISTS temp_exam_fk (
  constraint_name VARCHAR(64),
  table_name VARCHAR(64)
);

-- 清空临时表
TRUNCATE TABLE temp_exam_fk;

-- 查找引用Exam和Summary_Exam表的外键
INSERT INTO temp_exam_fk
SELECT 
  r.CONSTRAINT_NAME,
  r.TABLE_NAME
FROM information_schema.REFERENTIAL_CONSTRAINTS r
JOIN information_schema.KEY_COLUMN_USAGE k ON r.CONSTRAINT_NAME = k.CONSTRAINT_NAME
WHERE (k.REFERENCED_TABLE_NAME = 'Exam' OR k.REFERENCED_TABLE_NAME = 'Summary_Exam')
AND k.CONSTRAINT_SCHEMA = DATABASE();

-- 动态生成删除外键的SQL
SET @drop_fk_sql = '';
SELECT GROUP_CONCAT(CONCAT('ALTER TABLE ', table_name, ' DROP FOREIGN KEY ', constraint_name, ';') SEPARATOR ' ') 
INTO @drop_fk_sql
FROM temp_exam_fk;

SET @drop_fk_msg = CONCAT('删除Exam和Summary_Exam表外键约束: ', @drop_fk_sql);
SELECT IF(@drop_fk_sql != '', @drop_fk_msg, '没有Exam和Summary_Exam表外键约束需要删除') AS message;

-- 执行删除外键的SQL，增加判断确保不执行空查询
SET @drop_fk_sql = IFNULL(@drop_fk_sql, '');
SET @exec_sql = CASE WHEN @drop_fk_sql != '' THEN @drop_fk_sql ELSE 'SELECT 1' END;
PREPARE stmt FROM @exec_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 删除表
DROP TABLE IF EXISTS Summary_Exam;
DROP TABLE IF EXISTS Exam;

-- 清理临时表
DROP TABLE IF EXISTS temp_exam_fk;

-- 输出完成信息
SELECT '数据库更新已完成' AS message; 
-- 更新Followup表结构，添加role_id和staff_id字段
-- 作者：系统管理员
-- 创建时间：2023-05-30

-- 设置SQL模式，避免某些错误
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- 检查是否已存在role_id和staff_id字段
SET @column_exists_role_id = (
  SELECT COUNT(*) 
  FROM information_schema.COLUMNS 
  WHERE TABLE_SCHEMA = 'check_in_app' AND TABLE_NAME = 'Followup' AND COLUMN_NAME = 'role_id'
);

SET @column_exists_staff_id = (
  SELECT COUNT(*) 
  FROM information_schema.COLUMNS 
  WHERE TABLE_SCHEMA = 'check_in_app' AND TABLE_NAME = 'Followup' AND COLUMN_NAME = 'staff_id'
);

-- 添加role_id字段（如果不存在）
SET @add_role_id_sql = IF(@column_exists_role_id = 0, 
  'ALTER TABLE Followup ADD COLUMN role_id INT NULL COMMENT "随访角色ID（外键，关联Staff_Position表）" AFTER followup_role', 
  'SELECT 1'
);

-- 添加staff_id字段（如果不存在）
SET @add_staff_id_sql = IF(@column_exists_staff_id = 0, 
  'ALTER TABLE Followup ADD COLUMN staff_id INT NULL COMMENT "随访人员ID（外键，关联User表）" AFTER role_id', 
  'SELECT 1'
);

-- 执行动态SQL
PREPARE add_role_id_stmt FROM @add_role_id_sql;
EXECUTE add_role_id_stmt;
DEALLOCATE PREPARE add_role_id_stmt;

PREPARE add_staff_id_stmt FROM @add_staff_id_sql;
EXECUTE add_staff_id_stmt;
DEALLOCATE PREPARE add_staff_id_stmt;

-- 创建索引（如果不存在）
SELECT COUNT(*) INTO @index_exists_role_id FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'check_in_app' AND TABLE_NAME = 'Followup' AND INDEX_NAME = 'idx_role_id';

SELECT COUNT(*) INTO @index_exists_staff_id FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'check_in_app' AND TABLE_NAME = 'Followup' AND INDEX_NAME = 'idx_staff_id';

SET @create_index_role_id_sql = IF(@index_exists_role_id = 0, 
  'CREATE INDEX idx_role_id ON Followup(role_id)', 
  'SELECT 1'
);

SET @create_index_staff_id_sql = IF(@index_exists_staff_id = 0, 
  'CREATE INDEX idx_staff_id ON Followup(staff_id)', 
  'SELECT 1'
);

-- 执行动态SQL创建索引
PREPARE create_index_role_id_stmt FROM @create_index_role_id_sql;
EXECUTE create_index_role_id_stmt;
DEALLOCATE PREPARE create_index_role_id_stmt;

PREPARE create_index_staff_id_stmt FROM @create_index_staff_id_sql;
EXECUTE create_index_staff_id_stmt;
DEALLOCATE PREPARE create_index_staff_id_stmt;

COMMIT;

-- 脚本执行完毕
SELECT 'Followup table updated successfully: added role_id and staff_id fields' AS Result; 
-- 开始事务
START TRANSACTION;

-- 检查Orders表中是否存在data_source字段，如果不存在则创建
SET @ds_column_exists = 0;
SELECT COUNT(*) INTO @ds_column_exists 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'Orders' AND COLUMN_NAME = 'data_source';

SET @add_column_sql = IF(@ds_column_exists = 0, 
                      'ALTER TABLE Orders ADD COLUMN data_source INT NULL', 
                      'SELECT "data_source column already exists"');
PREPARE stmt FROM @add_column_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并删除已存在的temp_data_source列
SET @column_exists = 0;
SELECT COUNT(*) INTO @column_exists 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'Orders' AND COLUMN_NAME = 'temp_data_source';

SET @drop_sql = IF(@column_exists > 0, 
                  'ALTER TABLE Orders DROP COLUMN temp_data_source', 
                  'SELECT "Column does not exist"');
PREPARE stmt FROM @drop_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 备份原有的data_source值
ALTER TABLE Orders ADD COLUMN temp_data_source VARCHAR(50);
UPDATE Orders SET temp_data_source = data_source;

-- 清空现有值，以便更改类型
UPDATE Orders SET data_source = NULL;

-- 现在修改data_source列类型为int
ALTER TABLE Orders MODIFY COLUMN data_source INT NULL;

-- 改进的外键检查（适用于所有MySQL版本）
SELECT EXISTS (
  SELECT 1 FROM information_schema.table_constraints 
  WHERE constraint_schema = DATABASE() 
  AND constraint_name = 'FK_Orders_data_source' 
  AND constraint_type = 'FOREIGN KEY' 
  AND table_name = 'Orders'
) INTO @fk_exists;

-- 仅在外键确实存在时执行删除
SET @drop_fk_sql = IF(@fk_exists = 1, 
                    'ALTER TABLE Orders DROP FOREIGN KEY FK_Orders_data_source', 
                    'SELECT "外键不存在，跳过删除操作"');
PREPARE stmt FROM @drop_fk_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 现在添加外键
ALTER TABLE Orders ADD CONSTRAINT FK_Orders_data_source FOREIGN KEY (data_source) REFERENCES data_source(id);

-- 更新data_source值，将"excel导入"对应到data_source表中tag='excel'的记录id
UPDATE Orders o
INNER JOIN data_source ds ON ds.tag = 'excel'
SET o.data_source = ds.id
WHERE o.temp_data_source = 'excel导入';

-- 删除临时列
ALTER TABLE Orders DROP COLUMN temp_data_source;

-- 提交事务
COMMIT;

-- 验证更改
SELECT 
    TABLE_NAME, 
    COLUMN_NAME, 
    DATA_TYPE
FROM 
    INFORMATION_SCHEMA.COLUMNS
WHERE 
    TABLE_NAME = 'Orders' 
    AND COLUMN_NAME = 'data_source';

-- 验证外键约束
SELECT 
    TABLE_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME
FROM 
    INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE 
    TABLE_NAME = 'Orders' 
    AND CONSTRAINT_NAME = 'FK_Orders_data_source';
-- 完整的医院和数据源修复脚本

-- 第一部分：修复Hospital_System表中的系统记录
-- ====================================================

-- 修复系统记录，避免混淆医院和系统
UPDATE Hospital_System SET 
  name = '默认系统提供商',
  code = 'DEFAULT'
WHERE ID = 1;

UPDATE Hospital_System SET 
  name = '体检软件提供商',
  code = 'PHYSICAL'
WHERE ID = 2;

UPDATE Hospital_System SET 
  name = '体软系统',
  code = 'TISYSTEM'
WHERE ID = 3;

UPDATE Hospital_System SET 
  name = '医疗信息系统',
  code = 'HIS'
WHERE ID = 4;

UPDATE Hospital_System SET 
  name = 'Excel导入系统',
  code = 'EXCEL'
WHERE ID = 5;

UPDATE Hospital_System SET 
  name = 'API接口系统',
  code = 'API'
WHERE ID = 6;

-- 第二部分：更新现有数据源记录
-- ====================================================

-- 更新Excel导入数据源记录
UPDATE Hospital_System_Api SET
  tag = 'EXCEL_DEFAULT',
  name = 'Excel数据导入',
  hospital_id = 1,
  system_id = 5
WHERE id = 1;

-- 修正特定医院的数据源记录
UPDATE Hospital_System_Api SET
  hospital_id = 3,  -- 黄冈市中心医院
  system_id = 3     -- 体软系统
WHERE tag = 'hgzxyy';

UPDATE Hospital_System_Api SET
  hospital_id = 2,  -- 黄冈市中医院
  system_id = 3     -- 体软系统
WHERE tag = 'hgzyyy';

-- 根据医院名称更新其他数据源记录
UPDATE Hospital_System_Api hsa
JOIN Hospital h ON h.name = hsa.name
SET hsa.hospital_id = h.ID,
    hsa.system_id = 4  -- 医疗信息系统ID
WHERE hsa.id > 1 AND hsa.id <= 7 AND hsa.tag IS NULL;

-- 第三部分：为每家医院创建Excel导入数据源记录
-- ====================================================

-- 为每家医院添加Excel导入数据源记录
INSERT INTO Hospital_System_Api (hospital_id, system_id, tag, name, is_enable)
SELECT 
  h.ID, 
  5,  -- 使用Excel导入系统的ID
  CONCAT('EXCEL_', h.code), 
  CONCAT(h.name, ' Excel导入数据'), 
  1
FROM Hospital h
WHERE h.ID > 1  -- 跳过默认医院，因为上面已经更新了
ON DUPLICATE KEY UPDATE 
  name = CONCAT(h.name, ' Excel导入数据'),
  system_id = 5,
  is_enable = 1;

-- 显示修复后的结果
-- ====================================================

-- 显示更新后的Hospital_System表
SELECT ID, name, code FROM Hospital_System ORDER BY ID;

-- 显示更新后的Hospital_System_Api表
SELECT id, hospital_id, system_id, tag, name 
FROM Hospital_System_Api 
ORDER BY id; 
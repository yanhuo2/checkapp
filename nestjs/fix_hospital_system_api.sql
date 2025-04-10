-- 修复 Hospital_System 表中的系统记录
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

-- 更新现有Excel导入数据源记录
UPDATE Hospital_System_Api SET
  tag = 'EXCEL_DEFAULT',
  name = 'Excel数据导入',
  hospital_id = 1,
  system_id = 5
WHERE id = 1;

-- 为每家医院添加Excel导入数据源记录
INSERT INTO Hospital_System_Api (hospital_id, system_id, tag, name, is_enable)
SELECT 
  h.ID, 
  5, -- 使用Excel导入系统的ID
  CONCAT('EXCEL_', h.code), 
  CONCAT(h.name, ' Excel导入数据'), 
  1
FROM Hospital h
WHERE h.ID > 1  -- 跳过默认医院，因为上面已经更新了
ON DUPLICATE KEY UPDATE 
  name = CONCAT(h.name, ' Excel导入数据'),
  system_id = 5,
  is_enable = 1;

-- 更新其他数据源记录，根据医院名称匹配
UPDATE Hospital_System_Api hsa
JOIN Hospital h ON h.name = hsa.name
SET hsa.hospital_id = h.ID,
    hsa.system_id = CASE 
                      WHEN hsa.tag LIKE 'hg%' THEN 3  -- 体软系统ID
                      ELSE 4  -- 默认医疗信息系统ID
                    END
WHERE hsa.id > 1 AND hsa.id <= 7;  -- 只更新已有的数据源记录

-- 显示更新后的结果
SELECT id, hospital_id, system_id, tag, name 
FROM Hospital_System_Api 
ORDER BY id; 
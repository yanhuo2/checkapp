-- 修正特定医院的数据源记录
UPDATE Hospital_System_Api SET
  hospital_id = 3,  -- 黄冈市中心医院
  system_id = 3     -- 体软系统
WHERE tag = 'hgzxyy';

UPDATE Hospital_System_Api SET
  hospital_id = 2,  -- 黄冈市中医院
  system_id = 3     -- 体软系统
WHERE tag = 'hgzyyy';

UPDATE Hospital_System_Api SET
  hospital_id = 1,  -- 余干县人民医院
  system_id = 4     -- 医疗信息系统
WHERE id = 7;

-- 为余干县人民医院设置正确的Excel数据源记录
UPDATE Hospital_System_Api SET
  hospital_id = 1
WHERE id = 1;

-- 显示更新后的结果
SELECT id, hospital_id, system_id, tag, name 
FROM Hospital_System_Api 
ORDER BY id; 
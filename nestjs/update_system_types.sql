-- 更新Hospital_System表中的system_type字段

-- 更新默认系统提供商
UPDATE Hospital_System SET 
  system_type = '综合系统'
WHERE ID = 1;

-- 更新体检软件提供商
UPDATE Hospital_System SET 
  system_type = '体检管理系统'
WHERE ID = 2;

-- 更新体软系统
UPDATE Hospital_System SET 
  system_type = '体检信息系统'
WHERE ID = 3;

-- 更新医疗信息系统
UPDATE Hospital_System SET 
  system_type = '医院信息系统(HIS)'
WHERE ID = 4;

-- 更新Excel导入系统
UPDATE Hospital_System SET 
  system_type = '数据导入系统'
WHERE ID = 5;

-- 更新API接口系统
UPDATE Hospital_System SET 
  system_type = '数据接口系统'
WHERE ID = 6;

-- 显示更新后的结果
SELECT ID, name, code, system_type FROM Hospital_System ORDER BY ID; 
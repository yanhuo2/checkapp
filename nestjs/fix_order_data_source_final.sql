-- 更新Orders表中的数据源信息为余干县人民医院的体软系统
UPDATE Orders 
SET 
  hospital_id = 1,  -- 余干县人民医院ID
  system_id = 3,    -- 体软系统ID
  data_source = 'ygxrmyy'  -- 余干县人民医院标识
WHERE 
  system_id = 1;  -- 只更新原来使用默认系统ID的记录

-- 检查更新受影响行数
SELECT ROW_COUNT() AS 'Orders表更新行数';

-- 更新Order_Review表中的数据源信息
UPDATE Order_Review 
SET 
  hospital_id = 1,  -- 余干县人民医院ID
  system_id = 3     -- 体软系统ID
WHERE 
  system_id = 1;    -- 只更新原来使用默认系统ID的记录

-- 检查更新受影响行数
SELECT ROW_COUNT() AS 'Order_Review表更新行数';

-- 更新Order_Summary表中的数据源信息
UPDATE Order_Summary 
SET 
  hospital_id = 1,  -- 余干县人民医院ID
  system_id = 3     -- 体软系统ID
WHERE 
  system_id = 1;    -- 只更新原来使用默认系统ID的记录

-- 检查更新受影响行数
SELECT ROW_COUNT() AS 'Order_Summary表更新行数';

-- 更新Review表中的数据源信息
UPDATE Review 
SET 
  hospital_id = 1,  -- 余干县人民医院ID
  system_id = 3     -- 体软系统ID
WHERE 
  system_id = 1;    -- 只更新原来使用默认系统ID的记录

-- 检查更新受影响行数
SELECT ROW_COUNT() AS 'Review表更新行数';

-- 更新Summary表中的数据源信息
UPDATE Summary 
SET 
  hospital_id = 1,  -- 余干县人民医院ID
  system_id = 3     -- 体软系统ID
WHERE 
  system_id = 1;    -- 只更新原来使用默认系统ID的记录

-- 检查更新受影响行数
SELECT ROW_COUNT() AS 'Summary表更新行数';

-- 更新Customer表中的数据源信息
UPDATE Customer 
SET 
  hospital_id = 1,  -- 余干县人民医院ID
  system_id = 3     -- 体软系统ID
WHERE 
  system_id = 1;    -- 只更新原来使用默认系统ID的记录

-- 检查更新受影响行数
SELECT ROW_COUNT() AS 'Customer表更新行数';

-- 查看Orders表中的更新结果
SELECT ID, OrderID, data_source, hospital_id, system_id FROM Orders LIMIT 5; 
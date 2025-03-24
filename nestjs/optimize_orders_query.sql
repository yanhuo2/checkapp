-- 添加必要的索引（如果不存在）
SELECT IF(
  NOT EXISTS(
    SELECT 1 FROM information_schema.statistics 
    WHERE table_schema = DATABASE()
    AND table_name = 'Orders' 
    AND index_name = 'idx_order_time'
  ),
  'ALTER TABLE Orders ADD INDEX idx_order_time (Order_Time);',
  'SELECT "Index idx_order_time already exists";'
) INTO @sql;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT IF(
  NOT EXISTS(
    SELECT 1 FROM information_schema.statistics 
    WHERE table_schema = DATABASE()
    AND table_name = 'Orders' 
    AND index_name = 'idx_order_id'
  ),
  'ALTER TABLE Orders ADD INDEX idx_order_id (OrderID);',
  'SELECT "Index idx_order_id already exists";'
) INTO @sql;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT IF(
  NOT EXISTS(
    SELECT 1 FROM information_schema.statistics 
    WHERE table_schema = DATABASE()
    AND table_name = 'Orders' 
    AND index_name = 'idx_user_id'
  ),
  'ALTER TABLE Orders ADD INDEX idx_user_id (UserID);',
  'SELECT "Index idx_user_id already exists";'
) INTO @sql;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT IF(
  NOT EXISTS(
    SELECT 1 FROM information_schema.statistics 
    WHERE table_schema = DATABASE()
    AND table_name = 'Advice' 
    AND index_name = 'idx_order_datetime'
  ),
  'ALTER TABLE Advice ADD INDEX idx_order_datetime (OrderID, datetime);',
  'SELECT "Index idx_order_datetime already exists";'
) INTO @sql;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT IF(
  NOT EXISTS(
    SELECT 1 FROM information_schema.statistics 
    WHERE table_schema = DATABASE()
    AND table_name = 'Customer' 
    AND index_name = 'idx_customer_id'
  ),
  'ALTER TABLE Customer ADD INDEX idx_customer_id (customer_id);',
  'SELECT "Index idx_customer_id already exists";'
) INTO @sql;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT IF(
  NOT EXISTS(
    SELECT 1 FROM information_schema.statistics 
    WHERE table_schema = DATABASE()
    AND table_name = 'Review' 
    AND index_name = 'idx_order_id'
  ),
  'ALTER TABLE Review ADD INDEX idx_order_id (OrderID);',
  'SELECT "Index idx_order_id already exists";'
) INTO @sql;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT IF(
  NOT EXISTS(
    SELECT 1 FROM information_schema.statistics 
    WHERE table_schema = DATABASE()
    AND table_name = 'Review_Summary' 
    AND index_name = 'idx_review_id'
  ),
  'ALTER TABLE Review_Summary ADD INDEX idx_review_id (ReviewID);',
  'SELECT "Index idx_review_id already exists";'
) INTO @sql;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT IF(
  NOT EXISTS(
    SELECT 1 FROM information_schema.statistics 
    WHERE table_schema = DATABASE()
    AND table_name = 'Summary' 
    AND index_name = 'idx_summary_id'
  ),
  'ALTER TABLE Summary ADD INDEX idx_summary_id (summaryID);',
  'SELECT "Index idx_summary_id already exists";'
) INTO @sql;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT IF(
  NOT EXISTS(
    SELECT 1 FROM information_schema.statistics 
    WHERE table_schema = DATABASE()
    AND table_name = 'User' 
    AND index_name = 'idx_user_id'
  ),
  'ALTER TABLE User ADD INDEX idx_user_id (ID);',
  'SELECT "Index idx_user_id already exists";'
) INTO @sql;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 优化后的查询语句
WITH LatestAdvice AS (
  SELECT 
    a.OrderID,
    a.Advice_Module_ID,
    a.Advice_User_ID,
    a.Assign_User_ID,
    a.AI_Created,
    a.datetime,
    ROW_NUMBER() OVER (PARTITION BY a.OrderID ORDER BY a.datetime DESC, a.ID DESC) as rn
  FROM Advice a
  WHERE a.datetime >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)  -- 添加时间范围过滤
),
DiagnosisSummary AS (
  SELECT 
    r.OrderID,
    GROUP_CONCAT(DISTINCT s.diagnosisName) as diagnosisNames
  FROM Review r
  LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
  LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
  WHERE r.OrderID IN (
    SELECT OrderID 
    FROM Orders 
    WHERE Order_Time >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
  )
  GROUP BY r.OrderID
)
SELECT DISTINCT
  o.ID,
  o.OrderID,
  o.UserID,
  o.Order_Code,
  o.Order_Time,
  c.name,
  c.phone,
  c.gender,
  c.birthday,
  c.customer_id,
  ds.diagnosisNames,
  la.Advice_Module_ID,
  la.Advice_User_ID,
  la.AI_Created,
  am.name as AdviceModuleName,
  u1.Name as managerName,
  u2.Name as doctorName,
  o.Order_Type,
  o.Check_Group_ID,
  o.Check_Group_Name
FROM Orders o
LEFT JOIN Customer c ON o.UserID = c.customer_id
LEFT JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.id
LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
LEFT JOIN DiagnosisSummary ds ON o.OrderID = ds.OrderID
WHERE DATE(o.Order_Time) BETWEEN DATE(?) AND DATE(?)
ORDER BY o.Order_Time DESC; 
-- 查看Orders表中的数据
SELECT 'Orders表' AS Table_Name, COUNT(*) AS Total_Records, 
       SUM(CASE WHEN system_id = 3 THEN 1 ELSE 0 END) AS Records_System3,
       SUM(CASE WHEN data_source = 'ygxrmyy' THEN 1 ELSE 0 END) AS Records_ygxrmyy
FROM Orders;

-- 查看Order_Review表中的数据
SELECT 'Order_Review表' AS Table_Name, COUNT(*) AS Total_Records, 
       SUM(CASE WHEN system_id = 3 THEN 1 ELSE 0 END) AS Records_System3
FROM Order_Review;

-- 查看Order_Summary表中的数据
SELECT 'Order_Summary表' AS Table_Name, COUNT(*) AS Total_Records, 
       SUM(CASE WHEN system_id = 3 THEN 1 ELSE 0 END) AS Records_System3
FROM Order_Summary;

-- 查看Review表中的数据
SELECT 'Review表' AS Table_Name, COUNT(*) AS Total_Records, 
       SUM(CASE WHEN system_id = 3 THEN 1 ELSE 0 END) AS Records_System3
FROM Review;

-- 查看Summary表中的数据
SELECT 'Summary表' AS Table_Name, COUNT(*) AS Total_Records, 
       SUM(CASE WHEN system_id = 3 THEN 1 ELSE 0 END) AS Records_System3
FROM Summary;

-- 查看Orders表中的样本数据
SELECT ID, OrderID, LEFT(data_source, 20) AS data_source, hospital_id, system_id FROM Orders LIMIT 5; 
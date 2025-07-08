-- 第一部分：为黄冈中医院(体软)系统创建"超重"诊断记录(如果不存在)
INSERT INTO Summary (diagnosisName, summaryAdvise, consultAdvise, hospital_id, system_id, api_id, create_time)
SELECT '超重', 
       '建议控制饮食，增加运动，逐步减轻体重。', 
       '建议定期体检，监测BMI指数变化。', 
       h.ID, 
       s.ID, 
       a.ID, 
       NOW()
FROM Hospital h 
JOIN Hospital_System s ON 1=1
JOIN Hospital_System_Api a ON a.hospital_id = h.ID AND a.system_id = s.ID
WHERE h.name LIKE '%黄冈市中医院%' 
  AND s.name LIKE '%体软%'
  AND NOT EXISTS (
    SELECT 1 FROM Summary sum 
    WHERE sum.diagnosisName = '超重' 
      AND sum.hospital_id = h.ID 
      AND sum.system_id = s.ID
  )
LIMIT 1;

-- 第二部分：将"超重"诊断关联到订单(与原脚本逻辑相同)
INSERT INTO Order_Summary (OrderID, SummaryID, hospital_id, system_id, api_id)
SELECT o.ID, s.ID, o.hospital_id, o.system_id, o.api_id
FROM Orders o
JOIN Customer c ON o.Customer_ID = c.ID
JOIN Summary s ON s.diagnosisName = '超重'
  AND s.hospital_id = o.hospital_id
  AND s.system_id = o.system_id
  AND s.api_id = o.api_id
JOIN Hospital h ON h.ID = o.hospital_id
JOIN Hospital_System sys ON sys.ID = o.system_id
WHERE c.Customer_Number = '421121198709234430'
  AND h.name LIKE '%黄冈市中医院%'
  AND sys.name LIKE '%体软%'
  AND NOT EXISTS (
    SELECT 1 FROM Order_Summary os
    WHERE os.OrderID = o.ID AND os.SummaryID = s.ID
  ); 
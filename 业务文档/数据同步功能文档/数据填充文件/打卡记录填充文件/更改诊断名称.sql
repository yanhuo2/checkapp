INSERT INTO Order_Summary (OrderID, SummaryID, hospital_id, system_id, api_id)
SELECT o.ID, s.ID, o.hospital_id, o.system_id, o.api_id
FROM Orders o
JOIN Customer c ON o.Customer_ID = c.ID
JOIN Summary s ON s.diagnosisName = '超重'
  AND s.hospital_id = o.hospital_id
  AND s.system_id = o.system_id
  AND s.api_id = o.api_id
WHERE o.Order_Code = '2507050106'
  AND c.Customer_Number = '362329196912153828'
  AND NOT EXISTS (
    SELECT 1 FROM Order_Summary os
    WHERE os.OrderID = o.ID AND os.SummaryID = s.ID
  );
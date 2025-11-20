-- 查询最近两周随访实例任务中没有生成AI话术的客户
SELECT 
    ft.customer_id,
    ft.id as followup_task_id,
    ft.create_time as task_create_time,
    ft.status as task_status,
    c.name as customer_name,
    cp.Phone as customer_phone
FROM Followup_Task ft
LEFT JOIN Customer c ON ft.customer_id = c.ID
LEFT JOIN Customer_Phone cp ON ft.customer_id = cp.Customer_ID AND cp.is_primary = 1
LEFT JOIN Ai_Script_Records asr ON ft.customer_id = asr.customer_id 
    AND asr.created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY)
    AND asr.generated_content IS NOT NULL 
    AND asr.generated_content != ''
WHERE ft.create_time >= DATE_SUB(NOW(), INTERVAL 14 DAY)
  AND asr.customer_id IS NULL
ORDER BY ft.create_time DESC;

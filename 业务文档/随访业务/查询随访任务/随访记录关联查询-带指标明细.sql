-- ============================================
-- 随访记录关联查询 - 包含指标明细
-- ============================================
-- 说明：此查询包含完整的体检指标明细信息
-- 查询结果：每个体检指标明细一条记录
-- 时间范围：2025年10月9日至今
-- 过滤条件：仅查询已在随访记录表中存在的随访任务
-- ============================================

SELECT 
    o.Order_Code AS '订单号',
    o.ID AS '订单ID',
    c.name AS '客户姓名',
    e.Exam_Name AS '体检项目组合',
    ed.Item_Name AS '指标项目名称',
    ed.Text_Value AS '检测值',
    ed.Unit AS '单位',
    ed.Ref_Range AS '参考范围',
    ed.Result_Flag AS '结果标识',
    ed.Is_Risk AS '是否有风险',
    ft.startDateTime AS '随访时间',
    u.Name AS '随访人',
    CASE ft.status
        WHEN 'pending' THEN '待处理'
        WHEN 'processing' THEN '处理中'
        WHEN 'completed' THEN '已完成'
        WHEN 'cancelled' THEN '已取消'
        ELSE ft.status
    END AS '任务状态'
FROM 
    Followup_Task ft
    INNER JOIN Followup_Record fr ON fr.task_id = ft.id
    LEFT JOIN Orders o ON ft.order_id = o.ID
    LEFT JOIN Customer c ON ft.customer_id = c.ID
    LEFT JOIN Order_Exam oe ON o.ID = oe.OrderID
    LEFT JOIN Exam e ON oe.ExamID = e.ID
    LEFT JOIN Exam_Details ed ON e.ID = ed.Exam_Main_ID
    LEFT JOIN User u ON ft.staff_id = u.ID
WHERE 
    ft.startDateTime >= '2025-10-09 00:00:00'
ORDER BY 
    ft.startDateTime DESC,
    o.ID,
    e.ID,
    ed.Sort;

-- ============================================
-- 使用示例：
-- mysql -h 210.12.11.251 -P 58033 -u root -p'G3nt00567@' check_in_app_beta_b < 随访记录关联查询-带指标明细.sql
-- ============================================
-- 任务状态说明：
-- pending    -> 待处理
-- processing -> 处理中
-- completed  -> 已完成
-- cancelled  -> 已取消
-- ============================================


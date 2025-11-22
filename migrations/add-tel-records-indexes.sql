-- 优化电话记录查询性能的索引
-- 执行前请先备份数据库
-- 注意：如果索引已存在会报错，但不影响数据

-- 1. 为 Tel_Record.ended_timestamp 添加索引（用于排序和日期筛选）
-- 这个索引非常重要，可以大幅提升按时间范围查询的速度
CREATE INDEX idx_ended_timestamp ON Tel_Record(ended_timestamp);

-- 2. 为 Customer_Phone.Phone 添加索引（用于电话号码关联）
-- 这个索引可以加速通过电话号码查找客户的速度
CREATE INDEX idx_phone ON Customer_Phone(Phone);

-- 3. 为 Followup_Task.customer_id 添加索引（如果不存在）
-- 用于加速客户信息的JOIN
CREATE INDEX idx_customer_id ON Followup_Task(customer_id);

-- 4. 为 Followup_Task.staff_id 添加索引（如果不存在）
-- 用于加速座席信息的JOIN和筛选
CREATE INDEX idx_staff_id ON Followup_Task(staff_id);

-- 验证索引创建情况
SHOW INDEX FROM Tel_Record WHERE Key_name = 'idx_ended_timestamp';
SHOW INDEX FROM Customer_Phone WHERE Key_name = 'idx_phone';
SHOW INDEX FROM Followup_Task WHERE Key_name IN ('idx_customer_id', 'idx_staff_id');

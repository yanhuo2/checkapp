-- =====================================================
-- 电话记录查询性能优化 - 完整索引优化脚本
-- 执行时间：2025-11-25
-- 目标：将查询性能从 10+ 秒优化到 < 1 秒
-- =====================================================

-- 检查现有索引（可选，用于确认）
-- SHOW INDEX FROM Tel_Record;
-- SHOW INDEX FROM Customer_Phone;
-- SHOW INDEX FROM Followup_Record;
-- SHOW INDEX FROM Followup_Task;
-- SHOW INDEX FROM Customer;
-- SHOW INDEX FROM User;

-- =====================================================
-- 1. Tel_Record 表索引优化
-- =====================================================

-- 主要查询字段索引
ALTER TABLE Tel_Record ADD INDEX idx_ended_timestamp (ended_timestamp);
ALTER TABLE Tel_Record ADD INDEX idx_caller (caller);
ALTER TABLE Tel_Record ADD INDEX idx_callee (callee);

-- 复合索引（提升复杂查询性能）
ALTER TABLE Tel_Record ADD INDEX idx_ended_caller_callee (ended_timestamp, caller, callee);

-- =====================================================
-- 2. Customer_Phone 表索引优化（关键性能瓶颈）
-- =====================================================

-- 电话号码查询索引（最重要）
ALTER TABLE Customer_Phone ADD INDEX idx_phone (Phone);
ALTER TABLE Customer_Phone ADD INDEX idx_customer_id (Customer_ID);

-- =====================================================
-- 3. Followup_Record 表索引优化
-- =====================================================

-- session关联索引
ALTER TABLE Followup_Record ADD INDEX idx_session_id (session_id);
ALTER TABLE Followup_Record ADD INDEX idx_task_id (task_id);

-- =====================================================
-- 4. Followup_Task 表索引优化
-- =====================================================

-- 基础查询索引
ALTER TABLE Followup_Task ADD INDEX idx_customer_id (customer_id);
ALTER TABLE Followup_Task ADD INDEX idx_staff_id (staff_id);
ALTER TABLE Followup_Task ADD INDEX idx_dict_id (dict_id);
ALTER TABLE Followup_Task ADD INDEX idx_status (status);
ALTER TABLE Followup_Task ADD INDEX idx_create_time (create_time);

-- 复合索引（客户最新任务查询优化）
ALTER TABLE Followup_Task ADD INDEX idx_customer_create (customer_id, create_time);

-- =====================================================
-- 5. Customer 表索引优化
-- =====================================================

-- 客户姓名搜索索引
ALTER TABLE Customer ADD INDEX idx_name (name);

-- =====================================================
-- 6. User 表索引优化
-- =====================================================

-- 用户姓名索引
ALTER TABLE User ADD INDEX idx_name (Name);

-- =====================================================
-- 7. Followup_Task_Dict 表索引优化（如果需要）
-- =====================================================

-- 任务类型查询索引
ALTER TABLE Followup_Task_Dict ADD INDEX idx_is_active (is_active);
ALTER TABLE Followup_Task_Dict ADD INDEX idx_sort_order (sort_order);

-- =====================================================
-- 验证索引创建结果
-- =====================================================

-- 查看索引创建结果
SHOW INDEX FROM Tel_Record WHERE Key_name LIKE 'idx_%';
SHOW INDEX FROM Customer_Phone WHERE Key_name LIKE 'idx_%';
SHOW INDEX FROM Followup_Record WHERE Key_name LIKE 'idx_%';
SHOW INDEX FROM Followup_Task WHERE Key_name LIKE 'idx_%';
SHOW INDEX FROM Customer WHERE Key_name LIKE 'idx_%';
SHOW INDEX FROM User WHERE Key_name LIKE 'idx_%';

-- =====================================================
-- 性能测试查询（可选）
-- =====================================================

-- 测试主要查询性能
-- SELECT COUNT(*) FROM Tel_Record WHERE ended_timestamp >= UNIX_TIMESTAMP('2025-11-25 00:00:00');

-- 测试电话号码查询性能
-- SELECT COUNT(*) FROM Customer_Phone cp 
-- LEFT JOIN Customer c ON cp.Customer_ID = c.ID 
-- WHERE cp.Phone IN ('13971713915', '19287160102');

-- =====================================================
-- 预期效果
-- =====================================================
-- 1. 电话记录查询：从 10+ 秒 → < 1 秒
-- 2. 客户信息关联：显著提升
-- 3. 座席信息查询：性能优化
-- 4. 整体用户体验：大幅改善
-- =====================================================

-- 注意事项：
-- 1. 大表添加索引可能需要几分钟时间
-- 2. 如果索引已存在会报错，可以忽略
-- 3. 建议在业务低峰期执行
-- 4. 执行前建议备份数据库

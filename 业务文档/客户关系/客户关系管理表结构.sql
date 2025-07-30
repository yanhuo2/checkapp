-- ========================================
-- 客户关系管理数据库表结构 (最简化版)
-- 创建时间: 2024-12-19
-- 说明: 用于管理客户之间的家庭关系，最简化版本避免复杂约束
-- ========================================

-- 1. 关系类型表 (Relationship_Type)
CREATE TABLE IF NOT EXISTS Relationship_Type (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '关系类型ID',
    code VARCHAR(20) NOT NULL UNIQUE COMMENT '关系代码',
    name VARCHAR(50) NOT NULL COMMENT '关系名称',
    is_symmetric TINYINT DEFAULT 0 COMMENT '是否为对称关系，1-是，0-否',
    sort_order INT DEFAULT 0 COMMENT '排序字段',
    is_active TINYINT DEFAULT 1 COMMENT '是否激活，1-激活，0-停用',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX idx_code (code),
    INDEX idx_is_active (is_active),
    INDEX idx_sort_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='关系类型表';

-- 2. 客户关系表 (Customer_Relationship)
CREATE TABLE IF NOT EXISTS Customer_Relationship (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '关系记录ID',
    customer_id BIGINT NOT NULL COMMENT '客户ID',
    related_customer_id BIGINT NOT NULL COMMENT '关联客户ID',
    relationship_type_id INT NOT NULL COMMENT '关系类型ID',
    is_primary TINYINT DEFAULT 0 COMMENT '是否为主要关系，1-是，0-否',
    notes VARCHAR(255) DEFAULT NULL COMMENT '关系备注',
    created_by BIGINT DEFAULT NULL COMMENT '创建人ID',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    -- 扩展字段
    emergency_contact TINYINT DEFAULT 0 COMMENT '是否为紧急联系人，1-是，0-否',
    contact_priority INT DEFAULT 99 COMMENT '联系优先级，数字越小优先级越高',
    status VARCHAR(20) DEFAULT 'active' COMMENT '关系状态：active-有效，inactive-无效',
    last_contact_time DATETIME DEFAULT NULL COMMENT '最后联系时间',
    remarks TEXT DEFAULT NULL COMMENT '关系备注说明',
    
    INDEX idx_customer_id (customer_id),
    INDEX idx_related_customer_id (related_customer_id),
    INDEX idx_relationship_type_id (relationship_type_id),
    INDEX idx_is_primary (is_primary),
    INDEX idx_emergency_contact (emergency_contact),
    INDEX idx_contact_priority (contact_priority),
    INDEX idx_status (status),
    INDEX idx_create_time (create_time),
    
    -- 复合索引用于优化查询
    INDEX idx_customer_relationship (customer_id, related_customer_id),
    INDEX idx_customer_type (customer_id, relationship_type_id),
    
    -- 唯一约束：防止重复的关系记录
    UNIQUE KEY uk_customer_relationship (customer_id, related_customer_id, relationship_type_id),
    
    -- 外键约束
    FOREIGN KEY (relationship_type_id) REFERENCES Relationship_Type(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户关系表';

-- 3. 关系操作日志表 (Relationship_Operation_Log)
CREATE TABLE IF NOT EXISTS Relationship_Operation_Log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '日志ID',
    relationship_id BIGINT NOT NULL COMMENT '关系记录ID',
    operation_type VARCHAR(20) NOT NULL COMMENT '操作类型：CREATE, UPDATE, DELETE',
    operation_description VARCHAR(200) DEFAULT NULL COMMENT '操作描述',
    operator_id BIGINT DEFAULT NULL COMMENT '操作员ID',
    operator_name VARCHAR(50) DEFAULT NULL COMMENT '操作员姓名',
    operator_role VARCHAR(50) DEFAULT NULL COMMENT '操作员角色',
    operation_reason VARCHAR(200) DEFAULT NULL COMMENT '操作原因',
    operation_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
    old_data JSON DEFAULT NULL COMMENT '操作前数据（JSON格式）',
    new_data JSON DEFAULT NULL COMMENT '操作后数据（JSON格式）',
    
    INDEX idx_relationship_id (relationship_id),
    INDEX idx_operation_type (operation_type),
    INDEX idx_operator_id (operator_id),
    INDEX idx_operation_time (operation_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='关系操作日志表';

-- ========================================
-- 初始数据插入
-- ========================================

-- 插入关系类型初始数据（不包含reverse_type_id）
INSERT INTO Relationship_Type (id, code, name, is_symmetric, sort_order, is_active) VALUES
(1, 'father', '父亲', 0, 1, 1),
(2, 'mother', '母亲', 0, 2, 1),
(3, 'son', '儿子', 0, 3, 1),
(4, 'daughter', '女儿', 0, 4, 1),
(5, 'spouse', '配偶', 1, 5, 1),
(6, 'other', '其他', 0, 99, 1)
ON DUPLICATE KEY UPDATE 
name = VALUES(name),
is_symmetric = VALUES(is_symmetric),
sort_order = VALUES(sort_order),
is_active = VALUES(is_active);

-- ========================================
-- 客户关系详情视图
-- ========================================
CREATE OR REPLACE VIEW view_customer_relationship_details AS
SELECT 
    cr.id,
    cr.customer_id,
    cr.related_customer_id,
    rt.name AS relationship_name,
    rt.code AS relationship_code,
    cr.is_primary,
    cr.emergency_contact,
    cr.contact_priority,
    cr.status,
    cr.notes,
    cr.remarks,
    cr.last_contact_time,
    cr.create_time,
    cr.update_time
FROM Customer_Relationship cr
LEFT JOIN Relationship_Type rt ON cr.relationship_type_id = rt.id
WHERE cr.status = 'active'
ORDER BY rt.sort_order, cr.is_primary DESC, cr.contact_priority ASC;

-- ========================================
-- 完成
-- ======================================== 
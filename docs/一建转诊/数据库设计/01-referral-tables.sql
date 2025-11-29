-- =====================================================
-- 转诊管理系统 - 数据库设计
-- 版本：v2.1（简化版）
-- 创建日期：2025-01-06
-- 更新日期：2025-01-06
-- 说明：单医院部署版本，简化为4张核心表
-- 适用场景：系统部署在单一医院，不需要多医院管理
-- =====================================================

-- =====================================================
-- 1. 转诊科室表（简化版）- 必须先创建，因为其他表会引用它
-- =====================================================
DROP TABLE IF EXISTS referral_departments;
CREATE TABLE referral_departments (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    dept_name VARCHAR(100) NOT NULL COMMENT '科室名称',
    description TEXT COMMENT '科室描述',
    
    -- 状态管理
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    display_order INT DEFAULT 0 COMMENT '显示顺序（数字越小越靠前）',
    
    -- 时间戳
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    -- 索引
    INDEX idx_active (is_active) COMMENT '启用状态索引',
    INDEX idx_display_order (display_order) COMMENT '显示顺序索引'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='转诊科室表';


-- =====================================================
-- 2. 转诊记录表（核心表）
-- =====================================================
DROP TABLE IF EXISTS referral_records;
CREATE TABLE referral_records (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    referral_no VARCHAR(50) UNIQUE NOT NULL COMMENT '转诊单号，格式：REF+时间戳',
    order_id INT NOT NULL COMMENT '订单ID（体检订单）',
    customer_id INT NOT NULL COMMENT '客户ID',
    
    -- 推荐科室（唯一性约束：同一订单只能有一个推荐科室）
    recommended_dept_id INT COMMENT '推荐科室ID（关联 referral_departments）',
    
    -- 实际转诊信息
    department_id INT NOT NULL COMMENT '转诊科室ID（关联 referral_departments）',
    doctor_id INT NOT NULL COMMENT '申请医生ID（关联 users 表）',
    
    -- 预约信息（静态字段，预留扩展）
    referral_date DATE COMMENT '建议就诊日期',
    appointment_phone VARCHAR(20) COMMENT '预约电话（预留）',
    appointment_status ENUM('none', 'pending', 'confirmed', 'cancelled') DEFAULT 'none' COMMENT '预约状态（预留）',
    notification_status ENUM('none', 'sent', 'failed') DEFAULT 'none' COMMENT '通知状态（预留）',
    
    -- AI建议
    ai_suggestion TEXT COMMENT 'AI生成的转诊建议',
    ai_model_version VARCHAR(50) COMMENT 'AI模型版本号',
    
    -- 其他信息
    notes TEXT COMMENT '备注说明',
    status ENUM('pending', 'approved', 'completed', 'cancelled') DEFAULT 'pending' COMMENT '转诊单状态',
    
    -- 审批信息（预留）
    approved_by INT COMMENT '审批人ID',
    approved_at TIMESTAMP NULL COMMENT '审批时间',
    approval_notes TEXT COMMENT '审批意见',
    
    -- 时间戳
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    -- 索引
    INDEX idx_order (order_id) COMMENT '订单索引',
    INDEX idx_customer (customer_id) COMMENT '客户索引',
    INDEX idx_status (status) COMMENT '状态索引',
    INDEX idx_created (created_at) COMMENT '创建时间索引',
    INDEX idx_referral_no (referral_no) COMMENT '转诊单号索引',
    INDEX idx_department (department_id) COMMENT '科室索引',
    INDEX idx_doctor (doctor_id) COMMENT '医生索引',
    INDEX idx_recommended_dept (recommended_dept_id) COMMENT '推荐科室索引',
    
    -- 唯一性约束：同一订单只能有一个推荐科室
    -- 注意：这个约束允许 recommended_dept_id 为 NULL
    UNIQUE KEY uk_order_recommended_dept (order_id, recommended_dept_id),
    
    -- 外键约束
    FOREIGN KEY (department_id) REFERENCES referral_departments(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (recommended_dept_id) REFERENCES referral_departments(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='转诊记录表';

-- =====================================================
-- 3. 转诊原因分析表（可手动添加/修改/删除）
-- =====================================================
DROP TABLE IF EXISTS referral_reason_analysis;
CREATE TABLE referral_reason_analysis (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    referral_id INT NOT NULL COMMENT '转诊记录ID（关联 referral_records）',
    reason_description TEXT NOT NULL COMMENT '原因描述',
    severity ENUM('low', 'medium', 'high') DEFAULT 'medium' COMMENT '严重程度：low-轻度, medium-中度, high-重度',
    source ENUM('manual', 'ai', 'system') DEFAULT 'manual' COMMENT '来源：manual-手动, ai-AI生成, system-系统自动',
    sort_order INT DEFAULT 0 COMMENT '排序顺序（数字越小越靠前）',
    
    -- 关联健康指标（可选）
    health_indicator_type VARCHAR(50) COMMENT '健康指标类型（如：血压、血脂、BMI等）',
    health_indicator_value VARCHAR(100) COMMENT '健康指标值',
    
    -- 操作信息
    created_by INT COMMENT '创建人ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    -- 索引
    INDEX idx_referral (referral_id) COMMENT '转诊记录索引',
    INDEX idx_severity (severity) COMMENT '严重程度索引',
    INDEX idx_source (source) COMMENT '来源索引',
    INDEX idx_sort (sort_order) COMMENT '排序索引',
    
    -- 外键约束
    FOREIGN KEY (referral_id) REFERENCES referral_records(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='转诊原因分析表';

-- =====================================================
-- 4. 转诊AI建议表（记录AI生成的建议）
-- 注意：这个表的外键引用 referral_records，所以必须在 referral_records 之后创建
-- =====================================================
DROP TABLE IF EXISTS referral_ai_suggestions;
CREATE TABLE referral_ai_suggestions (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    order_id INT NOT NULL COMMENT '订单ID',
    customer_id INT NOT NULL COMMENT '客户ID',
    
    -- AI建议内容
    suggestion_text TEXT NOT NULL COMMENT 'AI建议内容',
    recommended_dept_ids JSON COMMENT '推荐科室ID列表（JSON数组）示例：[1, 5, 8]',
    recommended_hospitals JSON COMMENT '推荐医院信息（JSON数组）',
    confidence_score DECIMAL(5,2) COMMENT '置信度分数（0-100）',
    risk_level ENUM('low', 'medium', 'high', 'critical') COMMENT '风险等级',
    
    -- AI模型信息
    ai_model VARCHAR(50) COMMENT 'AI模型名称（如：GPT-4, Claude等）',
    ai_version VARCHAR(50) COMMENT 'AI版本号',
    generation_time INT COMMENT '生成耗时（毫秒）',
    
    -- 输入数据快照（用于追溯和分析）
    input_data JSON COMMENT '输入数据快照（客户健康数据）',
    health_summary TEXT COMMENT '健康状况摘要',
    
    -- 使用情况
    is_adopted BOOLEAN DEFAULT FALSE COMMENT '是否被采纳使用',
    adopted_referral_id INT COMMENT '采纳的转诊记录ID（关联 referral_records）',
    adoption_rate DECIMAL(5,2) COMMENT '采纳率（用于评估AI效果）',
    
    -- 反馈信息
    feedback_score INT COMMENT '反馈评分（1-5分）',
    feedback_notes TEXT COMMENT '反馈说明',
    
    -- 时间戳
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    -- 索引
    INDEX idx_order (order_id) COMMENT '订单索引',
    INDEX idx_customer (customer_id) COMMENT '客户索引',
    INDEX idx_adopted (is_adopted) COMMENT '采纳状态索引',
    INDEX idx_risk (risk_level) COMMENT '风险等级索引',
    INDEX idx_confidence (confidence_score) COMMENT '置信度索引',
    INDEX idx_created (created_at) COMMENT '创建时间索引',
    
    -- 外键约束
    FOREIGN KEY (adopted_referral_id) REFERENCES referral_records(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='转诊AI建议表';

-- =====================================================
-- 5. 转诊操作日志表（记录所有操作）
-- 注意：这个表的外键引用 referral_records，所以必须在 referral_records 之后创建
-- =====================================================
DROP TABLE IF EXISTS referral_operation_logs;
CREATE TABLE referral_operation_logs (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    referral_id INT NOT NULL COMMENT '转诊记录ID（关联 referral_records）',
    operation_type VARCHAR(50) NOT NULL COMMENT '操作类型（create-创建, update-更新, delete-删除, print-打印, approve-审批等）',
    operation_content TEXT COMMENT '操作内容描述（JSON格式记录变更详情）',
    
    -- 操作人信息
    operator_id INT COMMENT '操作人ID',
    operator_name VARCHAR(50) COMMENT '操作人姓名',
    operator_role VARCHAR(50) COMMENT '操作人角色',
    
    -- 操作环境
    ip_address VARCHAR(50) COMMENT 'IP地址',
    user_agent TEXT COMMENT '用户代理（浏览器信息）',
    
    -- 操作结果
    operation_result ENUM('success', 'failed') DEFAULT 'success' COMMENT '操作结果',
    error_message TEXT COMMENT '错误信息（如果失败）',
    
    -- 时间戳
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
    
    -- 索引
    INDEX idx_referral (referral_id) COMMENT '转诊记录索引',
    INDEX idx_operator (operator_id) COMMENT '操作人索引',
    INDEX idx_type (operation_type) COMMENT '操作类型索引',
    INDEX idx_created (created_at) COMMENT '操作时间索引',
    INDEX idx_result (operation_result) COMMENT '操作结果索引',
    
    -- 外键约束
    FOREIGN KEY (referral_id) REFERENCES referral_records(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='转诊操作日志表';

-- =====================================================
-- 6. 转诊统计视图（用于数据分析）
-- =====================================================
DROP VIEW IF EXISTS v_referral_statistics;
CREATE VIEW v_referral_statistics AS
SELECT 
    rd.id AS department_id,
    rd.dept_name,
    COUNT(rr.id) AS total_referrals,
    COUNT(CASE WHEN rr.status = 'completed' THEN 1 END) AS completed_referrals,
    COUNT(CASE WHEN rr.status = 'pending' THEN 1 END) AS pending_referrals,
    COUNT(CASE WHEN rr.status = 'cancelled' THEN 1 END) AS cancelled_referrals,
    ROUND(COUNT(CASE WHEN rr.status = 'completed' THEN 1 END) * 100.0 / NULLIF(COUNT(rr.id), 0), 2) AS success_rate,
    DATE_FORMAT(MAX(rr.created_at), '%Y-%m-%d') AS last_referral_date
FROM referral_departments rd
LEFT JOIN referral_records rr ON rd.id = rr.department_id
GROUP BY rd.id, rd.dept_name;

-- =====================================================
-- 数据库设计说明
-- =====================================================

/*
核心设计原则（v2.1 简化版）：

1. 单医院部署
   - 系统部署在单一医院，不需要多医院管理
   - 去掉 referral_hospitals 表
   - 科室表只保留名称和描述

2. 推荐科室唯一性
   - 通过 uk_order_recommended_dept 唯一索引保证同一订单只有一个推荐科室
   - 支持同一订单多次转诊到不同科室

3. 转诊原因可管理
   - referral_reason_analysis 表支持手动添加/修改/删除
   - 支持AI生成和系统自动添加
   - 可按严重程度分类

4. 预约通知预留
   - referral_records 表中预留预约相关字段
   - 当前默认为空，未来可扩展实现

5. AI建议独立存储
   - referral_ai_suggestions 表独立记录AI建议
   - 支持追溯、分析和效果评估

6. 完整操作日志
   - referral_operation_logs 记录所有操作
   - 支持审计和问题追踪

7. 性能优化
   - 所有常用查询字段都建立索引
   - 使用外键约束保证数据完整性
   - 使用视图简化复杂查询

8. 简化设计
   - 科室表只包含名称和描述
   - 去除复杂的医院、科室管理功能
   - 专注于转诊业务核心流程

表结构总结（5张表）：
1. referral_records - 转诊记录表（核心）
2. referral_reason_analysis - 转诊原因分析表
3. referral_departments - 转诊科室表（简化）
4. referral_ai_suggestions - AI建议表
5. referral_operation_logs - 操作日志表
*/


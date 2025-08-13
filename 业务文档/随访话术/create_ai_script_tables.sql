-- AI随访话术数据库表创建脚本
-- 执行时间：2024年
-- 说明：创建AI随访话术生成记录表

-- 创建AI话术生成记录表
CREATE TABLE IF NOT EXISTS Ai_Script_Records (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    customer_id BIGINT NOT NULL COMMENT '客户ID',
    followup_type_id BIGINT NOT NULL COMMENT '随访类型ID（关联Followup_Task_Dict表）',
    generated_content TEXT NOT NULL COMMENT 'AI生成的话术内容',
    operator_id BIGINT COMMENT '操作人员ID',
    operator_name VARCHAR(100) COMMENT '操作人员姓名',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX idx_customer_id (customer_id),
    INDEX idx_followup_type_id (followup_type_id),
    INDEX idx_created_at (created_at),
    INDEX idx_operator_id (operator_id)
) COMMENT='AI话术生成记录表';

-- 添加外键约束（如果相关表存在）
-- 注意：执行前请确认相关表是否存在，如果不存在请注释掉以下外键约束

-- ALTER TABLE Ai_Script_Records 
-- ADD CONSTRAINT fk_ai_script_customer 
-- FOREIGN KEY (customer_id) REFERENCES customers(id);

-- ALTER TABLE Ai_Script_Records 
-- ADD CONSTRAINT fk_ai_script_followup_type 
-- FOREIGN KEY (followup_type_id) REFERENCES Followup_Task_Dict(id);

-- ALTER TABLE Ai_Script_Records 
-- ADD CONSTRAINT fk_ai_script_operator 
-- FOREIGN KEY (operator_id) REFERENCES users(id);

-- 验证表创建结果
SELECT 
    TABLE_NAME,
    TABLE_COMMENT,
    TABLE_ROWS,
    CREATE_TIME
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME = 'Ai_Script_Records';

-- 验证表结构
DESCRIBE Ai_Script_Records;

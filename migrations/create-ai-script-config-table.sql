-- AI随访话术控制配置完整安装脚本
-- 创建时间: 2025-09-24
-- 描述: 创建表结构并插入默认配置数据

-- 1. 删除可能已存在的表
DROP TABLE IF EXISTS Ai_Script_Config;

-- 2. 创建AI话术配置表
CREATE TABLE Ai_Script_Config (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    config_type VARCHAR(20) NOT NULL COMMENT '配置类型：global=全局控制，followup_type=按随访类型控制',
    followup_type_id INT NULL COMMENT '随访类型ID，当config_type=followup_type时使用',
    is_enabled TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否启用AI话术生成：0=禁用，1=启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX idx_config_type (config_type),
    INDEX idx_followup_type_id (followup_type_id),
    UNIQUE KEY uk_config_type_followup_type (config_type, followup_type_id),
    
    FOREIGN KEY (followup_type_id) REFERENCES Followup_Task_Dict(id) ON DELETE CASCADE
) COMMENT='AI话术配置表';

-- 3. 插入全局默认配置（默认启用AI话术生成）
INSERT INTO Ai_Script_Config (
    config_type,
    followup_type_id,
    is_enabled,
    created_at,
    updated_at
) VALUES (
    'global',
    NULL,
    1,
    NOW(),
    NOW()
);

-- 4. 验证插入结果
SELECT 
    id,
    config_type,
    followup_type_id,
    is_enabled,
    created_at,
    updated_at
FROM Ai_Script_Config 
WHERE config_type = 'global';

# AI随访话术数据库设计文档

## 概述
本文档描述了AI生成随访话术功能的数据库设计，用于存储和管理AI生成的随访话术模板和生成记录。

## 功能字段说明

### 主要功能字段
1. **随访类型** - 从现有 `Followup_Task_Dict` 表获取
2. **客户ID** - 关联客户信息
3. **生成的话术内容** - AI生成的实际话术文本
4. **生成时间** - 记录生成时间
5. **操作人员** - 记录生成话术的操作员

## 数据库表设计

### 1. AI话术生成记录表 (Ai_Script_Records)

```sql
CREATE TABLE Ai_Script_Records (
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
```

## 表关系说明

1. **Ai_Script_Records.followup_type_id** → **Followup_Task_Dict.id** (已有表)
2. **Ai_Script_Records.customer_id** → **customers.id** (客户表)
3. **Ai_Script_Records.operator_id** → **users.id** (用户表，可选)

## 索引优化

- 客户ID索引：支持按客户查询话术记录
- 随访类型索引：支持按随访类型查询
- 创建时间索引：支持按时间范围查询
- 操作人员索引：支持按操作员查询

## 注意事项

1. 随访类型使用现有的 `Followup_Task_Dict` 表，不重复创建
2. 话术内容使用TEXT类型，支持长文本存储
3. 操作人员信息可选，支持匿名操作

## 扩展性考虑

1. 话术生成记录支持版本控制
2. 支持话术模板的收藏和复用
3. 支持话术效果的评估和反馈

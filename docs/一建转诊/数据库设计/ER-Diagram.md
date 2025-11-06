# 转诊管理系统 - 数据库ER图

## 📊 实体关系图（ERD）v2.1

### Mermaid ER图（简化版）

```mermaid
erDiagram
    %% ========================================
    %% 核心实体（5张表）
    %% ========================================
    
    REFERRAL_RECORDS ||--o{ REFERRAL_REASON_ANALYSIS : "包含多条原因"
    REFERRAL_RECORDS ||--o{ REFERRAL_OPERATION_LOGS : "记录多条日志"
    REFERRAL_RECORDS }o--|| REFERRAL_DEPARTMENTS : "转诊科室"
    REFERRAL_RECORDS }o--o| REFERRAL_DEPARTMENTS : "推荐科室"
    REFERRAL_RECORDS ||--o| REFERRAL_AI_SUGGESTIONS : "采纳AI建议"
    
    REFERRAL_AI_SUGGESTIONS }o--o| REFERRAL_RECORDS : "被采纳"
    
    %% ========================================
    %% 表结构定义
    %% ========================================
    
    REFERRAL_RECORDS {
        int id PK "主键"
        varchar referral_no UK "转诊单号"
        int order_id "订单ID"
        int customer_id "客户ID"
        int recommended_dept_id FK "推荐科室ID"
        int department_id FK "转诊科室ID"
        int doctor_id "申请医生ID"
        date referral_date "建议就诊日期"
        text ai_suggestion "AI建议"
        enum status "状态"
        timestamp created_at
    }
    
    REFERRAL_REASON_ANALYSIS {
        int id PK "主键"
        int referral_id FK "转诊记录ID"
        text reason_description "原因描述"
        enum severity "严重程度"
        enum source "来源"
        int sort_order "排序"
        timestamp created_at
    }
    
    REFERRAL_DEPARTMENTS {
        int id PK "主键"
        varchar dept_name "科室名称"
        text description "科室描述"
        boolean is_active "是否启用"
        int display_order "显示顺序"
        timestamp created_at
    }
    
    REFERRAL_AI_SUGGESTIONS {
        int id PK "主键"
        int order_id "订单ID"
        int customer_id "客户ID"
        text suggestion_text "AI建议内容"
        json recommended_dept_ids "推荐科室列表"
        decimal confidence_score "置信度"
        boolean is_adopted "是否被采纳"
        int adopted_referral_id FK "采纳的转诊ID"
    }
    
    REFERRAL_OPERATION_LOGS {
        int id PK "主键"
        int referral_id FK "转诊记录ID"
        varchar operation_type "操作类型"
        text operation_content "操作内容"
        int operator_id "操作人ID"
        varchar ip_address "IP地址"
        timestamp created_at "操作时间"
    }
```

---

## 🔗 表关系说明（v2.1 简化版）

### 1️⃣ 核心关系

#### 转诊记录 ➡️ 转诊原因
- **关系类型：** 一对多（1:N）
- **说明：** 一条转诊记录可以有多条转诊原因
- **外键：** `referral_reason_analysis.referral_id` → `referral_records.id`
- **级联操作：** ON DELETE CASCADE（删除转诊记录时自动删除原因）

#### 转诊记录 ➡️ 科室（转诊科室）
- **关系类型：** 多对一（N:1）
- **说明：** 多条转诊记录可以指向同一个科室
- **外键：** `referral_records.department_id` → `referral_departments.id`
- **级联操作：** ON DELETE RESTRICT（不能删除有转诊记录的科室）

#### 转诊记录 ➡️ 科室（推荐科室）
- **关系类型：** 多对一（N:1），带唯一性约束
- **说明：** 同一订单只能有一个推荐科室（业务规则）
- **外键：** `referral_records.recommended_dept_id` → `referral_departments.id`
- **约束：** `UNIQUE(order_id, recommended_dept_id)`
- **级联操作：** ON DELETE SET NULL

### 2️⃣ 辅助关系

#### 转诊记录 ➡️ AI建议
- **关系类型：** 一对一（1:1），可选
- **说明：** 一条转诊记录可能采纳一条AI建议
- **外键：** `referral_ai_suggestions.adopted_referral_id` → `referral_records.id`
- **级联操作：** ON DELETE SET NULL

#### 转诊记录 ➡️ 操作日志
- **关系类型：** 一对多（1:N）
- **说明：** 一条转诊记录有多条操作日志
- **外键：** `referral_operation_logs.referral_id` → `referral_records.id`
- **级联操作：** ON DELETE CASCADE

---

## 📐 数据流向图（v2.1）

```
┌─────────────────────────────────────────────────────────────┐
│                  转诊业务流程（单医院版）                     │
└─────────────────────────────────────────────────────────────┘

1️⃣ 订单 + 客户健康数据
   ↓
2️⃣ AI分析生成建议
   ↓ (存储到 referral_ai_suggestions)
   ├─ 推荐科室列表（本院科室）
   ├─ 置信度评分
   └─ 建议文本
   ↓
3️⃣ 医生创建转诊单
   ↓ (存储到 referral_records)
   ├─ 选择推荐科室（唯一性约束）
   └─ 选择转诊科室（本院科室）
   ↓
4️⃣ 医生添加转诊原因
   ↓ (存储到 referral_reason_analysis)
   ├─ 原因描述
   ├─ 严重程度
   └─ 来源标识
   ↓
5️⃣ 提交转诊单
   ↓ (记录到 referral_operation_logs)
   └─ 操作类型：create
   ↓
6️⃣ 审批流程（可选）
   ↓ (更新 referral_records.status)
   └─ (记录到 referral_operation_logs)
   ↓
7️⃣ 打印转诊单
   └─ (记录到 referral_operation_logs)
```

---

## 🔑 关键约束说明

### 唯一性约束

#### 1. 转诊单号唯一
```sql
UNIQUE KEY (referral_no)
```
每个转诊单号全局唯一

#### 2. 推荐科室唯一（业务规则）
```sql
UNIQUE KEY uk_order_recommended_dept (order_id, recommended_dept_id)
```
同一订单只能有一个推荐科室

### 外键约束

| 子表 | 外键字段 | 父表 | 父表字段 | 级联删除 | 级联更新 |
|-----|---------|------|---------|---------|---------|
| referral_records | department_id | referral_departments | id | RESTRICT | ✅ |
| referral_records | recommended_dept_id | referral_departments | id | SET NULL | ✅ |
| referral_reason_analysis | referral_id | referral_records | id | ✅ | ✅ |
| referral_operation_logs | referral_id | referral_records | id | ✅ | ✅ |
| referral_ai_suggestions | adopted_referral_id | referral_records | id | SET NULL | ✅ |

---

## 📊 索引设计

### 高频查询索引

```sql
-- 按订单查询转诊记录
INDEX idx_order (order_id)

-- 按客户查询转诊记录
INDEX idx_customer (customer_id)

-- 按状态查询（待审批、已完成等）
INDEX idx_status (status)

-- 按时间范围查询
INDEX idx_created (created_at)

-- 按科室统计
INDEX idx_department (department_id)

-- 推荐科室查询
INDEX idx_recommended_dept (recommended_dept_id)
```

### 复合索引

```sql
-- 推荐科室唯一性（同时作为查询索引）
UNIQUE KEY uk_order_recommended_dept (order_id, recommended_dept_id)
```

---

## 🎯 业务规则映射

### 规则1：推荐科室唯一性

**业务要求：** 同一订单只能有一个推荐科室  
**数据库实现：** 
```sql
UNIQUE KEY uk_order_recommended_dept (order_id, recommended_dept_id)
```

**示例场景：**
```sql
-- ✅ 允许：同一订单，相同推荐科室，不同转诊科室
INSERT INTO referral_records (order_id, recommended_dept_id, department_id, ...) 
VALUES (10001, 1, 1, ...);  -- 订单10001，推荐心血管内科，转诊心血管内科

INSERT INTO referral_records (order_id, recommended_dept_id, department_id, ...) 
VALUES (10001, 1, 17, ...);  -- 订单10001，推荐心血管内科，转诊中医科

-- ❌ 禁止：同一订单，不同推荐科室
INSERT INTO referral_records (order_id, recommended_dept_id, department_id, ...) 
VALUES (10001, 2, 1, ...);  -- 错误：订单10001已有推荐科室1
```

### 规则2：转诊原因可管理

**业务要求：** 支持手动添加/修改/删除转诊原因  
**数据库实现：** 
- 独立表 `referral_reason_analysis`
- 外键级联删除
- 排序字段 `sort_order`

### 规则3：AI建议追溯

**业务要求：** 记录AI建议是否被采纳  
**数据库实现：** 
- `is_adopted` 字段标识采纳状态
- `adopted_referral_id` 关联实际转诊记录

### 规则4：操作全程记录

**业务要求：** 记录所有关键操作  
**数据库实现：** 
- `referral_operation_logs` 表
- 记录操作人、IP、时间、内容

### 规则5：科室简化管理

**业务要求：** 单医院部署，科室信息简单  
**数据库实现：** 
- 仅保留科室名称和描述
- 去除医院关联、联系方式等复杂字段
- 适合快速部署和维护

---

## 🔍 查询性能分析

### 常见查询及其性能

#### 1. 查询订单的所有转诊记录
```sql
SELECT * FROM referral_records 
WHERE order_id = 10001;
```
**性能：** 极快（使用 idx_order 索引）

#### 2. 查询转诊记录及原因
```sql
SELECT rr.*, rra.reason_description
FROM referral_records rr
LEFT JOIN referral_reason_analysis rra ON rr.id = rra.referral_id
WHERE rr.id = 1;
```
**性能：** 快（使用主键和外键索引）

#### 3. 统计科室转诊量
```sql
SELECT department_id, COUNT(*) 
FROM referral_records 
GROUP BY department_id;
```
**性能：** 中等（全表扫描，但有 idx_department 索引辅助）  
**优化：** 使用视图 `v_referral_statistics`

#### 4. 查询某时间段的转诊记录
```sql
SELECT * FROM referral_records
WHERE created_at BETWEEN '2025-01-01' AND '2025-01-31';
```
**性能：** 快（使用 idx_created 索引）

#### 5. 查询转诊记录及科室信息
```sql
SELECT 
    rr.referral_no,
    rd.dept_name AS department_name,
    rd_rec.dept_name AS recommended_dept_name,
    rr.status
FROM referral_records rr
LEFT JOIN referral_departments rd ON rr.department_id = rd.id
LEFT JOIN referral_departments rd_rec ON rr.recommended_dept_id = rd_rec.id
WHERE rr.order_id = 10001;
```
**性能：** 快（使用索引和简单JOIN）

---

## 🎨 表颜色分类（可视化建议）

在数据库设计工具中建议使用以下颜色区分：

| 颜色 | 表类型 | 包含表 |
|-----|-------|--------|
| 🔴 红色 | 核心业务表 | referral_records |
| 🟠 橙色 | 主数据表 | referral_departments |
| 🟢 绿色 | 辅助表 | referral_reason_analysis, referral_ai_suggestions |
| 🔵 蓝色 | 日志表 | referral_operation_logs |

---

## 📝 设计模式

### 采用的设计模式

1. **主从表模式**
   - 主表：referral_records
   - 从表：referral_reason_analysis, referral_operation_logs

2. **配置表模式（简化）**
   - referral_departments（科室基础配置）

3. **审计日志模式**
   - referral_operation_logs（完整操作审计）

4. **软删除模式**
   - 使用 is_active 字段标记启用状态
   - 不直接删除科室数据

5. **时间戳模式**
   - created_at（创建时间）
   - updated_at（更新时间，自动更新）

---

## 📋 v2.1 简化说明

### ✅ 简化内容

1. **移除医院表**
   - ❌ 删除 `referral_hospitals` 表
   - 原因：单医院部署，不需要多医院管理

2. **合并科室表**
   - ❌ 删除 `referral_recommended_departments` 表
   - ✅ 统一使用 `referral_departments` 表
   - 科室表仅保留：名称、描述、状态、排序

3. **简化关系**
   - 转诊记录直接关联科室（不需要通过医院）
   - 推荐科室和转诊科室使用同一张表

### 🎯 优势

- **✅ 结构简单**：5张表 vs 原来7张表
- **✅ 易于维护**：科室管理更直观
- **✅ 性能更好**：减少JOIN操作
- **✅ 部署快速**：适合单医院快速上线

### 📊 表数量对比

| 版本 | 表数量 | 核心表 | 配置表 | 日志表 |
|-----|-------|-------|-------|-------|
| v2.0 | 7张 | 1 | 4 | 2 |
| v2.1 | 5张 | 1 | 2 | 2 |

---

## 🔄 版本更新记录

### v2.1（2025-01-06）
- ✅ 简化为单医院部署版本
- ❌ 移除 `referral_hospitals` 表
- ❌ 移除 `referral_recommended_departments` 表
- ✅ 简化 `referral_departments` 表
- ✅ 调整外键关系
- ✅ 更新ER图

### v2.0（2025-01-06）
- ✅ 初始版本
- ✅ 7张表设计
- ✅ 支持多医院管理

---

**最后更新：** 2025-01-06  
**维护者：** 开发团队

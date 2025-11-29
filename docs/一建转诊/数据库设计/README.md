# 转诊管理系统 - 数据库设计文档

## 📋 概述

本目录包含转诊管理系统的完整数据库设计，包括表结构、初始化数据和测试数据。

**版本：** v2.1（简化版）  
**创建日期：** 2025-01-06  
**更新日期：** 2025-01-06  
**数据库类型：** MySQL 5.7+ / MariaDB 10.2+  
**适用场景：** 单医院部署，不需要多医院管理

---

## 📁 文件说明

| 文件名 | 说明 | 执行顺序 |
|-------|------|---------|
| `01-referral-tables.sql` | 数据库表结构定义（5张表+1个视图） | 1️⃣ 第一步 |
| `02-referral-init-data.sql` | 基础数据初始化（科室） | 2️⃣ 第二步 |
| `03-referral-test-data.sql` | 测试数据（仅测试环境） | 3️⃣ 第三步（可选） |
| `ER-Diagram.md` | ER图和关系说明 | - |
| `README.md` | 本说明文档 | - |

---

## 🗂️ 数据库表结构（v2.1 简化版）

### 核心表（5张）

| 表名 | 说明 | 记录数（预估） |
|-----|------|------------|
| `referral_records` | 转诊记录表（核心） | 按转诊量增长 |
| `referral_reason_analysis` | 转诊原因分析表 | 每条转诊3-5条原因 |
| `referral_departments` | 转诊科室表（简化） | 10-20条（相对固定） |
| `referral_ai_suggestions` | AI建议表 | 按转诊量增长 |
| `referral_operation_logs` | 操作日志表 | 按操作量快速增长 |

### 视图（1个）

| 视图名 | 说明 |
|-------|------|
| `v_referral_statistics` | 转诊统计视图（按科室维度） |

### 📝 v2.1 简化说明

**移除的表：**
- ❌ `referral_hospitals`（转诊医院表）- 单医院部署不需要
- ❌ `referral_recommended_departments`（推荐科室维护表）- 与科室表合并

**简化的表：**
- ✅ `referral_departments`（科室表）- 仅保留名称和描述

---

## 🎯 核心设计特性

### 1. 推荐科室唯一性约束

```sql
-- 同一订单只能有一个推荐科室
UNIQUE KEY uk_order_recommended_dept (order_id, recommended_dept_id)
```

**业务规则：**
- ✅ 同一订单（order_id）只能有**一个**推荐科室（recommended_dept_id）
- ✅ 但支持同一订单**多次转诊**到不同科室（department_id 可以不同）

**示例：**
```
订单10001：
├── 推荐科室：心血管内科（唯一）
├── 转诊1：心血管内科 ✅
├── 转诊2：中医科（中西医结合治疗）✅
└── 转诊3：内分泌科（并发症治疗）✅
```

### 2. 科室表简化

```sql
CREATE TABLE referral_departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dept_name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0,
    ...
)
```

**特性：**
- ✅ 仅保留科室名称和描述
- ✅ 去除复杂的医院关联
- ✅ 适合单医院部署场景

### 3. 转诊原因可管理

```sql
CREATE TABLE referral_reason_analysis (
    id INT AUTO_INCREMENT PRIMARY KEY,
    referral_id INT NOT NULL,
    reason_description TEXT NOT NULL,
    severity ENUM('low', 'medium', 'high'),
    source ENUM('manual', 'ai', 'system'),
    ...
)
```

**特性：**
- ✅ 支持手动添加/修改/删除
- ✅ 区分严重程度（轻度/中度/重度）
- ✅ 记录来源（手动/AI/系统）
- ✅ 支持排序

### 4. 预约通知字段预留

```sql
-- 在 referral_records 表中
appointment_phone VARCHAR(20),
appointment_status ENUM('none', 'pending', 'confirmed', 'cancelled'),
notification_status ENUM('none', 'sent', 'failed'),
```

**说明：**
- 当前仅作为静态展示字段
- 预留未来扩展功能
- 默认值为 'none'

### 5. AI建议独立存储

```sql
CREATE TABLE referral_ai_suggestions (
    suggestion_text TEXT NOT NULL,
    recommended_dept_ids JSON,
    confidence_score DECIMAL(5,2),
    is_adopted BOOLEAN,
    ...
)
```

**优势：**
- ✅ 独立记录AI建议，不影响转诊记录
- ✅ 支持追溯和效果评估
- ✅ 可分析AI建议的采纳率

### 6. 完整操作日志

```sql
CREATE TABLE referral_operation_logs (
    operation_type VARCHAR(50),
    operation_content TEXT,
    operator_id INT,
    ip_address VARCHAR(50),
    ...
)
```

**记录操作：**
- create（创建）
- update（更新）
- delete（删除）
- print（打印）
- approve（审批）

---

## 🚀 快速开始

### 环境要求

- MySQL 5.7+ 或 MariaDB 10.2+
- 字符集：utf8mb4
- 排序规则：utf8mb4_unicode_ci

### 安装步骤

#### 1️⃣ 创建数据库（如果不存在）

```sql
CREATE DATABASE IF NOT EXISTS check_in_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE check_in_db;
```

#### 2️⃣ 执行建表脚本

```bash
# 方式1：使用 mysql 命令行
mysql -u root -p check_in_db < 01-referral-tables.sql

# 方式2：在 MySQL 客户端中执行
source /path/to/01-referral-tables.sql;
```

#### 3️⃣ 初始化基础数据

```bash
mysql -u root -p check_in_db < 02-referral-init-data.sql
```

#### 4️⃣ 创建测试数据（可选，仅测试环境）

```bash
mysql -u root -p check_in_db < 03-referral-test-data.sql
```

### 验证安装

```sql
-- 检查表是否创建成功
SHOW TABLES LIKE 'referral_%';

-- 检查推荐科室数据
SELECT * FROM referral_recommended_departments;

-- 检查医院数据
SELECT * FROM referral_hospitals;

-- 检查视图
SELECT * FROM v_referral_statistics;
```

---

## 📊 初始化数据说明（v2.1 简化版）

### 转诊科室（18个）

| # | 科室名称 | 分类 | 说明 |
|---|---------|------|------|
| 1 | 心血管内科 | 内科 | 高血压、冠心病、心律失常等 |
| 2 | 内分泌科 | 内科 | 糖尿病、甲状腺疾病等 |
| 3 | 神经内科 | 内科 | 脑血管病、头痛、癫痫等 |
| 4 | 消化内科 | 内科 | 胃炎、肝病、胰腺炎等 |
| 5 | 呼吸内科 | 内科 | 哮喘、慢阻肺、肺炎等 |
| 6 | 肾内科 | 内科 | 肾炎、肾功能不全等 |
| 7 | 肿瘤科 | 专科 | 各种恶性肿瘤治疗 |
| 8 | 血液科 | 专科 | 贫血、白血病等 |
| 9 | 骨科 | 外科 | 骨折、骨质疏松、关节炎等 |
| 10 | 普外科 | 外科 | 阑尾炎、胆囊炎、疝气等 |
| 11 | 妇产科 | 其他 | 妇科、产科疾病 |
| 12 | 儿科 | 其他 | 儿童疾病 |
| 13 | 眼科 | 其他 | 眼科疾病 |
| 14 | 耳鼻喉科 | 其他 | 耳鼻喉疾病 |
| 15 | 皮肤科 | 其他 | 皮肤病 |
| 16 | 口腔科 | 其他 | 口腔疾病 |
| 17 | 中医科 | 其他 | 中医诊疗 |
| 18 | 康复科 | 其他 | 康复治疗 |

**说明：**
- 科室表仅包含名称和描述
- 可根据实际医院科室情况调整
- 初始化18个常用科室

---

## 🔧 常用查询示例

### 1. 查询某订单的转诊记录

```sql
SELECT 
    rr.referral_no,
    rr.order_id,
    rd.dept_name AS department_name,
    rr.status,
    rr.created_at
FROM referral_records rr
LEFT JOIN referral_departments rd ON rr.department_id = rd.id
WHERE rr.order_id = 10001
ORDER BY rr.created_at DESC;
```

### 2. 查询转诊原因详情

```sql
SELECT 
    rra.reason_description,
    rra.severity,
    rra.source,
    rra.health_indicator_type,
    rra.health_indicator_value
FROM referral_reason_analysis rra
WHERE rra.referral_id = 1
ORDER BY rra.sort_order ASC;
```

### 3. 查询科室转诊统计

```sql
SELECT * FROM v_referral_statistics
ORDER BY total_referrals DESC;
```

### 4. 查询AI建议采纳率

```sql
SELECT 
    COUNT(*) AS total_suggestions,
    SUM(CASE WHEN is_adopted = TRUE THEN 1 ELSE 0 END) AS adopted_count,
    ROUND(SUM(CASE WHEN is_adopted = TRUE THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS adoption_rate
FROM referral_ai_suggestions;
```

### 5. 查询操作日志

```sql
SELECT 
    rol.operation_type,
    rol.operation_content,
    rol.operator_name,
    rol.created_at
FROM referral_operation_logs rol
WHERE rol.referral_id = 1
ORDER BY rol.created_at DESC;
```

---

## 🔐 权限配置建议

```sql
-- 创建转诊管理专用用户
CREATE USER 'referral_user'@'localhost' IDENTIFIED BY 'strong_password';

-- 授予表权限
GRANT SELECT, INSERT, UPDATE, DELETE ON check_in_db.referral_* TO 'referral_user'@'localhost';

-- 视图仅授予查询权限
GRANT SELECT ON check_in_db.v_referral_statistics TO 'referral_user'@'localhost';

-- 刷新权限
FLUSH PRIVILEGES;
```

---

## 📈 性能优化建议

### 1. 索引优化

所有常用查询字段已建立索引：
- ✅ 订单ID索引
- ✅ 客户ID索引
- ✅ 状态索引
- ✅ 时间索引
- ✅ 医院和科室索引

### 2. 日志表归档

```sql
-- 定期归档6个月前的操作日志
CREATE TABLE referral_operation_logs_archive LIKE referral_operation_logs;

INSERT INTO referral_operation_logs_archive
SELECT * FROM referral_operation_logs
WHERE created_at < DATE_SUB(NOW(), INTERVAL 6 MONTH);

DELETE FROM referral_operation_logs
WHERE created_at < DATE_SUB(NOW(), INTERVAL 6 MONTH);
```

---

## 🧹 维护脚本

### 清理测试数据

```sql
-- 清理测试转诊记录
DELETE FROM referral_records WHERE referral_no LIKE 'REF1704528000%';

-- 清理测试AI建议
DELETE FROM referral_ai_suggestions WHERE order_id IN (10001, 10002, 10003, 10004);

```

### 重建索引

```sql
-- 分析表
ANALYZE TABLE referral_records;
ANALYZE TABLE referral_reason_analysis;

-- 优化表
OPTIMIZE TABLE referral_records;
OPTIMIZE TABLE referral_operation_logs;
```

---

## ⚠️ 注意事项

### 1. 生产环境部署

- ⚠️ **测试数据脚本**（03-referral-test-data.sql）**仅用于测试环境**
- ⚠️ 生产环境部署前请备份现有数据
- ⚠️ 建议在非高峰期执行数据库变更
- ⚠️ 执行前请在测试环境充分验证

### 2. 数据安全

- 🔒 操作日志包含敏感信息，注意权限控制
- 🔒 定期备份数据库
- 🔒 建议启用 MySQL 的 binlog

### 3. 兼容性

- ✅ MySQL 5.7+
- ✅ MariaDB 10.2+
- ⚠️ MySQL 5.6 不支持 JSON 类型，需要修改相关字段为 TEXT

---

## 📞 技术支持

如有问题，请查看：
- 主文档：`../转诊管理功能分析文档.md`
- 数据库设计章节：文档第8.1节

---

## 📝 版本更新记录

### v2.1（2025-01-06）
- ✅ 简化为单医院部署版本
- ❌ 移除 `referral_hospitals` 表
- ✅ 简化 `referral_departments` 表（仅保留名称和描述）
- ✅ 调整统计视图为按科室统计
- ✅ 更新初始化数据（18个科室）

### v2.0（2025-01-06）
- ✅ 初始版本
- ✅ 7张表+1个视图
- ✅ 支持多医院管理

---

**最后更新：** 2025-01-06  
**维护者：** 开发团队


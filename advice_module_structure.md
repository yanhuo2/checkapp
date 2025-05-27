# Advice 相关表结构与业务关系说明

<!--  dify 更换生成建议方案 -->

<!-- 需要更换成 客户id 关联 -->
<!-- 需要添加审核功能 Enable -->

## 一、核心表结构

### 1. Advice_Module（建议模块表）
- `ID` int 主键，自增
- `Name` varchar(100) 模块名称（如BMI管理、卵巢管理等）

### 2. Advice_Type（建议类型表）
- `ID` int 主键，自增
- `Name` varchar(100) 类型名称（如健康建议、饮食建议等）

### 3. Advice_Module_Advice_Type（模块-类型多对多关系表）
- `Advice_Module_ID` int 关联 Advice_Module.ID
- `Advice_Type_ID` int 关联 Advice_Type.ID
- 主键：Advice_Module_ID + Advice_Type_ID

### 4. Advice（建议内容表）
- `ID` int 主键，自增
- `OrderID` int 关联订单（Orders.ID）
- `Customer_ID` int 关联客户（Customer.ID）
- `Advice_Module_ID` int 关联 Advice_Module.ID
- `Advice_Type_ID` int 关联 Advice_Type.ID
- `Advice_Text` text 建议内容
- `Assign_User_ID` int 分配人ID
- `Advice_User_ID` int 建议人ID
- `datetime` timestamp 创建时间
- `Enable` tinyint 启用状态（0:待审核 1:已审核通过 2:审核不通过）
- `Audit_User_ID` int 审核人ID
- `Audit_Time` timestamp 审核时间
- `Audit_Remark` text 审核备注
- `AI_Created` tinyint 是否AI生成

### 5. Advice_Edit_Log（建议编辑日志表）
- `ID` int 主键，自增
- `Advice_ID` int 关联 Advice.ID
- `Advice_Text` text 编辑内容
- `Advice_Type_ID` int 关联 Advice_Type.ID
- `Submit_User_ID` int 编辑人ID
- `Submit_Time` timestamp 编辑时间
- `Is_AI_Generated` tinyint 是否AI生成


## 二、表之间的关系梳理

- **Advice_Module**（模块）与 **Advice_Type**（类型）是多对多关系，通过 **Advice_Module_Advice_Type** 关联。
- **Advice** 是建议的核心内容表，关联 Advice_Module、Advice_Type、Order（订单）、Customer（客户）、用户等。
- **Advice_Edit_Log** 记录 Advice 的编辑历史。

### ER关系图（更新）

```
Customer       <--(1:N)-- Advice
Order          <--(1:N)-- Advice
Advice_Module  <--(N:M)-- Advice_Type （通过 Advice_Module_Advice_Type）
Advice_Module  <--(1:N)-- Advice
Advice_Type    <--(1:N)-- Advice
Advice         <--(1:N)-- Advice_Edit_Log
```

- Customer：一个客户可以有多条建议内容
- Order：一个订单可以有多条建议内容
- Advice_Module_Advice_Type：实现 Advice_Module 与 Advice_Type 的多对多配置
- Advice：每条建议内容都归属于一个客户、一个订单、一个模块和一个类型
- Advice_Edit_Log：每条建议的编辑历史


## 三、业务说明与举例

### 1. 页面业务映射
- 页面下拉框里的"BMI管理""血脂管理""围绝经期管理""卵巢管理"等，就是 Advice_Module 表里的数据。
- Advice_Type 是建议的类型，比如"健康建议""饮食建议""运动建议"等。
- Advice_Module_Advice_Type 配置了哪些模块下有哪些类型。

### 2. 支持"一个客户有多个不同类型的建议"
- 一个客户（通过Customer_ID直接关联）可以有多条 Advice，每条 Advice 可以属于不同 Advice_Module（模块），也可以属于不同 Advice_Type（类型）。
- Advice_Module_Advice_Type 这张表，保证了某个模块下可以配置多个类型。
- Advice_Edit_Log 记录了 Advice 的编辑历史。

### 3. 建议审核流程
- 新增的建议默认状态为"待审核"（Enable=0）
- 审核人员可以审核通过（Enable=1）或不通过（Enable=2）
- 审核时记录审核人ID、审核时间和审核意见
- 只有审核通过的建议才会显示给客户

#### 举例：
假设客户A有一个订单，医生给他配置了"BMI管理""卵巢管理"两个模块，每个模块下又有"健康建议""饮食建议"两种类型：

- Advice_Module 表有 "BMI管理""卵巢管理"
- Advice_Type 表有 "健康建议""饮食建议"
- Advice_Module_Advice_Type 配置了 BMI管理-健康建议、BMI管理-饮食建议、卵巢管理-健康建议、卵巢管理-饮食建议
- Advice 表会有多条记录，比如：
  - Advice1：Customer_ID=客户A，OrderID=用户A订单，Advice_Module_ID=BMI管理，Advice_Type_ID=健康建议，Enable=1（已审核通过）
  - Advice2：Customer_ID=客户A，OrderID=用户A订单，Advice_Module_ID=BMI管理，Advice_Type_ID=饮食建议，Enable=1（已审核通过）
  - Advice3：Customer_ID=客户A，OrderID=用户A订单，Advice_Module_ID=卵巢管理，Advice_Type_ID=健康建议，Enable=0（待审核）
  - Advice4：Customer_ID=客户A，OrderID=用户A订单，Advice_Module_ID=卵巢管理，Advice_Type_ID=饮食建议，Enable=2（审核不通过）

### 4. 结论
- Advice表增加了Customer_ID字段，支持直接关联客户，便于跨订单查询客户的所有建议内容。
- 增强了Enable字段的审核功能，并添加了审核相关字段，支持完整的建议审核流程。
- Advice_Module 支持多个模块（如页面下拉框所示）。
- Advice_Module_Advice_Type 支持每个模块下有多个类型。
- Advice 支持每个客户下有多个模块、每个模块下有多个类型的建议内容。
- 可以实现"一个客户有多个不同类型的建议"，并且每个建议都能归属于不同模块和类型。

## 四、SQL修改语句

要实现上述变更，需要执行以下SQL语句：

```sql
-- 1. 为Advice表添加Customer_ID字段
ALTER TABLE Advice ADD COLUMN Customer_ID INT NOT NULL AFTER OrderID;

-- 2. 为Advice表添加审核相关字段
ALTER TABLE Advice ADD COLUMN Audit_User_ID INT NULL AFTER Enable;
ALTER TABLE Advice ADD COLUMN Audit_Time TIMESTAMP NULL AFTER Audit_User_ID;
ALTER TABLE Advice ADD COLUMN Audit_Remark TEXT NULL AFTER Audit_Time;

-- 3. 更新Enable字段的含义（无需SQL，仅修改使用规范）
-- Enable: 0=待审核, 1=已审核通过, 2=审核不通过

-- 4. 创建索引
ALTER TABLE Advice ADD INDEX idx_customer_id (Customer_ID);
```

## 五、数据迁移计划

对于已有数据，需要从Orders表中获取Customer_ID填充到Advice表中：

```sql
-- 通过订单表关联获取客户ID
UPDATE Advice a
JOIN Orders o ON a.OrderID = o.ID
SET a.Customer_ID = o.Customer_ID
WHERE a.Customer_ID IS NULL OR a.Customer_ID = 0;
```
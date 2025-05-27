# 订单-随访业务结构与表结构设计

<!-- position 去除这个表 -->
<!-- 根据客户id关联随访记录 -->
<!-- 补充一个创建时间 更新时间 -->
<!-- 下次随访时间不必填 -->

<!-- 字典表不要混在一起 -->
  
<!-- 字典 -->

## 一、业务说明

- 一个订单（Orders）代表一次体检或服务。
- 每个订单下，当前客户可以有多条随访记录（Followup），用于记录随访过程、内容、状态等。
- 随访记录可按类型、角色、状态等多维度筛选。
- **重要**：随访记录直接关联客户ID（customer_id），而不是订单ID，便于跨订单查询客户的所有随访记录。

## 二、表结构设计

### 1. Followup（随访记录表）
- `ID` int 主键
- `customer_id` int 客户ID（外键，关联Customer.ID）**主要关联字段**
- `dict_id` bigint 字典类型ID（外键，关联Dictionary表，存储随访类型）
- `followup_role` varchar(50) 随访角色（如医生、健管师等）
- `followup_date` date 随访日期
- `content` text 随访内容 ==》 更换长字符类型
- `next_followup_date` date 下次随访日期（可选，非必填）
- `status_dict_id` bigint 字典类型ID（外键，关联Dictionary表，存储随访状态）
- `operator_at` datetime 操作时间（自动记录操作随访记录的时间）
- `operator_by` varchar(50) 操作人（记录操作随访记录的操作人）
- `create_time` datetime 创建时间
- `update_time` datetime 更新时间

### 2. 通用字典表（Dictionary）

通过category字段区分不同业务类型的字典数据：

```sql
CREATE TABLE Dictionary (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  category VARCHAR(50) NOT NULL COMMENT '类别:FOLLOWUP_TYPE-随访类型,FOLLOWUP_STATUS-随访状态',
  code VARCHAR(50) NOT NULL COMMENT '类型编码',
  name VARCHAR(100) NOT NULL COMMENT '类型名称',
  description TEXT COMMENT '类型描述',
  sort_order INT DEFAULT 0 COMMENT '排序顺序',
  is_active TINYINT DEFAULT 1 COMMENT '是否启用',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_category_code (category, code)
);

-- 插入随访类型数据
INSERT INTO Dictionary (category, code, name, sort_order) VALUES 
('FOLLOWUP_TYPE', 'PHONE', '电话随访', 1),
('FOLLOWUP_TYPE', 'WECHAT', '企业微信随访', 2),
('FOLLOWUP_TYPE', 'VISIT', '门诊随访', 3),
('FOLLOWUP_TYPE', 'HOME', '上门随访', 4);

-- 插入随访状态数据
INSERT INTO Dictionary (category, code, name, sort_order) VALUES 
('FOLLOWUP_STATUS', 'PENDING', '待随访', 1),
('FOLLOWUP_STATUS', 'DONE', '已随访', 2),
('FOLLOWUP_STATUS', 'COMPLETED', '已完成', 3),
('FOLLOWUP_STATUS', 'CANCELLED', '已取消', 4),
('FOLLOWUP_STATUS', 'REJECTED', '拒绝参与', 5);
```

## 三、业务关系

- 随访记录（Followup）主要与客户（Customer）关联，以客户ID为主要关联字段。
- 同时可选择性关联订单（Orders），记录该随访属于哪个订单服务的延续。
- 一个客户可有多条随访记录，跨越多个订单。
- 可按客户、随访类型、状态等多维度查询和统计。

## 四、ER关系图（修订）

```
Customer --(1:N)--> Followup --(N:1)--> Orders (可选关联)
Followup --(N:1)--> Dictionary (随访类型)
Followup --(N:1)--> Dictionary (随访状态)
```

## 五、举例说明

- 客户A（Customer.ID=100）
  - 随访1：电话（dict_id=字典表中"电话随访"的ID），医生，2025-05-01，内容...，下次随访日期(无)，已随访（status_dict_id=字典表中"已随访"的ID），操作时间2025-05-01 10:30，操作人"张医生"
  - 随访2：企业微信（dict_id=字典表中"企业微信随访"的ID），健管师，2025-05-18，内容...，下次随访日期2025-06-01(选填)，已随访（status_dict_id=字典表中"已随访"的ID），操作时间2025-05-18 14:20，操作人"李健管"

## 六、实现要点

1. **客户关联**：
   - 以客户ID为主要关联字段，便于检索客户的所有随访记录
   - 订单ID为可选关联，用于标识该随访属于哪个订单服务的延续

2. **时间字段**：
   - 操作时间（operator_at）：自动记录，便于审计和时间线梳理
   - 下次随访时间（next_followup_date）：非必填，可根据实际情况选择是否设置
   - 创建时间（create_time）和更新时间（update_time）：记录数据创建和修改时间

3. **业务扩展**：
   - 可根据实际业务增加随访附件、随访反馈等扩展表
   - 可增加提醒功能，基于下次随访时间自动提醒相关人员 

4. **字典表使用**：
   - 使用统一的字典表管理随访类型和状态
   - 通过category字段区分不同业务类型的字典数据
   - 便于前端展示和后端查询 
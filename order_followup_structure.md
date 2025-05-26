# 订单-随访业务结构与表结构设计

<!-- 根据客户查询随访记录 -->
<!-- position 去除这个表 -->
<!-- 补充一个创建时间 -->
<!-- 下次随访时间不必填 -->

## 一、业务说明

- 一个订单（Orders）代表一次体检或服务。
- 每个订单下，当前客户可以有多条随访记录（Followup），用于记录随访过程、内容、状态等。
- 随访记录可按类型、角色、状态等多维度筛选。

## 二、表结构设计

### 1. Followup（随访记录表）
- `ID` int 主键
- `customer_id` int 客户ID（外键，关联Customer.ID）
- `followup_type` varchar(50) 随访类型（如电话、企业微信、门诊、上门等） ==》 使用字典查询
- `followup_role` varchar(50) 随访角色（如医生、健管师等）
- `followup_date` date 随访日期
- `content` text 随访内容 ==》 更换长字符类型
- `next_followup_date` date 下次随访日期
- `status` varchar(20) 随访状态（待随访、已随访、已完成、已取消、拒绝参与等） ==》 使用字典查询
- `created_at` datetime 创建时间
- `updated_at` datetime 更新时间

### 2. 可选：Followup_Status（随访状态字典表）
- `code` varchar(20) 状态编码
- `name` varchar(50) 状态名称

### 3. 可选：Followup_Type（随访类型字典表）
- `code` varchar(20) 类型编码
- `name` varchar(50) 类型名称

## 三、业务关系

- 一个订单（Orders）可有多条随访记录（Followup），每条记录代表一次随访。
- 每条随访记录可记录随访类型、角色、内容、状态、下次随访等。
- 可按订单、客户、随访类型、状态等多维度查询和统计。

## 四、ER关系图（简化）

```
Orders --(1:N)--> Followup
         |
         v
      Customer
```

## 五、举例说明

- 订单A（Orders.ID=1）
  - 随访1：电话，医生，2025-05-01，内容...，下次2025-05-15，已随访
  - 随访2：企业微信，健管师，2025-05-18，内容...，下次2025-06-01，已随访

## 六、结论

- 一个订单可有多条随访记录，结构灵活，便于后续扩展。
- 可根据实际业务增加随访附件、随访反馈等扩展表。 
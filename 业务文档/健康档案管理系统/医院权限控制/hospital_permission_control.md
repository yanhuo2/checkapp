# 医院权限控制系统设计文档

## 一、业务背景

在健康档案管理系统中，目前存在多家医院的医生和客服人员共同使用系统的情况。为了保护客户隐私和数据安全，需要实现一个权限控制功能：

1. **不同医院的医生/客服，只能看到自己医院的客户数据**
2. **每个医院的医生/客服，只能看到自己院内的客户，或客服指派过来的客户**

当前系统中，医院、用户和客户的关系是通过 User（用户表）、Staff_Position（职位表）、Campus（院区表）、Groups（集团表）和 Hospital（医院表）等表来关联的。

## 二、数据库关联分析

### 1. 现有数据库表结构

**核心表及关系：**

- **User表**：系统用户，包括医生、客服等
  - `ID`：用户ID
  - `Username`：用户名
  - `Password`：密码
  - `Name`：姓名
  - `Phone`：电话
  - `GroupID`：所属集团ID（关联Groups表）
  - `CampusID`：所属院区ID（关联Campus表）
  - `DepartmentID`：所属科室ID
  - `PositionID`：职位ID（关联Staff_Position表）
  - `Enable`：是否启用

- **Staff_Position表**：职位表
  - `ID`：职位ID
  - `Name`：职位名称（如：系统管理员、总检医生、健管师、健康管家等）

- **Campus表**：院区表
  - `ID`：院区ID
  - `Name`：院区名称
  - `GroupID`：所属集团ID（关联Groups表）

- **Groups表**：医疗集团表
  - `ID`：集团ID
  - `Name`：集团名称（如：汉吉健康、黄冈医疗集团等）

- **Hospital表**：医院表
  - `ID`：医院ID
  - `name`：医院名称
  - `code`：医院代码
  - `address`：地址
  - `contact_person`：联系人
  - `contact_phone`：联系电话

- **Orders表**：订单表
  - `ID`：订单ID
  - `OrderID`：订单编号
  - `Customer_ID`：客户ID（关联Customer表）
  - `Order_Code`：订单代码
  - `Order_Time`：订单时间
  - `hospital_id`：医院ID（关联Hospital表）
  - `system_id`：系统ID
  - `api_id`：API ID

- **Customer表**：客户表
  - `ID`：客户ID
  - `Customer_Number`：客户编号
  - `name`：客户姓名
  - `phone`：电话
  - `gender`：性别
  - `status`：状态

### 2. 当前缺失的关联

目前系统中存在以下关联缺失：

1. **客户与医院的直接关联**：Customer表中没有直接关联Hospital表的字段
2. **医院与用户的直接关联**：User表中没有直接关联Hospital表的字段
3. **医生/客服与客户的分配关系**：没有记录哪些客户是由哪个医生/客服指派的

## 三、权限控制实现方案

根据数据库分析，我们需要实现两个主要功能：
1. 确保医院用户只能看到自己医院的客户
2. 允许客服将客户分配给其他医生/客服

### 方案一：数据库结构优化

#### 1. 表结构修改

需要进行以下表结构修改：

**1.1 为Customer表添加医院关联**

```sql
-- 为Customer表添加医院ID字段
ALTER TABLE Customer ADD COLUMN Hospital_ID INT NULL;
ALTER TABLE Customer ADD CONSTRAINT FK_Customer_Hospital FOREIGN KEY (Hospital_ID) REFERENCES Hospital(ID);
```

**1.2 为User表添加医院关联**

```sql
-- 为User表添加医院ID字段
ALTER TABLE User ADD COLUMN Hospital_ID INT NULL;
ALTER TABLE User ADD CONSTRAINT FK_User_Hospital FOREIGN KEY (Hospital_ID) REFERENCES Hospital(ID);
```

**1.3 创建用户-客户分配关系表**

```sql
-- 创建用户客户分配关系表
CREATE TABLE User_Customer_Assignment (
  ID INT PRIMARY KEY AUTO_INCREMENT,
  User_ID INT NOT NULL,
  Customer_ID INT NOT NULL,
  Assignment_Type TINYINT NOT NULL COMMENT '分配类型：1=主责医生，2=主责客服，3=临时分配',
  Assignment_Time DATETIME DEFAULT CURRENT_TIMESTAMP,
  Expiry_Time DATETIME NULL COMMENT '临时分配的过期时间',
  FOREIGN KEY (User_ID) REFERENCES User(ID),
  FOREIGN KEY (Customer_ID) REFERENCES Customer(ID),
  UNIQUE KEY UQ_User_Customer (User_ID, Customer_ID)
);
```

#### 2. 数据迁移

**2.1 填充Customer表的Hospital_ID**

```sql
-- 从订单表获取医院ID填充到客户表
UPDATE Customer c
JOIN (
  SELECT Customer_ID, hospital_id 
  FROM Orders 
  GROUP BY Customer_ID
  HAVING COUNT(DISTINCT hospital_id) = 1
) o ON c.ID = o.Customer_ID
SET c.Hospital_ID = o.hospital_id
WHERE c.Hospital_ID IS NULL;
```

**2.2 填充User表的Hospital_ID**

```sql
-- 根据用户的CampusID和GroupID确定医院ID
-- 此处需要根据实际业务逻辑调整
UPDATE User u
JOIN Campus c ON u.CampusID = c.ID
JOIN Hospital h ON c.ID = h.Campus_ID
SET u.Hospital_ID = h.ID
WHERE u.Hospital_ID IS NULL;
```

### 方案二：数据访问控制

#### 1. 后端权限控制

在后端服务中实现权限过滤逻辑：

```typescript
// 在订单查询服务中添加权限过滤
async getOrdersWithPermissionFilter(userId: number): Promise<Order[]> {
  const user = await this.userRepository.findOne(userId, { relations: ['hospital'] });
  
  // 系统管理员可以查看所有数据
  if (user.positionId === 1) {
    return this.orderRepository.find();
  }
  
  // 查询条件：
  // 1. 订单所属医院与用户所属医院相同
  // 2. 或者用户与客户有分配关系
  return this.orderRepository
    .createQueryBuilder('order')
    .innerJoin('order.customer', 'customer')
    .where('order.hospital_id = :hospitalId', { hospitalId: user.hospitalId })
    .orWhere(qb => {
      const subQuery = this.assignmentRepository
        .createQueryBuilder('assignment')
        .select('assignment.customerId')
        .where('assignment.userId = :userId', { userId });
      
      return 'order.Customer_ID IN (' + subQuery.getQuery() + ')';
    })
    .setParameter('userId', userId)
    .getMany();
}
```

#### 2. 前端实现

在前端实现中：

1. 登录后获取用户信息，包括医院ID和职位信息
2. 根据用户职位显示不同的权限提示
3. 在数据查询时自动应用权限过滤

## 四、实现流程

### 1. 数据库结构调整

1. 执行表结构修改SQL，添加必要的关联字段
2. 进行数据迁移，填充已有数据的关联关系
3. 添加必要的索引以提高查询性能

### 2. 后端实现

1. 创建用户-客户分配关系的管理API
   - 添加分配关系
   - 删除分配关系
   - 查询分配关系

2. 修改现有的数据查询API，添加权限过滤逻辑
   - 订单查询
   - 客户查询
   - 健康档案查询

3. 实现权限验证中间件
   - 验证用户是否有权限访问特定客户的数据
   - 记录越权访问行为

### 3. 前端实现

1. 用户管理界面
   - 添加医院关联设置
   - 显示用户所属医院信息

2. 客户管理界面
   - 添加客户分配功能
   - 显示客户所属医院信息

3. 订单列表界面
   - 添加权限提示信息
   - 根据用户权限自动过滤数据

## 五、权限模型说明

### 1. 基于角色的权限控制

- **系统管理员**：可以查看所有医院的所有客户数据
- **医院用户**：只能查看自己医院的客户数据
- **被分配用户**：可以查看被分配给自己的客户数据，即使客户不属于自己医院

### 2. 分配关系类型

- **主责医生**：长期负责客户的健康管理
- **主责客服**：长期负责客户的服务管理
- **临时分配**：临时授权，可设置过期时间

### 3. 数据访问规则

1. 用户可以访问的客户数据 = 自己医院的客户 + 被分配的客户
2. 系统管理员可以访问所有客户数据
3. 分配关系优先于医院关系

## 六、安全与审计

### 1. 安全措施

- 所有数据访问都需要进行权限验证
- 敏感操作需要记录操作日志
- 临时分配关系自动过期

### 2. 审计功能

- 记录所有越权访问尝试
- 记录客户分配关系的变更
- 定期审计报告，检查异常访问模式

## 七、后续优化

1. **实时通知**：当客户被分配时，向目标用户发送通知
2. **细粒度权限**：允许设置部分客户可被特定角色查看
3. **临时授权**：支持临时授权其他医院人员查看特定客户数据
4. **权限报表**：提供权限分配情况的统计报表


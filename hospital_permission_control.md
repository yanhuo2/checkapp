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
2. **医院与院区的关联**：Hospital表与Campus表之间没有明确的关联关系
3. **医生/客服与客户的分配关系**：没有记录哪些客户是由哪个医生/客服指派的

## 三、权限控制方案

### 方案一：基于数据库结构增强的权限控制

#### 1. 数据结构调整

添加以下表和字段以支持权限控制：

**1.1 为Customer表添加医院关联**

```sql
-- 为Customer表添加医院ID字段
ALTER TABLE Customer ADD COLUMN Hospital_ID INT NULL;
ALTER TABLE Customer ADD CONSTRAINT FK_Customer_Hospital FOREIGN KEY (Hospital_ID) REFERENCES Hospital(ID);
```

**1.2 创建用户-客户分配关系表和通用字典表**

```sql
-- 创建通用字典表
CREATE TABLE Dictionary (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  category VARCHAR(50) NOT NULL COMMENT '类别:ASSIGNMENT_TYPE-分配类型',
  code VARCHAR(50) NOT NULL COMMENT '类型编码',
  name VARCHAR(100) NOT NULL COMMENT '类型名称',
  description TEXT COMMENT '类型描述',
  sort_order INT DEFAULT 0 COMMENT '排序顺序',
  is_active TINYINT DEFAULT 1 COMMENT '是否启用',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_category_code (category, code)
);

-- 插入分配类型数据
INSERT INTO Dictionary (category, code, name, sort_order) VALUES 
('ASSIGNMENT_TYPE', 'PRIMARY_DOCTOR', '主责医生', 1),
('ASSIGNMENT_TYPE', 'PRIMARY_SERVICE', '主责客服', 2),
('ASSIGNMENT_TYPE', 'TEMPORARY', '临时分配', 3);

-- 创建用户客户分配关系表
CREATE TABLE User_Customer_Assignment (
  ID INT PRIMARY KEY AUTO_INCREMENT,
  User_ID INT NOT NULL,
  Customer_ID INT NOT NULL,
  Assignment_Time DATETIME DEFAULT CURRENT_TIMESTAMP,
  dict_id BIGINT NOT NULL COMMENT '分配类型ID（关联Dictionary表）',
  Expiry_Time DATETIME NULL COMMENT '临时分配的过期时间',
  FOREIGN KEY (User_ID) REFERENCES User(ID),
  FOREIGN KEY (Customer_ID) REFERENCES Customer(ID),
  FOREIGN KEY (dict_id) REFERENCES Dictionary(id),
  UNIQUE KEY UQ_User_Customer (User_ID, Customer_ID)
);
```

**1.3 为Hospital表添加院区关联**

```sql
-- 为Hospital表添加院区ID字段
ALTER TABLE Hospital ADD COLUMN Campus_ID INT NULL;
ALTER TABLE Hospital ADD CONSTRAINT FK_Hospital_Campus FOREIGN KEY (Campus_ID) REFERENCES Campus(ID);
```

#### 2. 业务逻辑实现

**2.1 订单列表查询权限控制**

修改订单查询服务（OrderService），添加权限过滤逻辑：

```typescript
// 在OrderService中添加权限过滤方法
async getOrdersByDateWithPermissionFilter(
  startDate: string,
  endDate: string,
  currentUser: User,
  ...otherParams
): Promise<PaginatedResponseDto<Order>> {
  // 基础查询构建
  let queryBuilder = this.createOrderQueryBuilder(startDate, endDate, ...otherParams);
  
  // 应用权限过滤
  queryBuilder = await this.applyPermissionFilter(queryBuilder, currentUser);
  
  // 执行查询
  const [items, total] = await queryBuilder.getManyAndCount();
  return { items, total, page, limit };
}

// 权限过滤实现
private async applyPermissionFilter(queryBuilder: SelectQueryBuilder<Order>, user: User) {
  // 系统管理员可以查看所有数据
  if (user.positionId === 1) { // 假设1是系统管理员职位ID
    return queryBuilder;
  }
  
  // 获取用户所属医院
  const userHospital = await this.getUserHospital(user);
  
  if (!userHospital) {
    // 如果用户未关联医院，则无法查看任何数据
    queryBuilder.andWhere('1 = 0');
    return queryBuilder;
  }
  
  // 方式1：基于客户所属医院过滤
  queryBuilder.innerJoin('order.customer', 'customer')
              .andWhere('customer.hospitalId = :hospitalId', { hospitalId: userHospital.ID });
  
  // 方式2：或者基于用户分配关系过滤
  queryBuilder.orWhere(qb => {
    const subQuery = this.userCustomerAssignmentRepository
      .createQueryBuilder('assignment')
      .select('assignment.customerId')
      .where('assignment.userId = :userId', { userId: user.ID });
    
    return 'order.Customer_ID IN (' + subQuery.getQuery() + ')';
  }).setParameter('userId', user.ID);
  
  return queryBuilder;
}
```

**2.2 前端实现**

在前端实现中，对订单列表页面进行以下修改：

1. 添加权限提示信息（对应红框中的内容）
2. 调整查询接口，传递当前用户信息
3. 在列表页展示用户只能查看自己医院的数据提示

```typescript
// 前端查询实现
async fetchOrders() {
  try {
    const response = await this.orderService.getOrdersByDate({
      startDate: this.filters.startDate,
      endDate: this.filters.endDate,
      // 其他过滤参数...
      // 无需特别传递用户信息，后端会从JWT token获取
    });
    
    this.orders = response.items;
    this.total = response.total;
    
    // 显示权限提示
    if (this.currentUser.position?.name !== '系统管理员') {
      this.showPermissionHint = true;
    }
  } catch (error) {
    console.error('获取订单失败', error);
    this.notificationService.error('获取订单失败', error.message);
  }
}
```

### 方案二：基于视图的权限控制（无需更改数据库结构）

如果不想更改数据库结构，可以创建视图实现权限控制：

```sql
-- 创建医院-用户-客户关联视图
CREATE VIEW View_Hospital_User_Customer AS
SELECT 
  u.ID AS User_ID,
  u.Name AS User_Name,
  c.ID AS Campus_ID,
  c.Name AS Campus_Name,
  g.ID AS Group_ID,
  g.Name AS Group_Name,
  h.ID AS Hospital_ID,
  h.name AS Hospital_Name,
  o.ID AS Order_ID,
  o.OrderID AS Order_Number,
  cust.ID AS Customer_ID,
  cust.name AS Customer_Name
FROM 
  User u
  JOIN Campus c ON u.CampusID = c.ID
  JOIN `Groups` g ON c.GroupID = g.ID
  LEFT JOIN Hospital h ON c.ID = h.Campus_ID
  LEFT JOIN Orders o ON h.ID = o.Hospital_ID
  LEFT JOIN Customer cust ON o.Customer_ID = cust.ID;
```

然后在订单查询中使用此视图进行权限过滤。

## 四、前端界面调整

### 1. 添加权限提示

在订单列表页添加权限提示信息：

- **医生角色**：显示"每个医院的医生或客服仅能看到自己院内的客户"
- **客服角色**：显示"每个医院的医生或客服仅能看到自己院内的客户，或客服指派过来的客户"

### 2. 筛选条件调整

在筛选条件中根据用户权限自动过滤可选的医院：

- 系统管理员：可选择所有医院
- 医院用户：只能选择自己所属医院

## 五、实施步骤

### 1. 数据库调整

1. 执行上述数据库结构调整SQL
2. 建立现有数据的关联关系，例如根据订单所属医院补充客户的医院关联

### 2. 后端实现

1. 修改订单服务，添加权限过滤逻辑
2. 创建用户-客户分配关系的管理API
3. 调整订单列表接口，增加权限检查

### 3. 前端实现

1. 添加权限提示信息显示
2. 调整筛选条件，根据用户权限限制可选项
3. 在页面适当位置显示用户当前权限信息

## 六、权限测试用例

1. **系统管理员登录**：验证可以查看所有医院的所有客户数据
2. **医院A的医生登录**：验证只能看到医院A的客户数据
3. **医院B的客服登录**：验证只能看到医院B的客户数据和被指派的客户数据
4. **分配客户测试**：客服将客户分配给医生后，验证医生可以查看该客户数据

## 七、注意事项

1. **性能影响**：权限过滤可能会影响查询性能，需要优化相关查询和添加适当的索引
2. **数据一致性**：确保客户与医院的关联数据正确，特别是历史数据的处理
3. **用户体验**：提供明确的权限提示，避免用户困惑
4. **安全审计**：记录重要操作日志，特别是跨医院查看数据的操作

## 八、后续优化

1. **实时通知**：当客户被分配时，向目标用户发送通知
2. **细粒度权限**：允许设置部分客户可被特定角色查看
3. **临时授权**：支持临时授权其他医院人员查看特定客户数据
4. **权限报表**：提供权限分配情况的统计报表 
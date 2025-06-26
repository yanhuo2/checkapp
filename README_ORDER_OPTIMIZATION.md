# Order Service 优化说明

## 概述

本次优化主要针对 `OrderService.getOrdersByDate` 方法，将原来完全依赖原生SQL查询的方式改为使用TypeORM的查询构建器（QueryBuilder）结合原生SQL的混合模式，提高代码的可维护性和类型安全性。

## 优化内容

### 1. 引入TypeORM实体关联

- 添加了必要的实体导入：`Customer`、`Advice`、`AdviceModule`、`User`、`HospitalSystemApi`
- 在 `OrderModule` 中注册了这些实体，使其可以通过依赖注入使用
- 创建了 `CustomerPhone` 实体来处理客户电话关联

### 2. 查询构建器优化

#### 原来的方式：
```typescript
// 完全使用原生SQL
const query = `
  SELECT COUNT(DISTINCT o.ID) as total
  FROM Orders o
  LEFT JOIN Customer c ON o.Customer_ID = c.ID
  LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
  WHERE ${whereConditions}
`;
```

#### 优化后的方式：
```typescript
// 使用TypeORM查询构建器
let queryBuilder = this.orderRepository
  .createQueryBuilder('o')
  .leftJoin('Customer', 'c', 'o.Customer_ID = c.ID')
  .leftJoin('Customer_Phone', 'cp', 'c.ID = cp.Customer_ID')
  .leftJoin('Hospital_System_Api', 'hsa', 'o.api_id = hsa.ID');

// 动态添加条件
if (startDate) {
  queryBuilder = queryBuilder.where('DATE(o.Order_Time) BETWEEN DATE(:startDate) AND DATE(:endDate)', {
    startDate,
    endDate
  });
}
```

### 3. 参数化查询

- 使用TypeORM的参数化查询，避免SQL注入风险
- 参数使用命名参数而不是位置参数，提高可读性

#### 原来的方式：
```typescript
const params = [];
whereConditions += ' AND c.name LIKE ?';
params.push(`%${customerName}%`);
```

#### 优化后的方式：
```typescript
queryBuilder = queryBuilder.andWhere('c.name LIKE :customerName', {
  customerName: `%${customerName}%`
});
```

### 4. 条件构建优化

- 使用链式调用动态构建查询条件
- 每个筛选条件都有独立的处理逻辑
- 保持了原有的所有功能，包括复杂的EXISTS子查询

### 5. 实体关系完善

#### Order实体增强：
```typescript
@Entity('Orders')
export class Order {
  // 添加了缺失的字段
  @Column({ name: 'Order_Type', nullable: true })
  orderType: string;

  @Column({ name: 'Check_Group_Name', nullable: true })
  checkGroupName: string;

  @Column({ name: 'pkg_name', nullable: true })
  pkgName: string;

  // 关联关系
  @ManyToOne(() => Customer, (customer) => customer.orders)
  @JoinColumn({ name: 'Customer_ID', referencedColumnName: 'ID' })
  customer: Customer;
}
```

#### CustomerPhone实体创建：
```typescript
@Entity('Customer_Phone')
export class CustomerPhone {
  @PrimaryGeneratedColumn({ name: 'ID' })
  ID: number;

  @Column({ name: 'Customer_ID' })
  customerId: number;
  
  @Column({ name: 'Phone', nullable: true, type: 'varchar', length: 50 })
  phone: string;
}
```

## 性能优化

### 1. 分阶段查询

1. **第一阶段**：使用查询构建器获取总数和分页ID列表
2. **第二阶段**：使用原生SQL获取完整的数据（包含复杂聚合和JSON函数）

### 2. 保留高性能部分

对于涉及复杂聚合、窗口函数和JSON函数的部分，仍然使用原生SQL：
- `WITH` 子句（CTE）
- `ROW_NUMBER() OVER` 窗口函数
- `JSON_OBJECT` 和 `JSON_ARRAYAGG` 函数
- 复杂的多表关联和聚合

## 优势

### 1. 类型安全
- 使用TypeORM实体，获得编译时类型检查
- 减少因字段名错误导致的运行时错误

### 2. 可维护性
- 查询逻辑更清晰，易于理解和修改
- 参数化查询提高安全性
- 条件构建逻辑模块化

### 3. 性能保持
- 关键查询仍使用原生SQL，保持高性能
- 查询构建器用于条件构建，不影响执行效率

### 4. 扩展性
- 新增筛选条件更容易
- 实体关系便于后续功能开发

## 兼容性

- 保持了所有原有功能
- API接口完全兼容
- 查询结果格式不变
- 支持所有原有的筛选条件

## 注意事项

1. 确保所有相关实体都在模块中正确注册
2. 复杂查询仍需要原生SQL支持
3. 参数化查询需要注意参数类型转换
4. 实体关系定义要与数据库表结构一致

## 后续优化建议

1. 可以考虑将复杂的聚合查询也改为使用TypeORM的Repository模式
2. 添加查询缓存机制
3. 考虑使用数据库视图简化复杂查询
4. 添加查询性能监控和优化 
# 客户关系管理模块

## 📋 模块概述

客户关系管理模块是健康管理系统的核心功能之一，用于管理客户之间的家庭关系。该模块支持关系的创建、查询、更新、删除，以及关系传递性处理和审计日志记录。

## 🎯 主要功能

### 1. 关系管理
- ✅ 创建客户关系（支持6种关系类型）
- ✅ 查询客户关系（支持多种查询条件）
- ✅ 更新客户关系（状态、优先级等）
- ✅ 删除客户关系（软删除和硬删除）

### 2. 关系传递性
- ✅ 自动创建反向关系
- ✅ 支持对称关系（配偶）和非对称关系（父母子女）
- ✅ 性别识别与关系类型匹配

### 3. 紧急联系人管理
- ✅ 设置紧急联系人标识
- ✅ 联系优先级排序
- ✅ 快速查询紧急联系人

### 4. 审计追踪
- ✅ 完整的操作日志记录
- ✅ 变更前后数据对比
- ✅ 操作人员和时间记录

## 🏗️ 架构设计

### 数据库表结构
```
Relationship_Type (关系类型表)
├── id: 主键
├── code: 关系类型编码
├── name: 关系类型名称
├── reverse_type_id: 反向关系类型ID
├── is_symmetric: 是否对称关系
└── sort_order: 显示排序

Customer_Relationship (客户关系表)
├── id: 主键
├── customer_id: 客户ID（发起方）
├── related_customer_id: 关联客户ID（接收方）
├── relationship_type_id: 关系类型ID
├── is_primary: 是否主要关系人
├── emergency_contact: 是否紧急联系人
├── contact_priority: 联系优先级
└── status: 关系状态

Relationship_Operation_Log (操作日志表)
├── id: 主键
├── relationship_id: 关系记录ID
├── operation_type: 操作类型
├── operator_id: 操作人ID
├── old_data: 变更前数据
└── new_data: 变更后数据
```

### 模块结构
```
customer-relationship/
├── entities/                     # 实体类
│   ├── customer-relationship.entity.ts
│   ├── relationship-type.entity.ts
│   └── relationship-operation-log.entity.ts
├── dto/                          # 数据传输对象
│   ├── create-customer-relationship.dto.ts
│   ├── update-customer-relationship.dto.ts
│   └── query-customer-relationship.dto.ts
├── customer-relationship.service.ts    # 业务逻辑服务
├── relationship-type.service.ts        # 关系类型服务
├── customer-relationship.controller.ts # HTTP控制器
├── customer-relationship.module.ts     # 模块定义
├── customer-relationship.http          # API测试文件
└── README.md                           # 说明文档
```

## 📝 支持的关系类型

| ID | 编码 | 名称 | 反向关系 | 对称性 |
|----|------|------|----------|--------|
| 1 | father | 父亲 | 儿子/女儿 | 非对称 |
| 2 | mother | 母亲 | 儿子/女儿 | 非对称 |
| 3 | son | 儿子 | 父亲/母亲 | 非对称 |
| 4 | daughter | 女儿 | 父亲/母亲 | 非对称 |
| 5 | spouse | 配偶 | 配偶 | 对称 |
| 6 | other | 其他 | 其他 | 对称 |

## 🚀 快速开始

### 1. 初始化数据

```bash
# 初始化关系类型数据（仅需执行一次）
POST /customer-relationship/admin/init-relationship-types
```

### 2. 创建客户关系

```typescript
// 创建父子关系
const createDto = {
  customerId: 1001,
  relatedCustomerId: 1002,
  relationshipTypeId: 1, // 父亲
  isPrimary: true,
  emergencyContact: false,
  contactPriority: 1,
  notes: "张先生是李小明的父亲",
  operationReason: "建立家庭关系"
};

const result = await fetch('/customer-relationship', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(createDto)
});
```

### 3. 查询客户关系

```typescript
// 查询指定客户的所有关系
const relationships = await fetch('/customer-relationship/customer/1001');

// 查询紧急联系人
const emergencyContacts = await fetch('/customer-relationship/customer/1001/emergency-contacts');

// 分页查询关系列表
const list = await fetch('/customer-relationship?page=1&pageSize=10&status=active');
```

## 📡 API 接口

### 关系管理接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/customer-relationship` | 创建客户关系 |
| GET | `/customer-relationship` | 查询关系列表 |
| GET | `/customer-relationship/:id` | 获取关系详情 |
| PATCH | `/customer-relationship/:id` | 更新客户关系 |
| DELETE | `/customer-relationship/:id` | 删除客户关系 |

### 专用查询接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/customer-relationship/customer/:customerId` | 获取客户所有关系 |
| GET | `/customer-relationship/customer/:customerId/emergency-contacts` | 获取紧急联系人 |
| GET | `/customer-relationship/:id/logs` | 获取操作日志 |

### 关系类型接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/customer-relationship/types/all` | 获取所有关系类型 |
| GET | `/customer-relationship/types/:code` | 根据编码获取关系类型 |

## 🔧 业务逻辑

### 关系传递性示例

当张先生(1001)添加了妻子李女士(1002)和儿子张小明(1003)后：

1. **直接关系**：
   - 张先生 ↔ 李女士（配偶）
   - 张先生 → 张小明（父子）

2. **自动创建的反向关系**：
   - 李女士 ↔ 张先生（配偶）
   - 张小明 → 张先生（子父）

3. **系统自动推导的关系**：
   - 李女士 ↔ 张小明（母子）
   - 张小明 ↔ 李女士（子母）

### 性别识别机制

系统根据客户性别自动确定关系类型：

```typescript
// 如果张小明是男性，添加父亲关系时
// 正向关系：张先生(父亲) → 张小明
// 反向关系：张小明(儿子) → 张先生

// 如果张小红是女性，添加父亲关系时
// 正向关系：张先生(父亲) → 张小红
// 反向关系：张小红(女儿) → 张先生
```

## 🛡️ 数据验证

### 创建关系验证
- ✅ 不能与自己建立关系
- ✅ 不能创建重复的关系记录
- ✅ 关系类型必须存在且有效
- ✅ 客户ID必须有效

### 业务规则验证
- ✅ 联系优先级范围：1-999
- ✅ 关系状态：active（有效）、inactive（无效）
- ✅ 操作原因：更新和删除操作必须提供

## 📊 操作日志

所有关系操作都会记录详细的审计日志：

```json
{
  "relationshipId": 1,
  "operationType": "create",
  "operatorId": 1001,
  "operatorName": "李医生",
  "operatorRole": "健康管理师",
  "operationDetails": "创建客户关系",
  "oldData": null,
  "newData": {
    "customerId": 1001,
    "relatedCustomerId": 1002,
    "relationshipTypeId": 1
  },
  "operationReason": "建立家庭关系",
  "clientIp": "192.168.1.100",
  "createTime": "2024-12-19T10:30:00Z"
}
```

## 🧪 测试用例

使用 `customer-relationship.http` 文件进行API测试：

1. **基础功能测试**
   - 健康检查
   - 关系类型查询
   - 关系创建、查询、更新、删除

2. **业务场景测试**
   - 完整家庭关系建立
   - 关系传递性验证
   - 紧急联系人管理

3. **错误处理测试**
   - 重复关系创建
   - 自关联检测
   - 无效参数处理

## 🔄 与现有系统集成

### 客户管理模块集成
```typescript
// 在客户详情页面中集成关系管理
@Get('customer/:id/relationships')
async getCustomerWithRelationships(@Param('id') id: number) {
  const customer = await this.customerService.findById(id);
  const relationships = await this.customerRelationshipService.findCustomerRelationships(id);
  
  return { customer, relationships };
}
```

### 随访模块集成
```typescript
// 在随访记录中关联家庭成员信息
async createFollowupRecord(customerId: number, content: string) {
  const emergencyContacts = await this.customerRelationshipService.findEmergencyContacts(customerId);
  // 在随访记录中记录紧急联系人信息
}
```

## 🎯 未来扩展

### 计划中的功能
- 🔄 更复杂的关系传递性处理
- 📊 家庭健康风险分析
- 🔔 家庭成员健康事件通知
- 📱 家庭健康档案共享
- 🏥 家族病史统计分析

### 性能优化
- 🚀 关系查询缓存
- 📈 批量操作支持
- 🔍 关系图谱可视化
- 📊 关系统计报表

## 📞 技术支持

如有问题或建议，请联系开发团队：

- **模块负责人**：后端开发团队
- **文档维护**：系统架构师
- **问题反馈**：通过项目Issue系统

---

**最后更新时间**：2024年12月19日 
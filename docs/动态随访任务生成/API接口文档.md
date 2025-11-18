# 随访任务规则引擎 API 接口文档

## 📋 文档信息

- **版本**：v1.0
- **更新日期**：2025-11-18
- **Base URL**：`/api/task-rule`

---

## 一、规则配置管理

### 1.1 获取规则列表

**接口**：`GET /api/task-rule/list`

**描述**：获取所有规则列表，支持筛选和分页

**请求参数**：
```typescript
{
  triggerType?: 'ORDER_SYNC' | 'SCHEDULED',  // 触发类型筛选
  enabled?: boolean,                          // 启用状态筛选
  taskDictId?: number,                        // 任务类型筛选
  page?: number,                              // 页码，默认1
  pageSize?: number                           // 每页数量，默认20
}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [
      {
        "id": 1,
        "taskDict": {
          "id": 1,
          "name": "重大阳性检后随访",
          "code": "after_check_critical"
        },
        "description": "检测到重大阳性小结时自动生成随访任务",
        "triggerType": "ORDER_SYNC",
        "priority": 3,
        "stopOnMatch": true,
        "enabled": true,
        "deduplicationStrategy": "CHECK_TODAY_ANY_TYPE",
        "createdAt": "2025-11-18T10:00:00.000Z",
        "updatedAt": "2025-11-18T10:00:00.000Z"
      }
    ],
    "total": 10,
    "page": 1,
    "pageSize": 20
  }
}
```

---

### 1.2 获取规则详情

**接口**：`GET /api/task-rule/:id`

**描述**：获取指定规则的详细信息

**路径参数**：
- `id` - 规则ID

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "taskDictId": 1,
    "taskDict": {
      "id": 1,
      "name": "重大阳性检后随访",
      "code": "after_check_critical"
    },
    "description": "检测到重大阳性小结时自动生成随访任务",
    "triggerType": "ORDER_SYNC",
    "priority": 3,
    "stopOnMatch": true,
    "enabled": true,
    "deduplicationStrategy": "CHECK_TODAY_ANY_TYPE",
    "checkTaskCodes": ["after_check_critical", "after_check_vip"],
    "dataSourceConfig": {
      "baseEntity": "Order",
      "relations": [...]
    },
    "script": "const { order, summaries } = context; ...",
    "securityConfig": {
      "timeout": 5000,
      "memoryLimit": "128MB"
    },
    "cronExpression": null,
    "timezone": "Asia/Shanghai",
    "version": 1,
    "createdAt": "2025-11-18T10:00:00.000Z",
    "updatedAt": "2025-11-18T10:00:00.000Z",
    "createdBy": "admin",
    "updatedBy": "admin"
  }
}
```

---

### 1.3 创建规则

**接口**：`POST /api/task-rule`

**描述**：创建新的规则配置

**请求体**：
```json
{
  "taskDictId": 1,
  "description": "规则描述",
  "triggerType": "ORDER_SYNC",
  "priority": 100,
  "stopOnMatch": true,
  "enabled": true,
  "deduplicationStrategy": "CHECK_TODAY_SAME_TYPE",
  "checkTaskCodes": ["task_code_1"],
  "dataSourceConfig": {
    "baseEntity": "Order",
    "relations": []
  },
  "script": "const { order } = context; return { matched: true, tasks: [] };",
  "securityConfig": {
    "timeout": 5000
  },
  "cronExpression": null,
  "timezone": "Asia/Shanghai"
}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "规则创建成功",
  "data": {
    "id": 10,
    ...
  }
}
```

---

### 1.4 更新规则

**接口**：`PUT /api/task-rule/:id`

**描述**：更新指定规则

**路径参数**：
- `id` - 规则ID

**请求体**：同创建规则

**响应示例**：
```json
{
  "code": 200,
  "message": "规则更新成功",
  "data": {
    "id": 10,
    "version": 2,
    ...
  }
}
```

---

### 1.5 删除规则

**接口**：`DELETE /api/task-rule/:id`

**描述**：删除指定规则

**路径参数**：
- `id` - 规则ID

**响应示例**：
```json
{
  "code": 200,
  "message": "规则删除成功"
}
```

---

### 1.6 启用/禁用规则

**接口**：`PATCH /api/task-rule/:id/toggle`

**描述**：切换规则的启用状态

**路径参数**：
- `id` - 规则ID

**请求体**：
```json
{
  "enabled": true
}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "规则状态已更新"
}
```

---

### 1.7 调整规则优先级

**接口**：`PATCH /api/task-rule/:id/priority`

**描述**：调整规则执行优先级

**路径参数**：
- `id` - 规则ID

**请求体**：
```json
{
  "priority": 50
}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "优先级已更新"
}
```

---

## 二、规则测试

### 2.1 测试规则

**接口**：`POST /api/task-rule/test`

**描述**：测试规则执行效果（不实际创建任务）

**请求体**：
```json
{
  "ruleId": 1,
  "orderId": 12345,
  "dryRun": true
}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "测试完成",
  "data": {
    "matched": true,
    "tasks": [
      {
        "taskTypeCode": "after_check_critical",
        "priority": "high",
        "notes": "重大阳性发现：肺结节",
        "customerId": 1001
      }
    ],
    "executionTime": 85,
    "logs": [
      "[脚本输出] 检测到1个重大阳性小结",
      "[脚本输出] 生成任务：after_check_critical"
    ],
    "context": {
      "order": {...},
      "summaries": [...]
    }
  }
}
```

---

### 2.2 验证脚本语法

**接口**：`POST /api/task-rule/validate-script`

**描述**：验证JavaScript脚本语法是否正确

**请求体**：
```json
{
  "script": "const { order } = context; return { matched: true, tasks: [] };"
}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "脚本语法正确",
  "data": {
    "valid": true
  }
}
```

或

```json
{
  "code": 400,
  "message": "脚本语法错误",
  "data": {
    "valid": false,
    "error": "Unexpected token '}'"
  }
}
```

---

## 三、执行日志

### 3.1 获取执行日志

**接口**：`GET /api/task-rule/execution-log`

**描述**：获取规则执行日志

**请求参数**：
```typescript
{
  ruleId?: number,                    // 规则ID筛选
  status?: 'SUCCESS' | 'FAILED' | 'SKIPPED',  // 状态筛选
  startDate?: string,                 // 开始日期
  endDate?: string,                   // 结束日期
  page?: number,
  pageSize?: number
}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [
      {
        "id": 1001,
        "ruleId": 1,
        "triggerType": "ORDER_SYNC",
        "triggerId": 12345,
        "executionTime": "2025-11-18T10:30:00.000Z",
        "executionDuration": 85,
        "status": "SUCCESS",
        "matched": true,
        "tasksGenerated": 1,
        "errorMessage": null
      }
    ],
    "total": 100,
    "page": 1,
    "pageSize": 20
  }
}
```

---

### 3.2 获取执行统计

**接口**：`GET /api/task-rule/execution-stats`

**描述**：获取规则执行统计信息

**请求参数**：
```typescript
{
  ruleId?: number,
  startDate?: string,
  endDate?: string
}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "totalExecutions": 1000,
    "successCount": 950,
    "failedCount": 30,
    "skippedCount": 20,
    "matchedCount": 800,
    "tasksGenerated": 850,
    "avgExecutionTime": 92,
    "maxExecutionTime": 450,
    "minExecutionTime": 45
  }
}
```

---

## 四、辅助接口

### 4.1 获取任务类型列表

**接口**：`GET /api/task-rule/task-types`

**描述**：获取所有可用的任务类型

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "重大阳性检后随访",
      "code": "after_check_critical",
      "isActive": true
    },
    {
      "id": 2,
      "name": "VIP检后随访",
      "code": "after_check_vip",
      "isActive": true
    }
  ]
}
```

---

### 4.2 获取实体列表

**接口**：`GET /api/task-rule/entities`

**描述**：获取可用于数据源配置的实体列表

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "name": "Order",
      "label": "订单",
      "fields": ["ID", "Customer_ID", "Charge", "Order_Time"]
    },
    {
      "name": "Customer",
      "label": "客户",
      "fields": ["ID", "Name", "Phone", "VipLevel"]
    },
    {
      "name": "Summary",
      "label": "小结",
      "fields": ["ID", "diagnosisName", "isCritical"]
    }
  ]
}
```

---

## 五、错误码说明

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 409 | 资源冲突（如规则已存在） |
| 500 | 服务器内部错误 |

---

## 六、通用响应格式

所有接口都遵循统一的响应格式：

```typescript
{
  code: number;           // 状态码
  message: string;        // 消息
  data?: any;            // 数据（可选）
  error?: string;        // 错误详情（可选）
}
```

---

## 七、认证说明

所有接口都需要在请求头中携带认证信息：

```
Authorization: Bearer <token>
```

---

## 八、限流说明

- 普通接口：100次/分钟
- 测试接口：10次/分钟
- 创建/更新接口：20次/分钟

# 统一工作流模块

## 概述

统一工作流模块整合了健康档案分析和随访话术生成两个独立的AI工作流，通过一次调用即可获得两种结果，提高效率并减少重复调用。

## 核心功能

- 🔄 **统一工作流调用**: 一次调用获得健康分析和随访话术两个结果
- 📊 **健康档案分析**: 自动分析客户健康档案数据
- 💬 **随访话术生成**: 生成个性化随访话术内容
- 🏷️ **来源标识**: 支持多种调用来源的区分和追踪
- 🛡️ **错误隔离**: 部分失败不影响整体处理流程

## API 接口

### POST /api/workflow/process-order

处理订单的统一工作流

#### 请求参数

```typescript
{
  "orderId": 12345,                    // 必需: 订单ID
  "customerId": 67890,                 // 可选: 客户ID
  "fieldsInfo": "特定字段信息",         // 可选: 特定字段信息
  "source": "manual_click",            // 必需: 调用来源标识
  "skipSave": false,                   // 可选: 是否跳过数据库保存（默认false）
  "customPrompts": {                   // 可选: 自定义提示词
    "mainPrompt": "请生成专业的随访话术",
    "stylePrompt": "语气要温和亲切"
  }
}
```

#### 调用来源 (source) 枚举值

| 值 | 描述 | 使用场景 |
|---|---|---|
| `scheduled_task` | 定时任务调用 | 系统定时批量处理 |
| `manual_click` | 手动点击界面调用 | 用户在界面上手动触发 |
| `batch_process` | 批量处理调用 | 批量操作场景 |
| `api_call` | API接口调用 | 第三方系统调用 |

#### 响应结果

```typescript
{
  "success": true,
  "orderId": "12345",
  "healthAnalysis": {
    "success": true,
    "message": "健康分析结果处理成功"
  },
  "followupScript": {
    "success": true,
    "data": "生成的随访话术内容...",
    "message": "随访话术处理成功"
  },
  "message": "统一工作流处理完成"
}
```

## 使用示例

### 前端调用示例

```javascript
// 手动点击界面调用（正常保存到数据库）
const response = await fetch('/api/workflow/process-order', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    orderId: 12345,
    customerId: 67890,
    fieldsInfo: '关注血压和血糖指标',
    source: 'manual_click',
    customPrompts: {
      mainPrompt: '请生成专业的随访话术',
      stylePrompt: '语气要温和亲切'
    }
  })
});

const result = await response.json();
console.log('处理结果:', result);
```

### 只生成不保存示例

```javascript
// 只生成结果，不保存到数据库
const response = await fetch('/api/workflow/process-order', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    orderId: 12345,
    customerId: 67890,
    source: 'manual_click',
    skipSave: true,  // 🔥 关键参数：跳过数据库保存
    customPrompts: {
      mainPrompt: '请生成专业的随访话术',
      stylePrompt: '语气要温和亲切'
    }
  })
});

const result = await response.json();
console.log('生成结果（未保存）:', result);
```

### 定时任务调用示例

```javascript
// 定时任务调用
const response = await fetch('/api/workflow/process-order', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    orderId: 12345,
    source: 'scheduled_task'
  })
});
```

## 数据流转

1. **接收请求** → 验证参数（包括 source 字段）
2. **获取健康档案** → 从 HealthRecordService 获取数据
3. **构造输入参数** → 包含 source 信息传递到工作流
4. **调用统一工作流** → Dify 平台执行整合工作流
5. **处理返回结果** → 分别处理健康分析和随访话术
6. **保存到数据库** → 健康分析保存到 Summary_AiDify，随访话术保存到 AiScriptRecord

## 配置

### 环境变量

```bash
# 统一工作流API密钥
DIFY_UNIFIED_WORKFLOW_API_KEY=app-2dn6d8cuGo8bOJj3bOPMFnqz

# 统一工作流超时时间（毫秒）
UNIFIED_WORKFLOW_TIMEOUT=300000
```

## 日志记录

系统会记录详细的日志信息，包括：

- 调用来源信息
- 订单ID和客户ID
- 工作流执行状态
- 结果处理状态
- 错误详情（如有）

日志示例：
```
[WorkflowService] 开始处理订单 12345 的统一工作流，调用来源: manual_click
[WorkflowController] 接收到统一工作流处理请求，订单ID: 12345，调用来源: manual_click
```

## 错误处理

系统支持部分成功处理机制：

- ✅ **健康分析成功，随访话术失败** → 健康分析正常保存，随访话术标记失败
- ✅ **健康分析失败，随访话术成功** → 随访话术正常保存，健康分析标记失败
- ✅ **完全成功** → 两个结果都正常处理
- ❌ **完全失败** → 返回统一错误信息

## 测试接口

### GET /api/workflow/admin/test

冒烟测试接口，用于验证服务是否正常运行。

```bash
curl -X GET http://localhost:3000/api/workflow/admin/test
```

响应：
```json
{
  "message": "统一工作流模块运行正常",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

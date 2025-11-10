# 健康档案AI分析队列系统架构文档

## 1. 系统概述

当前系统使用基于Redis的BullMQ队列来处理健康档案的AI分析任务，实现异步处理、并发控制和错误重试机制。本文档详细梳理了队列系统与AI分析工作流的关系和调用流程。

## 2. 队列架构总览

```mermaid
graph TB
    A[订单数据源] --> B[订单同步队列]
    B --> F[随访任务生成队列]
    F --> C[健康记录处理队列]
    C --> D[统一工作流处理]
    D --> E[健康档案AI分析]
    D --> G[随访话术生成]
    
    H[手动批量处理] --> C
    I[API直接调用] --> C
    
    subgraph "队列系统"
        B
        F
        C
    end
    
    subgraph "AI处理模块"
        D
        E
        G
    end
```

## 3. 核心队列组件

### 3.1 健康记录处理队列

#### **队列名称**: `health-record-processing-api-4`
#### **任务类型**: `process-order-health-record`
#### **处理器**: `HealthRecordProcessor`
#### **并发数**: 5个任务同时处理

**队列配置**:
```typescript
@Processor(getQueueNames().HEALTH_RECORD_PROCESSING, {
  concurrency: QUEUE_CONFIG.MAX_CONCURRENCY, // 5
})
```

**任务配置**:
```typescript
{
  attempts: 3,                    // 最多重试3次
  backoff: {
    type: "exponential",
    delay: 2000                   // 指数退避延迟
  },
  delay: 1000,                    // 默认延迟1秒
  removeOnComplete: 10,           // 保留10个已完成任务
  removeOnFail: 30,              // 保留30个失败任务
  jobId: `health-record-${orderId}-${timestamp}` // 唯一任务ID
}
```

### 3.2 队列任务数据结构

```typescript
interface HealthRecordProcessJob {
  orderId: number;  // 订单ID
}
```

## 4. 任务调用流程

### 4.1 触发入口

#### **1. 订单同步触发（通过随访任务生成队列）**
```typescript
// OrderSyncProcessor.processOrdersSync()
// 订单同步成功后，添加随访任务生成队列
await this.addFollowupTaskGenerationIfNeeded(order.id, order.action, apiId);

// FollowupTaskGenerationProcessor.process()
// 随访任务生成成功后，自动添加健康记录处理队列
await this.addHealthRecordProcessingTask(orderId);
```
- **触发条件**: 订单同步成功 → 随访任务生成成功后自动触发
- **来源**: 数据同步服务 → 随访任务生成队列
- **频率**: 实时触发
- **说明**: 确保随访任务确定生成完成后再进行健康记录处理

#### **2. 手动批量处理**
```typescript
// API: POST /api/orders/batch-process-health-records
await this.orderService.batchProcessOrdersHealthRecord(timeRangeQuery);
```
- **触发条件**: 管理员手动批量处理
- **来源**: 管理界面或API调用
- **频率**: 按需触发

#### **3. 指定订单ID批量处理**
```typescript
// API: POST /api/orders/batch-process-health-records-by-ids
await this.orderService.batchProcessOrdersHealthRecordByIds(orderIdsQuery);
```
- **触发条件**: 指定订单列表处理
- **来源**: 管理界面或API调用
- **频率**: 按需触发

#### **4. 单个订单直接处理**
```typescript
// API调用或内部调用
await this.orderService.processOrderHealthRecord(orderId);
```
- **触发条件**: 单个订单处理
- **来源**: API调用或内部逻辑
- **频率**: 按需触发

### 4.2 完整处理流程

```mermaid
sequenceDiagram
    participant Client as 客户端/定时任务
    participant OrderService as OrderService
    participant Queue as 健康记录队列
    participant Processor as HealthRecordProcessor
    participant DifyAPI as Dify AI服务
    participant DB as 数据库
    participant AiScript as AiScriptService
    participant RecheckQueue as 复查随访队列

    Client->>OrderService: 添加健康档案处理任务
    OrderService->>OrderService: 检查重复任务
    OrderService->>Queue: 添加任务到队列
    Queue-->>OrderService: 返回任务ID
    OrderService-->>Client: 返回成功状态

    Queue->>Processor: 分发任务(并发5个)
    Processor->>Processor: 检查队列配置是否启用
    Processor->>OrderService: 调用processOrderHealthRecordInternal
    
    OrderService->>OrderService: 获取健康档案数据
    OrderService->>OrderService: 检查阳性小结数据
    OrderService->>DifyAPI: 调用健康分析工作流
    DifyAPI-->>OrderService: 返回AI分析结果
    OrderService->>DB: 保存到Summary_AiDify表
    OrderService->>DB: 保存到SummaryRecheck表
    
    OrderService->>AiScript: 自动生成随访话术
    AiScript->>DifyAPI: 调用随访话术工作流
    DifyAPI-->>AiScript: 返回话术内容
    AiScript->>DB: 保存到AiScriptRecord表
    AiScript-->>OrderService: 返回话术生成结果
    
    OrderService-->>Processor: 返回处理结果
    Processor->>RecheckQueue: 添加复查随访任务
    Processor-->>Queue: 标记任务完成
```

## 5. AI工作流调用详情

### 5.1 健康档案分析工作流

#### **调用位置**: `OrderService.processHealthRecord()`
#### **API Key**: `DIFY_API_KEY_Summary_AiDify`
#### **输入参数**:
```typescript
{
  customerFileJson: {
    transfer_method: "local_file",
    upload_file_id: fileId,
    type: "custom"
  },
  order_id: orderId
}
```

#### **处理流程**:
1. 获取健康档案数据 (`HealthRecordService.getHealthRecordByOrder`)
2. 上传数据文件到Dify (`DifyApiService.uploadFile`)
3. 调用健康分析工作流 (`DifyApiService.runWorkflow`)
4. 解析AI结果并保存 (`saveAiAnalysisResultsInternal`)

### 5.2 随访话术生成工作流

#### **调用位置**: `AiScriptService.generateFollowupScriptForOrder()`
#### **API Key**: `DIFY_API_KEY_Script_AiDify`
#### **输入参数**:
```typescript
{
  customerFileJson: {
    transfer_method: "local_file",
    upload_file_id: fileId,
    type: "custom"
  },
  order_id: customerId,
  task_type: "followup_script_generation",
  fieldsInfo: fieldsInfo
}
```

#### **处理流程**:
1. 获取客户健康档案数据
2. 构造字段信息 (`concatenateAIScriptFields`)
3. 获取随访任务字典信息 (`getFollowupTaskDictByOrderId`)
4. 调用随访话术工作流
5. 保存话术记录到数据库

## 6. 数据流向与存储

### 6.1 健康分析结果存储

#### **主要表**: `Summary_AiDify`
```sql
CREATE TABLE Summary_AiDify (
  id INT PRIMARY KEY AUTO_INCREMENT,
  SummaryID INT,
  DiagnosisName VARCHAR(255),
  Content TEXT,
  Food TEXT,
  Exercise TEXT,
  CreateTime DATETIME
);
```

#### **复查记录表**: `SummaryRecheck`
```sql
CREATE TABLE SummaryRecheck (
  ID INT PRIMARY KEY AUTO_INCREMENT,
  summaryId INT,
  months INT,
  unionNames TEXT,
  recommendedDepartments TEXT,
  dataSource VARCHAR(50),
  createdAt DATETIME,
  updatedAt DATETIME
);
```

### 6.2 随访话术存储

#### **话术记录表**: `AiScriptRecord`
```sql
CREATE TABLE Ai_Script_Records (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  customer_id BIGINT,
  followup_type_id BIGINT,
  generated_content TEXT,
  operator_id BIGINT,
  operator_name VARCHAR(100),
  created_at DATETIME,
  updated_at DATETIME
);
```

## 7. 队列配置与管理

### 7.1 队列配置服务

#### **服务**: `QueueConfigService`
#### **功能**: 
- 动态启用/禁用队列任务
- 内存缓存配置提高性能
- 支持按分类批量管理

#### **配置表**: `queue_config`
```sql
CREATE TABLE queue_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  queue_name VARCHAR(100),
  job_type VARCHAR(100),
  category VARCHAR(50),
  is_enabled TINYINT(1) DEFAULT 1,
  description TEXT,
  created_at DATETIME,
  updated_at DATETIME
);
```

### 7.2 默认队列配置

| 队列名称 | 任务类型 | 分类 | 描述 |
|---------|---------|------|------|
| health-record-processing | process-order-health-record | health_record | 健康记录处理任务 |
| order-sync | process-batch-order-sync | order_sync | 订单同步任务 |
| followup-task-generation | generate-followup-task | followup_task | 随访任务生成 |
| recheck-followup-task | process-recheck-followup-task | followup_task | 复查随访任务 |

## 8. 错误处理与重试机制

### 8.1 重试策略

#### **重试次数**: 3次
#### **退避策略**: 指数退避 (2秒 → 4秒 → 8秒)
#### **失败处理**: 
- 记录详细错误日志
- 保留失败任务30个用于分析
- 不影响其他任务处理

### 8.2 监控与日志

#### **关键日志点**:
1. 任务添加到队列
2. 任务开始处理
3. AI工作流调用
4. 数据保存操作
5. 任务完成/失败

#### **日志示例**:
```
🚀 [并发处理] 开始处理队列任务: 订单12345的健康记录分析 (尝试次数: 1/4) [任务ID: health-record-12345-1234567890]
✅ [并发处理] 队列任务完成: 订单12345处理结果 - 成功 (耗时: 15000ms) [任务ID: health-record-12345-1234567890]
```

## 9. 性能特征

### 9.1 并发处理
- **最大并发**: 5个任务同时处理
- **任务隔离**: 每个任务独立处理，互不影响
- **资源控制**: 防止过载，保护系统稳定性

### 9.2 处理能力
- **单任务平均时间**: 15-30秒
- **日处理能力**: 约10,000-15,000个订单
- **峰值处理**: 支持突发任务处理

## 10. 与新统一工作流的集成点

### 10.1 替换目标

当前需要替换的关键调用点：

#### **1. 健康档案分析工作流调用**
```typescript
// 当前位置: OrderService.processHealthRecord()
// 调用: DifyApiService.runWorkflow(inputs, DIFY_API_KEY_Summary_AiDify)
// 替换为: WorkflowService.processUnifiedWorkflow()
```

#### **2. 随访话术生成工作流调用**
```typescript
// 当前位置: AiScriptService.generateFollowupScriptForOrder()
// 调用: DifyApiService.runWorkflow(inputs, DIFY_API_KEY_Script_AiDify)
// 已包含在统一工作流中，可以移除独立调用
```

### 10.2 集成策略

#### **方案一: 队列内部替换**
- 保持队列架构不变
- 在 `HealthRecordProcessor` 中调用统一工作流
- 修改 `processOrderHealthRecordInternal` 方法

#### **方案二: 服务层替换**
- 在 `OrderService` 层面整合
- 提供统一工作流和传统工作流两种选择
- 通过配置控制使用哪种工作流

### 10.3 替换优势

1. **效率提升**: 一次调用获得两种结果
2. **减少网络开销**: 从2次API调用变成1次
3. **数据一致性**: 使用相同的健康档案数据
4. **简化维护**: 统一的错误处理和日志记录

## 11. 总结

当前的健康档案AI分析系统采用了成熟的队列架构，具备良好的并发控制、错误处理和监控能力。队列系统与AI工作流的分离设计使得系统具有很好的可扩展性和可维护性。

在集成新的统一工作流时，建议保持队列架构不变，仅在工作流调用层面进行替换，这样可以最大程度地保持系统的稳定性和现有功能的完整性。

下一步的工作重点是在队列处理器中实现对统一工作流的调用，并确保数据保存逻辑的兼容性。

# 待处理PDF上传功能说明

## 功能概述

为解决订单同步与PDF上传时间差问题（订单在凌晨3点同步昨天数据，但PDF可能今天就上传），本功能实现了PDF延迟处理机制。

## 核心流程

### 1. PDF上传处理流程

当用户通过 `batch-upload` API 上传PDF时：

1. **验证PDF格式**：检查文件是否为PDF格式，不是则报错
2. **解析PDF内容**：提取姓名和订单号，无法解析则报错
3. **检查是否已上传**：通过fileHash检查Review表，已上传则跳过
4. **验证订单和用户**：
   - **存在**：正常上传到 `uploads/review/{date}/` 目录，创建Review记录
   - **不存在**：
     - 检查待处理列表是否已有记录（通过fileHash）
     - **已有记录**：更新上传时间，状态保持pending
     - **无记录**：保存文件到 `uploads/pending-review/{date}/` 目录，创建待处理记录

### 2. 定时任务处理流程

**执行时间**：每天凌晨4点（订单同步在凌晨3点）

定时任务执行三个操作：

#### 2.1 处理待处理PDF记录
- 查询所有状态为 `pending` 的记录
- 对每条记录：
  1. 检查文件是否存在
  2. 验证订单和客户是否已同步
  3. 如果订单存在：
     - 将文件从 `pending-review` 移动到 `review` 目录
     - 创建Review和OrderReview记录
     - 标记记录状态为 `success`
  4. 如果订单仍不存在：
     - 增加重试次数
     - 标记状态为 `failed`

#### 2.2 处理过期记录
- 查询上传时间超过24小时且状态为 `pending` 的记录
- 删除对应的PDF文件
- 标记记录状态为 `expired`

#### 2.3 清理旧文件
- 查询创建时间超过30天且状态为 `expired` 的记录
- 删除对应的PDF文件（如果还存在）
- 保留记录用于历史追溯

## 数据库设计

### pending_pdf_upload 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键 |
| filename | varchar(255) | 原始文件名 |
| filePath | varchar(500) | 临时存储路径 |
| fileHash | varchar(64) | 文件hash值（索引） |
| customerName | varchar(100) | 客户姓名 |
| orderCode | varchar(50) | 订单号 |
| uploadTime | datetime | 上传时间 |
| status | enum | 处理状态：pending/success/failed/expired |
| errorMessage | text | 错误信息 |
| retryCount | int | 重试次数 |
| processedTime | datetime | 处理时间 |
| createdAt | datetime | 创建时间 |
| updatedAt | datetime | 更新时间 |

**索引**：
- `fileHash`
- `(orderCode, customerName)`
- `(status, uploadTime)`
- `createdAt`

## 文件结构

```
src/file/
├── entities/
│   └── pending-pdf-upload.entity.ts          # 待处理PDF实体
├── services/
│   ├── pending-pdf.service.ts                # 待处理PDF服务
│   └── pending-pdf-processor.service.ts      # 待处理PDF处理器
├── handlers/
│   └── batch-pdf.handler.ts                  # 批量PDF处理器（已修改）
└── file.module.ts                            # 模块配置（已修改）

src/task/
├── pending-pdf.task.ts                       # 定时任务
└── task.module.ts                            # 任务模块（已修改）

migrations/
└── 1736045000000-CreatePendingPdfUploadTable.ts  # 数据库迁移文件
```

## 使用说明

### 部署前准备

1. **运行数据库迁移**：
```bash
npm run migration:run
```

2. **确认定时任务配置**：
   - 订单同步任务：凌晨3点
   - PDF处理任务：凌晨4点

### 监控和日志

定时任务会输出详细的日志：
- `🚀` 任务开始
- `✅` 处理成功
- `⚠️` 警告（如订单未同步）
- `❌` 处理失败
- `🔄` 更新记录
- `💾` 保存记录
- `🧹` 清理文件

### 手动触发处理

如需手动触发待处理PDF处理，可以调用服务：

```typescript
await pendingPdfProcessorService.processPendingPdfs();
await pendingPdfProcessorService.processExpiredPdfs();
await pendingPdfProcessorService.cleanupOldExpiredFiles();
```

## 状态流转

```
上传PDF
  ↓
检查Review表
  ├─ 已存在 → 跳过
  └─ 不存在
      ↓
  检查订单
      ├─ 存在 → 正常上传 → success
      └─ 不存在
          ↓
      检查待处理列表
          ├─ 已有 → 更新上传时间 → pending
          └─ 无 → 新建记录 → pending
              ↓
          定时任务处理
              ├─ 订单同步成功 → 移动文件 → success
              ├─ 订单仍未同步 → 增加重试 → failed
              └─ 超过24小时 → 删除文件 → expired
```

## 异常处理

1. **文件不存在**：标记为failed，记录错误信息
2. **订单验证失败**：增加重试次数，保持pending或标记为failed
3. **文件移动失败**：尝试复制+删除的方式
4. **重复上传**：
   - 如果已在Review表中：跳过
   - 如果在待处理列表中：更新上传时间

## 注意事项

1. **文件存储**：
   - 待处理PDF存储在 `uploads/pending-review/{date}/` 目录
   - 正式PDF存储在 `uploads/review/{date}/` 目录

2. **过期策略**：
   - 上传后24小时内未匹配成功视为过期
   - 过期记录的PDF文件会被删除
   - 过期记录保留用于历史追溯
   - 超过30天的过期记录的文件会被二次清理

3. **性能考虑**：
   - 定时任务按顺序处理，避免并发问题
   - 使用索引优化查询性能
   - 文件移动使用rename操作，失败时降级为copy+delete

4. **重试机制**：
   - 每次定时任务执行时都会重试pending状态的记录
   - 记录retryCount字段用于追踪重试次数

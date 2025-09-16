# 订单同步队列服务

## 概述

订单同步队列服务用于处理来自外部系统的订单同步任务。支持批量处理订单数据，并根据不同的操作类型执行相应的处理逻辑。

## 功能特性

- 🚀 基于 BullMQ 的高性能队列处理
- 📦 支持批量订单同步处理
- 🔄 自动重试机制（3次重试）
- 📊 实时任务进度跟踪
- 🎯 支持四种操作类型：`new`、`updated`、`unchanged`、`force_updated`
- ⚡ 并发处理能力（最大5个任务同时处理）
- 📝 完整的日志记录和监控

## 环境配置

在 `.env` 文件中添加以下配置：

```env
# 订单同步队列名称（可选，默认为 'order-sync'）
ORDER_SYNC_QUEUE_NAME=order-sync

# Redis 配置（队列依赖 Redis）
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
```

## 数据格式

### Job 数据格式

```json
{
  "orders": [
    {
      "id": 1,
      "action": "new"
    },
    {
      "id": 2,
      "action": "updated"
    }
  ],
  "api_id": "some-api-identifier"
}
```

### 操作类型说明

- `new`: 新订单处理
- `updated`: 订单更新处理
- `unchanged`: 未变更订单处理
- `force_updated`: 强制更新订单处理

## 使用方法

### 1. 导入模块

在 `app.module.ts` 中导入订单同步模块：

```typescript
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { OrderSyncModule } from './order-sync';
import { createQueueConfig } from './common/queue/queue.config';

@Module({
  imports: [
    // 配置 BullMQ
    BullModule.forRoot(createQueueConfig()),
    // 导入订单同步模块
    OrderSyncModule,
    // ... 其他模块
  ],
})
export class AppModule {}
```

### 2. 服务注入

在需要使用订单同步功能的服务中注入：

```typescript
import { Injectable } from '@nestjs/common';
import { OrderSyncService } from './order-sync';

@Injectable()
export class SomeService {
  constructor(
    private readonly orderSyncService: OrderSyncService,
  ) {}

  async syncOrders(orderData: any) {
    // 添加同步任务到队列
    const jobId = await this.orderSyncService.addSyncJob({
      orders: [
        { id: 1, action: 'new' },
        { id: 2, action: 'updated' },
      ],
      api_id: 'external-api-001',
    });

    return { jobId };
  }
}
```

### 3. 队列监控

可以通过 `OrderSyncService` 提供的方法监控队列状态：

```typescript
// 获取队列状态
const status = await this.orderSyncService.getQueueStatus();

// 暂停队列
await this.orderSyncService.pauseQueue();

// 恢复队列
await this.orderSyncService.resumeQueue();

// 清空队列
await this.orderSyncService.clearQueue();
```

## 自定义处理逻辑

订单同步处理器（`OrderSyncProcessor`）中的处理方法可以根据业务需求进行定制：

- `handleNewOrder()`: 处理新订单逻辑
- `handleUpdatedOrder()`: 处理订单更新逻辑
- `handleUnchangedOrder()`: 处理未变更订单逻辑
- `handleForceUpdatedOrder()`: 处理强制更新订单逻辑

## 日志说明

订单同步服务提供详细的日志记录：

- `🚀` 任务开始处理
- `✅` 任务处理成功
- `❌` 任务处理失败
- `📋` 单个订单处理状态
- `⚠️` 警告信息
- `🎯` 队列事件

## 性能配置

可以在 `queue.constants.ts` 中调整以下配置：

- `MAX_CONCURRENCY`: 最大并发处理数量
- `RETRY_ATTEMPTS`: 重试次数
- `RETRY_DELAY`: 重试延迟时间

## 注意事项

1. 确保 Redis 服务正常运行
2. 根据业务需求实现具体的订单处理逻辑
3. 监控队列状态，及时处理失败任务
4. 合理设置并发数量，避免系统过载

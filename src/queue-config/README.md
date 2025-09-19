# 队列配置管理模块

## 功能描述

该模块提供了对队列任务启用/禁用的配置管理功能，通过数据库配置表可以动态控制各个队列任务是否执行。

## 主要特性

- ✅ 动态配置队列任务的启用/禁用状态
- ✅ 基于数据库的配置存储，支持实时修改
- ✅ 内存缓存机制，提高查询性能
- ✅ 分类管理，支持按功能模块批量操作
- ✅ 应用启动时自动初始化默认配置
- ✅ RESTful API接口，方便管理和监控

## 数据库表结构

### Queue_Config 表
| 字段名 | 类型 | 说明 |
|--------|------|------|
| ID | int | 主键ID |
| queue_name | varchar(100) | 队列名称 |
| job_type | varchar(100) | 任务类型 |
| is_enabled | tinyint | 是否启用（1-启用，0-禁用） |
| description | varchar(500) | 配置描述 |
| category | varchar(50) | 分类标识 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

## API 接口

### 1. 获取所有配置
```http
GET /queue-config
```

### 2. 按分类获取配置
```http
GET /queue-config?category=order_sync
```

### 3. 检查特定队列任务是否启用
```http
GET /queue-config/check/{queueName}/{jobType}
```

### 4. 创建新配置
```http
POST /queue-config
Content-Type: application/json

{
  "queueName": "my-queue",
  "jobType": "my-job-type",
  "isEnabled": 1,
  "description": "我的队列配置",
  "category": "custom"
}
```

### 5. 更新配置
```http
PATCH /queue-config/{id}
Content-Type: application/json

{
  "isEnabled": 0,
  "description": "已禁用的配置"
}
```

### 6. 批量更新状态
```http
PATCH /queue-config
Content-Type: application/json

{
  "isEnabled": 0,
  "category": "order_sync"
}
```

### 7. 删除配置
```http
DELETE /queue-config/{id}
```

### 8. 刷新缓存
```http
POST /queue-config/refresh-cache
```

## 配置分类

| 分类 | 说明 |
|------|------|
| order_sync | 订单同步相关任务 |
| health_record | 健康记录处理任务 |
| followup_task | 随访任务相关 |

## 默认配置

系统会在启动时自动创建以下默认配置：

1. **订单同步任务** (order_sync)
   - 队列：order-sync
   - 任务：process-batch-order-sync

2. **健康记录处理任务** (health_record)
   - 队列：health-record-processing
   - 任务：process-order-health-record

3. **随访任务生成** (followup_task)
   - 队列：followup-task-generation
   - 任务：generate-followup-task

4. **随访复查任务** (followup_task)
   - 队列：recheck-followup-task
   - 任务：process-recheck-followup-task

## 工作原理

### 队列任务执行流程

1. **任务添加**：队列任务正常添加到队列中，不受配置影响
2. **执行时检查**：当队列任务开始执行时，会检查配置是否启用
3. **跳过执行**：如果配置已禁用，任务会标记为完成但跳过实际执行
4. **日志记录**：跳过的任务会在日志中明确标记

### 优势

- **任务可见性**：可以在队列管理界面看到所有等待的任务
- **动态控制**：重新启用配置后，队列中的任务可以继续执行
- **灵活管理**：支持临时暂停特定类型的任务处理

## 使用说明

### 1. 禁用特定队列任务

如果需要禁用某个队列任务（例如临时维护），可以通过API将对应配置的 `is_enabled` 设置为 0。任务仍然会被添加到队列，但在执行时会被跳过。

### 2. 批量操作

可以按分类批量启用/禁用相关的队列任务：

```bash
# 禁用所有订单同步相关任务
curl -X PATCH http://localhost:3000/queue-config \
  -H "Content-Type: application/json" \
  -d '{"isEnabled": 0, "category": "order_sync"}'

# 启用所有随访任务
curl -X PATCH http://localhost:3000/queue-config \
  -H "Content-Type: application/json" \
  -d '{"isEnabled": 1, "category": "followup_task"}'
```

### 3. 缓存管理

系统使用内存缓存来提高配置查询性能。当通过API修改配置时，缓存会自动更新。如果直接修改数据库，需要调用刷新缓存接口：

```bash
curl -X POST http://localhost:3000/queue-config/refresh-cache
```

## 注意事项

1. **配置生效时间**：配置修改后立即生效，正在执行的任务不受影响，队列中等待的任务在开始执行时会检查最新配置。
2. **任务添加不受影响**：禁用配置不会阻止任务添加到队列，只会在执行时跳过处理。
3. **缓存机制**：系统使用内存缓存提高性能，修改配置时会自动更新缓存。
4. **默认行为**：如果配置表中不存在某个队列任务的配置，默认为启用状态。
5. **唯一性约束**：同一个队列名称和任务类型的组合在配置表中是唯一的。
6. **日志跟踪**：被跳过的任务会在日志中明确标记为"队列任务已禁用，跳过执行"。

## 相关文件

- `src/queue-config/entities/queue-config.entity.ts` - 数据实体定义
- `src/queue-config/queue-config.service.ts` - 业务逻辑服务
- `src/queue-config/queue-config.controller.ts` - API控制器
- `src/queue-config/dto/queue-config.dto.ts` - 数据传输对象
- `migrations/1737312000000-CreateQueueConfigTable.ts` - 数据库迁移文件

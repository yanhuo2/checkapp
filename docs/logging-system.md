# 日志系统说明

## 概述

本应用使用 Winston 和 winston-daily-rotate-file 实现基于日期的日志轮转系统，有效避免单个日志文件过于庞大的问题。

## 重要提示

**关于 winston-daily-rotate-file 的导入：**
- 必须使用 `require` 导入：`const DailyRotateFile = require("winston-daily-rotate-file");`
- 不能使用 ES6 import 语法，否则会导致运行时错误
- 这是该库的已知限制，官方推荐使用 CommonJS 导入方式

## 日志文件结构

所有日志文件存储在项目根目录的 `logs/` 文件夹中，按照日期和类型进行分类：

```
logs/
├── error-2024-12-18.log          # 错误日志
├── error-2024-12-18.log.gz       # 压缩的历史错误日志
├── warn-2024-12-18.log           # 警告日志
├── combined-2024-12-18.log       # 综合日志（所有级别）
├── application-2024-12-18.log    # 应用日志
├── queue-2024-12-18.log          # 队列相关日志
└── api-2024-12-18.log            # API请求日志
```

## 日志轮转策略

### 1. 按日期轮转
- **日期格式**: YYYY-MM-DD
- **轮转时机**: 每天午夜自动创建新的日志文件
- **文件命名**: `[类型]-%DATE%.log`（例如：`error-2024-12-18.log`）

### 2. 文件大小限制
- **错误日志**: 最大 20MB
- **警告日志**: 最大 20MB
- **综合日志**: 最大 50MB
- **应用日志**: 最大 50MB
- **队列日志**: 最大 20MB
- **API日志**: 最大 20MB

### 3. 自动压缩
- 旧的日志文件会自动压缩为 `.gz` 格式
- 节省磁盘空间，保留更多历史记录

### 4. 保留时间
- **默认保留**: 30 天
- **自动清理**: 超过 30 天的日志文件会被自动删除

## 日志级别

系统支持以下日志级别（从高到低）：

1. **error**: 错误信息，需要立即处理的问题
2. **warn**: 警告信息，潜在问题
3. **info**: 一般信息，正常操作记录
4. **debug**: 调试信息，仅在开发环境显示

## 配置说明

### 环境变量

- `LOG_LEVEL`: 设置日志级别（默认: `info`）
- `NODE_ENV`: 
  - `production`: 生产环境，控制台仅显示 warn 及以上级别
  - 其他: 开发环境，控制台显示 debug 及以上级别

### 日志格式

**文件日志格式**:
```
[2024-12-18 10:30:45] [INFO] [ContextName] 日志消息内容
```

**控制台日志格式**:
```
[10:30:45] info [ContextName] 日志消息内容
```

## 使用示例

### 在服务中使用日志

```typescript
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class YourService {
  private readonly logger = new Logger(YourService.name);

  someMethod() {
    this.logger.log('这是一条普通日志');
    this.logger.debug('这是调试信息');
    this.logger.warn('这是警告信息');
    this.logger.error('这是错误信息', error.stack);
  }
}
```

### 查找特定日期的日志

由于日志文件按日期命名，您可以轻松找到特定日期的日志：

```bash
# 查看 2024-12-18 的错误日志
cat logs/error-2024-12-18.log

# 搜索特定内容
grep "关键字" logs/application-2024-12-18.log

# 查看压缩的历史日志
zcat logs/error-2024-12-17.log.gz | grep "错误关键字"
```

## 优势对比

### 改进前的问题
- ❌ 单个日志文件可达 50-100MB，难以打开和查看
- ❌ 文件名固定，无法快速定位特定日期的日志
- ❌ 手动管理日志清理，容易遗忘
- ❌ 磁盘空间浪费

### 改进后的优势
- ✅ 每天自动创建新文件，单文件大小可控
- ✅ 文件名包含日期，快速定位问题
- ✅ 自动压缩旧日志，节省空间
- ✅ 自动清理超期日志，无需人工干预
- ✅ 支持并发写入，性能优秀

## 维护建议

1. **定期检查日志目录大小**
   ```bash
   du -sh logs/
   ```

2. **调整保留天数**（如需要）
   - 修改 `src/common/logger/logger.config.ts` 中的 `maxFiles` 参数

3. **调整单文件大小限制**（如需要）
   - 修改 `src/common/logger/logger.config.ts` 中的 `maxSize` 参数

4. **监控磁盘空间**
   - 确保有足够空间存储日志
   - 考虑使用日志收集系统（如 ELK Stack）进行集中管理

## 故障排查

### 日志文件未生成
1. 检查 `logs/` 目录是否有写入权限
2. 检查 Winston 配置是否正确加载
3. 查看控制台是否有错误信息

### 日志文件过大
1. 检查是否有大量重复日志
2. 考虑降低日志级别
3. 调整 `maxSize` 参数为更小的值

### 旧日志未被清理
1. 确认 `maxFiles` 参数设置正确
2. 检查文件权限，确保可以删除旧文件
3. 手动清理：`find logs/ -name "*.log.gz" -mtime +30 -delete`

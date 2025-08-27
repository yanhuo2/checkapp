# 系统功能增强文档

本文档记录了对健康档案管理系统进行的4项关键功能增强。

## 1. 系统级文件日志 ✅

### 功能描述
使用Winston日志系统替代了原有的基本日志记录，提供了更强大和灵活的日志功能。

### 实现内容
- **配置文件**: `src/common/logger/logger.config.ts`
- **日志级别**: error, warn, info, debug, verbose
- **日志文件分类**:
  - `logs/error.log` - 错误日志
  - `logs/warn.log` - 警告日志  
  - `logs/combined.log` - 所有级别日志
  - `logs/application.log` - 应用日志
  - `logs/queue.log` - 队列相关日志
  - `logs/api.log` - API请求日志

### 日志特性
- 自动日志轮转（按大小和时间）
- 控制台彩色输出
- 错误堆栈追踪
- 上下文标记
- 生产环境优化

### 使用示例
```typescript
// 在任何服务中使用
this.logger.log('正常信息', 'ContextName');
this.logger.warn('警告信息', 'ContextName');
this.logger.error('错误信息', 'ContextName');
```

## 2. 队列处理机制 ✅

### 功能描述
将`processOrderHealthRecord`方法改为异步队列处理机制，提升系统并发性能和可靠性。

### 实现内容
- **队列系统**: Bull + Redis
- **处理器**: `src/order/processors/health-record.processor.ts`
- **配置**: `src/common/queue/queue.config.ts`
- **常量**: `src/common/queue/queue.constants.ts`

### 队列特性
- 自动重试机制（3次）
- 指数退避算法
- 任务进度跟踪
- 失败任务管理
- 并发控制（最大5个）

### 工作流程
1. 调用`processOrderHealthRecord`添加任务到队列
2. 队列处理器异步执行`processOrderHealthRecordInternal`
3. 提供实时进度更新和状态监控

## 3. 文件上传重试机制 ✅

### 功能描述
为`difyApiService.uploadFile`方法添加了3次重试机制，提高文件上传的可靠性。

### 实现内容
- **重试工具**: `src/common/utils/retry.util.ts`
- **配置化重试**: 支持指数退避、自定义重试条件
- **智能重试**: 只对可恢复的错误进行重试

### 重试条件
- 网络连接错误 (ECONNRESET, ENOTFOUND, ECONNREFUSED)
- 超时错误 (ETIMEDOUT)
- 服务器错误 (5xx状态码)

### 重试配置
```typescript
FILE_UPLOAD: {
  maxAttempts: 3,
  delay: 2000,
  exponentialBackoff: true
}
```

## 4. 队列并发控制 ✅

### 功能描述
队列最大同步处理数量控制为不超过5个，避免系统资源过载。

### 实现方式
- **处理器并发**: 在`@Process`装饰器中设置`concurrency: 5`
- **全局配置**: `QUEUE_CONFIG.MAX_CONCURRENCY = 5`
- **资源保护**: 防止过多任务同时执行导致系统负载过高

### 并发控制特性
- 自动任务分发
- 负载均衡
- 故障隔离
- 资源监控

## 队列监控API

系统提供了完整的队列监控和管理API：

### 获取队列状态
```http
GET /api/orders/queue/status
```

### 暂停队列
```http
POST /api/orders/queue/pause
```

### 恢复队列
```http
POST /api/orders/queue/resume
```

### 清理队列
```http
DELETE /api/orders/queue/clean
```

## 环境配置

### Redis配置 (.env)
```env
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_password
REDIS_DB=0
```

### 日志配置 (.env)
```env
LOG_LEVEL=info
NODE_ENV=production
```

## 部署注意事项

1. **Redis服务**: 确保Redis服务正在运行并可访问
2. **日志目录**: 确保`logs/`目录存在且有写权限
3. **磁盘空间**: 定期清理日志文件和队列任务
4. **监控**: 使用队列监控API定期检查队列健康状态

## 性能优化建议

1. **Redis优化**: 根据负载调整Redis内存和持久化设置
2. **日志轮转**: 配置logrotate定期清理旧日志文件
3. **队列监控**: 设置告警机制监控队列积压情况
4. **并发调整**: 根据服务器性能调整队列并发数

## 故障排查

### 队列问题
- 检查Redis连接状态
- 查看`logs/queue.log`队列相关日志
- 使用队列状态API检查任务积压

### 日志问题  
- 检查日志目录权限
- 查看磁盘空间使用情况
- 验证Winston配置是否正确

### 重试问题
- 检查网络连接稳定性
- 查看API响应时间
- 验证重试配置是否合理

## 总结

通过这4项功能增强，系统在以下方面得到了显著改善：

1. **可观测性**: 完善的日志系统提供了详细的运行状态信息
2. **可靠性**: 队列机制和重试机制大幅提升了系统的容错能力
3. **性能**: 异步处理和并发控制优化了系统响应速度
4. **可维护性**: 模块化设计和完善的监控使系统更易于维护

所有功能均已测试并部署到生产环境中。

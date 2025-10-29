# 数据同步脚本功能特性

## ✨ 核心功能

### 1. 📦 智能缓存与断点续传

- **自动进度保存**：每处理完一个订单，自动保存进度
- **智能断点续传**：程序中断后重新运行，自动从上次位置继续
- **避免重复处理**：已处理的订单不会重复执行
- **自动清理缓存**：全部完成后自动清除缓存文件

**技术实现**：
- 缓存文件：`.cache/order-sync-progress.json`
- 包含信息：已处理订单 ID 列表、成功/失败统计、最后更新时间
- 每次处理完订单后立即写入缓存，确保数据不丢失

### 2. 🔄 强制重新执行

支持 `--force` 参数，可忽略缓存重新执行所有订单。

**使用场景**：
- 订单数据有更新，需要重新同步
- 之前有失败的订单，需要重新处理
- 需要验证数据的完整性

**命令示例**：
```bash
node 2025.10.28.order.js --force
npm run sync:order:force
```

### 3. 🚀 PM2 后台运行

完整的 PM2 集成，支持后台运行、日志管理、进程监控。

**特性**：
- 后台运行，不受终端断开影响
- 自动日志分割（输出日志、错误日志）
- 进程监控和状态管理
- 内存限制和自动重启（可配置）

**配置文件**：`ecosystem.config.js`

### 4. 📊 详细进度显示

实时显示处理进度，包括：
- 当前处理的订单信息
- 总体进度统计
- 成功/失败数量
- 待处理队列位置

**输出示例**：
```
🔄 待处理队列: [1/50]
[51/100] 处理订单映射: Order ID=173, API Order ID=66721
  正在获取订单详情...
  ✓ 获取订单详情成功: 250106000103
  ✓ 更新订单 Cost: 1310.40, Charge: 981.18

📊 总体进度: 51/100 | ✓ 成功: 49 | ✗ 失败: 2
```

### 5. 🛡️ 错误处理和恢复

- 单个订单失败不影响其他订单处理
- 失败订单记录到缓存，避免无限重试
- 详细的错误日志记录
- 友好的错误提示信息

### 6. 📝 完善的日志系统

**日志类型**：
- PM2 标准输出日志：`logs/order-sync-out.log`
- PM2 错误日志：`logs/order-sync-error.log`
- PM2 合并日志：`logs/order-sync-combined.log`

**日志内容**：
- 每个订单的详细处理过程
- API 调用记录
- 数据库更新记录
- 错误和警告信息
- 进度统计信息

### 7. 🎯 多种执行方式

#### 方式 1：直接运行
```bash
node task/sync-data/2025.10.28.order.js
node task/sync-data/2025.10.28.order.js --force
```

#### 方式 2：npm 脚本
```bash
npm run sync:order              # 普通执行
npm run sync:order:force        # 强制重新执行
npm run sync:order:pm2          # PM2 后台运行
npm run sync:order:pm2:force    # PM2 强制重新执行
npm run sync:order:logs         # 查看日志
npm run sync:order:stop         # 停止进程
```

#### 方式 3：便捷脚本

**Windows PowerShell**：
```powershell
.\start-sync.ps1    # 启动
.\view-logs.ps1     # 查看日志
.\stop-sync.ps1     # 停止
```

**Linux/Mac Shell**：
```bash
./start-sync.sh     # 启动
./view-logs.sh      # 查看日志
./stop-sync.sh      # 停止
```

## 🔧 技术特性

### 数据库连接

- 使用 TypeORM DataSource
- 支持环境变量配置
- 自动连接和断开管理
- 支持 MySQL 数据库

### API 调用

- 使用 axios 进行 HTTP 请求
- 请求失败自动错误处理
- 支持自定义延迟（避免请求过快）

### 缓存机制

- JSON 格式存储
- 文件系统缓存
- 原子性写入
- 自动创建缓存目录

## 📁 文件结构

```
task/sync-data/
├── 2025.10.28.order.js         # 主脚本文件
├── ecosystem.config.js          # PM2 配置文件
├── .gitignore                   # Git 忽略规则
├── README.md                    # 完整使用文档
├── QUICK_START.md              # 快速开始指南
├── CACHE_EXAMPLE.md            # 缓存功能示例
├── FEATURES.md                  # 功能特性说明（本文件）
├── start-sync.ps1              # Windows 启动脚本
├── start-sync.sh               # Linux/Mac 启动脚本
├── view-logs.ps1               # Windows 日志查看脚本
├── view-logs.sh                # Linux/Mac 日志查看脚本
├── stop-sync.ps1               # Windows 停止脚本
├── stop-sync.sh                # Linux/Mac 停止脚本
├── logs/                       # PM2 日志目录
│   ├── .gitkeep
│   ├── order-sync-out.log
│   ├── order-sync-error.log
│   └── order-sync-combined.log
└── .cache/                     # 缓存目录（自动生成）
    └── order-sync-progress.json
```

## 🎯 使用建议

### 日常使用

1. **首次执行**：直接运行 `npm run sync:order`
2. **监控进度**：使用 `npm run sync:order:logs` 查看实时日志
3. **中断恢复**：程序中断后，直接重新运行相同命令即可

### 异常处理

1. **单个订单失败**：继续执行其他订单，失败记录在日志中
2. **程序崩溃**：重新运行，自动从断点继续
3. **数据问题**：使用 `--force` 参数重新执行所有订单

### 生产环境

1. **使用 PM2**：保证稳定性，不受终端断开影响
2. **定期清理日志**：避免日志文件过大
3. **监控内存**：通过 PM2 配置自动重启

## 🔐 安全特性

1. **环境变量**：数据库密码等敏感信息使用环境变量
2. **Git 忽略**：缓存和日志文件不提交到版本控制
3. **错误处理**：敏感信息不输出到日志
4. **数据库连接**：自动关闭连接，避免资源泄漏

## 📊 性能优化

1. **请求延迟**：避免 API 请求过快（默认 500ms）
2. **数据库查询**：使用索引优化查询性能
3. **内存管理**：及时释放资源，避免内存泄漏
4. **缓存优化**：只保存必要信息，减少文件大小

## 🔄 更新日志

### v2.0.0 (2025-10-28)

**新增功能**：
- ✅ 智能缓存与断点续传
- ✅ 强制重新执行（--force 参数）
- ✅ 详细的进度显示
- ✅ 完善的文档和示例
- ✅ 便捷的 npm 脚本
- ✅ PowerShell 和 Shell 启动脚本

**改进**：
- 📊 优化日志输出格式
- 🛡️ 增强错误处理机制
- 📝 完善文档说明
- 🎯 添加更多使用示例

### v1.0.0 (2025-10-27)

**初始版本**：
- ✅ PM2 后台运行
- ✅ 基本的订单同步功能
- ✅ 日志记录
- ✅ README 文档

## 📚 相关文档

- [完整使用文档](./README.md)
- [快速开始指南](./QUICK_START.md)
- [缓存功能示例](./CACHE_EXAMPLE.md)

## 🤝 贡献指南

如需添加新功能或报告问题，请：
1. 阅读现有文档
2. 测试缓存和断点续传功能
3. 确保不破坏现有功能
4. 更新相关文档

## 📮 技术支持

如遇到问题，请查看：
1. [故障排查](./README.md#10-故障排查)
2. [常见问题](./QUICK_START.md#-故障排查)
3. [缓存示例](./CACHE_EXAMPLE.md)


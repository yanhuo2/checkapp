# 数据同步脚本使用指南

## 使用 PM2 后台运行

### 1. 安装 PM2（如果还没安装）

```bash
npm install -g pm2
```

### 2. 启动脚本

```bash
# 进入脚本目录
cd task/sync-data

# 使用 PM2 启动脚本
pm2 start ecosystem.config.js
```

### 3. PM2 常用命令

#### 查看运行状态
```bash
pm2 status
pm2 list
```

#### 查看实时日志
```bash
# 查看所有日志
pm2 logs order-sync

# 查看输出日志
pm2 logs order-sync --out

# 查看错误日志
pm2 logs order-sync --err

# 实时跟踪日志（类似 tail -f）
pm2 logs order-sync --lines 100
```

#### 停止和删除
```bash
# 停止脚本
pm2 stop order-sync

# 删除脚本
pm2 delete order-sync

# 停止所有
pm2 stop all

# 删除所有
pm2 delete all
```

#### 重启脚本
```bash
pm2 restart order-sync
```

#### 查看详细信息
```bash
pm2 show order-sync
pm2 describe order-sync
```

#### 查看监控面板
```bash
pm2 monit
```

### 4. 日志文件位置

所有日志都存储在 `./logs/` 目录下：
- `order-sync-out.log` - 标准输出日志
- `order-sync-error.log` - 错误日志
- `order-sync-combined.log` - 合并日志

### 5. 一键脚本

为了方便使用，项目提供了快捷脚本：

#### Windows (PowerShell)
```bash
# 启动脚本
.\start-sync.ps1

# 查看日志
.\view-logs.ps1

# 停止脚本
.\stop-sync.ps1
```

#### Linux/Mac
```bash
# 启动脚本
./start-sync.sh

# 查看日志
./view-logs.sh

# 停止脚本
./stop-sync.sh
```

### 6. 配置说明

PM2 配置文件：`ecosystem.config.js`

主要配置项：
- `name`: 应用名称（order-sync）
- `script`: 要执行的脚本
- `autorestart`: false（脚本执行完不自动重启）
- `max_restarts`: 最大重启次数
- `max_memory_restart`: 内存超限自动重启
- `error_file`: 错误日志路径
- `out_file`: 输出日志路径

### 7. 注意事项

1. **autorestart 设置为 false**：因为这是一次性执行的数据同步脚本，执行完成后不需要自动重启。
2. **日志文件**：PM2 会自动追加日志，定期清理 `logs/` 目录下的日志文件。
3. **多次执行**：如果需要再次执行，先删除旧的进程 `pm2 delete order-sync`，然后重新启动。
4. **数据库连接**：确保数据库配置正确，可以正常连接。
5. **断点续传**：脚本支持断点续传，程序中断后重新运行会自动从上次中断处继续（详见下方缓存功能说明）。

### 8. 示例工作流

```bash
# 1. 启动脚本
pm2 start ecosystem.config.js

# 2. 实时查看日志
pm2 logs order-sync

# 3. 查看运行状态
pm2 status

# 4. 脚本执行完成后，查看日志文件
cat logs/order-sync-out.log

# 5. 清理
pm2 delete order-sync
```

### 9. 开机自启动（可选）

如果需要开机自动启动（不推荐用于数据同步脚本）：

```bash
# 保存当前进程列表
pm2 save

# 生成开机启动脚本
pm2 startup

# 按照提示执行相应命令
```

### 10. 故障排查

#### 脚本无法启动
```bash
# 查看错误日志
pm2 logs order-sync --err

# 查看详细信息
pm2 show order-sync
```

#### 日志看不到输出
- 检查 `console.log` 是否正常
- 查看 `logs/` 目录下的日志文件
- 确认 PM2 配置文件中的日志路径正确

#### 内存占用过高
- 调整 `ecosystem.config.js` 中的 `max_memory_restart` 参数
- 检查脚本是否存在内存泄漏

## 直接运行（不使用 PM2）

如果不想使用 PM2，可以直接运行：

```bash
cd task/sync-data

# 普通执行（支持断点续传，默认并发 10）
node 2025.10.28.order.js

# 强制重新执行所有订单（忽略缓存）
node 2025.10.28.order.js --force

# 指定并发数（建议范围 5-20）
node 2025.10.28.order.js --concurrency=15

# 组合使用：强制执行 + 自定义并发数
node 2025.10.28.order.js --force --concurrency=20
```

### 并发数选择建议

- **5-10**：适合网络较慢或服务器负载较高的情况
- **10-15**（推荐）：平衡速度和稳定性
- **15-20**：适合网络良好且服务器性能充足的情况
- **不建议超过 20**：可能导致服务器压力过大或被限流

---

## 📦 缓存和断点续传功能

脚本内置了智能缓存功能，支持断点续传，避免重复处理已完成的订单。

### 工作原理

1. **自动缓存进度**：每处理完一个订单，自动保存进度到 `.cache/order-sync-progress.json`
2. **自动断点续传**：程序中断后重新运行，会自动从上次中断处继续
3. **自动清理**：所有订单处理完成后，自动清除缓存文件

### 缓存信息

缓存文件包含：
- `processedOrderIds`: 已处理的订单 ID 列表
- `successCount`: 成功处理的订单数量
- `failCount`: 失败的订单数量
- `lastUpdated`: 最后更新时间

### 使用场景

#### 场景 1：程序中断后继续执行

```bash
# 第一次执行（假设处理了 50/100 条后中断）
node 2025.10.28.order.js

# 直接重新运行，会自动从第 51 条开始
node 2025.10.28.order.js
```

输出示例：
```
📦 检测到上次执行缓存:
   ✓ 已处理: 50 条
   ✓ 成功: 48 条
   ✗ 失败: 2 条
   ⏰ 上次更新: 2025-10-28T10:30:00.000Z

🔄 继续未完成的订单...

📊 执行计划:
   📦 总订单数: 100 条
   ✅ 已完成: 50 条
   ⏳ 待处理: 50 条
```

#### 场景 2：强制重新执行所有订单

```bash
# 使用 --force 参数忽略缓存
node 2025.10.28.order.js --force
```

输出示例：
```
🔄 检测到 --force 参数，清除缓存并重新执行所有订单

📊 执行计划:
   📦 总订单数: 100 条
   ✅ 已完成: 0 条
   ⏳ 待处理: 100 条
```

#### 场景 3：所有订单已处理完成

```bash
# 再次运行已完成的任务
node 2025.10.28.order.js
```

输出示例：
```
📦 检测到上次执行缓存:
   ✓ 已处理: 100 条
   ✓ 成功: 98 条
   ✗ 失败: 2 条
   ⏰ 上次更新: 2025-10-28T11:00:00.000Z

✅ 所有订单已处理完成！

💡 如需重新执行，请使用: node task/sync-data/2025.10.28.order.js --force
```

### 使用 PM2 时的缓存功能

使用 PM2 运行时，缓存功能同样有效：

```bash
# 第一次执行
pm2 start ecosystem.config.js

# 程序中断或执行失败后，重新启动会自动继续
pm2 delete order-sync  # 先删除旧进程
pm2 start ecosystem.config.js  # 重新启动，自动从断点继续

# 强制重新执行所有订单
pm2 delete order-sync
pm2 start ecosystem.config.js -- --force
```

### 缓存文件位置

```
task/sync-data/.cache/
  └── order-sync-progress.json   # 进度缓存文件
```

**注意**：`.cache/` 目录已添加到 `.gitignore`，不会提交到版本控制。

### 手动清除缓存

如果需要手动清除缓存：

```bash
# Linux/Mac
rm -rf task/sync-data/.cache

# Windows
rmdir /s task\sync-data\.cache
```

或者使用 `--force` 参数自动清除缓存并重新执行。

### 常见问题

**Q: 缓存会占用多少空间？**  
A: 非常小，通常只有几 KB。缓存文件只保存订单 ID 列表和统计信息。

**Q: 如果中途修改了订单数据怎么办？**  
A: 使用 `--force` 参数重新执行所有订单。

**Q: 失败的订单会重新处理吗？**  
A: 默认不会。失败的订单也会记录到缓存中。如需重新处理，使用 `--force` 参数。

**Q: 缓存会影响性能吗？**  
A: 不会。缓存操作非常轻量，对性能影响可忽略不计。


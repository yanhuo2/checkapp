# 快速开始 - PM2 运行数据同步脚本

## ⚡ 新功能：并发模式（性能提升 10-20 倍）

从 v3.0.0 开始，支持并发执行，大幅提升处理速度！

### 快速使用

```bash
# 默认并发数 10
node 2025.10.28.order.js

# 自定义并发数（推荐 10-15）
node 2025.10.28.order.js --concurrency=15

# 高性能模式（并发 20）
node 2025.10.28.order.js --concurrency=20

# 强制执行 + 自定义并发
node 2025.10.28.order.js --force --concurrency=15
```

### 性能对比

- **优化前**：1000 条订单 ≈ 35 分钟（0.5 条/秒）
- **优化后**：1000 条订单 ≈ 2-4 分钟（4-10 条/秒）
- **提升**：**8-20 倍** 🚀

详见 [PERFORMANCE.md](PERFORMANCE.md) 了解更多。

---

## 🚀 方式一：使用 PowerShell 脚本（推荐 Windows 用户）

### 1. 安装 PM2

```powershell
npm install -g pm2
```

### 2. 启动脚本

```powershell
cd task/sync-data
.\start-sync.ps1
```

### 3. 查看日志

```powershell
.\view-logs.ps1
```

### 4. 停止脚本

```powershell
.\stop-sync.ps1
```

---

## 📦 方式二：使用 npm 命令（推荐）

在项目根目录执行：

```bash
# 直接运行（前台，支持断点续传）
npm run sync:order

# 强制重新执行所有订单（忽略缓存）
npm run sync:order:force

# 使用 PM2 后台运行
npm run sync:order:pm2

# 使用 PM2 后台运行（强制重新执行）
npm run sync:order:pm2:force

# 查看日志
npm run sync:order:logs

# 停止脚本
npm run sync:order:stop
```

---

## 🔧 方式三：直接使用 PM2 命令

```bash
# 进入目录
cd task/sync-data

# 启动（支持断点续传）
pm2 start ecosystem.config.js

# 强制重新执行所有订单
pm2 start ecosystem.config.js -- --force

# 查看状态
pm2 status

# 查看日志
pm2 logs order-sync

# 查看最近 100 行
pm2 logs order-sync --lines 100

# 实时查看日志（Ctrl+C 退出）
pm2 logs order-sync --lines 0

# 停止并删除
pm2 stop order-sync
pm2 delete order-sync
```

---

## 📊 查看执行进度

### 首次执行

```
🆕 首次执行，开始处理所有订单

📊 执行计划:
   📦 总订单数: 100 条
   ✅ 已完成: 0 条
   ⏳ 待处理: 100 条

[1/100] 处理订单映射: Order ID=123, API Order ID=66671
  正在获取订单详情...
  ✓ 获取订单详情成功: 250106000102
  ✓ 更新订单 Cost: 1310.40, Charge: 981.18
  ...

📊 总体进度: 1/100 | ✓ 成功: 1 | ✗ 失败: 0
```

### 断点续传

如果程序中断（例如处理了 50 条后），重新运行会自动继续：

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

🔄 待处理队列: [1/50]
[51/100] 处理订单映射: Order ID=174, API Order ID=66722
  ...
```

### 强制重新执行

使用 `--force` 参数：

```
🔄 检测到 --force 参数，清除缓存并重新执行所有订单
✓ 缓存已清除

📊 执行计划:
   📦 总订单数: 100 条
   ✅ 已完成: 0 条
   ⏳ 待处理: 100 条
```

---

## 📝 日志文件位置

```
task/sync-data/
  ├── logs/                          # PM2 日志
  │   ├── order-sync-out.log         # 标准输出日志
  │   ├── order-sync-error.log       # 错误日志
  │   └── order-sync-combined.log    # 合并日志
  └── .cache/                        # 缓存文件（自动生成）
      └── order-sync-progress.json   # 进度缓存
```

---

## 💡 缓存功能说明

### 自动断点续传

- ✅ **自动保存进度**：每处理完一个订单，自动保存
- ✅ **自动恢复**：程序中断后重新运行，自动从上次位置继续
- ✅ **避免重复**：已处理的订单不会重复执行
- ✅ **智能清理**：全部完成后自动清除缓存

### 何时需要使用 --force

- 需要重新处理所有订单
- 订单数据有更新，需要重新同步
- 想忽略之前的执行记录

### 使用示例

```bash
# 正常执行（支持断点续传）
npm run sync:order

# 程序中断后，直接重新运行（自动继续）
npm run sync:order

# 需要重新执行所有订单
npm run sync:order:force
```

---

## ⚠️ 注意事项

1. **脚本执行完会自动停止**：这是一次性执行的脚本，不会自动重启
2. **重复执行**：如需再次执行，先 `pm2 delete order-sync`，然后重新启动
3. **数据库配置**：确保 `.env` 文件中的数据库配置正确
4. **网络连接**：确保能访问外部接口 API
5. **缓存文件**：`.cache/` 目录已添加到 `.gitignore`，不会提交到版本控制

---

## 🛠️ 故障排查

### 问题：PM2 未安装

```bash
npm install -g pm2
```

### 问题：脚本已在运行

```bash
pm2 delete order-sync
# 然后重新启动
```

### 问题：看不到日志输出

```bash
# 检查日志文件
cat logs/order-sync-out.log

# 或使用 PM2 查看
pm2 logs order-sync --lines 100
```

### 问题：脚本报错

```bash
# 查看错误日志
pm2 logs order-sync --err

# 或查看错误日志文件
cat logs/order-sync-error.log
```

### 问题：想重新处理失败的订单

```bash
# 使用 --force 重新执行所有订单
npm run sync:order:force
```

### 问题：想清除缓存

```bash
# 方式 1：使用 --force 参数（推荐）
npm run sync:order:force

# 方式 2：手动删除缓存目录
rm -rf task/sync-data/.cache  # Linux/Mac
rmdir /s task\sync-data\.cache  # Windows
```

---

## 📚 更多帮助

- 完整文档：[README.md](./README.md)
- 缓存功能详解：查看 README.md 中的"缓存和断点续传功能"章节

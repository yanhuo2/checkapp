# 更新日志

记录数据同步脚本的所有重要更新和变更。

---

## [2.0.0] - 2025-10-28

### 🎉 重大更新：缓存和断点续传功能

#### 新增功能

##### 1. 智能缓存系统
- ✅ 自动保存处理进度到 `.cache/order-sync-progress.json`
- ✅ 每处理完一个订单立即写入缓存
- ✅ 记录已处理的订单 ID、成功数、失败数、最后更新时间
- ✅ 全部完成后自动清除缓存文件

##### 2. 断点续传功能
- ✅ 程序中断后重新运行，自动从上次位置继续
- ✅ 自动过滤已处理的订单，只处理待处理订单
- ✅ 智能显示断点续传信息和进度统计
- ✅ 避免重复处理，提高执行效率

##### 3. 强制重新执行
- ✅ 支持 `--force` 参数忽略缓存
- ✅ 自动清除缓存并重新执行所有订单
- ✅ 适用于数据更新或需要重新验证的场景

##### 4. 增强的进度显示
- ✅ 显示待处理队列位置
- ✅ 显示总体进度和待处理进度
- ✅ 显示缓存恢复信息
- ✅ 更清晰的执行计划展示

##### 5. 新增便捷脚本
- ✅ `npm run sync:order:force` - 强制重新执行
- ✅ `npm run sync:order:pm2:force` - PM2 强制执行
- ✅ 其他 npm 脚本保持不变

##### 6. 完善的文档
- ✅ [QUICK_START.md](./QUICK_START.md) - 快速开始指南（已更新）
- ✅ [CACHE_EXAMPLE.md](./CACHE_EXAMPLE.md) - 缓存功能详细示例（新增）
- ✅ [FEATURES.md](./FEATURES.md) - 功能特性说明（新增）
- ✅ [CHANGELOG.md](./CHANGELOG.md) - 更新日志（本文件）
- ✅ [README.md](./README.md) - 完整使用文档（已更新）

#### 改进优化

##### 代码改进
- 📊 优化日志输出格式，更清晰易读
- 🛡️ 增强错误处理，失败也记录到缓存
- 🔧 重构主函数，支持缓存逻辑
- 📝 添加详细的函数注释和参数说明

##### 用户体验
- 💡 更友好的提示信息
- 📊 更详细的进度统计
- 🎯 更清晰的使用指引
- ⚡ 更快的断点恢复

##### 文件管理
- 📁 添加 `.cache/` 到 `.gitignore`
- 🗂️ 自动创建缓存目录
- 🧹 执行完成后自动清理缓存

#### 技术变更

##### 新增依赖
- 无新增外部依赖（仅使用 Node.js 内置 `fs` 模块）

##### 新增文件
```
.cache/                         # 缓存目录（自动生成）
  └── order-sync-progress.json  # 进度缓存文件
CACHE_EXAMPLE.md                # 缓存示例文档
FEATURES.md                     # 功能特性说明
CHANGELOG.md                    # 更新日志（本文件）
```

##### 修改文件
```
2025.10.28.order.js             # 主脚本（添加缓存功能）
.gitignore                      # 添加 .cache/ 忽略规则
README.md                       # 更新文档
QUICK_START.md                  # 更新快速指南
package.json                    # 添加新的 npm 脚本
```

#### 使用示例

##### 基本使用（支持断点续传）
```bash
npm run sync:order
```

##### 强制重新执行所有订单
```bash
npm run sync:order:force
```

##### PM2 后台运行（支持断点续传）
```bash
npm run sync:order:pm2
```

##### PM2 强制重新执行
```bash
npm run sync:order:pm2:force
```

#### 升级说明

**从 v1.0.0 升级到 v2.0.0**：

1. **无需额外安装**：缓存功能使用 Node.js 内置模块，无需安装新依赖
2. **向后兼容**：原有命令完全兼容，新增了缓存功能
3. **自动迁移**：首次运行会自动创建缓存目录
4. **平滑升级**：可直接使用新版本，无需修改现有流程

**升级步骤**：
```bash
# 1. 拉取最新代码
git pull

# 2. 直接运行（会自动创建缓存目录）
npm run sync:order

# 或使用 PM2
npm run sync:order:pm2
```

#### 注意事项

1. **缓存文件位置**：`.cache/order-sync-progress.json`
2. **Git 忽略**：`.cache/` 已添加到 `.gitignore`，不会提交到版本控制
3. **自动清理**：所有订单处理完成后，缓存会自动清除
4. **手动清理**：可使用 `--force` 参数或手动删除 `.cache/` 目录

#### 破坏性变更

**无破坏性变更**：此版本完全向后兼容，所有原有功能保持不变。

---

## [1.0.0] - 2025-10-27

### 初始版本

#### 核心功能

##### 1. PM2 后台运行
- ✅ 完整的 PM2 配置文件 `ecosystem.config.js`
- ✅ 自动日志管理（输出日志、错误日志）
- ✅ 进程监控和状态管理
- ✅ 内存限制和自动重启

##### 2. 订单数据同步
- ✅ 从 `Order_Hash_Mapping` 表读取订单映射
- ✅ 调用外部 API 获取订单详情
- ✅ 更新订单的 Cost 和 Charge 字段
- ✅ 更新 Summary 的 isCritical 字段

##### 3. 日志系统
- ✅ 标准输出日志：`logs/order-sync-out.log`
- ✅ 错误日志：`logs/order-sync-error.log`
- ✅ 合并日志：`logs/order-sync-combined.log`
- ✅ 实时日志输出

##### 4. 便捷脚本
- ✅ Windows PowerShell 脚本（start、view、stop）
- ✅ Linux/Mac Shell 脚本（start、view、stop）
- ✅ npm 脚本支持

##### 5. 完善的文档
- ✅ README.md - 完整使用文档
- ✅ QUICK_START.md - 快速开始指南

#### 技术栈
- Node.js
- TypeORM
- Axios
- PM2
- MySQL

#### 文件结构
```
task/sync-data/
├── 2025.10.28.order.js         # 主脚本文件
├── ecosystem.config.js          # PM2 配置文件
├── .gitignore                   # Git 忽略规则
├── README.md                    # 完整使用文档
├── QUICK_START.md              # 快速开始指南
├── start-sync.ps1              # Windows 启动脚本
├── start-sync.sh               # Linux/Mac 启动脚本
├── view-logs.ps1               # Windows 日志查看脚本
├── view-logs.sh                # Linux/Mac 日志查看脚本
├── stop-sync.ps1               # Windows 停止脚本
├── stop-sync.sh                # Linux/Mac 停止脚本
└── logs/                       # PM2 日志目录
    └── .gitkeep
```

---

## 版本说明

本项目遵循[语义化版本](https://semver.org/lang/zh-CN/)规范：

- **主版本号（MAJOR）**：不兼容的 API 修改
- **次版本号（MINOR）**：向后兼容的功能性新增
- **修订号（PATCH）**：向后兼容的问题修正

---

## 贡献指南

如需贡献代码或报告问题，请：

1. Fork 本项目
2. 创建特性分支（`git checkout -b feature/AmazingFeature`）
3. 提交更改（`git commit -m 'Add some AmazingFeature'`）
4. 推送到分支（`git push origin feature/AmazingFeature`）
5. 开启 Pull Request

---

## 许可证

本项目采用 MIT 许可证。


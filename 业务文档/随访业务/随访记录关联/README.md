# 随访记录 SessionId 关联功能

## 📋 功能简介

解决录音ID生成延迟问题，通过 sessionId 建立随访记录与录音记录的关联。

## 🎯 核心功能

1. **通话结束保存**：挂断电话后自动保存 sessionId 到 localStorage
2. **智能检查**：提交随访记录时检查是否有待提交的通话记录
3. **跨客户提示**：切换客户时提示未提交的随访记录
4. **灵活处理**：提供三种选择（取消、不保存、去提交）

## 📂 文档目录

| 文档名称 | 用途 | 适合人员 |
|---------|------|---------|
| [随访记录SessionId关联功能实现文档.md](./随访记录SessionId关联功能实现文档.md) | 详细技术实现文档 | 开发人员 |
| [快速测试指南.md](./快速测试指南.md) | 5分钟快速测试流程 | 测试人员 |
| [代码变更摘要.md](./代码变更摘要.md) | 代码变更清单 | Code Review |
| [随访记录SessionId关联功能-实现总结.md](./随访记录SessionId关联功能-实现总结.md) | 实现状态总结 | 项目管理 |
| [随访记录SessionId关联功能实现文档-数据库迁移.sql](./随访记录SessionId关联功能实现文档-数据库迁移.sql) | 数据库迁移SQL | DBA/开发 |

## 🚀 快速开始

### 1. 重启服务
```bash
cd /Applications/work/Hygian/检后管理与原型/check-in-app
npm run start:dev
```

### 2. 开始测试
参考：[快速测试指南.md](./快速测试指南.md)

## ✅ 实现状态

- ✅ 数据库迁移完成
- ✅ 前端代码完成
- ✅ 后端代码完成
- ✅ 文档编写完成
- ⏳ 功能测试待执行

## 📊 技术架构

```
前端 (followup-panel-operations.js)
  ├─ handleCallEnded        → 保存 sessionId 到 localStorage
  ├─ submitInlineRecord     → 检查并提交 sessionId
  └─ showPendingCallConfirm → 确认对话框

后端 (NestJS)
  ├─ FollowupRecord Entity  → 新增 sessionId 字段
  ├─ CreateDto / UpdateDto  → 支持 session_id 字段
  └─ Service                → create/update 方法处理 sessionId

数据库 (MySQL)
  └─ Followup_Record        → session_id VARCHAR(128) + 索引
      └─ 关联 Tel_Record.session_id
```

## 🎯 关键流程

```
拨打电话 → 挂断 → 保存到 localStorage
                    ↓
               填写随访记录
                    ↓
            点击"保存记录"
                    ↓
              检查 localStorage
              ├─ 客户匹配 → 保存 sessionId → 提交 → 清空
              └─ 客户不匹配 → 弹窗选择
                  ├─ 取消 → 中断
                  ├─ 不保存 → 清空 → 继续
                  └─ 去提交 → 新标签页
```

## 🧪 快速测试

```bash
# 1. 验证数据库
mysql -h 210.12.11.251 -P 58033 -u root -p'G3nt00567@' check_in_app_beta_b \
  -e "SHOW COLUMNS FROM Followup_Record WHERE Field = 'session_id';"

# 2. 浏览器测试
# - 访问客户工作台
# - 拨打电话并挂断
# - 控制台执行：localStorage.getItem('pendingFollowupCall')
# - 提交随访记录
# - 验证数据库 session_id 有值
```

## ⚠️ 重要提示

1. **必须重启后端服务**（实体类变更）
2. **不要写死URL**（使用动态拼接）
3. **只在提交时检查**（不监听URL变化）
4. **字段可空**（不影响现有功能）

## 📞 支持

遇到问题请查看：
- [快速测试指南.md](./快速测试指南.md) 的"常见问题排查"章节
- [实现文档](./随访记录SessionId关联功能实现文档.md) 的"注意事项"章节

---

**版本**：v1.0  
**日期**：2025-10-23  
**状态**：✅ 实现完成，待测试


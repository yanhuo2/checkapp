# 随访任务规则引擎 - 项目总览

## 📋 项目信息

- **项目名称**：随访任务规则引擎
- **版本**：v1.0
- **开发状态**：核心功能已完成，可投入使用
- **最后更新**：2025-11-18

---

## 🎯 项目目标

将现有的硬编码随访任务生成逻辑改造为灵活可配置的规则引擎系统，支持：

- ✅ 可视化规则配置
- ✅ JavaScript脚本编写
- ✅ 多种触发方式（订单同步、定时任务）
- ✅ 灵活的去重策略
- ✅ 完整的执行日志
- ✅ 规则版本管理

---

## 📁 文档结构

```
docs/动态随访任务生成/
├── README.md                    # 项目总览（本文档）
├── 灵活规则引擎设计方案.md      # 总体设计方案
├── 开发步骤文档.md              # 详细开发步骤
├── phase-1.md                   # Phase 1 开发总结
├── phase-2.md                   # Phase 2 开发总结
├── phase-3.md                   # Phase 3 开发总结
├── 快速开始.md                  # 快速开始指南
├── 测试指南.md                  # API测试指南
├── 定时任务使用指南.md          # 定时任务使用指南
├── 前端使用指南.md              # 前端配置界面使用指南
├── API接口文档.md               # API接口设计
├── 脚本编写指南.md              # JavaScript脚本编写指南
├── 规则配置示例.md              # 规则配置示例
├── 项目完成总结.md              # 项目完成总结
└── migrations/
    └── 001-create-rule-table.sql  # 数据库迁移脚本
```

---

## 🚀 当前进度

### Phase 1：核心引擎开发 ✅

**时间**：Week 1-2  
**状态**：✅ 已完成

**完成内容**：
- ✅ 数据库表设计和迁移脚本
- ✅ TypeORM实体类（3个）
- ✅ 基础Module和Service
- ✅ 脚本执行器（ScriptExecutorService）
- ✅ 数据加载器（DataLoaderService）
- ✅ 去重检查服务（DeduplicationService）

**代码统计**：
- 文件数：9个
- 代码行数：约1,020行
- 数据库表：3个

### Phase 2：规则执行引擎 ✅

**时间**：Week 3  
**状态**：✅ 已完成

**完成内容**：
- ✅ 规则执行引擎（RuleExecutorService）
- ✅ 完整的规则执行流程
- ✅ 自动任务生成
- ✅ 执行日志记录
- ✅ 规则统计功能

**代码统计**：
- 新增文件：1个
- 新增代码：约350行
- 累计代码：约1,370行

### Phase 3：订单同步集成与API ✅

**时间**：Week 4  
**状态**：✅ 已完成

**完成内容**：
- ✅ 订单同步集成（双模式运行）
- ✅ API控制器（10个接口）
- ✅ 规则测试功能
- ✅ 执行监控与统计

**代码统计**：
- 新增文件：2个（Controller + Phase文档）
- 新增代码：约570行
- 累计代码：约1,940行

### Phase 4：定时任务调度 ✅

**时间**：Week 5  
**状态**：✅ 已完成

**完成内容**：
- ✅ 定时任务调度器（ScheduledTaskProcessor）
- ✅ Cron表达式配置
- ✅ SCHEDULED类型规则执行
- ✅ 定时任务使用文档

**代码统计**：
- 新增文件：2个（Processor + 使用指南）
- 新增代码：约230行
- 累计代码：约2,170行

### Phase 5：前端界面与部署 ⏸️

**时间**：Week 6-8  
**状态**：⏸️ 可选功能

**计划内容**：
- ⏸️ 前端管理界面
- ⏸️ Monaco Editor集成
- ⏸️ 数据迁移工具
- ⏸️ 灰度发布

---

## 🏗️ 架构概览

### 核心服务

```
FollowupTaskRuleModule
├── RuleConfigService          # 规则配置管理
├── RuleExecutorService        # 规则执行引擎 ⭐
│   ├── ScriptExecutorService  # 脚本执行器
│   ├── DataLoaderService      # 数据加载器
│   └── DeduplicationService   # 去重检查
├── RuleExecutionLog          # 执行日志实体
├── RuleVersion               # 版本管理实体
└── FollowupTaskRule          # 规则配置实体
```

### 执行流程

```
订单同步触发
    ↓
RuleExecutorService.executeForOrderSync()
    ↓
加载启用规则（按优先级排序）
    ↓
遍历每条规则：
    ├── DataLoaderService.loadForOrderSync()     # 加载数据
    ├── DeduplicationService.shouldGenerateTask() # 去重检查
    ├── ScriptExecutorService.execute()          # 执行脚本
    └── 生成随访任务
    ↓
记录执行日志
    ↓
返回执行结果
```

---

## 📊 数据库设计

### 核心表

1. **Followup_Task_Rule** - 规则配置表
   - 存储规则的所有配置信息
   - 支持JSON格式的数据源配置和脚本
   - 包含触发类型、优先级、去重策略等

2. **Followup_Task_Rule_Execution_Log** - 执行日志表
   - 记录每次规则执行的详细信息
   - 包含执行状态、匹配结果、生成任务数等
   - 支持问题排查和统计分析

3. **Followup_Task_Rule_Version** - 版本历史表
   - 记录规则的所有历史版本
   - 支持版本回滚
   - 包含变更说明

---

## 🔧 核心功能

### 1. 脚本执行器（ScriptExecutorService）

**功能**：在VM2沙箱中安全执行JavaScript脚本

**特性**：
- ✅ 沙箱隔离
- ✅ 超时控制
- ✅ 内存限制
- ✅ 工具函数库（日期、数据处理、字符串）
- ✅ 返回值验证

### 2. 数据加载器（DataLoaderService）

**功能**：根据配置动态加载所需数据

**特性**：
- ✅ 支持订单同步触发
- ✅ 支持定时任务触发
- ✅ 支持JOIN关联查询
- ✅ 支持聚合查询
- ✅ 支持自定义SQL

### 3. 去重检查（DeduplicationService）

**功能**：防止重复生成任务

**策略**：
- ✅ NONE - 不检查
- ✅ CHECK_TODAY - 检查当天相同类型
- ✅ CHECK_TODAY_SAME_TYPE - 检查当天相同类型（仅pending）
- ✅ CHECK_TODAY_ANY_TYPE - 检查当天任意指定类型

### 4. 规则执行引擎（RuleExecutorService）

**功能**：协调所有服务，执行完整的规则流程

**特性**：
- ✅ 规则优先级排序
- ✅ 匹配后停止策略
- ✅ 自动任务生成
- ✅ 执行日志记录
- ✅ 规则统计分析
- ✅ 错误隔离处理

---

## 📝 使用示例

### 规则配置示例

```json
{
  "task_dict_id": 1,
  "description": "重大阳性检后随访",
  "trigger_type": "ORDER_SYNC",
  "priority": 10,
  "stop_on_match": true,
  "enabled": true,
  "deduplication_strategy": "CHECK_TODAY_ANY_TYPE",
  "check_task_codes": ["after_check_critical", "after_check_vip"],
  "data_source_config": {
    "baseEntity": "Order",
    "relations": [
      {
        "entity": "Summary",
        "alias": "s",
        "joinType": "INNER"
      }
    ]
  },
  "script": "const { order, summaries } = context;\nconst critical = summaries.filter(s => s.isCritical === 1);\nif (critical.length > 0) {\n  return {\n    matched: true,\n    tasks: [{\n      priority: 'high',\n      notes: `发现${critical.length}个重大阳性`\n    }]\n  };\n}\nreturn { matched: false, tasks: [] };"
}
```

### 脚本编写示例

```javascript
const { order, summaries, customer } = context;

// 检查是否有重大阳性
const criticalSummaries = summaries.filter(s => s.isCritical === 1);

if (criticalSummaries.length > 0) {
  const diagnosisNames = criticalSummaries
    .map(s => s.diagnosisName)
    .join('、');
  
  return {
    matched: true,
    tasks: [{
      taskTypeCode: 'after_check_critical',
      priority: 'high',
      notes: `重大阳性发现：${diagnosisNames}`,
      metadata: {
        summaryIds: criticalSummaries.map(s => s.ID),
        criticalCount: criticalSummaries.length
      }
    }]
  };
}

return { matched: false, tasks: [] };
```

---

## 🔍 待办事项

### 紧急

1. **安装VM2依赖**
   ```bash
   npm install vm2
   ```

2. **修复实体导入路径**
   - DataLoaderService中的实体路径已修复
   - 需要验证其他服务

### 重要

1. **订单同步集成**
   - 在OrderSyncService中调用RuleExecutorService
   - 处理执行结果
   - 添加错误处理

2. **API控制器**
   - 规则CRUD接口
   - 规则测试接口
   - 执行日志查询
   - 规则统计接口

3. **单元测试**
   - ScriptExecutorService测试
   - DataLoaderService测试
   - DeduplicationService测试
   - RuleExecutorService测试

### 一般

1. **定时任务调度**
   - 实现SCHEDULED类型规则执行
   - 集成Cron调度
   - 批量执行优化

2. **性能优化**
   - 数据加载优化
   - 批量操作优化
   - 缓存机制

3. **监控告警**
   - 执行性能监控
   - 错误告警
   - 统计报表

---

## 文档导航

### 快速开始 
- [快速开始指南](./快速开始.md) - 5分钟快速上手
- [测试指南](./测试指南.md) - 完整测试场景和方法

### 设计文档
- [灵活规则引擎设计方案](./灵活规则引擎设计方案.md) - 总体架构设计
- [API接口文档](./API接口文档.md) - RESTful API详细说明

### 开发文档
- [开发步骤文档](./开发步骤文档.md) - 详细开发计划和进度
- [Phase 1 总结](./phase-1.md) - 核心引擎开发
- [Phase 2 总结](./phase-2.md) - 规则执行引擎
- [Phase 3 总结](./phase-3.md) - 集成与API开发
- [项目完成总结](./项目完成总结.md) - 完整项目总结

### 使用文档
- [脚本编写指南](./脚本编写指南.md) - JavaScript脚本编写详解
- [规则配置示例](./规则配置示例.md) - 各种业务场景示例
- [定时任务使用指南](./定时任务使用指南.md) - SCHEDULED类型规则使用

---

## 贡献指南

### 开发流程

1. **创建功能分支**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **编写代码**
   - 遵循TypeScript编码规范
   - 添加必要的注释
   - 编写单元测试

3. **更新文档**
   - 更新开发步骤文档
   - 创建/更新Phase总结
   - 更新API文档（如有）

4. **提交代码**
   ```bash
   git add .
   git commit -m "feat: 添加xxx功能"
   git push origin feature/your-feature-name
   ```

### 代码规范

- 使用TypeScript严格模式
- 实体字段使用下划线命名（与数据库一致）
- 接口和返回值使用驼峰命名
- 添加详细的JSDoc注释
- 每个服务都要有单元测试

---

## 📞 联系方式

如有问题，请联系开发团队或在项目中创建Issue。

---

**最后更新**：2025-11-18  
**文档版本**：v1.0

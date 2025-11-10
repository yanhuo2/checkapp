# AI智能体配置功能实现文档

## 概述

本文档说明了AI智能体配置管理功能的实现，该功能允许用户管理AI智能体配置及其必选字段，并在创建外呼任务时进行字段校验。

## 功能特性

### 1. 智能体配置管理

- **配置信息**
  - 智能体ID：用户填写的AI智能体标识
  - 配置名称：便于识别的配置名称
  - 配置描述：可选的详细描述
  - 必选字段列表：可选，可包含多个字段名
  - 启用状态：控制配置是否可用

- **CRUD操作**
  - 创建配置
  - 查询配置列表（支持分页和筛选）
  - 更新配置
  - 删除配置

### 2. 外呼任务集成

- **智能体选择**
  - 从下拉列表选择已配置的智能体
  - 或手动输入智能体ID
  - 选择配置后自动填充智能体ID

- **必选字段校验**
  - 创建任务前校验数据表格是否包含所有必选字段
  - 如果缺少必选字段，显示错误提示并阻止任务创建
  - 列出缺少的具体字段名

## 技术实现

### 后端实现

#### 1. 数据库表结构

```sql
CREATE TABLE `Ai_Agent_Configs` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `aiAgentId` varchar(100) NOT NULL COMMENT 'AI智能体ID',
  `name` varchar(200) NOT NULL COMMENT '配置名称',
  `description` text COMMENT '配置描述',
  `requiredFields` text COMMENT '必选字段列表，以逗号分隔',
  `isActive` tinyint(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_aiAgentId` (`aiAgentId`),
  KEY `idx_isActive` (`isActive`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**字段说明：**
- `requiredFields`: 使用 `simple-array` 类型存储，数据库中以逗号分隔
- `isActive`: 布尔类型，默认为 `true`

#### 2. 模块结构

```
src/ai-agent-config/
├── dto/
│   ├── create-ai-agent-config.dto.ts    # 创建DTO
│   ├── update-ai-agent-config.dto.ts    # 更新DTO
│   ├── query-ai-agent-config.dto.ts     # 查询DTO
│   └── index.ts
├── entities/
│   └── ai-agent-config.entity.ts        # 实体定义
├── ai-agent-config.controller.ts        # 控制器
├── ai-agent-config.service.ts           # 服务层
└── ai-agent-config.module.ts            # 模块定义
```

#### 3. API接口

**管理页面**
- `GET /ai-agent-config` - 渲染管理页面

**API接口**
- `POST /ai-agent-config/api` - 创建配置
- `GET /ai-agent-config/api` - 查询配置列表（支持分页）
- `GET /ai-agent-config/api/active` - 获取所有启用的配置
- `GET /ai-agent-config/api/:id` - 根据ID查询配置
- `PUT /ai-agent-config/api/:id` - 更新配置
- `DELETE /ai-agent-config/api/:id` - 删除配置

#### 4. 数据验证

使用 `class-validator` 进行数据验证：
- `aiAgentId`: 必填，字符串，最大100字符
- `name`: 必填，字符串，最大200字符
- `description`: 可选，字符串
- `requiredFields`: 可选，字符串数组
- `isActive`: 可选，布尔值

### 前端实现

#### 1. 管理页面 (`ai-agent-configs.ejs`)

**功能特性：**
- 配置列表展示（卡片式布局）
- 搜索和筛选（名称、智能体ID、状态）
- 分页导航
- 创建/编辑配置
- 删除配置
- 标签式必选字段输入

**标签输入组件：**
- 输入字段名后按回车添加
- 点击 × 删除标签
- 支持多个字段

#### 2. 外呼任务页面集成

**修改点：**
1. 添加智能体配置下拉选择框
2. 保留手动输入智能体ID的选项
3. 选择配置后自动填充智能体ID
4. 创建任务前进行必选字段校验

**字段校验流程：**
```javascript
// 1. 检查是否选择了智能体配置
if (this.selectedAiAgentConfig && this.selectedAiAgentConfig.requiredFields) {
  // 2. 获取当前表格的列名
  const currentColumns = this.columns.map(col => col.name);
  
  // 3. 检查必选字段是否都存在
  const missingFields = requiredFields.filter(
    field => !currentColumns.includes(field)
  );
  
  // 4. 如果有缺失字段，阻止创建并提示
  if (missingFields.length > 0) {
    showError(`数据表格缺少以下必选字段: ${missingFields.join(', ')}`);
    return;
  }
}
```

## 使用流程

### 1. 配置智能体

1. 访问 `/ai-agent-config` 页面
2. 点击"添加配置"按钮
3. 填写配置信息：
   - 智能体ID（必填）
   - 配置名称（必填）
   - 配置描述（可选）
   - 必选字段列表（可选）
     - 输入字段名，按回车添加
     - 例如：姓名、性别、年龄等
4. 选择是否启用
5. 保存配置

### 2. 创建外呼任务

1. 访问 `/auto-callout-tasks` 页面
2. 导入或添加数据
3. 点击"创建外呼任务"
4. 在配置对话框中：
   - 从下拉列表选择智能体配置
   - 或手动输入智能体ID
5. 配置其他参数
6. 点击"创建外呼任务"
7. 系统自动校验必选字段：
   - 如果通过，创建任务
   - 如果失败，显示缺少的字段

## 数据库迁移

### 方式1：使用TypeORM迁移

```bash
# 运行迁移
npm run migration:run
```

### 方式2：直接执行SQL

```bash
mysql -u root -p check_in_app < migrations/create-ai-agent-config-table.sql
```

## 注意事项

1. **唯一性约束**
   - 智能体ID不能重复
   - 创建/更新时会自动检查

2. **必选字段校验**
   - 只有选择了智能体配置且配置了必选字段时才会校验
   - 手动输入智能体ID不会触发校验
   - 字段名需要完全匹配（区分大小写）

3. **数据存储**
   - 必选字段以逗号分隔存储在数据库中
   - TypeORM的 `simple-array` 类型自动处理转换

4. **权限控制**
   - 建议添加权限控制，限制配置管理权限

## 扩展建议

1. **字段模板**
   - 预定义常用字段组合
   - 快速应用模板

2. **字段验证规则**
   - 为必选字段添加格式验证
   - 例如：手机号格式、邮箱格式等

3. **配置版本管理**
   - 记录配置变更历史
   - 支持配置回滚

4. **批量操作**
   - 批量启用/禁用配置
   - 批量删除配置

5. **数据统计**
   - 统计每个配置的使用次数
   - 分析常用字段

## 相关文件

### 后端文件
- `src/ai-agent-config/` - 模块目录
- `src/app.module.ts` - 注册模块
- `migrations/1736400000000-CreateAiAgentConfigTable.ts` - TypeORM迁移
- `migrations/create-ai-agent-config-table.sql` - SQL脚本

### 前端文件
- `views/ai-agent-configs.ejs` - 配置管理页面
- `views/auto-callout-tasks.ejs` - 外呼任务页面（已修改）

## 测试建议

### 单元测试
- Service层的CRUD操作
- 字段校验逻辑
- 数据验证规则

### 集成测试
- API接口测试
- 数据库操作测试

### E2E测试
- 配置管理流程
- 外呼任务创建流程
- 字段校验场景

## 更新日志

- 2025-01-09: 初始版本实现
  - 创建AI智能体配置管理功能
  - 集成到外呼任务创建流程
  - 实现必选字段校验


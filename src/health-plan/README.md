# 健康管理方案模块

## 概述

健康管理方案模块是检后管理系统的核心功能模块，负责为客户生成个性化的健康管理方案。该模块集成了AI技术，能够根据客户的健康记录数据，自动生成专业的健康管理建议。

## 功能特性

- **多种方案类型支持**：心血管、肿瘤、代谢、骨肌、更年期等专业健康管理方案
- **AI智能生成**：基于Dify平台，利用大语言模型生成个性化健康管理方案
- **灵活配置选项**：支持诊断分析、生活方式建议、随访计划等模块的灵活组合
- **版本管理**：支持方案版本控制和历史记录追踪
- **状态管理**：草稿、待审核、已批准、已拒绝等完整的状态流转

## 技术架构

### 后端架构
- **框架**：NestJS + TypeORM
- **数据库**：MySQL/PostgreSQL
- **AI服务**：Dify平台集成
- **API设计**：RESTful API

### 前端集成
- **JavaScript模块**：`customer-health.js`
- **API调用**：统一的健康管理方案生成接口
- **用户体验**：实时生成进度显示和结果展示

## 核心组件

### 1. 实体 (Entity)
- `HealthPlan`：健康管理方案主实体
- 支持多种方案类型和状态管理
- 包含版本控制和审计字段

### 2. 服务层 (Service)
- `HealthPlanService`：业务逻辑服务
- `HealthPlanDifyService`：AI生成服务
- 完整的CRUD操作支持

### 3. 控制器 (Controller)
- `HealthPlanController`：REST API接口
- 支持所有标准操作和AI生成功能

### 4. 数据传输对象 (DTO)
- `CreateHealthPlanDto`：创建方案的数据验证
- `AiGenerationDto`：AI生成参数验证

## API接口

### 基础CRUD接口

#### 创建健康管理方案
```http
POST /api/health-plan
Content-Type: application/json

{
  "customerId": 1,
  "type": "cardiovascular",
  "title": "心血管健康管理方案",
  "content": "方案内容",
  "createdBy": "医生姓名",
  "updatedBy": "医生姓名"
}
```

#### 获取所有方案
```http
GET /api/health-plan
```

#### 根据ID获取方案
```http
GET /api/health-plan/:id
```

#### 根据客户ID获取方案
```http
GET /api/health-plan/customer/:customerId
```

#### 根据客户ID和类型获取方案
```http
GET /api/health-plan/customer/:customerId/type/:type
```

#### 获取客户最新方案
```http
GET /api/health-plan/customer/:customerId/latest
```

#### 更新方案
```http
PUT /api/health-plan/:id
Content-Type: application/json

{
  "title": "更新后的标题",
  "content": "更新后的内容"
}
```

#### 删除方案
```http
DELETE /api/health-plan/:id
```

### AI生成接口

#### 生成健康管理方案
```http
POST /api/health-plan/generate?customerId=1&customerName=张三
Content-Type: application/json

{
  "planType": "cardiovascular",
  "includeDiagnosis": true,
  "includeLifestyle": true,
  "includeFollowup": false,
  "customPrompt": "特殊要求描述"
}
```

**参数说明：**
- `planType`：方案类型（cardiovascular, cancer, metabolism, musculoskeletal, menopause）
- `includeDiagnosis`：是否包含诊断分析
- `includeLifestyle`：是否包含生活方式建议
- `includeFollowup`：是否包含随访计划
- `customPrompt`：自定义提示词

**响应示例：**
```json
{
  "content": "生成的健康管理方案内容...",
  "message": "健康管理方案生成成功"
}
```

### 管理接口

#### 冒烟测试
```http
GET /api/health-plan/admin/test
```

## 数据库设计

### 健康管理方案表 (health_plans)

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 主键ID | 自增 |
| customer_id | INT | 客户ID | 外键 |
| type | ENUM | 方案类型 | 非空 |
| title | TEXT | 方案标题 | 非空 |
| content | LONGTEXT | 方案内容 | 非空 |
| status | ENUM | 方案状态 | 默认draft |
| version | INT | 版本号 | 默认1 |
| remark | TEXT | 备注 | 可空 |
| created_by | VARCHAR(100) | 创建人 | 非空 |
| updated_by | VARCHAR(100) | 更新人 | 非空 |
| created_at | TIMESTAMP | 创建时间 | 自动生成 |
| updated_at | TIMESTAMP | 更新时间 | 自动更新 |

### 索引设计
- `idx_health_plans_customer_id`：客户ID索引
- `idx_health_plans_type`：方案类型索引
- `idx_health_plans_status`：状态索引
- `idx_health_plans_created_at`：创建时间索引

## 使用流程

### 1. 创建健康管理方案
1. 选择客户和方案类型
2. 填写方案标题和内容
3. 设置生成选项（诊断、生活方式、随访等）
4. 提交创建请求

### 2. AI生成健康管理方案
1. 选择客户和方案类型
2. 配置生成选项
3. 调用AI生成接口
4. 获取生成的方案内容
5. 保存到数据库

### 3. 方案管理
1. 查看和编辑方案内容
2. 更新方案状态
3. 版本控制和历史记录
4. 删除不需要的方案

## 配置要求

### 环境变量
```bash
# Dify API配置
DIFY_API_KEY=your_dify_api_key
DIFY_BASE_URL=https://api.dify.ai/v1

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=username
DB_PASSWORD=password
DB_DATABASE=health_management

# API基础URL
API_BASE_URL=http://localhost:3000
```

### 依赖服务
- Dify平台账号和API密钥
- 健康记录数据服务
- 客户管理服务

## 测试

### 单元测试
```bash
npm run test:unit -- --testPathPattern=health-plan
```

### 端到端测试
```bash
npm run test:e2e -- --testPathPattern=health-plan
```

### 测试覆盖率
```bash
npm run test:cov -- --testPathPattern=health-plan
```

## 部署说明

### 1. 数据库迁移
```bash
npm run migration:run
```

### 2. 模块注册
在主应用模块中注册健康管理方案模块：
```typescript
import { HealthPlanModule } from './health-plan/health-plan.module';

@Module({
  imports: [
    // ... 其他模块
    HealthPlanModule,
  ],
})
export class AppModule {}
```

### 3. 环境配置
确保所有必需的环境变量已正确配置。

## 注意事项

1. **API密钥安全**：Dify API密钥应妥善保管，不要暴露在代码中
2. **数据验证**：所有输入数据都应进行严格验证
3. **错误处理**：完善的错误处理和日志记录
4. **性能优化**：AI生成可能需要较长时间，建议实现异步处理
5. **数据备份**：定期备份健康管理方案数据

## 故障排除

### 常见问题

1. **AI生成失败**
   - 检查Dify API密钥配置
   - 验证网络连接
   - 查看服务日志

2. **数据库连接错误**
   - 检查数据库配置
   - 验证数据库服务状态
   - 确认表结构是否正确

3. **前端调用失败**
   - 检查API接口地址
   - 验证请求参数格式
   - 查看浏览器控制台错误

### 日志查看
```bash
# 查看应用日志
tail -f logs/application.log

# 查看错误日志
tail -f logs/error.log
```

## 更新日志

### v1.0.0 (2024-01-01)
- 初始版本发布
- 支持基础CRUD操作
- 集成Dify AI服务
- 完整的测试覆盖

## 贡献指南

1. Fork项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建Pull Request

## 许可证

本项目采用MIT许可证。

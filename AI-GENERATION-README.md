# AI生成功能使用说明

## 概述

本系统集成了阿里云DashScope AI服务，提供智能健康管理方案生成功能。系统支持多种AI模型，确保稳定可靠的服务。

## 可用的AI模型

### ✅ 完全可用的模型

| 模型名称 | 模型ID | 说明 | 推荐度 |
|---------|--------|------|--------|
| 通义千问 Plus | `qwen-plus` | 阿里云官方推荐模型，性能稳定 | ⭐⭐⭐⭐⭐ |
| 通义千问 Turbo | `qwen-turbo` | 快速响应模型，适合实时应用 | ⭐⭐⭐⭐ |
| DeepSeek R1 | `deepseek-r1` | 专业健康管理模型 | ⭐⭐⭐⭐ |

### ❌ 不可用的模型

| 模型名称 | 状态 | 原因 |
|---------|------|------|
| GPT-4 | 不可用 | 未配置OpenAI API |
| Claude-3 | 不可用 | 未配置Anthropic API |

## 功能特性

### 1. 智能内容生成
- **诊断结果分析**：基于体检数据生成专业的健康分析
- **生活方式建议**：提供个性化的饮食、运动、睡眠建议
- **随访计划安排**：制定科学的健康管理时间表

### 2. 灵活配置选项
- 可选择包含的内容模块
- 支持自定义补充提示词
- 多种AI模型选择

### 3. 容错机制
- 自动重试机制（最多3次）
- AI服务不可用时的本地备选方案
- 详细的错误日志和用户提示

## 使用方法

### 1. 在健康管理方案中使用

1. 打开客户健康管理页面
2. 选择或创建健康管理方案
3. 点击"AI生成"按钮
4. 选择AI模型和生成选项
5. 输入补充提示词（可选）
6. 点击"开始AI生成"

### 2. API调用示例

```javascript
// 前端调用示例
const requestData = {
    model: 'qwen-plus',
    systemPrompt: '你是一个专业的健康管理师...',
    userPrompt: '客户姓名：张三，需要生成健康管理方案...',
    planId: 'plan-123'
};

const response = await fetch('/api/ai/generate-health-plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestData)
});
```

### 3. 后端API端点

```
POST /api/ai/generate-health-plan
```

**请求参数：**
- `model`: AI模型ID（必填）
- `systemPrompt`: 系统提示词（必填）
- `userPrompt`: 用户提示词（必填）
- `planId`: 方案ID（必填）

**响应格式：**
```json
{
    "success": true,
    "data": {
        "content": "生成的健康管理方案内容",
        "model": "qwen-plus",
        "planId": "plan-123",
        "timestamp": "2024-01-01T00:00:00.000Z"
    }
}
```

## 配置要求

### 1. 环境变量

确保在 `.env` 文件中配置了以下参数：

```env
# 阿里云DashScope API密钥
DASHSCOPE_API_KEY=your_api_key_here

# 应用配置
NODE_ENV=development
PORT=3000
```

### 2. 依赖包

确保安装了必要的依赖：

```bash
npm install openai
```

## 测试和验证

### 1. 使用测试页面

访问 `test-ai-generation.html` 页面进行功能测试：

1. **配置检查**：自动验证API密钥和后端服务状态
2. **功能测试**：选择不同模型进行AI生成测试
3. **结果验证**：查看生成内容和错误信息

### 2. 手动测试步骤

1. 启动应用服务器：`npm start`
2. 打开测试页面：`http://localhost:3000/test-ai-generation.html`
3. 选择AI模型和输入测试提示词
4. 点击"测试AI生成"按钮
5. 查看测试结果

### 3. 常见问题排查

| 问题 | 可能原因 | 解决方案 |
|------|----------|----------|
| API调用失败 | API密钥无效或过期 | 检查 `.env` 文件中的 `DASHSCOPE_API_KEY` |
| 模型不可用 | 模型ID错误 | 使用 `qwen-plus`、`qwen-turbo` 或 `deepseek-r1` |
| 生成超时 | 网络延迟或AI服务响应慢 | 检查网络连接，适当增加超时时间 |
| 内容生成失败 | AI服务暂时不可用 | 系统会自动使用本地备选方案 |

## 性能优化

### 1. 超时设置
- 默认超时时间：150秒（2.5分钟）
- 可根据网络环境调整

### 2. 重试机制
- 最大重试次数：3次
- 重试间隔：2秒

### 3. 缓存策略
- 建议对生成的方案内容进行本地缓存
- 避免重复生成相同内容

## 安全注意事项

### 1. API密钥保护
- 不要在客户端代码中暴露API密钥
- 定期轮换API密钥
- 使用环境变量存储敏感信息

### 2. 输入验证
- 验证所有用户输入
- 限制提示词长度
- 防止恶意输入

### 3. 访问控制
- 确保只有授权用户可以使用AI生成功能
- 记录所有AI生成操作日志

## 更新日志

### v1.0.0 (2024-01-01)
- 初始版本发布
- 支持通义千问系列模型
- 集成阿里云DashScope服务
- 实现容错机制和备选方案

## 技术支持

如遇到问题，请：

1. 查看浏览器控制台错误信息
2. 检查服务器日志
3. 使用测试页面验证功能
4. 联系开发团队获取支持

## 相关文件

- `src/web/web.controller.ts` - AI生成API控制器
- `src/web/web.service.ts` - AI服务核心逻辑
- `static/js/customer-health.js` - 前端AI生成逻辑
- `views/customer-health/partials/modals.ejs` - AI生成模态框
- `test-ai-generation.html` - 功能测试页面
- `.env` - 环境配置文件

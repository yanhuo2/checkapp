# API Key配置安全性改进说明

## 改进概述

✅ **目标**: 移除硬编码的API Key默认值，强制要求环境变量配置
✅ **安全性**: 避免敏感信息暴露在代码中
✅ **可维护性**: 确保配置统一管理，避免配置不一致问题

## 修改文件

### 1. `src/workflow/workflow.service.ts`

**修改前**:
```typescript
private getUnifiedApiKey(): string {
  return this.configService.get(
    'DIFY_UNIFIED_WORKFLOW_API_KEY', 
    'app-2dn6d8cuGo8bOJj3bOPMFnqz'  // 硬编码默认值
  );
}
```

**修改后**:
```typescript
private getUnifiedApiKey(): string {
  const apiKey = this.configService.get<string>('DIFY_UNIFIED_WORKFLOW_API_KEY');
  
  if (!apiKey) {
    throw new Error(
      '统一工作流API Key未配置，请在环境变量中设置 DIFY_UNIFIED_WORKFLOW_API_KEY'
    );
  }
  
  return apiKey;
}
```

### 2. `src/ai-script/services/ai-script.service.ts`

**修改前**:
```typescript
const scriptApiKey = this.configService.get("DIFY_API_KEY_Script_AiDify");
```

**修改后**:
```typescript
const scriptApiKey = this.configService.get<string>("DIFY_API_KEY_Script_AiDify");

if (!scriptApiKey) {
  throw new Error(
    '随访话术API Key未配置，请在环境变量中设置 DIFY_API_KEY_Script_AiDify'
  );
}
```

### 3. `src/order/order.service.ts`

**修改前**:
```typescript
const effectiveApiKey = this.configService.get(
  "DIFY_API_KEY_Summary_AiDify",
  ""  // 空字符串默认值
);
```

**修改后**:
```typescript
const effectiveApiKey = this.configService.get<string>("DIFY_API_KEY_Summary_AiDify");

if (!effectiveApiKey) {
  throw new Error(
    '健康分析API Key未配置，请在环境变量中设置 DIFY_API_KEY_Summary_AiDify'
  );
}
```

## 环境变量配置

### 当前配置 (env.txt)

```bash
# Dify AI服务配置
DIFY_API_KEY_Script_AiDify=app-RQAA04Cks0QGNstqereFsyu3
DIFY_API_KEY_Summary_AiDify=app-pwHGclvI1ZARUZwLxTnLdcGi
DIFY_API_KEY_Healthplan_AiDify=app-bTZ2dzZy1YxmlmGDKaEAS3XD
DIFY_UNIFIED_WORKFLOW_API_KEY=app-2dn6d8cuGo8bOJj3bOPMFnqz
```

## API Key用途说明

| 环境变量 | 用途 | 服务 |
|---------|------|------|
| `DIFY_API_KEY_Script_AiDify` | 随访话术生成 | AiScriptService |
| `DIFY_API_KEY_Summary_AiDify` | 健康档案分析 | OrderService |
| `DIFY_API_KEY_Healthplan_AiDify` | 健康计划生成 | HealthPlanService |
| `DIFY_UNIFIED_WORKFLOW_API_KEY` | 统一工作流 | WorkflowService |

## 改进优势

### ✅ **安全性提升**
1. **消除硬编码**: 移除代码中的敏感信息
2. **强制配置**: 必须正确配置环境变量才能运行
3. **明确错误**: 配置缺失时提供清晰的错误信息

### ✅ **可维护性提升**
1. **配置统一**: 所有API Key都在环境变量中统一管理
2. **错误诊断**: 配置问题能够快速定位和解决
3. **类型安全**: 使用TypeScript泛型确保类型正确

### ✅ **运维友好**
1. **部署简单**: 只需要正确设置环境变量
2. **环境隔离**: 不同环境可以使用不同的API Key
3. **监控方便**: 配置错误会在启动时立即暴露

## 错误信息示例

当API Key未配置时，系统会抛出明确的错误信息：

```
统一工作流API Key未配置，请在环境变量中设置 DIFY_UNIFIED_WORKFLOW_API_KEY
随访话术API Key未配置，请在环境变量中设置 DIFY_API_KEY_Script_AiDify
健康分析API Key未配置，请在环境变量中设置 DIFY_API_KEY_Summary_AiDify
```

## 最佳实践

### 1. **环境变量管理**
- 生产环境和测试环境使用不同的API Key
- 定期轮换API Key确保安全性
- 使用密钥管理服务存储敏感信息

### 2. **错误处理**
- 在应用启动时验证所有必需的环境变量
- 提供清晰的错误信息帮助排查问题
- 记录配置加载的日志信息

### 3. **代码规范**
- 避免在代码中硬编码任何敏感信息
- 使用TypeScript类型确保配置安全
- 统一配置获取的错误处理模式

## 测试验证

### 验证配置正确性
```bash
# 检查环境变量是否设置
grep "DIFY.*API.*KEY" env.txt

# 启动应用验证配置
npm run start:dev
```

### 验证错误处理
```bash
# 临时移除某个API Key配置，验证错误信息
# 应该看到明确的配置缺失错误
```

## 注意事项

1. **向后兼容**: 这次改动可能导致未正确配置环境变量的部署失败
2. **部署检查**: 部署前确保所有环境的API Key都已正确配置
3. **监控告警**: 建议增加API Key相关的监控和告警机制

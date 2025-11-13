# 体检数据AI分析工作流集成实现文档

## 功能概述

本文档描述了体检数据AI分析工作流集成功能的实现，该功能通过调用已整合的体检记录接口获取患者完整体检数据，然后调用Dify工作流进行AI分析处理。

## 需求说明

1. **创建新的API接口**：处理体检数据AI分析请求
2. **复用现有组件**：使用已封装的体检记录获取接口和Dify工作流调用服务
3. **工作流集成**：将体检数据上传到Dify并调用AI分析工作流
4. **结果处理**：返回工作流分析结果（text字段）

## 技术架构

### 数据流程
```
客户端请求 → 体检数据AI分析接口 → 获取体检记录数据 → 上传JSON到Dify → 调用AI工作流 → 返回分析结果
```

### 涉及组件
- **ExamController**: 新增体检数据AI分析接口
- **ExamService**: 复用现有的体检记录获取方法
- **DifyApiService**: 复用文件上传和工作流调用功能

## 接口设计

### API接口

**路径**: `POST /api/exam/ai-analysis/:customerId`

**描述**: 获取指定客户的体检数据并进行AI分析

**请求参数**:
- `customerId` (路径参数): 客户ID

**请求体**: 无

**响应格式**:
```typescript
{
  success: boolean;
  message: string;
  data?: {
    customerId: string;
    analysisResult: string;  // 工作流返回的text字段
    processTime: string;
  };
  error?: string;
}
```

## 实现细节

### 1. 控制器层 (ExamController)

在 `src/exam/exam.controller.ts` 中新增方法：

```typescript
@Post('ai-analysis/:customerId')
@ApiOperation({
  summary: '体检数据AI分析',
  description: '获取客户体检数据并调用AI工作流进行分析'
})
@ApiParam({
  name: 'customerId',
  description: '客户ID',
  type: 'string'
})
@ApiResponse({
  status: 200,
  description: '分析成功',
  schema: {
    type: 'object',
    properties: {
      success: { type: 'boolean' },
      message: { type: 'string' },
      data: {
        type: 'object',
        properties: {
          customerId: { type: 'string' },
          analysisResult: { type: 'string' },
          processTime: { type: 'string' }
        }
      }
    }
  }
})
async analyzeCustomerExamData(@Param('customerId') customerId: string) {
  return await this.examService.analyzeCustomerExamData(customerId);
}
```

### 2. 服务层 (ExamService)

在 `src/exam/exam.service.ts` 中新增方法：

```typescript
async analyzeCustomerExamData(customerId: string) {
  const startTime = new Date();
  
  try {
    // 1. 获取客户体检对比数据
    const examData = await this.getCustomerExamComparisonData(customerId);
    
    // 2. 上传数据到Dify
    const apiKey = this.getAiAnalysisApiKey();
    const fileId = await this.difyApiService.uploadFile(
      examData,
      `exam-analysis-${customerId}-${Date.now()}.json`,
      apiKey
    );
    
    // 3. 构建工作流输入参数
    const inputs = {
      customerFileJson: {
        transfer_method: "local_file",
        upload_file_id: fileId,
        type: "custom",
      },
      customerId: customerId,
      analysisType: "comprehensive_exam_analysis"
    };
    
    // 4. 调用AI分析工作流
    const workflowResult = await this.difyApiService.runWorkflow(inputs, apiKey);
    
    // 5. 处理返回结果
    const analysisResult = workflowResult?.text || '分析结果为空';
    const processTime = new Date().toISOString();
    
    return {
      success: true,
      message: '体检数据AI分析完成',
      data: {
        customerId,
        analysisResult,
        processTime
      }
    };
    
  } catch (error) {
    return {
      success: false,
      message: '体检数据AI分析失败',
      error: error.message
    };
  }
}

private getAiAnalysisApiKey(): string {
  // 使用新的AI分析工作流API Key
  return this.configService.get('DIFY_AI_EXAM_ANALYSIS_API_KEY', 'app-ExamAnalysisTestKey123');
}
```

### 3. 依赖注入配置

确保 `ExamModule` 中已导入 `DifyApiService`：

```typescript
// src/exam/exam.module.ts
@Module({
  imports: [
    TypeOrmModule.forFeature([/* 现有实体 */]),
    OrderModule,
    PhysicalExamModule,
    DifyModule  // 确保导入DifyModule
  ],
  controllers: [ExamController],
  providers: [ExamService],
  exports: [ExamService]
})
export class ExamModule {}
```

## 环境配置

### 新增环境变量

在 `.env` 文件中添加：

```bash
# 体检数据AI分析工作流API Key
DIFY_AI_EXAM_ANALYSIS_API_KEY=app-ExamAnalysisTestKey123
```

## 测试验证

### 测试用例

1. **正常流程测试**
   ```bash
   POST /api/exam/ai-analysis/709
   ```

2. **预期响应**
   ```json
   {
     "success": true,
     "message": "体检数据AI分析完成",
     "data": {
       "customerId": "709",
       "analysisResult": "基于客户体检数据的AI分析结果...",
       "processTime": "2025-10-30T16:30:00.000Z"
     }
   }
   ```

3. **错误处理测试**
   - 无效客户ID
   - 工作流调用失败
   - 数据上传失败

## 实现限制

1. **功能范围**: 仅实现体检数据获取、上传和AI工作流调用
2. **错误处理**: 基础错误处理，不包含复杂的重试机制
3. **返回格式**: 直接返回工作流的text字段，不进行额外处理
4. **测试阶段**: 使用测试用的API Key，后续可配置正式的工作流

## 注意事项

1. 复用现有的 `getCustomerExamComparisonData` 方法获取体检数据
2. 使用现有的 `DifyApiService` 进行文件上传和工作流调用
3. 参考现有工作流的调用模式和数据结构
4. 暂不处理复杂错误情况，专注于基本功能实现
5. 工作流返回的text字段直接作为分析结果返回

## 后续扩展

- 可根据实际工作流配置调整输入参数
- 可增加更详细的错误处理和日志记录
- 可支持不同类型的分析请求
- 可增加结果缓存机制

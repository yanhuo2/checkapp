# 订单健康档案批量处理功能

## 概述

该功能实现了对指定时间范围内订单的健康档案数据批量处理，通过调用Dify AI服务生成智能健康分析报告，并将结果保存到Summary_AiDify表中。

## 主要功能

1. **智能时间范围处理** - 支持多种时间范围指定方式
2. **批量订单获取** - 根据时间范围获取所有相关订单
3. **健康档案数据提取** - 调用health-record服务获取完整的健康档案数据
4. **Dify AI分析** - 无文件落地上传健康数据到Dify并执行工作流
5. **结果数据存储** - 解析AI分析结果并保存到数据库

## 新增文件

### 实体类
- `src/order/entities/summary-aidify.entity.ts` - AI分析结果实体类

### DTO
- `src/order/dto/time-range-query.dto.ts` - 时间范围查询参数

### 服务
- `src/order/dify-api.service.ts` - Dify API调用服务

### 测试文件
- `src/order/batch-process-health-records.http` - API测试用例

## API接口

### POST /api/orders/batch-process-health-records

批量处理订单健康档案并生成AI分析

#### 请求参数

```typescript
interface TimeRangeQueryDto {
  startDate?: string;    // 开始日期 (YYYY-MM-DD)
  endDate?: string;      // 结束日期 (YYYY-MM-DD) 
  days?: number;         // 最近几天
  diffdays?: number;     // 往前推几天 (默认0，1表示不包含今天)
  apiId?: number;        // 医院API ID (不传则处理所有医院的订单)
}
```

#### 时间范围处理逻辑

1. **优先级1 - 指定日期范围**: 如果提供了startDate和endDate，直接使用
   - 自动添加时间部分：开始日期 00:00:00，结束日期 23:59:59
2. **优先级2 - 相对天数**: 如果提供了days，计算最近几天的范围
   - diffdays=0: 包含今天，diffdays=1: 到昨天为止
   - 确保总共是N天数据（从结束日期往前推N-1天）
3. **优先级3 - 默认行为**: 如果都未提供，默认处理昨天的订单
   - 时间范围：昨天 00:00:00 到 昨天 23:59:59

#### 医院过滤逻辑

- **不指定apiId**: 处理所有医院的订单
- **指定apiId**: 仅处理该医院（api_id字段）的订单

#### 响应格式

```typescript
interface BatchProcessResponse {
  success: boolean;
  data: {
    total: number;       // 总订单数
    success: number;     // 处理成功数
    failed: number;      // 处理失败数
    results: Array<{
      success: boolean;
      orderId: string;
      message?: string;
      error?: string;
    }>;
  };
  message: string;
}
```

## 使用示例

### 1. 处理指定日期范围的订单

```json
{
  "startDate": "2024-01-01",
  "endDate": "2024-01-31"
}
```

### 2. 处理最近7天的订单（包含今天）

```json
{
  "days": 7,
  "diffdays": 0
}
```

### 3. 处理最近7天的订单（不包含今天）

```json
{
  "days": 7,
  "diffdays": 1
}
```

### 4. 处理默认时间（昨天）的订单

```json
{}
```

### 5. 处理特定医院的订单

```json
{
  "days": 7,
  "apiId": 1
}
```

### 6. 处理特定医院特定日期范围的订单

```json
{
  "startDate": "2024-01-01",
  "endDate": "2024-01-31",
  "apiId": 2
}
```

## 数据库表结构

### Summary_AiDify表

| 字段名 | 类型 | 说明 |
|--------|------|------|
| ID | int | 自增主键 |
| SummaryID | int | 阳性小结ID |
| DiagnosisName | varchar(255) | 诊断名称 |
| Content | varchar(1000) | 分析内容 |
| Interval | int | 复查间隔(月) |
| CheckItem | varchar(255) | 复查项目 |
| Food | varchar(255) | 饮食建议 |
| Exercise | varchar(255) | 运动建议 |

## 环境配置

需要在环境变量中配置以下参数：

```env
# Dify API配置
DIFY_API_KEY=your_dify_api_key
DIFY_UPLOAD_URL=https://api.dify.ai/v1/files/upload
DIFY_WORKFLOW_URL=https://api.dify.ai/v1/workflows/run
```

## 异常处理

- 自动捕获单个订单处理异常，不影响其他订单处理
- 提供详细的错误日志和状态反馈
- 支持并发处理以提高效率

## 依赖关系

- 依赖 `HealthRecordService` 获取健康档案数据
- 依赖 `ConfigService` 获取Dify API配置
- 使用 `form-data` 实现无文件落地上传
- 使用 `axios` 进行HTTP请求

## 注意事项

1. 确保Dify API密钥正确配置
2. 健康档案数据量大时，处理时间可能较长
3. 建议在低峰期执行批量处理
4. 监控API调用频率，避免超出Dify API限制
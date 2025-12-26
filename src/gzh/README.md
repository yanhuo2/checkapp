# 公众号体检报告接口模块

本模块实现了公众号体检报告相关的API接口，提供体检报告查询、下载、订单管理等功能。

## 功能特性

- ✅ 获取报告列表
- ✅ 下载报告文件
- ✅ 获取订单详情
- ✅ 获取订单列表（支持多条件查询和分页）
- ✅ 获取检查单详情
- ✅ 下载检查单文件
- ✅ 查询检查历史记录

## API接口列表

### 1. 获取报告列表
- **路径**: `POST /api/report/health-check/report/list`
- **参数**: `{ orderId: string }` (请求体)
- **功能**: 根据订单ID获取该订单的所有报告列表

### 2. 下载报告
- **路径**: `GET /api/report/health-check/report/download`
- **参数**: `orderId` (订单ID), `name` (报告名称)
- **功能**: 下载指定的报告文件

### 3. 获取订单详情
- **路径**: `GET /api/report/health-check/order/get`
- **参数**: `id` (订单ID)
- **功能**: 获取订单的详细信息，包括检查、小结、结论等

### 4. 获取订单列表
- **路径**: `POST /api/report/health-check/order/list`
- **参数**: 支持多种查询条件和分页（请求体）
- **功能**: 根据条件查询订单列表

### 5. 获取检查单详情
- **路径**: `GET /api/report/health-check/exam/get`
- **参数**: `id` (检查单ID)
- **功能**: 获取检查单的详细信息和结果

### 6. 下载检查单报告
- **路径**: `GET /api/report/health-check/exam/download-report`
- **参数**: `id` (检查单ID)
- **功能**: 下载检查单报告文件

### 7. 查询检查历史记录
- **路径**: `POST /api/report/health-check/exam/history`
- **参数**: `{ customerName, customerIdentity, unionId? }` (请求体)
- **功能**: 根据客户信息查询检查历史记录

## 使用方法

### 1. 在主模块中导入
```typescript
import { HealthCheckModule } from './gzh';

@Module({
  imports: [
    // 其他模块...
    HealthCheckModule,
  ],
})
export class AppModule {}
```

### 2. 接口调用示例
```typescript
// 获取报告列表
POST /api/report/health-check/report/list
Body: { "orderId": "123" }

// 下载报告
GET /api/report/health-check/report/download?orderId=123&name=体检报告.pdf

// 获取订单详情
GET /api/report/health-check/order/get?id=123

// 获取订单列表（分页查询）
POST /api/report/health-check/order/list
Body: { "skipCount": 0, "maxResultCount": 10, "customerName": "张三" }

// 查询检查历史记录
POST /api/report/health-check/exam/history
Body: { "customerName": "张三", "customerIdentity": "110101199001011234" }
```

## 数据结构

### 响应格式
所有接口都遵循统一的响应格式：
```typescript
{
  code: number;        // 状态码，200表示成功
  message: string;     // 响应消息
  data: any;          // 响应数据
  timestamp: number;   // 时间戳
}
```

### 分页格式
列表接口支持分页，分页信息格式：
```typescript
{
  list: T[];           // 数据列表
  pagination: {
    page: number;      // 当前页码
    pageSize: number;  // 每页数量
    totalCount: number; // 总记录数
    totalPages: number; // 总页数
  }
}
```

## 注意事项

1. **文件下载**: 文件下载接口返回文件流，需要根据实际的文件存储方式进行调整
2. **字段映射**: 部分API字段在当前数据库中缺失，已在代码中标注
3. **权限控制**: 建议在实际使用时添加适当的权限验证
4. **错误处理**: 接口包含基本的错误处理，可根据需要扩展
5. **性能优化**: 对于复杂查询，建议添加适当的数据库索引

## 依赖的实体

- Order (订单)
- Customer (客户)
- CustomerPhoneEntity (客户电话)
- ExamEntity (检查)
- ExamDetails (检查详情)
- SummaryEntity (小结)
- ReviewEntity (报告)
- OrderReviewEntity (订单报告关联)
- OrderSummaryEntity (订单小结关联)
- SummaryExamEntity (小结检查关联)

## 开发状态

- ✅ 基础功能已实现
- ⚠️ 部分字段需要数据库扩展
- ⚠️ 文件存储逻辑需要根据实际情况调整
- ⚠️ 建议添加缓存和性能优化

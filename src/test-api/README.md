# Test API 模块

测试API模块提供了一个通用的第三方调用测试接口，用于记录和保存所有HTTP请求的详细信息。

## 功能特性

- 支持所有HTTP方法（GET、POST、PUT、DELETE、PATCH、OPTIONS、HEAD）
- 记录请求的所有参数（query、body、params、headers）
- 将请求信息保存到日志文件
- 在控制台输出请求详情
- 提供状态检查端点

## API端点

### 主要测试端点

所有以下端点都会记录并保存请求信息：

- `GET /api/test/*` - 处理GET请求
- `POST /api/test/*` - 处理POST请求  
- `PUT /api/test/*` - 处理PUT请求
- `DELETE /api/test/*` - 处理DELETE请求
- `PATCH /api/test/*` - 处理PATCH请求
- `OPTIONS /api/test/*` - 处理OPTIONS请求
- `HEAD /api/test/*` - 处理HEAD请求

### 管理端点

- `GET /api/test/admin/status` - 检查服务状态

## 使用示例

### GET请求示例
```bash
curl "http://localhost:3000/api/test/users?page=1&limit=10"
```

### POST请求示例
```bash
curl -X POST http://localhost:3000/api/test/users \
  -H "Content-Type: application/json" \
  -d '{"name": "张三", "email": "zhangsan@example.com"}'
```

### PUT请求示例
```bash
curl -X PUT http://localhost:3000/api/test/users/123 \
  -H "Content-Type: application/json" \
  -d '{"name": "李四", "email": "lisi@example.com"}'
```

### DELETE请求示例
```bash
curl -X DELETE http://localhost:3000/api/test/users/123
```

## 日志文件

请求信息会保存在以下位置：
- 目录：`logs/test-api/`
- 文件名格式：`test-api-YYYY-MM-DD.log`
- 文件内容：JSON格式的请求详情

## 响应格式

所有请求都会返回以下格式的响应：

```json
{
  "success": true,
  "message": "请求已记录",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "method": "POST",
  "url": "/api/test/users",
  "received": {
    "query": {},
    "body": {"name": "张三", "email": "zhangsan@example.com"},
    "params": {}
  }
}
```

## 记录的信息

每个请求会记录以下信息：
- 时间戳
- HTTP方法
- 请求URL
- 请求头信息
- 查询参数
- 请求体数据
- 路由参数
- 客户端IP地址
- User-Agent信息

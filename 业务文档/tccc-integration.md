# 腾讯云呼叫中心 (TCCC) 集成文档

## 概述

本项目已成功集成腾讯云呼叫中心 (TCCC) SDK，为健康管理系统提供真实的外呼功能。集成后，用户可以在客户健康管理页面直接发起外呼，系统会自动记录通话状态和结果。

## 功能特性

### 1. 自动初始化
- 页面加载时自动初始化 TCCC SDK
- 获取座席状态和权限
- 实时监控连接状态

### 2. 智能外呼
- 从客户信息中自动获取电话号码
- 状态检查，确保可以发起呼叫
- 一键发起外呼功能

### 3. 状态监控
- 实时显示座席状态（空闲中、忙碌中、通话中等）
- 外呼系统连接状态显示
- 通话状态实时更新

### 4. 通话记录
- 自动记录通话开始时间
- 记录通话时长
- 保存通话结果和状态

## 技术架构

### 后端服务 (NestJS)

```
src/tccc/
├── tccc.module.ts       # TCCC 模块定义
├── tccc.service.ts      # TCCC 核心服务
└── tccc.controller.ts   # API 控制器
```

**主要功能：**
- 创建 SDK 登录 Token
- 配置管理和验证
- 错误处理和日志记录

### 前端集成 (JavaScript)

```
static/js/
├── tccc-integration.js      # TCCC 集成核心模块
├── followup-operations.js   # 更新后的随访操作（集成 TCCC）
└── tccc-integration.css     # TCCC 相关样式
```

**主要功能：**
- SDK 动态注入和初始化
- 事件监听和状态管理
- 外呼功能封装
- UI 状态更新

## 配置说明

### 环境变量配置

在 `.env` 文件中配置以下参数：

```bash
# 腾讯云呼叫中心配置 (TCCC)
TCCC_SDK_APP_ID=1400802616                    # 应用ID
TCCC_USER_ID=846120131@qq.com                 # 座席账号
TCCC_SECRET_ID=AKID9UaR8WKmfKnzvboPghU5QUR9k54ndcle    # API 密钥ID
TCCC_SECRET_KEY=lGVcaKo9FSP9TXLs87jmY7P2PVAajcDY       # API 密钥
DEFAULT_TCCC_USER_ID=846120131@qq.com          # 默认用户ID
TCCC_REGION=                                   # 地域配置（可选）
```

### 获取配置参数

1. **SDKAppID**: 在[腾讯云呼叫中心控制台](https://console.cloud.tencent.com/ccc)创建应用后获得
2. **座席账号**: 在管理端-客服管理中创建的座席账号
3. **SecretID/SecretKey**: 在[腾讯云访问管理](https://console.cloud.tencent.com/cam/capi)中创建

## API 接口

### 1. 创建登录 Token

```http
POST /tccc/loginTCCC
Content-Type: application/json

{
  "userId": "846120131@qq.com"  // 可选，不提供时使用默认值
}
```

**响应示例：**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "sdkUrl": "https://tccc.qcloud.com/assets/sdk/tccc-sdk.js",
  "sdkAppId": "1400802616",
  "userId": "846120131@qq.com"
}
```

### 2. 健康检查

```http
GET /tccc/health
```

### 3. 配置信息

```http
GET /tccc/config
```

## 前端使用方法

### 1. 基本初始化

```javascript
// 自动初始化（页面加载时执行）
await window.tcccIntegration.initialize({
    onReady: () => console.log('TCCC 就绪'),
    onStatusChange: (status) => console.log('状态变化', status),
    onCallStart: (info) => console.log('呼叫开始', info),
    onCallEnd: (info) => console.log('呼叫结束', info)
});
```

### 2. 发起外呼

```javascript
// 使用封装的函数
await makeOutboundCall();

// 或直接使用 TCCC 实例
await window.tcccIntegration.makeOutboundCall('13812345678');
```

### 3. 状态检查

```javascript
// 检查是否可以发起呼叫
const canCall = window.tcccIntegration.canMakeCall();

// 获取当前状态
const status = window.tcccIntegration.getCurrentStatus();
const statusText = window.tcccIntegration.getStatusText();
```

## 页面集成位置

### 客户健康管理页面 (`/customer-health`)

**集成功能：**
- 在"联系客户"选项卡中的"发起外呼"按钮
- 实时状态显示
- 通话记录和管理

**相关文件：**
- `views/customer-health.ejs` - 主页面模板
- `views/customer-health/partials/followup-operations.ejs` - 随访操作面板
- `static/js/followup-operations.js` - 外呼功能实现

## 状态说明

### 座席状态

| 状态 | 说明 | 是否可外呼 |
|------|------|-----------|
| free | 空闲中 | ✅ |
| busy | 忙碌中 | ❌ |
| rest | 小休中 | ✅ |
| offline | 已下线 | ❌ |
| disconnect | 网络断开 | ❌ |
| notReady | 示忙中 | ❌ |

### 系统状态

| 状态 | 说明 | 显示 |
|------|------|------|
| online | 系统在线 | 绿色指示器 |
| calling | 通话中 | 黄色脉冲 |
| connected | 已接通 | 蓝色指示器 |
| offline | 系统离线 | 灰色指示器 |
| error | 系统错误 | 红色闪烁 |

## 错误处理

### 常见错误及解决方案

1. **InvalidParameterValue.InstanceNotExist**
   - 错误原因：SDKAppID 配置错误
   - 解决方案：检查 `TCCC_SDK_APP_ID` 配置

2. **InvalidParameterValue.AccountNotExist**
   - 错误原因：座席账号不存在
   - 解决方案：检查 `TCCC_USER_ID` 配置

3. **AuthFailure.SignatureFailure**
   - 错误原因：SecretKey 或 SecretID 错误
   - 解决方案：检查 API 密钥配置

4. **AuthFailure.SecretIdNotFound**
   - 错误原因：SecretID 不存在
   - 解决方案：重新生成 API 密钥

## 调试和监控

### 1. 浏览器控制台

系统会在控制台输出详细的调试信息：

```
🔌 正在初始化腾讯云呼叫中心...
✅ TCCC 初始化完成
📞 呼叫开始: {...}
📞 呼叫接通: {...}
📞 呼叫结束: {...}
```

### 2. 调试函数

```javascript
// 获取调试信息
const debugInfo = window.tcccIntegration.getDebugInfo();
console.log(debugInfo);
```

### 3. 网络监控

通过浏览器开发者工具监控：
- `/tccc/loginTCCC` - Token 获取请求
- TCCC SDK 脚本加载
- WebSocket 连接状态

## 安全考虑

1. **API 密钥安全**
   - SecretKey 仅在服务端使用，不暴露给前端
   - 使用环境变量存储敏感信息

2. **Token 管理**
   - Token 具有时效性，自动刷新
   - 前端仅接收必要的配置信息

3. **权限控制**
   - 座席权限由腾讯云控制台管理
   - 系统自动检查呼叫权限

## 性能优化

1. **按需加载**
   - TCCC SDK 动态注入，避免影响页面初始加载
   - 错误时静默失败，不影响主要功能

2. **状态缓存**
   - 本地缓存座席状态，减少 API 调用
   - 智能状态更新，避免频繁刷新

3. **异步处理**
   - 所有呼叫操作异步执行
   - 非阻塞式错误处理

## 部署注意事项

1. **环境变量**
   - 确保生产环境配置正确的 TCCC 参数
   - 不要在代码中硬编码敏感信息

2. **网络要求**
   - 确保服务器可以访问腾讯云 API
   - 浏览器可以加载 TCCC SDK 脚本

3. **HTTPS 要求**
   - 生产环境建议使用 HTTPS
   - 确保安全连接

## 扩展功能

### 1. 通话录音（待实现）
- 通话录音功能
- 录音文件管理
- 质检和回放

### 2. 呼叫统计（待实现）
- 呼叫成功率统计
- 通话时长分析
- 座席工作量报表

### 3. 自动外呼（待实现）
- 批量外呼功能
- 定时任务外呼
- 智能外呼策略

## 支持和帮助

- **腾讯云文档**: [云呼叫中心文档](https://cloud.tencent.com/document/product/679)
- **SDK 文档**: [座席端 SDK 文档](https://cloud.tencent.com/document/product/679/72044)
- **技术支持**: 可加入 [TCCC 社群](https://zhiliao.qq.com/s/cHBOFIIM62C6) 咨询

---

*本集成方案已在健康管理系统中完成测试和部署，支持真实的外呼功能和状态管理。*

# 批量PDF上传功能说明

## 功能概述

本功能支持批量上传体检报告PDF文件，系统会自动从PDF中提取姓名和订单号，并调用现有的文件上传接口完成上传。

## 支持的文件类型

1. **单个或多个PDF文件** - 直接上传一个或多个PDF文件
2. **ZIP压缩包** - 上传包含PDF文件的ZIP压缩包，系统会自动解压并提取PDF
3. **混合上传** - 可以同时上传PDF文件和ZIP压缩包

## 功能特性

### 前端页面
- **访问地址**: `/file/batch-upload-page`
- **拖拽上传**: 支持拖拽文件到上传区域
- **文件预览**: 上传前可以查看文件列表
- **实时反馈**: 显示上传进度和处理结果
- **结果展示**: 详细展示每个文件的处理结果（成功/失败）

### 后端接口

#### 1. 批量上传接口
- **路径**: `POST /file/batch-upload`
- **参数**: 
  - `files`: 文件数组（支持PDF和ZIP）
- **限制**:
  - 最多支持50个文件
  - 单个文件最大100MB
- **响应**:
```json
{
  "total": 10,
  "successCount": 8,
  "failureCount": 2,
  "results": [
    {
      "filename": "report1.pdf",
      "success": true,
      "customerName": "张三",
      "orderCode": "202512230001",
      "filePath": "uploads/review/2025-01-04/abc123.pdf"
    },
    {
      "filename": "report2.pdf",
      "success": false,
      "error": "无法提取完整的姓名或订单号"
    }
  ]
}
```

## 实现架构

### 核心组件

1. **PdfParserService** (`src/file/services/pdf-parser.service.ts`)
   - 从PDF中提取文本
   - 提取姓名（支持多种格式）
   - 提取订单号（12位数字）
   - 验证姓名有效性（姓氏验证、排除常见词汇）

2. **BatchPdfHandler** (`src/file/handlers/batch-pdf.handler.ts`)
   - 处理上传的文件数组
   - 解压ZIP压缩包
   - 提取所有PDF文件
   - 逐个处理PDF并调用现有上传接口

3. **FileController** (`src/file/file.controller.ts`)
   - 提供批量上传接口
   - 提供前端页面路由

### 工作流程

```
用户上传文件
    ↓
前端发送到 /file/batch-upload
    ↓
BatchPdfHandler.handleBatch()
    ↓
提取所有PDF文件（包括从ZIP中解压）
    ↓
对每个PDF文件：
    ├─ PdfParserService.extractInfo() 提取姓名和订单号
    ├─ 验证信息完整性
    └─ FileService.uploadFile() 调用现有上传逻辑
    ↓
返回批量处理结果
```

## PDF信息提取规则

### 姓名提取
1. **关键词匹配**: 在"姓名"、"患者"、"体检人"等关键词后查找
2. **特殊格式处理**: 支持"姓 名 X X"这种带空格的格式
3. **姓氏验证**: 验证第一个字符是否为常见姓氏
4. **排除词汇**: 排除"医院"、"科室"等非人名词汇

### 订单号提取
1. **优先规则**: 在"联系电话"下方查找12位数字
2. **备用规则**: 查找所有以"202"开头的12位数字
3. **格式**: YYYYMMDDXXXX（年月日+4位序号）

## 使用示例

### 前端使用
1. 访问 `/file/batch-upload-page`
2. 点击上传区域或拖拽文件
3. 查看文件列表
4. 点击"开始上传"
5. 等待处理完成，查看结果

### API调用
```javascript
const formData = new FormData();
formData.append('files', file1);
formData.append('files', file2);
// ... 可以添加更多文件

const response = await fetch('/file/batch-upload', {
  method: 'POST',
  body: formData
});

const result = await response.json();
console.log('处理结果:', result);
```

## 错误处理

### 常见错误
1. **无法提取姓名或订单号**: PDF格式不标准或信息缺失
2. **文件类型错误**: 上传了非PDF/ZIP文件
3. **压缩包解压失败**: ZIP文件损坏
4. **订单验证失败**: 订单号或用户名在系统中不存在

### 处理策略
- 失败的文件会在结果中标记为失败，并显示错误原因
- 成功和失败的文件会分别统计
- 一个文件失败不影响其他文件的处理

## 与Python脚本的对比

### Python脚本 (pdf_api_uploader.py)
- ✅ 支持单个PDF文件
- ✅ 支持文件夹批量处理
- ✅ PDF信息提取
- ❌ 需要手动运行脚本
- ❌ 无Web界面

### 新实现 (TypeScript)
- ✅ 支持单个和多个PDF文件
- ✅ 支持ZIP压缩包
- ✅ PDF信息提取（与Python脚本相同的逻辑）
- ✅ Web界面操作
- ✅ 实时结果反馈
- ✅ 集成到现有系统

## 技术栈

- **后端**: NestJS, TypeScript
- **PDF解析**: pdf-parse
- **压缩包处理**: adm-zip
- **前端**: HTML, Bootstrap 5, Vanilla JavaScript

## 注意事项

1. **文件大小限制**: 单个文件不超过100MB
2. **文件数量限制**: 一次最多上传50个文件
3. **支持格式**: 仅支持PDF和ZIP格式
4. **PDF要求**: PDF需要包含可提取的文本（不支持纯图片PDF）
5. **压缩包要求**: ZIP内的文件夹会被自动递归处理

## 后续优化建议

1. **OCR支持**: 对于图片型PDF，集成OCR识别
2. **进度条**: 显示每个文件的处理进度
3. **断点续传**: 支持大文件断点续传
4. **批量重试**: 对失败的文件支持批量重试
5. **模板管理**: 支持不同医院的PDF模板配置

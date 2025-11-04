# 自动外呼任务功能流程图

## 概述

本文档描述了自动外呼任务管理系统的完整业务流程，包括任务列表查看、数据管理和任务创建三大核心功能模块。

## 流程图

```mermaid
graph TB
    Start([用户进入系统]) --> ListPage{选择功能}
    
    %% 任务列表流程
    ListPage -->|查看任务列表| LoadList[加载任务列表]
    LoadList --> FilterTask{是否需要过滤?}
    FilterTask -->|是| ApplyFilter[应用过滤条件<br/>任务名称/ID/智能体ID]
    FilterTask -->|否| ShowList[显示任务列表]
    ApplyFilter --> ShowList
    ShowList --> ListAction{用户操作}
    ListAction -->|查看详情| ViewDetail[获取任务详情]
    ViewDetail --> CallTCCC[调用TCCC API<br/>获取任务状态]
    CallTCCC --> ShowDetail[显示任务详情弹窗<br/>- 基本信息<br/>- 主叫号码<br/>- 被叫号码列表<br/>- 执行状态统计]
    ShowDetail --> ListAction
    ListAction -->|翻页| LoadList
    ListAction -->|创建新任务| CreatePage
    
    %% 创建任务流程
    ListPage -->|创建新任务| CreatePage[进入创建任务页面]
    CreatePage --> DataInput{选择数据输入方式}
    
    %% Excel导入流程
    DataInput -->|导入Excel| UploadFile[选择Excel文件]
    UploadFile --> CheckMode{导入模式}
    CheckMode -->|使用Excel列名| ShowColumnSelect[显示列选择对话框]
    ShowColumnSelect --> SelectColumns[用户选择要导入的列<br/>被叫号码列必选]
    SelectColumns --> ConfirmColumns[确认列选择]
    ConfirmColumns --> ParseExcel[解析Excel数据]
    
    CheckMode -->|使用表格列名| AutoMatch[自动匹配列名]
    AutoMatch --> ParseExcel
    ParseExcel --> LoadData[加载数据到表格]
    LoadData --> DataManage
    
    %% 手动输入流程
    DataInput -->|手动添加| DataManage[数据管理]
    DataManage --> ManageAction{管理操作}
    ManageAction -->|添加列| AddColumn[输入列名<br/>添加新列]
    AddColumn --> UpdateTable[更新表格显示]
    ManageAction -->|删除列| DeleteColumn[确认删除<br/>移除列及数据]
    DeleteColumn --> UpdateTable
    ManageAction -->|编辑列名| EditColumn[输入新列名<br/>更新列名]
    EditColumn --> UpdateTable
    ManageAction -->|添加行| AddRow[添加空白行]
    AddRow --> UpdateTable
    ManageAction -->|删除行| DeleteRow[确认删除<br/>移除行数据]
    DeleteRow --> UpdateTable
    ManageAction -->|编辑单元格| EditCell[修改单元格值]
    EditCell --> UpdateTable
    ManageAction -->|数据转换| DataTransform
    UpdateTable --> ManageAction
    
    %% 数据转换流程
    DataTransform[打开数据转换对话框]
    DataTransform --> SelectSource[选择源数据列]
    SelectSource --> SelectTransform[选择转换类型<br/>- 身份证→性别<br/>- 身份证→称呼]
    SelectTransform --> SelectOutput{选择输出方式}
    SelectOutput -->|插入新列| InputNewColumn[输入新列名称]
    SelectOutput -->|覆盖现有列| SelectTarget[选择目标列]
    InputNewColumn --> ExecuteTransform[执行数据转换]
    SelectTarget --> ExecuteTransform
    ExecuteTransform --> UpdateTable
    
    ManageAction -->|清空数据| ClearData[确认清空<br/>重置为默认状态]
    ClearData --> UpdateTable
    
    %% 创建任务流程
    ManageAction -->|创建外呼任务| ValidateData{验证数据}
    ValidateData -->|无被叫号码| ShowError1[提示：请先添加被叫号码]
    ShowError1 --> ManageAction
    ValidateData -->|有数据| ShowConfig[显示任务配置对话框]
    
    ShowConfig --> LoadCallers[加载可用主叫号码]
    LoadCallers --> LoadAgents[加载AI智能体配置列表]
    LoadAgents --> ConfigForm[填写任务配置]
    
    ConfigForm --> SelectCallers[选择主叫号码<br/>可多选]
    SelectCallers --> SelectAgent[选择AI智能体配置<br/>自动生成任务名称]
    SelectAgent --> SetParams[设置任务参数<br/>- 重试次数<br/>- 开始时间<br/>- 结束时间<br/>- 任务描述]
    SetParams --> SubmitConfig{提交配置}
    
    SubmitConfig -->|确认| ValidateForm{表单验证}
    SubmitConfig -->|取消| ManageAction
    
    ValidateForm -->|主叫号码未选| ShowError2[提示：请选择主叫号码]
    ValidateForm -->|智能体未选| ShowError3[提示：请选择智能体配置]
    ValidateForm -->|必填项为空| ShowError4[提示：请填写必填项]
    ShowError2 --> ConfigForm
    ShowError3 --> ConfigForm
    ShowError4 --> ConfigForm
    
    ValidateForm -->|验证通过| CheckFields{校验必选字段}
    CheckFields -->|缺少必选字段| ShowError5[提示：缺少智能体<br/>要求的必选字段]
    ShowError5 --> ManageAction
    
    CheckFields -->|字段完整| ConfirmCreate{用户确认创建?}
    ConfirmCreate -->|否| ConfigForm
    ConfirmCreate -->|是| PrepareData[准备任务数据<br/>- 主叫号码列表<br/>- 被叫号码列表<br/>- 被叫属性Variables<br/>- 任务配置参数]
    
    PrepareData --> CallAPI[调用创建任务API<br/>POST /auto-callout-tasks/api]
    CallAPI --> SubmitTCCC[提交到TCCC系统<br/>创建自动外呼任务]
    SubmitTCCC --> APIResult{API响应}
    
    APIResult -->|成功| SaveRecord[保存任务记录到数据库]
    SaveRecord --> ShowSuccess[显示成功提示<br/>显示任务ID]
    ShowSuccess --> CloseModal[关闭配置对话框]
    CloseModal --> ManageAction
    
    APIResult -->|失败| ShowError6[显示错误信息]
    ShowError6 --> ConfigForm
    
    %% 样式定义
    classDef processStyle fill:#e1f5ff,stroke:#01579b,stroke-width:2px
    classDef decisionStyle fill:#fff9c4,stroke:#f57f17,stroke-width:2px
    classDef dataStyle fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef errorStyle fill:#ffebee,stroke:#c62828,stroke-width:2px
    classDef successStyle fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
    
    class CreatePage,DataManage,UpdateTable,ConfigForm processStyle
    class ListAction,DataInput,CheckMode,ManageAction,ValidateData,ValidateForm,CheckFields,ConfirmCreate,APIResult decisionStyle
    class ParseExcel,LoadData,PrepareData,CallAPI dataStyle
    class ShowError1,ShowError2,ShowError3,ShowError4,ShowError5,ShowError6 errorStyle
    class ShowSuccess,SaveRecord successStyle
```

## 功能模块说明

### 1. 任务列表管理 (auto-callout-tasks.ejs)

#### 主要功能
- **任务列表展示**：分页显示所有自动外呼任务
- **条件过滤**：支持按任务名称、任务ID、智能体ID筛选
- **任务详情查看**：调用TCCC API获取任务实时执行状态

#### 详情页面展示内容
- 基本信息：任务ID、状态、开始/结束时间、重试次数
- 主叫号码列表
- 被叫号码详情：包括号码、状态（初始/已接听/未接听/呼叫中/待重试）、会话数
- 统计信息：总号码数、各状态数量统计

### 2. 任务创建管理 (auto-callout-tasks-create.ejs)

#### 数据输入方式

##### Excel 导入
1. **使用Excel列名模式**
   - 上传Excel文件
   - 系统展示所有列供用户选择
   - 被叫号码列为必选项
   - 解析并导入选中的列数据

2. **使用表格列名模式**
   - 上传Excel文件
   - 系统自动匹配现有表格列名
   - 智能识别被叫号码列（支持"被叫号码"、"联系电话"、"电话"、"phone"等）
   - 自动填充匹配的列数据

##### 手动数据管理
- **列管理**：添加列、删除列、编辑列名、拖拽调整列顺序、调整列宽
- **行管理**：添加行、删除行、编辑单元格数据
- **数据转换**：
  - 身份证号 → 性别（男/女）
  - 身份证号 → 性别称呼（先生/女士）
  - 支持插入新列或覆盖现有列
- **批量操作**：清空所有数据

#### 任务配置流程

1. **主叫号码选择**
   - 从TCCC系统加载可用的主叫号码
   - 支持多选
   - 必填项

2. **AI智能体配置**
   - 加载已启用的智能体配置列表
   - 选择后自动填充AI智能体ID
   - 自动生成任务名称（配置名称_时间戳）
   - 必填项

3. **任务参数设置**
   - 重试次数（1-10次）
   - 最早开始时间
   - 最晚结束时间
   - 任务名称（可选，默认自动生成）
   - 任务描述（可选）

4. **数据验证**
   - 检查是否有被叫号码数据
   - 验证主叫号码已选择
   - 验证智能体配置已选择
   - 验证所有必填项已填写
   - 验证智能体要求的必选字段是否存在于数据表格中

5. **任务提交**
   - 准备任务数据（主叫号码、被叫号码、被叫属性Variables）
   - 调用后端API创建任务
   - 后端提交到TCCC系统
   - 保存任务记录到数据库
   - 显示创建成功及任务ID

## 关键验证点

### 表单验证
- ✅ 主叫号码列表不为空
- ✅ AI智能体配置已选择
- ✅ 重试次数在有效范围内
- ✅ 开始时间和结束时间已设置

### 数据验证
- ✅ 至少有一条被叫号码数据
- ✅ 智能体配置要求的必选字段完整

### 业务验证
- ✅ 主叫号码在TCCC系统中可用
- ✅ AI智能体配置处于启用状态
- ✅ 任务参数符合TCCC系统要求

## 技术架构

### 前端技术
- **框架**：原生JavaScript + Bootstrap 5
- **Excel解析**：XLSX.js
- **通知系统**：SweetAlert2
- **模块化设计**：
  - `TableManager`：表格管理
  - `ExcelHandler`：Excel导入处理
  - `DataTransformer`：数据转换
  - `TcccService`：TCCC服务调用

### 后端API
- **GET /auto-callout-tasks/api**：获取任务列表
- **GET /auto-callout-tasks/api/:id**：获取任务详情
- **POST /auto-callout-tasks/api**：创建自动外呼任务
- **GET /tccc/available-callers**：获取可用主叫号码
- **GET /tccc/auto-callout-task/:taskId**：获取TCCC任务详情
- **GET /ai-agent-config/api/active**：获取启用的智能体配置

### 数据库
- **Auto_Callout_Tasks**：自动外呼任务记录表
  - 任务基本信息
  - TCCC任务ID
  - 关联的智能体配置ID
  - 任务创建时间

## 用户体验优化

### 交互优化
- 拖拽上传Excel文件
- 列宽度可调整
- 列顺序可拖拽
- 实时表单验证
- 友好的错误提示

### 视觉优化
- 现代化渐变色设计
- 动画过渡效果
- 响应式布局
- 悬浮按钮设计

### 性能优化
- 分页加载任务列表
- 前端Excel解析（减少服务器负载）
- 按需加载TCCC数据
- 智能缓存策略

## 如何生成流程图图片

### 方法一：使用 Mermaid CLI（推荐）

1. 安装 Mermaid CLI：
```bash
npm install -g @mermaid-js/mermaid-cli
```

2. 生成图片：
```bash
# 生成 PNG 格式
mmdc -i docs/auto-callout-tasks-flowchart.mmd -o docs/auto-callout-tasks-flowchart.png -w 3000 -H 4000

# 生成 SVG 格式（矢量图，推荐）
mmdc -i docs/auto-callout-tasks-flowchart.mmd -o docs/auto-callout-tasks-flowchart.svg

# 生成 PDF 格式
mmdc -i docs/auto-callout-tasks-flowchart.mmd -o docs/auto-callout-tasks-flowchart.pdf
```

### 方法二：使用在线工具

访问以下在线工具之一：
- [Mermaid Live Editor](https://mermaid.live/)
- [Mermaid Chart](https://www.mermaidchart.com/)

将 `auto-callout-tasks-flowchart.mmd` 文件内容复制到编辑器中，然后导出为图片。

### 方法三：使用 VS Code 插件

1. 安装 VS Code 插件：
   - [Markdown Preview Mermaid Support](https://marketplace.visualstudio.com/items?itemName=bierner.markdown-mermaid)
   - [Mermaid Markdown Syntax Highlighting](https://marketplace.visualstudio.com/items?itemName=bpruitt-goddard.mermaid-markdown-syntax-highlighting)

2. 在 VS Code 中打开本 Markdown 文件
3. 使用预览功能查看流程图
4. 右键点击流程图 → 导出为图片

### 方法四：使用 Puppeteer（Node.js）

创建一个脚本 `generate-flowchart.js`：

```javascript
const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
  const mermaidCode = fs.readFileSync('docs/auto-callout-tasks-flowchart.mmd', 'utf8');
  
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  await page.setViewport({ width: 3000, height: 4000 });
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
    </head>
    <body>
      <div class="mermaid">
        ${mermaidCode}
      </div>
      <script>
        mermaid.initialize({ startOnLoad: true, theme: 'default' });
      </script>
    </body>
    </html>
  `;
  
  await page.setContent(html);
  await page.waitForSelector('.mermaid svg');
  
  const element = await page.$('.mermaid');
  await element.screenshot({ path: 'docs/auto-callout-tasks-flowchart.png' });
  
  await browser.close();
  console.log('流程图已生成：docs/auto-callout-tasks-flowchart.png');
})();
```

运行：
```bash
npm install puppeteer
node generate-flowchart.js
```

## 相关文件

- `views/auto-callout-tasks.ejs`：任务列表页面
- `views/auto-callout-tasks-create.ejs`：任务创建页面
- `src/auto-callout-task/`：后端业务逻辑
- `static/js/auto-callout-tasks/`：前端功能模块

## 更新记录

- 2025-01-XX：初始版本，完整业务流程图


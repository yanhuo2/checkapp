# AB类异常检出统计功能设计方案

## 一、需求概述

### 1.1 业务背景
AI工作流处理客户体检数据时,会识别出A类和B类异常结果。需要记录、统计和展示这些异常结果,帮助医院管理人员了解重要异常检出情况和随访完成情况。

### 1.2 核心功能
1. **数据存储**:保存AI识别的AB类异常数据
2. **检后报表**:统计各医院每月的异常检出率和随访完成率
3. **异常列表**:查看AB类异常用户详细列表
4. **任务详情**:在随访任务详情页展示AB类异常明细

---

##二、数据库设计

###  2.1 设计思路

由于AI模型一次推理会生成多个异常项目(对象数组),但**思考过程是共同的**,因此采用**主表+明细表**的设计:
- **主表**:存储批次级别的信息(订单、客户、分类类型、思考过程等)
- **明细表**:存储每个异常项目的具体信息(项目名称、结果、原因等)

### 2.2 表结构设计

#### 2.2.1 主表:`abnormal_classification_batch` (异常分类批次表)

**用途**:存储AI一次推理的批次信息,包含思考过程

**字段列表**:
- `id` - 主键ID,自增
- `order_id` - 订单ID,关联orders表
- `customer_id` - 客户ID,关联customer表
- `classification_type` - 分类类型,枚举('A', 'B')
- `exam_category` - 检查类别,枚举('lab'-检验, 'imaging'-影像)
- `ai_thinking_process` - AI思考过程,TEXT类型,用于调试
- `created_by` - 创建人,VARCHAR(50),默认'system'
- `created_at` - 创建时间,DATETIME

**索引**:
- 主键索引:`id`
- 普通索引:`order_id`, `customer_id`, `classification_type`, `exam_category`, `created_at`

#### 2.2.2 明细表:`abnormal_classification_item` (异常分类项目明细表)

**用途**:存储每个异常项目的详细信息

**字段列表**:
- `id` - 主键ID,自增
- `batch_id` - 关联批次表ID
- `item_name` - 检查项目名称,VARCHAR(255)
- `result` - 检查结果,TEXT
- `reason` - 分类原因,TEXT
- `created_at` - 创建时间,DATETIME

**索引**:
- 主键索引:`id`
- 普通索引:`batch_id`, `item_name`
- 外键:`batch_id` 关联 `abnormal_classification_batch.id`,级联删除

### 2.3 数据关系

```
orders (订单表)
  ↓ 1:N
abnormal_classification_batch (批次表)
  ↓ 1:N
abnormal_classification_item (明细表)
```

---

## 三、后端设计

### 3.1 模块结构

#### 3.1.1 Entity层
创建两个实体类:
- `AbnormalClassificationBatch` - 批次实体
- `AbnormalClassificationItem` - 明细实体

使用TypeORM装饰器定义字段映射和关系。

#### 3.1.2 Repository层
无需单独创建,使用TypeORM自动生成的Repository。

#### 3.1.3 Service层

**AbnormalClassificationService**:
- `saveBatchWithItems()` - 保存批次和明细(事务处理)
- `getOrderAbnormalDetails()` - 查询订单的AB类异常明细
- `getStatistics()` - 统计查询(总检数量、AB类数量、百分比等)
- `getUserList()` - 查询AB类用户列表(分页)
- `calculateFollowupRate()` - 计算随访完成率

#### 3.1.4 Controller层

**AbnormalClassificationController**:
- `GET /abnormal-statistics/report` - 获取检后报表统计
- `GET /abnormal-statistics/user-list` - 获取AB类用户列表
- `GET /abnormal-statistics/order/:orderId/details` - 获取订单AB类明细

### 3.2 WorkflowService改造

#### 3.2.1 修改`processWorkflowResults`方法

**功能扩展**:
- 新增处理AB类异常结果的逻辑
- 接收工作流返回的4种类型数据:
  - `abnormal_a_lab` - A类检验异常
  - `abnormal_a_imaging` - A类影像异常
  - `abnormal_b_lab` - B类检验异常
  - `abnormal_b_imaging` - B类影像异常

**处理流程**:
1. 判断工作流返回结果中是否包含AB类数据
2. 如果存在,调用`processAbnormalClassifications`方法
3. 保存成功后返回处理结果

#### 3.2.2 新增`processAbnormalClassifications`方法

**功能**:解析并保存AB类异常数据

**处理逻辑**:
1. 遍历4种类型的AB类数据
2. 对每种类型:
   - 解析JSON(支持字符串或对象类型)
   - 提取思考过程字段
   - 提取异常项目数组
   - 创建批次记录
   - 批量创建明细记录
3. 记录日志

**JSON结构约定**:
- 根对象包含`thinking_process`(或`思考过程`)字段 - 存储思考过程
- 根对象包含`items`(或`检查项目`)数组 - 存储异常项目列表
- 每个项目包含:`Item`/`检查名称`、`result`/`检查结果`、`reason`/`原因`

### 3.3 统计逻辑设计

#### 3.3.1 检后报表统计

**统计维度**:
- 总检数量:统计时间范围内的订单数
- A类异常数:去重统计有A类异常的订单数
- A类异常百分比:A类数量 / 总检数量 × 100%
- B类异常数:去重统计有B类异常的订单数
- B类异常百分比:B类数量 / 总检数量 × 100%
- A类随访完成率:计算逻辑见下方
- B类随访完成率:计算逻辑见下方

**查询要点**:
- 时间筛选基于`orders.Order_Time`字段
- 异常数量需要DISTINCT去重订单ID
- 支持按医院筛选

#### 3.3.2 随访完成率计算逻辑

> **重要修正**:不写死"重要结果随访任务",而是动态查找AB类对应的随访任务

**计算步骤**:
1. 查询指定分类类型(A或B)、时间范围、医院的所有订单ID
2. 通过`followup_task.order_id`查找这些订单对应的**所有**随访任务
3. 统计总任务数和已完成任务数(`status = 'completed'`)
4. 完成率 = 已完成数 / 总任务数 × 100%

**注意事项**:
- 一个订单可能有多个随访任务
- 只统计与AB类订单关联的随访任务
- 不限定随访任务类型,统计该订单的所有随访任务

#### 3.3.3 AB类用户列表查询

**查询字段**:
- 批次ID
- 订单ID、订单号、订单时间
- 客户ID、客户姓名
- 随访任务类型(通过`followup_task.dict_id`关联`followup_task_dict`表)
- 任务状态(completed/pending/processing/cancelled)
- 分配客服(通过`followup_task.staff_id`关联`user`表的`ID`和`Name`字段)
- 任务ID(用于跳转详情)

**查询逻辑**:
- 通过批次表的`order_id`和`customer_id`关联随访任务表
- 支持分页查询
- 按订单时间倒序排列

---

## 四、前端设计

### 4.1 技术栈

**确认的技术栈**:
- 模板引擎:EJS
- 后端框架:NestJS
- 前端框架:原生JavaScript + Bootstrap 5
- 图表库:Chart.js(如需图表)

### 4.2 页面结构

参考现有统计页面结构(如`views/statistics/followup-overview.ejs`):
```
┌──────────────────────────────────────┐
│  导航栏(固定顶部,统计数据下拉菜单)  │
├──────────────────────────────────────┤
│  面包屑导航                          │
├──────────────────────────────────────┤
│  筛选条件区域                        │
│  - 时间筛选(月/年/季度/自定义)      │
│  - 医院筛选                          │
│  - 查询按钮                          │
├──────────────────────────────────────┤
│  统计表格                            │
│  (Bootstrap Table组件)               │
└──────────────────────────────────────┘
```

### 4.3 检后报表页面

#### 4.3.1 文件位置
`views/statistics/abnormal-detection-report.ejs`

#### 4.3.2 导航菜单更新
在`views/partials/navigation.ejs`的"统计数据"下拉菜单中新增:
```html
<h6 class="dropdown-header">检后统计</h6>
<a class="dropdown-item" href="/statistics/abnormal-detection-report">异常检出率报表</a>
```

#### 4.3.3 页面元素

**筛选区域**:
- 筛选方式选择:单选按钮组(月份/年份/季度/自定义)
- 月份选择器:只在选择"月份"时显示
- 年份选择器:只在选择"年份"或"季度"时显示
- 季度下拉框:只在选择"季度"时显示
- 自定义时间段:开始日期+结束日期,只在选择"自定义"时显示
- 医院下拉框(可选)
- 查询按钮

**统计表格**:
- 表头:统计周期 | 总检数量 | A类异常数 | A类异常百分比 | A类随访完成率 | B类异常数 | B类异常百分比 | B类随访完成率
- A类和B类的百分比列使用链接样式,点击跳转到用户列表
- 使用Bootstrap Table组件,支持排序

### 4.4 AB类用户列表页面

#### 4.4.1 实现方式
使用Bootstrap Modal模态框展示,无需新建独立页面

#### 4.4.2 触发方式
点击检后报表中的A类或B类百分比链接

#### 4.4.3 模态框内容
- 标题:"A类异常用户列表"或"B类异常用户列表"
- 表格列:客户姓名 | 订单号 | 体检时间 | 随访任务类型 | 任务完成情况 | 分配客服 | 操作
- 任务完成情况列使用Badge组件(completed-绿色,pending-黄色,processing-蓝色,cancelled-灰色)
- 操作列:查看详情按钮,点击跳转到任务详情页(新标签页)
- 分页组件:使用Bootstrap Pagination

### 4.5 任务详情页修改

#### 4.5.1 修改位置
`views/followup-tasks.ejs`或对应的任务详情模板

#### 4.5.2 新增展示区域
在任务详情Card中新增一个折叠面板(Collapse):

**标题**: "AB类异常检出明细"

**内容结构**:
- 按批次分组显示(A类-检验、A类-影像、B类-检验、B类-影像)
- 每个批次作为一个折叠项
- 折叠项标题显示:分类类型 + 检查类别
- 折叠项内容:
  - 异常项目表格(项目名称 | 检查结果 | 分类原因)
  - 思考过程区域(可折叠,用于调试)

**样式要点**:
- 使用Bootstrap Accordion组件
- 思考过程使用`<pre>`标签显示,保留格式
- 思考过程默认折叠,减少页面长度

---

## 五、API接口设计

### 5.1 检后报表统计接口

**路径**: `GET /api/abnormal-statistics/report`

**Query参数**:
- `filterType`: 筛选类型(month/year/quarter/custom)
- `month`: 月份(YYYY-MM格式,filterType=month时使用)
- `year`: 年份(YYYY格式,filterType=year或quarter时使用)
- `quarter`: 季度(1-4,filterType=quarter时使用)
- `startDate`: 开始日期(YYYY-MM-DD格式,filterType=custom时使用)
- `endDate`: 结束日期(YYYY-MM-DD格式,filterType=custom时使用)
- `hospitalId`: 医院ID(可选)

**返回格式**:
```json
{
  "success": true,
  "data": {
    "period": "2026-01",
    "totalOrders": 1500,
    "aTypeCount": 120,
    "aTypePercentage": "8.00",
    "aFollowupRate": "75.50",
    "bTypeCount": 80,
    "bTypePercentage": "5.33",
    "bFollowupRate": "82.30"
  }
}
```

### 5.2 AB类用户列表接口

**路径**: `GET /api/abnormal-statistics/user-list`

**Query参数**:
- `classificationType`: 分类类型('A'或'B')
- `startDate`: 开始日期
- `endDate`: 结束日期
- `hospitalId`: 医院ID(可选)
- `page`: 页码(默认1)
- `pageSize`: 每页数量(默认20)

**返回格式**:
```json
{
  "success": true,
  "data": {
    "list": [
      {
        "batchId": 1,
        "orderId": 1001,
        "orderCode": "ORD2026010001",
        "orderTime": "2026-01-05 10:30:00",
        "customerId": 5001,
        "customerName": "张三",
        "taskTypeName": "重要结果随访任务",
        "taskStatus": "completed",
        "staffName": "李医生",
        "taskId": 2001
      }
    ],
    "total": 120,
    "page": 1,
    "pageSize": 20
  }
}
```

### 5.3 订单AB类明细接口

**路径**: `GET /api/abnormal-statistics/order/:orderId/details`

**路径参数**:
- `orderId`: 订单ID

**返回格式**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "classificationType": "A",
      "examCategory": "lab",
      "examCategoryName": "检验",
      "aiThinkingProcess": "AI思考过程文本...",
      "items": [
        {
          "itemName": "血糖",
          "result": "8.5 mmol/L",
          "reason": "空腹血糖偏高,建议复查"
        }
      ]
    }
  ]
}
```

---

## 六、实现范围明确

> **重要提醒**:本设计方案**仅实现**明确提及的功能,不添加任何额外功能。

### ✅ 实现功能清单
1. 创建abnormal_classification_batch和abnormal_classification_item两张表
2. 修改WorkflowService,新增AB类数据解析和保存逻辑
3. 创建AbnormalClassificationService,实现统计和查询方法
4. 创建AbnormalClassificationController,提供3个API接口
5. 创建检后报表页面(EJS模板),实现时间筛选和统计展示
6. 实现AB类用户列表模态框
7. 修改任务详情页,新增AB类异常展示区域
8. 更新导航菜单,新增"异常检出率报表"入口

### ❌ 不实现功能
- 数据导出功能
- 打印功能
- 除上述外的其他统计维度
- AB类数据的手动编辑功能
- 历史数据对比功能
- 趋势图表展示

---

## 七、数据流转

```
AI工作流 → 返回JSON
  ↓
WorkflowService.processWorkflowResults()
  ↓
WorkflowService.processAbnormalClassifications()
  ↓ 解析JSON,创建批次和明细
abnormal_classification_batch (主表)
abnormal_classification_item (明细表)
  ↓ 统计查询
AbnormalClassificationService
  ↓ Controller API
前端EJS页面 + 原生JS
```

---

## 八、关键注意事项

### 8.1 思考过程字段用途

**不是Debug模式控制**:
- 思考过程字段直接保存,不需要特殊的Debug开关
- 前端展示时做折叠处理,避免页面过长
- 用途:帮助开发人员调试和排查问题

### 8.2 随访完成率计算

**不写死任务类型**:
- 不能固定为"重要结果随访任务"
- 应该查询AB类订单对应的**所有**随访任务
- 统计这些任务的完成情况

### 8.3 用户表确认
- 表名:`user`
- 客服ID字段:`staff_id` (在followup_task表中)
- 关联字段:`user.ID`和`user.Name`

### 8.4 时间筛选实现
- 支持4种方式:月份、年份、季度、自定义
- 前端使用原生Date对象或Bootstrap Datepicker
- 后端根据filterType解析对应的时间字段

### 8.5 前端技术栈
- **不使用Vue**
- 使用原生JavaScript + Bootstrap 5
- 使用EJS模板引擎
- 参考现有统计页面的实现风格

---

## 九、开发顺序建议

### 第一阶段:数据库和后端基础(2-3天)
1. 编写数据库迁移脚本
2. 创建Entity实体类
3. 修改WorkflowService,实现AB类数据保存
4. 测试数据保存功能

### 第二阶段:统计服务和API(2-3天)
1. 开发AbnormalClassificationService各方法
2. 创建Controller和API接口
3. 编写API单元测试
4. 测试数据准确性

### 第三阶段:前端开发(3-4天)
1. 创建检后报表EJS页面
2. 实现时间筛选和API调用
3. 开发AB类用户列表模态框
4. 修改任务详情页,新增AB类展示
5. 更新导航菜单

### 第四阶段:联调和测试(1-2天)
1. 前后端联调
2. 数据准确性验证
3. 功能完整性测试
4. 用户体验优化

---

## 十、问题确认记录

根据用户反馈,以下问题已确认:

1. ✅ **表结构设计**:采用主表+明细表方案(思考过程在主表,明细在明细表)
2. ✅ **字段设计**:增加`created_by`字段,默认值'system'
3. ✅ **随访任务类型**:动态查找AB类对应的所有随访任务,不写死
4. ✅ **用户表名**:确认为`user`表
5. ✅ **报表时间范围**:支持月份/年份/季度/自定义时间段选择
6. ✅ **页面结构**:参考现有统计界面,固定导航栏+统计表格
7. ✅ **前端技术栈**:NestJS+EJS+原生JS+Bootstrap,不使用Vue
8. ✅ **思考过程字段**:直接用于调试,不需要Debug模式控制

---

#### AI工作流JSON返回格式

AI工作流返回的JSON格式如下:

```json
{
  "text": "健康分析内容...",
  "scriptText": "随访话术...",
  "ABJSON": {
    "abnormal_a_lab": {
      "thinking_process": "思考过程...",
      "items": [
        {
          "Item": "空腹血糖",
          "result": "8.5 mmol/L",
          "reason": "超过正常范围,建议复查"
        }
      ]
    },
    "abnormal_a_imaging": {...},
    "abnormal_b_lab": {...},
    "abnormal_b_imaging": {...}
  }
}
```

**关键点:**
- AB类异常数据统一放在`ABJSON`字段中
- `ABJSON`可能是JSON字符串或对象
- 每个分类类型都包含`thinking_process`(或`思考过程`)和`items`数组
- `items`数组中每个项目包含:`Item`(或`检查名称`)、`result`(或`检查结果`)、`reason`(或`原因`)
- 支持中英文字段名
        "Item": "肺部CT",
        "result": "右肺下叶见小结节影",
        "reason": "需要定期复查"
      }
  "abnormal_b_lab": { /* 同上结构 */ },
  "abnormal_b_imaging": { /* 同上结构 */ }
}
```

**字段说明**:
- `thinking_process`:该批次的AI思考过程
- `items`:异常项目数组
- 每个item包含:`Item`(项目名)、`result`(结果)、`reason`(原因)

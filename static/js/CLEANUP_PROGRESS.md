# Customer-Health.js 清理进度报告

## 📊 清理统计

- **原始文件**: 12,497 行
- **当前文件**: ~10,600 行
- **已删除**: ~1,900 行代码
- **删除比例**: 约 15%

## ✅ 已完成清理

### 1. 模拟数据 (约300行)
- ✅ `callRecordsData` - 模拟随访记录数据
- ✅ `followupPlansData` - 模拟随访计划数据

### 2. 通话录制相关函数 (约200行)
- ✅ `startCallRecording()` 
- ✅ `endCall()`
- ✅ `addCallRecord()`
- ✅ `generateMockTranscription()`
- ✅ `generateRandomRating()`

### 3. 通话记录管理函数 (约500行)
- ✅ `renderCallRecords()`
- ✅ `getCallStatusText()`
- ✅ `getAverageRating()`
- ✅ `updateCallStats()`
- ✅ `viewCallDetails()`
- ✅ `viewTranscription()`
- ✅ `createFollowupFromCall()`
- ✅ `createFollowupFromCallRecord()`
- ✅ `associateWithPlan()`
- ✅ `createPlanFromRecord()`

### 4. 部分随访计划管理函数 (约900行)
- ✅ 大部分依赖模拟数据的计划管理函数已删除

## ⚠️ 仍需处理

### 1. 剩余引用 callRecordsData 和 followupPlansData 的函数
根据grep搜索结果，还有约 **40+ 处引用**需要处理：

#### 筛选相关
- `applyFilterToFollowupData()` - 第778-780行
- `getCurrentCustomerFollowupRecords()` - 第1066-1068行

#### 随访计划相关  
- `viewAllFollowupRecords()` - 仍在引用
- `renderFollowupPlans()` - 仍有残留引用
- `updateFollowupOverview()` - 第1649-1655行
- `renderCalendar()` - 第1723-1751行
- `selectCalendarDay()` - 第2160-2162行
- `viewPlanDetails()` - 第2456-2460行
- `executePlan()` - 第2463-2540行及后续
- `editPlan()` - 第2776-2780行
- `deletePlan()` - 第2783-2791行

#### 转录相关
- `copyTranscription()` - 第2967-2973行
- `exportTranscription()` - 第2978-2996行

#### 记录创建相关
- 多处在创建记录时引用 `callRecordsData.push()` 和 `followupPlansData.push()`

### 2. 大量模态框HTML生成函数 (约1000行)
这些函数生成大量HTML字符串，占用大量空间但很多已经不再使用：
- `showAdvancedFilterModal()` - 第476行开始
- `showCallDetailsModal()`
- `showTranscriptionModal()`
- `showPlanDetailsModal()`
- `showEditPlanModal()`
- `showTaskCompletionModal()` - 第1197行开始
- 等等...

### 3. 筛选和过滤功能 (约500行)
- `filterCallRecords()`
- `addAdvancedFilterEventListeners()`
- `updateFilterSummary()`
- `updateFilterStatusDisplay()`
- 相关的模态框代码

### 4. 任务管理相关 (约300行)
- `renderPendingTasks()` - 第967行
- `renderTaskRecordsPreview()` - 第1030行
- `executeTask()`
- `viewTaskDetails()`

## 📋 推荐的下一步操作

### 方案1: 彻底清理 (推荐)
由于还有大量依赖模拟数据的代码分散在文件各处，建议：

1. **备份当前文件**
   ```bash
   cp static/js/customer-health.js static/js/customer-health-$(date +%Y%m%d%H%M%S).js
   ```

2. **使用正则表达式批量清理**
   - 删除所有引用 `callRecordsData` 的函数
   - 删除所有引用 `followupPlansData` 的函数
   - 删除所有大型模态框HTML生成函数

3. **保留的核心功能**
   - 页面初始化 (`initializeCustomerHealth`)
   - 客户数据加载 (`loadCustomerData`, `fillCustomerBasicInfo`)
   - 基本信息编辑 (`editBasicInfo`, `saveBasicInfo`)
   - 健康方案管理 (如果需要)
   - 导航和工具函数

### 方案2: 创建精简版本 (最佳)
创建新文件 `customer-health-clean.js`，只包含：
- 页面初始化逻辑 (~200行)
- 客户数据加载和展示 (~300行)
- 基本信息管理 (~200行)
- 必要的工具函数 (~100行)
- **总计**: 约800-1000行的精简代码

然后在 `customer-health.ejs` 中替换引用：
```html
<!-- 旧的 -->
<script src="/static/js/customer-health.js"></script>

<!-- 新的 -->
<script src="/static/js/customer-health-clean.js"></script>
```

### 方案3: 逐步替换
保持当前清理进度，但标记所有依赖模拟数据的函数为"已弃用"，然后：
1. 检查 views 文件中哪些函数仍在使用
2. 逐个替换为 API 调用或删除
3. 最终删除所有未使用的代码

## 🔍 待确认事项

在进一步清理之前，需要确认：

1. **views 文件中是否还在调用这些函数？**
   ```bash
   grep -r "renderCallRecords\|renderFollowupPlans\|viewCallDetails" views/customer-health/
   ```

2. **是否有其他JS文件依赖这些函数？**
   ```bash
   grep -r "renderCallRecords\|renderFollowupPlans" static/js/
   ```

3. **随访功能是否已经迁移到其他模块？**
   - 检查 `followup-operations.js`
   - 检查 `followup-panel-operations.js`

## 💡 建议

鉴于代码复杂度和残留引用的数量，**强烈推荐方案2（创建精简版本）**，原因：

1. ✅ 安全 - 不影响现有文件
2. ✅ 清晰 - 只包含需要的功能
3. ✅ 可测试 - 易于验证功能完整性
4. ✅ 可回滚 - 保留原文件作为备份

是否需要我帮你创建这个精简版本？

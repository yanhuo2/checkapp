# 随访任务生成规则迁移指南

## 概述

本文档说明如何将原有的硬编码Handler迁移到规则引擎配置。

## 迁移状态

✅ **已完成**: 代码已切换到规则引擎模式  
⚠️ **待完成**: 需要在规则引擎中配置对应的规则

## 原有Handler列表

### 1. 重大阳性随访 (SeriousAbnormalFollowupHandler)

**优先级**: 3  
**任务类型编码**: `after_check_critical`  
**任务优先级**: `high`

**触发条件**:
- 必须存在小结报告
- 小结报告标记为重大阳性 (isCritical = 1)
- 如果是黄冈市中心医院，需要排除职业体检和入职体检

**规则配置示例**:

```javascript
// 数据源配置
{
  "relations": [
    {
      "entity": "Summary",
      "alias": "summaries"
    }
  ]
}

// 脚本
const { order, customer, summaries, hospitalConfig } = context;

// 检查是否存在小结
if (!summaries || summaries.length === 0) {
  return { matched: false, tasks: [] };
}

// 检查是否存在重大阳性小结
const criticalSummaries = summaries.filter(s => s.isCritical === 1);
if (criticalSummaries.length === 0) {
  return { matched: false, tasks: [] };
}

// 如果是中心医院，剔除职业体检和入职体检
if (hospitalConfig?.configValue === "黄冈市中心医院") {
  if (order.bizType === "职业体检" || order.subBizType === "入职体检") {
    return { matched: false, tasks: [] };
  }
}

// 构建备注信息
const diagnosisNames = criticalSummaries
  .map(s => s.diagnosisName)
  .join("、");

return {
  matched: true,
  tasks: [{
    customerId: customer.ID,
    priority: "high",
    notes: `重大阳性发现: ${diagnosisNames}`,
    order_id: order.ID,
    group_id: order.hospitalId || 0
  }]
};
```

---

### 2. VIP随访 (VipFollowupHandler)

**优先级**: 4  
**任务类型编码**: `after_check_vip`  
**任务优先级**: `high`

**触发条件**:
- 订单标记为VIP (isVip = 1)，或
- 订单实际消费金额 >= 2500元
- 如果是黄冈市中心医院，需要排除职业体检和入职体检

**规则配置示例**:

```javascript
// 数据源配置
{
  "relations": []
}

// 脚本
const { order, customer, hospitalConfig } = context;
const VIP_AMOUNT_THRESHOLD = 2500;

// 如果是中心医院，剔除职业体检和入职体检
if (hospitalConfig?.configValue === "黄冈市中心医院") {
  if (order.bizType === "职业体检" || order.subBizType === "入职体检") {
    return { matched: false, tasks: [] };
  }
}

// 检查VIP条件
const isVip = order.isVip === 1;
const isHighValue = order.charge >= VIP_AMOUNT_THRESHOLD;

if (!isVip && !isHighValue) {
  return { matched: false, tasks: [] };
}

// 确定原因
const reason = isVip 
  ? "VIP客户" 
  : `消费金额${order.charge}元`;

return {
  matched: true,
  tasks: [{
    customerId: customer.ID,
    priority: "high",
    notes: `VIP客户随访 (${reason})`,
    order_id: order.ID,
    group_id: order.hospitalId || 0
  }]
};
```

---

### 3. 普通随访 (NormalFollowupHandler)

**优先级**: 5  
**任务类型编码**: `after_check_normal`  
**任务优先级**: `normal`

**触发条件**:
- 检查项目数量 > 3
- 如果是黄冈市中心医院，需要排除职业体检和入职体检

**规则配置示例**:

```javascript
// 数据源配置
{
  "relations": [
    {
      "entity": "OrderExam",
      "alias": "exams",
      "aggregate": {
        "enabled": true,
        "functions": {
          "examCount": "COUNT(oe.ID)"
        }
      }
    }
  ]
}

// 脚本
const { order, customer, aggregates, hospitalConfig } = context;

// 如果是中心医院，剔除职业体检和入职体检
if (hospitalConfig?.configValue === "黄冈市中心医院") {
  if (order.bizType === "职业体检" || order.subBizType === "入职体检") {
    return { matched: false, tasks: [] };
  }
}

// 检查项目数量
const examCount = aggregates?.examCount || 0;
if (examCount <= 3) {
  return { matched: false, tasks: [] };
}

return {
  matched: true,
  tasks: [{
    customerId: customer.ID,
    priority: "normal",
    notes: `检后随访 (检查项目数: ${examCount})`,
    order_id: order.ID,
    group_id: order.hospitalId || 0
  }]
};
```

---

## 规则配置步骤

### 1. 访问规则管理界面

访问: `http://your-domain/followup-task-rules`

### 2. 创建规则

点击"新建规则"按钮，依次创建3条规则：

#### 规则1: 重大阳性随访

- **规则描述**: 重大阳性随访
- **任务类型**: 选择对应的任务类型（根据task_dict_id）
- **触发类型**: ORDER_SYNC (订单同步)
- **优先级**: 3
- **停止执行**: ✅ 勾选
- **去重策略**: CHECK_TODAY_ANY_TYPE
- **检查任务类型**: `["after_check_critical", "after_check_vip", "after_check_normal"]`
- **数据源配置**: 复制上方的数据源配置
- **脚本**: 复制上方的脚本

#### 规则2: VIP随访

- **规则描述**: VIP随访
- **任务类型**: 选择对应的任务类型
- **触发类型**: ORDER_SYNC (订单同步)
- **优先级**: 4
- **停止执行**: ✅ 勾选
- **去重策略**: CHECK_TODAY_ANY_TYPE
- **检查任务类型**: `["after_check_critical", "after_check_vip", "after_check_normal"]`
- **数据源配置**: 复制上方的数据源配置
- **脚本**: 复制上方的脚本

#### 规则3: 普通随访

- **规则描述**: 普通随访
- **任务类型**: 选择对应的任务类型
- **触发类型**: ORDER_SYNC (订单同步)
- **优先级**: 5
- **停止执行**: ✅ 勾选
- **去重策略**: CHECK_TODAY_ANY_TYPE
- **检查任务类型**: `["after_check_critical", "after_check_vip", "after_check_normal"]`
- **数据源配置**: 复制上方的数据源配置
- **脚本**: 复制上方的脚本

### 3. 启用规则

创建完成后，确保所有规则都处于"已启用"状态。

### 4. 测试规则

使用"测试"功能验证规则是否正常工作：

```bash
POST /api/followup-task-rules/:id/execute
{
  "orderId": 123,
  "username": "test"
}
```

---

## 回退方案

如果规则引擎出现问题，可以快速回退到传统Handler模式：

### 1. 修改代码

在 `followup-task-generator.service.ts` 中：

1. 取消构造函数中Handler初始化的注释（第64-73行）
2. 取消 `generateFollowupTask` 方法中传统Handler代码的注释（第122-244行）
3. 修改第108行的 `return false;` 为继续执行Handler逻辑

### 2. 重启服务

```bash
npm run build
pm2 restart check-in-app
```

---

## 优势对比

### 传统Handler模式

❌ 每次修改需要改代码  
❌ 需要重新编译部署  
❌ 缺乏灵活性  
❌ 难以追踪变更历史  

### 规则引擎模式

✅ 通过界面配置，无需改代码  
✅ 实时生效，无需重启  
✅ 支持版本控制  
✅ 完整的执行日志  
✅ 支持灵活的数据加载  
✅ 支持复杂的脚本逻辑  

---

## 注意事项

1. **优先级顺序**: 数字越小优先级越高，规则按优先级顺序执行
2. **停止策略**: 勾选"停止执行"后，匹配成功就不再执行后续规则
3. **去重策略**: 建议使用 `CHECK_TODAY_ANY_TYPE` 避免重复生成任务
4. **脚本安全**: 脚本在VM2沙箱中执行，有5秒超时限制
5. **测试充分**: 正式上线前务必充分测试各种场景

---

## 相关文档

- [规则引擎使用指南](./followup-task-rule-guide.md)
- [脚本编写指南](./followup-task-script-guide.md)
- [API接口文档](./followup-task-rule-api.md)

---

## 联系支持

如有问题，请联系技术支持团队。

# 随访任务生成系统

## 概述

随访任务生成系统基于老系统的任务中心功能移植而来，实现了自动化的随访任务生成逻辑。系统采用**责任链模式**，根据订单和客户的不同特征自动生成相应类型的随访任务。

## 功能特性

### 1. 检后随访任务（非定时任务）

在数据同步队列处理时自动触发，通过责任链模式按优先级生成：

#### 1.1 重大阳性随访任务
- **优先级**: 3 (最高)
- **任务类型编码**: `serious_after_check`
- **生成条件**:
  - 必须存在小结报告
  - 小结报告标记为重大阳性 (`isCritical = 1`)
- **任务优先级**: `high`

#### 1.2 VIP检后随访任务
- **优先级**: 4
- **任务类型编码**: `vip_after_check`
- **生成条件**:
  - 订单标记为VIP (`isVip = 1`)
  - 或订单消费金额 ≥ 2500元
- **任务优先级**: `high`

#### 1.3 普通检后随访任务
- **优先级**: 6 (最低，兜底)
- **任务类型编码**: `after_check`
- **生成条件**:
  - 订单消费金额 ≥ 500元
- **任务优先级**: `normal`

### 2. 复查提醒任务（定时任务）

需要手动调用或通过定时任务触发：

#### 2.1 重大阳性复查提醒任务
- **任务类型编码**: `serious_reminder`
- **生成规则**:
  - 查找4个月前有重大阳性发现的订单
  - 判断客户是否已复查（4个月内是否有新订单）
  - 如果未复查，生成复查提醒任务
- **任务优先级**: `high`

#### 2.2 年度复查提醒任务
- **任务类型编码**: `yearly_reminder`
- **生成规则**:
  - 查找1年前（减去30天容差期）的订单
  - 订单类型必须是"个检"
  - 原始费用 ≥ 500元
  - 检查项目数量 > 3项
  - 判断客户是否已进行年度复查（检查项目数量>3的订单）
  - 如果未复查，生成年度复查提醒任务
- **任务优先级**: `normal`

## 核心设计

### 责任链模式

检后随访任务采用责任链模式，按优先级（Sort值）从小到大依次处理：

```
重大阳性随访 (Sort=3)
    ↓ (如果不满足条件)
VIP检后随访 (Sort=4)
    ↓ (如果不满足条件)
普通检后随访 (Sort=6)
```

**特点**:
- 高优先级Handler先执行
- 一旦某个Handler成功处理，停止后续Handler
- 确保每个订单只生成一个随访任务

**依赖注入设计**:
- Handler通过依赖注入自动注入到 `FollowupTaskGeneratorService`
- 服务启动时自动按Sort值排序Handler
- 调用方无需关心Handler的管理和排序
- 符合单一职责原则，服务内部封装Handler逻辑

### 任务去重逻辑

在生成任务前，系统会检查是否已存在相同类型的任务：

1. **如果存在pending状态的任务**：删除原有任务，重新创建
2. **如果存在其他状态的任务**：跳过任务生成

### 详细日志记录

每次任务生成或删除都会记录到 `Followup_Task_Generate_Log` 表：

- **标题**: 任务生成的描述
- **数据量**: 处理的订单/任务数量
- **状态**: `completed`、`cancelled`、`failed`
- **操作人**: 触发生成的用户或系统
- **备注**: 详细的操作说明，包括删除的任务ID、创建的任务ID等

## 数据库结构

### 相关数据表

1. **Followup_Task**: 随访任务表
   - `dict_id`: 关联任务类型字典
   - `customer_id`: 关联客户
   - `order_id`: 关联订单
   - `status`: 任务状态 (pending/processing/completed/cancelled)
   - `priority`: 任务优先级 (high/normal/low)

2. **Followup_Task_Dict**: 任务类型字典表
   - `code`: 任务类型编码（唯一标识）
   - `name`: 任务类型名称
   - `is_active`: 是否启用
   - `is_auto`: 是否系统自动生成
   - `weight_score`: 任务权重分值

3. **Followup_Task_Generate_Log**: 任务生成日志表
   - `title`: 生成记录标题
   - `count`: 数据量
   - `status`: 生成状态
   - `username`: 操作人
   - `mark`: 详细备注

### 数据区别说明

与老系统的数据结构区别：

1. **重大阳性判断**: 通过 `Summary` 表的 `isCritical` 字段判断，而非标题包含"★"
2. **客户关联**: 订单通过 `Customer_ID` 字段关联客户，复查判断直接通过客户ID
3. **报告时间**: 使用订单的 `Order_Time` 字段，而非 `ReportDateTime`
4. **检查项目**: 通过 `Order_Exam` 表查询项目数量

## 使用方法

### 1. 初始化任务类型字典

首次使用前，需要执行SQL脚本初始化任务类型：

```bash
mysql -u用户名 -p密码 数据库名 < src/followup-task/init-followup-task-dict.sql
```

### 2. 数据同步触发（自动）

在订单同步队列处理时，系统会自动触发检后随访任务生成：

```
订单同步 → 健康记录处理 → 随访任务生成队列 → Handler处理 → 生成任务
```

### 3. 手动调用定时任务

#### 重大阳性复查提醒

```typescript
import { SeriousReminderService } from './followup-task/services/serious-reminder.service';

// 注入服务
constructor(private readonly seriousReminderService: SeriousReminderService) {}

// 调用生成方法
const count = await this.seriousReminderService.generateSeriousReminderTasks('admin');
console.log(`成功生成${count}个重大阳性复查提醒任务`);
```

#### 年度复查提醒

```typescript
import { YearlyReminderService } from './followup-task/services/yearly-reminder.service';

// 注入服务
constructor(private readonly yearlyReminderService: YearlyReminderService) {}

// 调用生成方法
const count = await this.yearlyReminderService.generateYearlyReminderTasks('admin');
console.log(`成功生成${count}个年度复查提醒任务`);
```

### 4. 定时任务（已配置）

✅ 系统已配置定时任务自动执行复查提醒，无需手动配置。

**定时任务服务**: `src/task/followup-task.task.ts`  
**执行时间**: 每天北京时间凌晨1点

**已配置的任务**:
1. **重大阳性复查提醒**: `SeriousReminderService.generateSeriousReminderTasks()`
2. **年度复查提醒**: `YearlyReminderService.generateYearlyReminderTasks()`

**查看定时任务文档**: [定时任务模块README](../task/README.md)

## 队列配置

随访任务生成使用BullMQ队列异步处理：

- **队列名称**: `followup-task-generation-api-{apiId}`
- **任务类型**: `generate-followup-task`
- **并发数**: 5
- **重试次数**: 3次
- **重试策略**: 指数退避，初始延迟2秒

## 监控与日志

### 队列监控

系统提供详细的队列处理日志：

```
🚀 [随访任务生成] 开始处理队列任务: 订单123的随访任务生成
📊 Handler[重大阳性随访任务Handler]开始处理订单123
✅ [随访任务生成] 队列任务完成: 订单123的随访任务生成成功
```

### 生成日志查询

可以通过以下SQL查询任务生成历史：

```sql
SELECT * FROM Followup_Task_Generate_Log
ORDER BY createTime DESC
LIMIT 100;
```

## 注意事项

1. **任务类型必须启用**: 生成前会检查任务类型是否启用（`is_active = 1`），未启用的类型会跳过生成
2. **任务去重**: 同一客户、同一订单、同一类型的pending任务会被删除并重新创建
3. **Handler顺序**: 非定时任务按Sort值排序，确保高优先级任务优先生成
4. **日志记录**: 所有生成操作都会记录详细日志，便于追踪和审计
5. **错误处理**: 单个任务生成失败不影响其他任务，系统会记录错误日志

## 扩展指南

### 添加新的Handler

1. 创建Handler类，继承 `BaseFollowupHandler`
2. 实现 `canHandle` 和 `doProcess` 方法
3. 设置 `name` 和 `sort` 属性
4. 在 `followup-task.module.ts` 中注册Handler
5. 在 `followup-task-generation.processor.ts` 中添加到handlers数组

示例：

```typescript
import { Injectable } from '@nestjs/common';
import { BaseFollowupHandler } from './base-followup-handler';
import { FollowupHandlerContext } from '../../types/followup-task-generator.types';

@Injectable()
export class CustomFollowupHandler extends BaseFollowupHandler {
  readonly name = '自定义随访任务Handler';
  readonly sort = 5; // 设置优先级

  async canHandle(context: FollowupHandlerContext): Promise<boolean> {
    // 判断是否满足条件
    return true;
  }

  protected async doProcess(context: FollowupHandlerContext): Promise<void> {
    // 处理逻辑
    this.markAsHandled(context, 'custom_task_code', 'normal', '自定义任务');
  }
}
```

## 故障排查

### 任务未生成

1. 检查任务类型是否启用
2. 检查订单是否满足生成条件
3. 查看队列处理日志
4. 查看任务生成日志表

### 重复生成任务

1. 检查去重逻辑是否正常工作
2. 查看是否有并发处理
3. 检查数据库事务是否正常提交

### Handler未执行

1. 检查Handler是否在模块中注册
2. 检查Handler的Sort值顺序
3. 检查前置Handler是否已处理

## 相关文档

- [任务中心功能详细说明文档](../../任务中心功能详细说明文档.md)
- [队列集成统一工作流改动说明](../../业务文档/工作流合并修改方案/队列集成统一工作流改动说明.md)


# 定时任务模块

## 概述

本模块负责管理系统中所有的后台定时调度任务，使用 `@nestjs/schedule` 实现定时任务调度。

## 已配置的定时任务

### 1. 重大阳性复查提醒任务

**服务**: `SeriousReminderService.generateSeriousReminderTasks()`  
**执行时间**: 每天北京时间凌晨1点  
**Cron表达式**: `0 0 1 * * *`  
**任务名称**: `serious-reminder-task`  

**功能说明**:
- 查找4个月前有重大阳性发现的订单
- 判断客户是否已复查（在4个月内是否有新订单）
- 为未复查的客户生成重大阳性复查提醒任务

**日志示例**:
```
⏰ [定时任务] 开始执行重大阳性复查提醒任务 (北京时间: 2025/10/13 01:00:00)
✅ [定时任务] 重大阳性复查提醒任务执行完成: 成功生成5个任务 (耗时: 1234ms)
```

### 2. 年度复查提醒任务

**服务**: `YearlyReminderService.generateYearlyReminderTasks()`  
**执行时间**: 每天北京时间凌晨1点  
**Cron表达式**: `0 0 1 * * *`  
**任务名称**: `yearly-reminder-task`  

**功能说明**:
- 查找1年前（减去30天容差期）的个检订单
- 要求费用≥500元且检查项目数>3
- 判断客户是否已进行年度复查（检查项目数量>3的订单）
- 为未复查的客户生成年度复查提醒任务

**日志示例**:
```
⏰ [定时任务] 开始执行年度复查提醒任务 (北京时间: 2025/10/13 01:00:00)
✅ [定时任务] 年度复查提醒任务执行完成: 成功生成8个任务 (耗时: 2345ms)
```

## Cron表达式说明

NestJS使用标准的6位Cron表达式格式：

```
* * * * * *
┬ ┬ ┬ ┬ ┬ ┬
│ │ │ │ │ │
│ │ │ │ │ └── 星期几 (0-7, 0和7都代表周日)
│ │ │ │ └──── 月份 (1-12)
│ │ │ └────── 日期 (1-31)
│ │ └──────── 小时 (0-23)
│ └────────── 分钟 (0-59)
└──────────── 秒 (0-59)
```

**示例**:
- `0 0 1 * * *` - 每天凌晨1点整
- `0 30 2 * * *` - 每天凌晨2点30分
- `0 0 */6 * * *` - 每6小时执行一次
- `0 0 1 * * 1` - 每周一凌晨1点

## 时区配置

所有定时任务都配置为北京时间（`Asia/Shanghai`），无需手动转换UTC时间。

```typescript
@Cron("0 0 1 * * *", {
  timeZone: "Asia/Shanghai",  // 北京时间
})
```

## 手动触发任务

除了定时自动执行外，也可以通过API手动触发任务：

### 重大阳性复查提醒
```bash
POST http://localhost:3000/followup-task/generate-serious-reminder
Content-Type: application/json

{
  "username": "admin"
}
```

### 年度复查提醒
```bash
POST http://localhost:3000/followup-task/generate-yearly-reminder
Content-Type: application/json

{
  "username": "admin"
}
```

## 监控和日志

### 查看定时任务执行日志

定时任务的执行日志会输出到应用日志中，可以通过以下关键词搜索：

- `[定时任务]` - 所有定时任务相关日志
- `重大阳性复查提醒任务` - 重大阳性任务相关日志
- `年度复查提醒任务` - 年度复查任务相关日志

### 查看任务生成记录

任务生成的详细记录会保存在数据库中：

```sql
-- 查看最近的任务生成日志
SELECT * FROM Followup_Task_Generate_Log
ORDER BY createTime DESC
LIMIT 20;

-- 查看重大阳性复查提醒任务的生成记录
SELECT * FROM Followup_Task_Generate_Log
WHERE title LIKE '%重大阳性复查提醒%'
ORDER BY createTime DESC;

-- 查看年度复查提醒任务的生成记录
SELECT * FROM Followup_Task_Generate_Log
WHERE title LIKE '%年度复查提醒%'
ORDER BY createTime DESC;
```

## 添加新的定时任务

### 步骤1: 创建任务方法

在 `followup-task.task.ts` 中添加新的定时任务方法：

```typescript
@Cron("0 0 2 * * *", {
  name: "custom-task",
  timeZone: "Asia/Shanghai",
})
async handleCustomTask() {
  const startTime = Date.now();
  const now = new Date();
  
  this.logger.log(
    `⏰ [定时任务] 开始执行自定义任务 (北京时间: ${now.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })})`
  );

  try {
    // 调用具体的服务方法
    const count = await this.customService.generateCustomTasks('scheduler');
    
    const duration = Date.now() - startTime;
    this.logger.log(
      `✅ [定时任务] 自定义任务执行完成: 成功生成${count}个任务 (耗时: ${duration}ms)`
    );
  } catch (error) {
    const duration = Date.now() - startTime;
    this.logger.error(
      `❌ [定时任务] 自定义任务执行失败 (耗时: ${duration}ms): ${error.message}`,
      error.stack
    );
  }
}
```

### 步骤2: 注入所需服务

在构造函数中注入服务：

```typescript
constructor(
  private readonly seriousReminderService: SeriousReminderService,
  private readonly yearlyReminderService: YearlyReminderService,
  private readonly customService: CustomService, // 新增服务
) {}
```

### 步骤3: 在Module中导入服务所在模块

在 `task.module.ts` 中导入相应的模块：

```typescript
@Module({
  imports: [
    ScheduleModule.forRoot(),
    FollowupTaskModule,
    CustomModule, // 新增模块
  ],
  providers: [FollowupTaskTask],
  exports: [FollowupTaskTask],
})
export class TaskModule {}
```

## 禁用定时任务

如果需要临时禁用某个定时任务，有以下几种方法：

### 方法1: 注释代码（开发环境）

直接注释掉 `@Cron` 装饰器：

```typescript
// @Cron("0 0 1 * * *", {
//   name: "serious-reminder-task",
//   timeZone: "Asia/Shanghai",
// })
async handleSeriousReminderTask() {
  // ...
}
```

### 方法2: 环境变量控制（生产环境推荐）

修改任务方法，增加环境变量判断：

```typescript
@Cron("0 0 1 * * *", {
  name: "serious-reminder-task",
  timeZone: "Asia/Shanghai",
})
async handleSeriousReminderTask() {
  // 通过环境变量控制是否执行
  if (process.env.DISABLE_SERIOUS_REMINDER === 'true') {
    this.logger.warn('⚠️  重大阳性复查提醒任务已禁用（环境变量控制）');
    return;
  }
  
  // 原有的任务逻辑...
}
```

然后在 `.env` 文件中配置：

```env
DISABLE_SERIOUS_REMINDER=true  # 禁用重大阳性复查提醒任务
```

### 方法3: 移除Provider注册

在 `task.module.ts` 中移除Provider注册：

```typescript
providers: [
  // FollowupTaskTask,  // 注释掉以禁用所有定时任务
],
```

## 常见问题

### Q1: 定时任务没有执行？

**排查步骤**:
1. 检查日志中是否有 `[定时任务]` 相关输出
2. 确认 `TaskModule` 已在 `AppModule` 中导入
3. 确认 `@nestjs/schedule` 包已安装
4. 检查Cron表达式是否正确
5. 确认服务器时间是否正确

### Q2: 定时任务执行了但没有生成任务？

**排查步骤**:
1. 查看任务生成日志表 `Followup_Task_Generate_Log`
2. 检查任务类型字典是否启用 (`is_active = 1`)
3. 确认是否有符合条件的订单数据
4. 查看详细的错误日志

### Q3: 如何修改定时任务的执行时间？

修改 `@Cron` 装饰器的第一个参数（Cron表达式）即可，记得重启应用。

### Q4: 定时任务会重复执行吗？

不会。NestJS的调度器确保同一个定时任务不会并发执行。如果上一次执行还未完成，新的触发会被跳过。

## 性能优化建议

1. **错误处理**: 每个任务方法都应该有完整的try-catch，避免单个错误影响整个应用
2. **超时控制**: 对于耗时较长的任务，考虑添加超时控制
3. **批量处理**: 大量数据处理时采用批量方式，避免内存溢出
4. **日志记录**: 记录任务开始、结束时间和处理数量，便于监控和优化
5. **异步执行**: 任务方法使用 `async/await`，避免阻塞
6. **错误重试**: 对于网络请求等可能失败的操作，实现重试机制

## 相关文档

- [随访任务生成系统文档](../followup-task/README.md)
- [NestJS Schedule官方文档](https://docs.nestjs.com/techniques/task-scheduling)


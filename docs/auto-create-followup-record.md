# 随访任务状态更新自动创建随访记录功能

## 功能概述

当客服人员只完成随访任务但不提交详细随访记录时，系统会在任务状态改变时自动创建一条默认的随访记录，并尝试关联录音记录。

## 业务背景

- **问题**：客服人员有时会偷懒，只完成随访任务，不提交随访记录
- **解决方案**：在任务状态改变时自动创建一条随访记录，记录客服完成了任务
- **原则**：默许这种行为，但要保留记录以便统计和追溯

## 实现细节

### 1. 自动创建随访记录

当调用 `PATCH /followup-task/:id/status` 更新任务状态时：

- **触发条件**：任务状态发生变化（从 `pending` 到 `processing`，或从 `processing` 到 `completed` 等）
- **创建时机**：在任务状态保存成功后立即创建
- **记录内容**：
  - `task_id`: 关联的任务ID
  - `customer_id`: 任务的客户ID
  - `staff_id`: 当前用户ID（从会话中获取），如果没有则使用任务的负责人ID
  - `content`: "未提交随访记录"
  - `contact_method`: "other"（其他方式）
  - `contact_result`: "其他/特殊情况"
  - `call_duration`: null
  - `customer_cooperation`: null
  - `has_recording`: 0（初始值，后续可能更新）
  - `recording_id`: null（初始值，后续可能更新）
  - `session_id`: null（初始值，后续可能更新）

### 2. 自动关联录音记录

在创建随访记录后，系统会尝试关联最近的通话记录：

- **关联策略（按优先级）**：
  1. **优先：通过 SessionId 精确匹配**
     - 前端在更新任务状态时，从 `localStorage` 读取 `sessionId` 并作为参数传递给后端
     - 后端直接通过 `session_id` 在 `Tel_Record` 表中查找匹配的通话记录
     - 这是最准确的关联方式
  
  2. **备用：通过电话号码和时间窗口模糊匹配**
     - 如果前端没有传递 `sessionId`，或者通过 `sessionId` 未找到记录
     - 查询客户的主要电话号码（从 `Customer_Phone` 表）
     - 格式化电话号码（添加 `0086` 前缀）
     - 查询最近5分钟内该电话号码的通话记录（从 `Tel_Record` 表）

- **更新字段**：
  - `recording_id`: 录音ID
  - `session_id`: 会话ID
  - `has_recording`: 1
  - `call_duration`: 通话时长

- **前端实现**：
  - 通话结束时：`handleCallEnded` 函数将 `sessionId` 保存到 `localStorage` 的 `pendingFollowupCall` 中
  - 更新任务状态时：从 `localStorage` 读取 `sessionId` 并添加到 API 请求参数中
  - 提交成功后：清空 `localStorage` 中的通话记录

- **重要说明**：
  - `Tel_Record` 表的数据是由**腾讯云呼叫中心（TCCC）webhook 异步插入**的
  - 如果通话刚结束，TCCC 的 webhook 数据可能还未同步到 `Tel_Record` 表
  - 通过 `sessionId` 精确匹配可以避免大部分关联失败的情况
  - 如果仍然关联失败，可以定期运行补充关联脚本

### 3. 错误处理

- 如果创建随访记录失败，会记录错误日志，但不影响任务状态更新
- 如果关联录音记录失败，会记录日志，但不影响随访记录创建
- 所有操作都是异步的，不会阻塞主流程

## 代码改动

### 1. 模块依赖

**文件**: `src/followup-task/followup-task.module.ts`

- 导入 `FollowupRecordModule`，以便在 `FollowupTaskService` 中使用 `FollowupRecordService`

### 2. 服务层

**文件**: `src/followup-task/followup-task.service.ts`

- 注入 `FollowupRecordService` 和 `DataSource`
- 修改 `updateStatus` 方法：
  - 添加 `currentUserId` 参数（可选）
  - 添加 `sessionId` 参数（可选，从前端传递）
  - 检测状态变化
  - 自动创建随访记录（包含 sessionId）
  - 调用 `linkRecordingToFollowupRecord` 关联录音
- 修改 `linkRecordingToFollowupRecord` 私有方法：
  - 添加 `sessionId` 参数（可选）
  - **策略1**：如果有 sessionId，优先通过 sessionId 精确匹配
  - **策略2**：如果没有 sessionId 或精确匹配失败，使用电话号码和时间窗口模糊匹配
  - 查询客户电话号码
  - 查询最近的通话记录
  - 更新随访记录的录音信息

### 3. 控制器层

**文件**: `src/followup-task/followup-task.controller.ts`

- 在 `updateStatus` 方法中：
  - 添加 `@Query("sessionId")` 参数（可选）
  - 添加 `@Req() req: any` 参数
  - 从会话中获取当前用户ID
  - 将用户ID和sessionId传递给服务层

### 4. 前端代码

**文件**: `static/js/followup-panel-operations.js` 和 `static/js/customer-health/navigation.js`

- 修改 `panelUpdateTaskStatus` 和 `updateTaskStatus` 函数：
  - 从 `localStorage` 读取 `pendingFollowupCall` 中的 `sessionId`
  - 验证 `sessionId` 是否属于当前客户
  - 将 `sessionId` 添加到 API 请求的查询参数中
  - 请求成功后清空 `localStorage` 中的通话记录

## 测试方法

### 方式一：使用测试脚本

```bash
# 1. 确保服务正在运行
npm run start:dev

# 2. 在另一个终端运行测试脚本
node test-auto-followup-record.js
```

测试脚本会：
1. 获取一个测试任务的当前信息
2. 查询该任务的随访记录数量
3. 更新任务状态
4. 等待2秒让后台处理完成
5. 再次查询随访记录，验证是否自动创建

### 方式二：手动测试

1. **查询一个待处理的任务**：
   ```sql
   SELECT id, customer_id, staff_id, status 
   FROM Followup_Task 
   WHERE status = 'pending' 
   LIMIT 1;
   ```

2. **查询该任务的随访记录**：
   ```sql
   SELECT * FROM Followup_Record WHERE task_id = <任务ID>;
   ```

3. **更新任务状态**：
   ```bash
   curl -X PATCH "http://localhost:3000/followup-task/<任务ID>/status?status=processing"
   ```

4. **再次查询随访记录**：
   ```sql
   SELECT * FROM Followup_Record WHERE task_id = <任务ID> ORDER BY id DESC LIMIT 1;
   ```

5. **验证字段**：
   - `content` 应为 "未提交随访记录"
   - `contact_method` 应为 "other"
   - `contact_result` 应为 "其他/特殊情况"
   - 如果最近有通话记录，`recording_id` 和 `session_id` 应有值

### 方式三：查看日志

服务会输出详细的日志信息：

```
[FollowupTaskService] 任务 46615 状态从 pending 变更为 processing，准备自动创建随访记录
[FollowupTaskService] ✅ 自动创建随访记录成功: ID=4903, 任务ID=46615
[FollowupTaskService] ✅ 成功关联录音记录: 随访记录ID=4903, 录音ID=xxx, SessionID=xxx, 客户电话=008617607086148
```

或者：

```
[FollowupTaskService] 未找到最近的通话记录: 客户ID=23199, 电话=008613800138000, 随访记录ID=4903
```

## 数据库验证

### 查询自动创建的随访记录

```sql
SELECT 
  fr.id,
  fr.task_id,
  fr.customer_id,
  fr.staff_id,
  fr.content,
  fr.contact_method,
  fr.contact_result,
  fr.has_recording,
  fr.recording_id,
  fr.session_id,
  fr.call_duration,
  fr.create_time
FROM Followup_Record fr
WHERE fr.content = '未提交随访记录'
ORDER BY fr.create_time DESC
LIMIT 10;
```

### 查询关联了录音的自动记录

```sql
SELECT 
  fr.id,
  fr.task_id,
  fr.content,
  fr.has_recording,
  fr.recording_id,
  fr.session_id,
  fr.call_duration,
  tr.callee,
  tr.duration,
  tr.time
FROM Followup_Record fr
LEFT JOIN Tel_Record tr ON fr.session_id = tr.session_id
WHERE fr.content = '未提交随访记录'
  AND fr.has_recording = 1
ORDER BY fr.create_time DESC
LIMIT 10;
```

## 注意事项

1. **状态变化才会触发**：只有当任务状态真正发生变化时才会创建记录，重复更新为相同状态不会创建
2. **用户ID来源**：优先使用当前登录用户ID，如果没有则使用任务的负责人ID
3. **录音关联时间窗口**：目前设置为5分钟，可根据实际情况调整
4. **电话号码格式**：系统会自动处理电话号码格式（添加0086前缀）
5. **异步处理**：创建记录和关联录音都是异步的，不会阻塞状态更新
6. **错误容忍**：即使创建记录或关联录音失败，也不会影响任务状态更新
7. **录音关联的限制**：
   - Tel_Record 表的数据由 TCCC webhook 异步插入，存在延迟
   - 后端无法访问前端 localStorage 中的 sessionId
   - 只能通过电话号码和时间窗口进行模糊匹配
   - 如果通话刚结束，录音数据可能还未同步，导致无法立即关联
   - 建议：定期运行补充关联脚本（参考 `src/scripts/link-followup-with-telrecord.ts`）

## 后续优化建议

1. **配置化时间窗口**：将5分钟的时间窗口改为可配置项
2. **支持多个电话号码**：如果客户有多个电话号码，尝试匹配所有号码
3. **更智能的匹配**：考虑通话方向、通话时长等因素
4. **补充关联任务**：定期运行脚本，为历史记录补充录音关联（已有脚本：`src/scripts/link-followup-with-telrecord.ts`）
5. **统计报表**：统计自动创建的记录数量，分析客服工作习惯
6. **延迟关联策略**：
   - 创建记录时先不关联录音
   - 5-10秒后再尝试关联（等待 TCCC webhook 数据同步）
   - 或者通过定时任务批量处理未关联的记录
7. **前端协同**：
   - 考虑在前端状态更新时，同时将 localStorage 中的 sessionId 通过 API 传递给后端
   - 或者在通话结束时，直接调用后端 API 保存 sessionId 和客户ID 的映射关系

## 相关文件

- `src/followup-task/followup-task.module.ts` - 模块配置
- `src/followup-task/followup-task.service.ts` - 服务层实现
- `src/followup-task/followup-task.controller.ts` - 控制器层
- `test-auto-followup-record.js` - 测试脚本
- `docs/auto-create-followup-record.md` - 本文档


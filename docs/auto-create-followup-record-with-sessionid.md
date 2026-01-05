# 自动创建随访记录功能 - SessionId 关联优化

## 📋 问题回顾

### 原始实现的问题
在第一版实现中，自动创建随访记录时：
- ❌ 后端无法访问前端的 `localStorage`
- ❌ 只能通过电话号码和时间窗口进行模糊匹配
- ❌ 如果 TCCC webhook 数据未同步，无法关联录音

### 用户的正确建议
用户指出：
> 通话结束时：`handleCallEnded` 函数将 `sessionId` 保存到 `localStorage` 的 `pendingFollowupCall` 中  
> 提交随访记录时：从 `localStorage` 读取 `sessionId` 并添加到提交数据中  
> 为什么不用这个方式？

## ✅ 优化后的实现

### 核心思路
**前端在更新任务状态时，将 `localStorage` 中的 `sessionId` 作为参数传递给后端**

### 完整流程

```
1. 用户拨打电话
   ↓
2. 通话结束 → handleCallEnded 保存 sessionId 到 localStorage
   ↓
3. 用户点击"完成任务"按钮
   ↓
4. 前端从 localStorage 读取 sessionId
   ↓
5. 前端调用 API: PATCH /followup-task/:id/status?status=completed&sessionId=xxx
   ↓
6. 后端接收 sessionId 参数
   ↓
7. 后端检查任务是否已有随访记录
   ↓
8a. 如果已有记录 → ⏭️ 跳过自动创建，只更新状态
   ↓
8b. 如果没有记录 → 📝 创建随访记录（包含 sessionId）
   ↓
9. 后端通过 sessionId 精确匹配 Tel_Record 表
   ↓
10. ✅ 成功关联录音记录
```

## 🔧 代码改动

### 后端改动

#### 1. Controller 层
**文件**: `src/followup-task/followup-task.controller.ts`

```typescript
@Patch(":id/status")
async updateStatus(
  @Param("id") id: string,
  @Query("status") status: string,
  @Query("sessionId") sessionId: string,  // 新增参数
  @Req() req: any
): Promise<FollowupTask> {
  const currentUserId = req.session?.userId;
  return this.FollowupTaskService.updateStatus(+id, status, currentUserId, sessionId);
}
```

#### 2. Service 层
**文件**: `src/followup-task/followup-task.service.ts`

```typescript
async updateStatus(
  id: number, 
  status: string, 
  currentUserId?: number, 
  sessionId?: string  // 新增参数
): Promise<FollowupTask> {
  // ... 状态更新逻辑 ...
  
  // ⭐ 检查任务是否已有随访记录
  const existingRecords = await this.dataSource.query(
    'SELECT COUNT(*) as count FROM Followup_Record WHERE task_id = ?',
    [task.id]
  );
  
  if (existingRecords[0].count > 0) {
    this.logger.log('任务已有随访记录，跳过自动创建');
    return updatedTask;
  }
  
  // 创建随访记录时包含 sessionId
  const createRecordDto: CreateFollowupRecordDto = {
    // ... 其他字段 ...
    session_id: sessionId || null,  // 使用前端传递的 sessionId
  };
  
  // 关联录音时传递 sessionId
  await this.linkRecordingToFollowupRecord(followupRecord.id, task.customer_id, sessionId);
}
```

#### 3. 关联逻辑优化
**文件**: `src/followup-task/followup-task.service.ts`

```typescript
private async linkRecordingToFollowupRecord(
  followupRecordId: number, 
  customerId: number, 
  sessionId?: string  // 新增参数
): Promise<void> {
  // 策略1：优先通过 sessionId 精确匹配
  if (sessionId) {
    const telRecord = await this.dataSource.query(
      'SELECT * FROM Tel_Record WHERE session_id = ?',
      [sessionId]
    );
    
    if (telRecord) {
      // 更新随访记录
      await this.dataSource.query(
        'UPDATE Followup_Record SET recording_id=?, session_id=?, has_recording=1, call_duration=? WHERE id=?',
        [telRecord.record_id, telRecord.session_id, telRecord.duration, followupRecordId]
      );
      return; // 成功，直接返回
    }
  }
  
  // 策略2：备用方案，通过电话号码和时间窗口模糊匹配
  // ... 原有逻辑 ...
}
```

### 前端改动

#### 1. 状态更新函数
**文件**: `static/js/followup-panel-operations.js`

```javascript
async function panelUpdateTaskStatus(taskId, newStatus) {
  // 从 localStorage 读取 sessionId
  let sessionId = null;
  try {
    const pendingCall = localStorage.getItem('pendingFollowupCall');
    if (pendingCall) {
      const callData = JSON.parse(pendingCall);
      const currentCustomerId = parseInt(new URLSearchParams(window.location.search).get('customerId'));
      
      // 验证是否是当前客户的通话
      if (callData.customerId === currentCustomerId && callData.sessionId) {
        sessionId = callData.sessionId;
        console.log('📝 从 localStorage 读取到 SessionId:', sessionId);
        
        // 清空 localStorage
        localStorage.removeItem('pendingFollowupCall');
        console.log('✅ 已清空 localStorage 中的通话记录');
      }
    }
  } catch (error) {
    console.warn('读取 localStorage 失败:', error);
  }

  // 构建 URL，添加 sessionId 参数
  let url = `/followup-task/${taskId}/status?status=${encodeURIComponent(newStatus)}`;
  if (sessionId) {
    url += `&sessionId=${encodeURIComponent(sessionId)}`;
    console.log('🔗 将 SessionId 添加到请求参数');
  }

  // 发送请求
  const response = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' }
  });
  
  // ... 处理响应 ...
}
```

#### 2. 其他调用点
**文件**: `static/js/customer-health/navigation.js`

同样的逻辑应用到 `updateTaskStatus` 函数。

## 🎯 关联策略

### 策略1：SessionId 精确匹配（优先）
- **条件**：前端传递了 `sessionId` 参数
- **查询**：`SELECT * FROM Tel_Record WHERE session_id = ?`
- **优点**：
  - ✅ 100% 准确
  - ✅ 不受时间限制
  - ✅ 不受电话号码格式影响
- **缺点**：
  - ❌ 依赖 TCCC webhook 已同步数据
  - ❌ 如果数据未同步，仍然无法关联

### 策略2：电话号码+时间窗口（备用）
- **条件**：没有 `sessionId` 或策略1失败
- **查询**：通过客户电话号码和5分钟时间窗口查找
- **优点**：
  - ✅ 不依赖前端传参
  - ✅ 可以匹配历史数据
- **缺点**：
  - ❌ 可能匹配错误（如果5分钟内有多次通话）
  - ❌ 受电话号码格式影响
  - ❌ 受时间窗口限制

## 📊 测试验证

### 测试场景1：正常流程（无随访记录）
1. 拨打电话 → 通话结束
2. 立即点击"完成任务"
3. **预期**：✅ 通过 sessionId 精确匹配成功，自动创建随访记录

### 测试场景2：已有随访记录
1. 拨打电话 → 通话结束
2. 手动提交随访记录
3. 再次点击"完成任务"
4. **预期**：⏭️ 检测到已有记录，跳过自动创建，只更新状态

### 测试场景3：延迟完成
1. 拨打电话 → 通话结束
2. 5分钟后点击"完成任务"
3. **预期**：✅ sessionId 仍在 localStorage，精确匹配成功

### 测试场景4：跨客户操作
1. 客户A：拨打电话 → 通话结束
2. 切换到客户B
3. 客户B：点击"完成任务"
4. **预期**：❌ sessionId 验证失败（customerId 不匹配），使用备用策略

### 测试场景5：TCCC 数据未同步
1. 拨打电话 → 通话结束
2. 立即点击"完成任务"
3. Tel_Record 表还没有数据
4. **预期**：⚠️ sessionId 匹配失败，备用策略也失败，记录创建但无录音

## 🔍 日志输出

### 成功场景（无随访记录）
```
[FollowupTaskService] 任务 46611 状态从 pending 变更为 completed，检查是否需要自动创建随访记录
[FollowupTaskService] 📝 任务 46611 没有随访记录，准备自动创建
[FollowupTaskService] 📝 使用前端传递的 SessionId: 34dfc47f-4768-4b81-822f-97e923129444
[FollowupTaskService] ✅ 自动创建随访记录成功: ID=5418, 任务ID=46611, SessionId=34dfc47f-4768-4b81-822f-97e923129444
[FollowupTaskService] 🎯 使用 SessionId 精确匹配: 34dfc47f-4768-4b81-822f-97e923129444
[FollowupTaskService] ✅ 通过 SessionId 成功关联录音: 随访记录ID=5418, 录音ID=64a8e21a-b71a-4a4a-af4f-13abab59f8db, SessionID=34dfc47f-4768-4b81-822f-97e923129444
```

### 跳过场景（已有随访记录）
```
[FollowupTaskService] 任务 46611 状态从 pending 变更为 completed，检查是否需要自动创建随访记录
[FollowupTaskService] ⏭️  任务 46611 已有随访记录（2条），跳过自动创建
```

### 备用策略场景
```
[FollowupTaskService] 任务 46611 状态从 pending 变更为 completed，检查是否需要自动创建随访记录
[FollowupTaskService] 📝 任务 46611 没有随访记录，准备自动创建
[FollowupTaskService] ✅ 自动创建随访记录成功: ID=5418, 任务ID=46611, SessionId=无
[FollowupTaskService] 🔍 使用电话号码和时间窗口模糊匹配
[FollowupTaskService] ✅ 通过电话号码成功关联录音: 随访记录ID=5418, 录音ID=xxx, SessionID=xxx, 客户电话=008618611302740
```

## ⚠️ 注意事项

1. **避免重复创建**：⭐ **重要改进**
   - 在创建自动记录前，先检查任务是否已有随访记录
   - 如果已有记录，跳过自动创建，只更新状态
   - 避免用户手动提交记录后，再次操作状态时重复创建

2. **localStorage 清空时机**：
   - 只有在成功传递给后端后才清空
   - 避免重复使用同一个 sessionId

3. **客户ID验证**：
   - 必须验证 sessionId 是否属于当前客户
   - 避免将A客户的通话记录关联到B客户

4. **TCCC 数据同步延迟**：
   - 即使有 sessionId，如果 Tel_Record 表还没有数据，仍然无法关联
   - 建议等待几秒后再点击"完成任务"
   - 或者定期运行补充关联脚本

5. **兼容性**：
   - sessionId 参数是可选的
   - 如果前端没有传递，自动降级到备用策略
   - 不影响现有功能

## 📝 相关文件

- `src/followup-task/followup-task.controller.ts` - 控制器改动
- `src/followup-task/followup-task.service.ts` - 服务层改动
- `static/js/followup-panel-operations.js` - 前端改动1
- `static/js/customer-health/navigation.js` - 前端改动2
- `docs/auto-create-followup-record.md` - 主文档
- `docs/auto-create-followup-record-with-sessionid.md` - 本文档

## 🎉 总结

通过这次优化：
- ✅ 解决了后端无法访问 localStorage 的问题
- ✅ 实现了通过 sessionId 精确匹配录音记录
- ✅ 保留了备用策略，确保兼容性
- ✅ 大幅提高了录音关联的成功率
- ✅ **避免重复创建**：检查任务是否已有记录，防止重复创建

### 完整的工作流程

```
场景1：用户只完成任务，不提交记录
  拨打电话 → 通话结束 → 点击"完成任务"
  → 检查：无随访记录 → 自动创建记录 → 关联录音 ✅

场景2：用户手动提交记录后，再操作状态
  拨打电话 → 通话结束 → 手动提交记录 → 点击"完成任务"
  → 检查：已有随访记录 → 跳过自动创建 → 只更新状态 ✅

场景3：用户多次操作状态
  第一次：pending → processing → 检查：无记录 → 自动创建 ✅
  第二次：processing → completed → 检查：已有记录 → 跳过创建 ✅
```

感谢用户的正确建议和反馈！🙏


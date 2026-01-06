# 修复重复"未提交随访记录"问题

## 📋 问题描述

### 发现的问题
在 `Followup_Record` 表中发现同一个任务存在两条记录：
- **ID 5588**：`未提交随访记录`（自动创建）
- **ID 5589**：`无特殊记录`（用户手动提交）

### 数据详情
```sql
id    task_id  customer_id  staff_id  content           contact_method  create_time
5588  47221    49692        35        未提交随访记录     other          2026-01-06 15:40:27
5589  47221    49692        35        无特殊记录        phone          2026-01-06 15:41:31
```

### 时间线分析

1. **15:40:27** - 用户点击"完成任务"，任务状态变更为 `completed`
   - 系统检查：该任务没有随访记录
   - 系统行为：自动创建"未提交随访记录"（ID 5588）
   - ✅ **这是正确的行为**

2. **15:41:31**（1分钟后）- 用户手动提交随访记录
   - 用户提交：创建了新的随访记录（ID 5589）
   - ⚠️ **问题**：之前自动创建的"未提交随访记录"仍然存在

## 🔍 根本原因

当前逻辑：
1. 用户完成任务但未提交记录 → 自动创建"未提交随访记录" ✅
2. 用户后来手动提交记录 → 创建新记录 ✅
3. **遗留问题**：自动创建的"未提交随访记录"没有被清理 ❌

这导致一个任务可能同时存在：
- 自动创建的占位记录（"未提交随访记录"）
- 用户真实提交的记录

## ✅ 解决方案

### 实现方案
当用户手动提交随访记录时，自动删除该任务的所有"未提交随访记录"。

### 代码实现

**文件**: `src/followup-record/followup-record.service.ts`

#### 1. 在创建记录时调用清理方法

```typescript
async create(createFollowupRecordDto: CreateFollowupRecordDto): Promise<FollowupRecord> {
  // ... 创建记录逻辑 ...
  
  console.log('随访记录创建成功:', savedRecord);
  
  // 如果用户手动提交了记录，删除该任务的"未提交随访记录"
  await this.deleteUnsubmittedRecordIfExists(createFollowupRecordDto.task_id, savedRecord.id);
  
  // 检查这是否是该任务的首次随访记录，如果是则自动更新任务负责人
  await this.updateTaskStaffIfFirstRecord(createFollowupRecordDto.task_id, createFollowupRecordDto.staff_id);
  
  return savedRecord;
}
```

#### 2. 新增清理方法

```typescript
/**
 * 删除该任务的"未提交随访记录"（如果存在）
 * @param taskId 任务ID
 * @param currentRecordId 当前创建的记录ID（避免删除自己）
 */
private async deleteUnsubmittedRecordIfExists(taskId: number, currentRecordId: number): Promise<void> {
  try {
    // 查找该任务的"未提交随访记录"
    const unsubmittedRecords = await this.followupRecordRepository.find({
      where: {
        taskId,
        content: '未提交随访记录',
      }
    });

    // 删除所有"未提交随访记录"（排除当前记录）
    for (const record of unsubmittedRecords) {
      if (record.id !== currentRecordId) {
        await this.followupRecordRepository.delete(record.id);
        console.log(`✅ 已删除任务 ${taskId} 的"未提交随访记录" (ID: ${record.id})`);
      }
    }
  } catch (error) {
    // 记录错误但不影响随访记录的创建
    console.error('删除"未提交随访记录"失败:', error);
  }
}
```

## 📊 工作流程

### 修复前
```
1. 用户完成任务（未提交记录）
   → 自动创建"未提交随访记录" ✅

2. 用户手动提交记录
   → 创建新记录 ✅
   → "未提交随访记录"仍然存在 ❌
   
结果：任务有2条记录（1条占位 + 1条真实）
```

### 修复后
```
1. 用户完成任务（未提交记录）
   → 自动创建"未提交随访记录" ✅

2. 用户手动提交记录
   → 创建新记录 ✅
   → 自动删除"未提交随访记录" ✅
   
结果：任务只有1条记录（真实记录）
```

## 🔧 清理现有数据

### 查找重复记录的任务

```sql
-- 查找同时有"未提交随访记录"和其他记录的任务
SELECT 
  task_id,
  COUNT(*) as 总记录数,
  SUM(CASE WHEN content = '未提交随访记录' THEN 1 ELSE 0 END) as 未提交记录数,
  SUM(CASE WHEN content != '未提交随访记录' THEN 1 ELSE 0 END) as 真实记录数
FROM Followup_Record
GROUP BY task_id
HAVING 未提交记录数 > 0 AND 真实记录数 > 0
ORDER BY task_id;
```

### 清理脚本

```sql
-- 删除所有有真实记录的任务中的"未提交随访记录"
DELETE fr1
FROM Followup_Record fr1
WHERE fr1.content = '未提交随访记录'
  AND EXISTS (
    SELECT 1 
    FROM Followup_Record fr2 
    WHERE fr2.task_id = fr1.task_id 
      AND fr2.content != '未提交随访记录'
  );

-- 查看删除结果
SELECT 
  '删除后统计' as 说明,
  COUNT(DISTINCT task_id) as 受影响任务数
FROM Followup_Record
WHERE content = '未提交随访记录';
```

## ✅ 验证

### 1. 功能测试

**场景1：用户先完成任务，后提交记录**
```
步骤：
1. 完成随访任务（不提交记录）
   → 验证：自动创建"未提交随访记录"
   
2. 手动提交随访记录
   → 验证：创建新记录
   → 验证："未提交随访记录"被自动删除
   
预期结果：任务只有1条记录（用户提交的）
```

**场景2：用户直接提交记录**
```
步骤：
1. 直接提交随访记录（不改变状态）
   → 验证：创建记录成功
   
预期结果：任务只有1条记录
```

**场景3：用户只完成任务，不提交记录**
```
步骤：
1. 完成随访任务（不提交记录）
   → 验证：自动创建"未提交随访记录"
   
预期结果：任务有1条"未提交随访记录"
```

### 2. 日志验证

查看日志应该显示：
```
✅ 已删除任务 47221 的"未提交随访记录" (ID: 5588)
```

### 3. 数据库验证

```sql
-- 验证：没有任务同时存在"未提交随访记录"和真实记录
SELECT 
  task_id,
  COUNT(*) as 记录数,
  GROUP_CONCAT(content) as 记录内容
FROM Followup_Record
GROUP BY task_id
HAVING COUNT(*) > 1 
  AND SUM(CASE WHEN content = '未提交随访记录' THEN 1 ELSE 0 END) > 0;

-- 预期结果：0行
```

## 📝 相关文件

1. `src/followup-record/followup-record.service.ts` - 添加清理逻辑
2. `src/followup-task/followup-task.service.ts` - 自动创建"未提交随访记录"的原始逻辑

## ⚠️ 注意事项

1. **不影响现有功能**：
   - 自动创建"未提交随访记录"的功能保持不变
   - 只在用户手动提交记录时清理占位记录

2. **安全保护**：
   - 清理方法有错误处理，失败不影响记录创建
   - 避免删除当前创建的记录（通过ID比较）

3. **适用场景**：
   - 用户先完成任务后补充记录 ✅
   - 用户直接提交记录 ✅
   - 用户只完成任务不提交记录 ✅

4. **数据一致性**：
   - 新代码会自动清理
   - 历史数据需要运行清理脚本

## 🎉 完成状态

- ✅ 添加自动清理逻辑
- ✅ 错误处理和日志记录
- ✅ 代码通过编译检查
- ⏳ 等待重启服务验证
- ⏳ 清理历史重复数据

---

**更新时间**: 2026-01-06
**相关问题**: 随访任务完成时同时插入"未提交随访记录"和真实记录


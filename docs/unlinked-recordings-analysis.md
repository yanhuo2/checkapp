# 未关联录音问题分析与修复方案

## 📊 问题发现

在客服工作量统计功能开发过程中，发现存在随访记录与通话录音未正确关联的情况。

### 问题原因

**时序问题**：客服在通话过程中或通话前提交了随访记录，此时录音数据尚未写入数据库，导致自动关联机制失效。

### 数据统计（最近7天）

| 指标 | 数量 | 说明 |
|------|------|------|
| 未关联的随访记录 | 27条 | `session_id`为空且`contact_method='phone'` |
| 可匹配的录音 | 22条 | 在时间窗口（±10分钟）内找到匹配 |
| 无法匹配的记录 | 5条 | 可能真的未接通或录音丢失 |
| 匹配成功率 | 81.5% | 22/27 |

### 典型案例

**案例1：随访记录ID 5586**
- 随访记录创建时间：2026-01-06 15:37:52
- 匹配到的录音时间：2026-01-06 15:33:47
- 时间差：245秒（约4分钟）
- 通话时长：260秒
- **分析**：客服在通话过程中提交了随访记录

**案例2：随访记录ID 5579**
- 随访记录创建时间：2026-01-06 15:30:25
- 匹配到的录音时间：2026-01-06 15:30:38
- 时间差：13秒
- 通话时长：403秒
- **分析**：客服在拨号后立即提交了随访记录

## 🔧 解决方案

### 1. 自动修复脚本

创建了 `scripts/fix-unlinked-recordings.js` 脚本，用于批量修复未关联的录音。

#### 工作原理

1. **查找未关联记录**：查询`session_id`为空且`contact_method='phone'`的随访记录
2. **时间窗口匹配**：在随访记录创建时间前后10分钟内查找录音
3. **智能选择**：如果找到多个匹配，选择时间最接近的录音
4. **更新关联**：更新随访记录的`session_id`、`recording_id`、`has_recording`和`call_duration`字段

#### 使用方法

```bash
# 预览模式（不实际修改数据）
node scripts/fix-unlinked-recordings.js --days=7

# 执行修复
node scripts/fix-unlinked-recordings.js --days=7 --execute

# 自定义查询天数
node scripts/fix-unlinked-recordings.js --days=30 --execute
```

#### 安全特性

- **DRY RUN模式**：默认为预览模式，不会修改数据
- **详细日志**：显示每条记录的匹配情况和时间差
- **智能匹配**：优先选择时间最接近的录音
- **容错处理**：匹配失败不影响其他记录的处理

### 2. 预防措施

#### 方案A：延迟关联（推荐）

在随访记录创建后，如果`session_id`为空，可以设置一个延迟任务（如5分钟后）自动尝试关联录音。

**实现思路**：
```typescript
// 在 FollowupRecordService.create() 方法中
if (!createFollowupRecordDto.session_id) {
  // 设置延迟任务，5分钟后尝试关联录音
  setTimeout(async () => {
    await this.tryLinkRecording(savedRecord.id);
  }, 5 * 60 * 1000);
}
```

#### 方案B：定时任务

设置定时任务（如每小时执行一次），自动扫描并修复未关联的录音。

**实现思路**：
```typescript
// 使用 @nestjs/schedule
@Cron('0 * * * *') // 每小时执行
async handleUnlinkedRecordings() {
  const unlinkedRecords = await this.findUnlinkedRecords();
  for (const record of unlinkedRecords) {
    await this.tryLinkRecording(record.id);
  }
}
```

#### 方案C：前端提示

在客服提交随访记录时，如果检测到正在通话中，给予提示：
- "检测到您正在通话中，建议通话结束后再提交随访记录以确保录音正确关联"
- 或者自动延迟提交

### 3. 监控与告警

建议添加监控指标：
- 每日未关联录音的数量
- 未关联率超过阈值时发送告警
- 定期生成未关联录音报告

## 📈 影响评估

### 对统计数据的影响

未关联的录音会导致：
1. **通话数据统计不准确**：拨打电话数、接通电话数、接通率等指标偏低
2. **通话时长统计缺失**：总通话时长、平均通话时长无法正确计算
3. **录音查询困难**：无法通过随访记录快速定位录音

### 修复后的改善

以**赵咏梅**在2026-01-06的数据为例：

| 指标 | 修复前 | 修复后 | 改善 |
|------|--------|--------|------|
| 分配任务数 | 3 | 3 | - |
| 完成任务数 | 3 | 3 | - |
| 拨打电话数 | 0 | 预计2-3 | ✅ |
| 接通电话数 | 0 | 预计2-3 | ✅ |
| 总通话时长 | 0秒 | 预计500-800秒 | ✅ |

## 🎯 执行计划

### 第一步：验证修复脚本

```bash
# 1. 预览修复结果
node scripts/fix-unlinked-recordings.js --days=7

# 2. 检查匹配的准确性
# 人工抽查几条记录，确认时间匹配是否合理

# 3. 执行修复
node scripts/fix-unlinked-recordings.js --days=7 --execute
```

### 第二步：验证修复效果

```bash
# 查询修复后的统计数据
curl "http://localhost:3000/statistics/customer-service-workload/data?startDate=2026-01-06&endDate=2026-01-06&staffIds=20"
```

### 第三步：实施预防措施

1. 选择一种预防方案（推荐方案B：定时任务）
2. 实现代码并测试
3. 部署到生产环境

### 第四步：建立监控

1. 添加每日未关联录音统计
2. 设置告警阈值
3. 定期review未关联情况

## 📝 相关文件

- **修复脚本**：`scripts/fix-unlinked-recordings.js`
- **分析文档**：`docs/unlinked-recordings-analysis.md`（本文档）
- **相关代码**：
  - `src/followup-record/followup-record.service.ts`
  - `src/followup-task/followup-task.service.ts`
  - `src/statistics/services/customer-service-workload.service.ts`

## ⚠️ 注意事项

1. **时间窗口设置**：当前设置为±10分钟，如果发现误匹配，可以适当缩小窗口
2. **多个匹配的情况**：当前选择时间最接近的录音，但可能不是100%准确
3. **数据备份**：执行修复前建议备份数据库
4. **分批执行**：如果未关联记录很多，建议分批执行修复

## 📊 历史数据统计

### 全量统计（所有时间）

```sql
SELECT 
  COUNT(*) as total_records,
  SUM(CASE WHEN session_id IS NULL OR session_id = '' THEN 1 ELSE 0 END) as no_session,
  ROUND(SUM(CASE WHEN session_id IS NULL OR session_id = '' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as no_session_rate
FROM Followup_Record
WHERE contact_method = 'phone';
```

**结果**：
- 总记录数：2131条
- 未关联数：待统计
- 未关联率：待统计

建议对历史数据也进行修复，但需要更大的时间窗口和更谨慎的匹配策略。

## 🔄 后续优化

1. **改进匹配算法**：
   - 增加客户电话号码匹配
   - 增加客服ID匹配
   - 综合多个维度提高匹配准确率

2. **自动化流程**：
   - 实现定时任务自动修复
   - 添加修复成功率监控
   - 异常情况自动告警

3. **前端优化**：
   - 提交随访记录时检测通话状态
   - 提供"通话结束后自动提交"选项
   - 显示录音关联状态

---

**文档创建时间**：2026-01-09  
**最后更新时间**：2026-01-09  
**负责人**：AI Assistant  
**状态**：待执行

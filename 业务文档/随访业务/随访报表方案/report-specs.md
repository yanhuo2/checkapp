### 随访报表方案（开发规范与字段映射）

> 说明：本文件为开发实现依据，全部基于现有表结构：Followup_Task、Followup_Task_Dict、Followup_Record、User、Customer、Groups。Followup 主表已删除，严禁引用。

#### 统一口径
- 时间：UTC+8；日粒度统计区间 [00:00:00, 次日00:00:00)
- 任务完成率：completed / (pending + processing + completed)
- 逾期定义：now() > endDateTime 且 status ∈ (pending, processing)
- 工作量分：∑ Followup_Task.weight_score（通常继承字典）
- 接通率：记录维度，接通判定 contact_result IN ('已接通','success')

#### 字段映射（核心）
- Followup_Task(id, dict_id, customer_id, staff_id, status, priority, contact_method, notes, weight_score, order_id, create_time, update_time, startDateTime, endDateTime, group_id)
- Followup_Task_Dict(id, category, code, name, is_auto, weight_score, sort_order, is_active, parent_id, handler_class, icon, color, create_time, update_time)
- Followup_Record(id, task_id, customer_id, staff_id, content, contact_method, contact_result, call_duration, customer_cooperation, create_time, update_time)
- User(ID, name, phone, groupId, departmentId, positionId)
- Customer(ID, name, gender, birthday, ...)
- Groups(id, name)

---

### 1) 今日/本周随访进展看板
• 目的：监控即时工作进展与产出
• 指标：totalTasks、completedTasks、completionRate、processingTasks、pendingTasks、cancelledTasks、overdueTasks、workloadScore
• 维度：日期、staff、group、dict

示例SQL（按天、可限定 staffId / groupId / dictId）：
```sql
SELECT 
  DATE(CONVERT_TZ(t.startDateTime,'+00:00','+08:00')) AS stat_date,
  COUNT(*) AS totalTasks,
  SUM(t.status='completed') AS completedTasks,
  SUM(t.status='processing') AS processingTasks,
  SUM(t.status='pending') AS pendingTasks,
  SUM(t.status='cancelled') AS cancelledTasks,
  SUM((t.status IN ('pending','processing')) AND NOW()>t.endDateTime) AS overdueTasks,
  SUM(t.weight_score) AS workloadScore
FROM Followup_Task t
WHERE t.startDateTime >= CONVERT_TZ(:start,'+08:00','+00:00')
  AND t.startDateTime <  CONVERT_TZ(:end,'+08:00','+00:00')
  AND (:staffId IS NULL OR t.staff_id = :staffId)
  AND (:groupId IS NULL OR t.group_id = :groupId)
  AND (:dictId IS NULL OR t.dict_id = :dictId)
GROUP BY stat_date
ORDER BY stat_date;
```
接口建议：
- GET /followup-task/report/overview?start=YYYY-MM-DD&end=YYYY-MM-DD&staffId?&groupId?&dictId?

---

### 2) 逾期任务与风险预警
• 目的：发现未按期完成的高风险任务
• 指标：overdueTasks、avgOverdueHours、maxOverdueHours
• 维度：staff、group、dict

示例SQL（列表与聚合）：
```sql
-- 聚合
SELECT t.staff_id, u.Name AS staff_name, COUNT(*) AS overdueTasks,
       AVG(TIMESTAMPDIFF(HOUR, t.endDateTime, NOW())) AS avgOverdueHours,
       MAX(TIMESTAMPDIFF(HOUR, t.endDateTime, NOW())) AS maxOverdueHours
FROM Followup_Task t
LEFT JOIN User u ON u.ID = t.staff_id
WHERE t.status IN ('pending','processing') AND NOW() > t.endDateTime
GROUP BY t.staff_id, u.Name
ORDER BY overdueTasks DESC;

-- 列表
SELECT t.id, d.name AS task_type, c.name AS customer_name, u.Name AS staff_name,
       t.status, t.priority, t.startDateTime, t.endDateTime,
       TIMESTAMPDIFF(HOUR, t.endDateTime, NOW()) AS overdueHours
FROM Followup_Task t
JOIN Followup_Task_Dict d ON d.id = t.dict_id
JOIN Customer c ON c.ID = t.customer_id
LEFT JOIN User u ON u.ID = t.staff_id
WHERE t.status IN ('pending','processing') AND NOW() > t.endDateTime
ORDER BY overdueHours DESC
LIMIT 500;
```
接口建议：
- GET /followup-task/report/overdue?staffId?&groupId?&dictId?

---

### 3) 人员绩效与负载
• 目的：评估人效与资源分配
• 指标：completedTasks、completionRate、workloadScore、avgHandleHours（end-start）
• 维度：staff、group、dict、日/周/月

```sql
SELECT 
  t.staff_id, u.Name AS staff_name,
  COUNT(*) AS totalTasks,
  SUM(t.status='completed') AS completedTasks,
  ROUND(SUM(t.status='completed')/NULLIF(COUNT(*),0),4) AS completionRate,
  SUM(t.weight_score) AS workloadScore,
  ROUND(AVG(CASE WHEN t.status='completed' THEN TIMESTAMPDIFF(HOUR, t.startDateTime, t.endDateTime) END),2) AS avgHandleHours
FROM Followup_Task t
LEFT JOIN User u ON u.ID = t.staff_id
WHERE t.startDateTime >= CONVERT_TZ(:start,'+08:00','+00:00')
  AND t.startDateTime <  CONVERT_TZ(:end,'+08:00','+00:00')
GROUP BY t.staff_id, u.Name
ORDER BY completedTasks DESC;
```
接口建议：
- GET /followup-task/report/staff-performance?start&end&groupId?&dictId?

---

### 4) 任务类型成效分析
• 目的：优化任务结构与优先级
• 指标：totalCount、completedCount、completionRate、avgHandleHours、workloadScore
• 维度：dict、日/周/月、group

```sql
SELECT 
  d.id AS dict_id, d.name AS dict_name, d.category,
  COUNT(*) AS totalCount,
  SUM(t.status='completed') AS completedCount,
  ROUND(SUM(t.status='completed')/NULLIF(COUNT(*),0),4) AS completionRate,
  ROUND(AVG(CASE WHEN t.status='completed' THEN TIMESTAMPDIFF(HOUR, t.startDateTime, t.endDateTime) END),2) AS avgHandleHours,
  SUM(t.weight_score) AS workloadScore
FROM Followup_Task t
JOIN Followup_Task_Dict d ON d.id = t.dict_id
WHERE t.startDateTime >= CONVERT_TZ(:start,'+08:00','+00:00')
  AND t.startDateTime <  CONVERT_TZ(:end,'+08:00','+00:00')
GROUP BY d.id, d.name, d.category
ORDER BY completedCount DESC;
```
接口建议：
- GET /followup-task/report/by-dict?start&end&groupId?&staffId?

---

### 5) 通话效率与外呼质量
• 目的：提升拨打效率与成本效益
• 指标：callCount、connectedRate、avgCallDuration、medianCallDuration
• 维度：staff、dict、contact_method、日/周/月

```sql
SELECT 
  r.staff_id, u.Name AS staff_name,
  COUNT(*) AS callCount,
  ROUND(SUM(r.contact_result IN ('已接通','success'))/NULLIF(COUNT(*),0),4) AS connectedRate,
  ROUND(AVG(r.call_duration),2) AS avgCallDuration
FROM Followup_Record r
LEFT JOIN User u ON u.ID = r.staff_id
WHERE r.create_time >= CONVERT_TZ(:start,'+08:00','+00:00')
  AND r.create_time <  CONVERT_TZ(:end,'+08:00','+00:00')
GROUP BY r.staff_id, u.Name
ORDER BY connectedRate DESC;
```
接口建议：
- GET /followup-record/report/call-efficiency?start&end&staffId?&dictId?

---

### 6) 投诉与合规审计（可选）
• 目的：满足监管与内控
• 指标：sensitiveHits、invalidRecordRate（记录缺关键字段）
• 维度：staff、group、时间
• 说明：需结合录音/转写或规则表；如未开通，保留占位

---

### 7) 数据健康与质量监控
• 目的：保障统计可信
• 指标：missingFieldRate（如 call_duration 填写率）、statusRollbackCount（非法回退）、dictMismatch

```sql
SELECT 
  SUM(r.call_duration IS NULL)/NULLIF(COUNT(*),0) AS callDurationMissingRate,
  SUM(r.customer_cooperation IS NULL)/NULLIF(COUNT(*),0) AS cooperationMissingRate
FROM Followup_Record r
WHERE r.create_time >= CONVERT_TZ(:start,'+08:00','+00:00')
  AND r.create_time <  CONVERT_TZ(:end,'+08:00','+00:00');
```

---

### 8) 随访漏斗与转化
• 目的：识别掉点环节
• 指标：派发→拨打→接通→完成 的转化率

```sql
SELECT 
  COUNT(DISTINCT t.id) AS assigned,
  COUNT(DISTINCT r1.task_id) AS dialed,
  COUNT(DISTINCT CASE WHEN r1.contact_result IN ('已接通','success') THEN r1.task_id END) AS connected,
  SUM(t.status='completed') AS completed
FROM Followup_Task t
LEFT JOIN Followup_Record r1 ON r1.task_id = t.id
WHERE t.startDateTime >= CONVERT_TZ(:start,'+08:00','+00:00')
  AND t.startDateTime <  CONVERT_TZ(:end,'+08:00','+00:00');
```

---

### 9) 客户分层与随访触达（占位）
• 说明：如现库无风险分层字段，则按客户性别/年龄段做替代维度

```sql
SELECT 
  CASE 
    WHEN TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) < 40 THEN '<40'
    WHEN TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) <= 60 THEN '40-60'
    ELSE '>60' END AS age_band,
  ROUND(SUM(r.contact_result IN ('已接通','success'))/NULLIF(COUNT(*),0),4) AS connectedRate,
  ROUND(SUM(t.status='completed')/NULLIF(COUNT(*),0),4) AS completionRate
FROM Followup_Task t
JOIN Customer c ON c.ID = t.customer_id
LEFT JOIN Followup_Record r ON r.task_id = t.id
WHERE t.startDateTime >= CONVERT_TZ(:start,'+08:00','+00:00')
  AND t.startDateTime <  CONVERT_TZ(:end,'+08:00','+00:00')
GROUP BY age_band
ORDER BY age_band;
```

---

### 10) 院区/科室对标
• 目的：横向对比
• 指标：completionRate、connectedRate、workloadScore、overdueRate

```sql
SELECT 
  g.name AS group_name,
  ROUND(SUM(t.status='completed')/NULLIF(COUNT(*),0),4) AS completionRate,
  ROUND(SUM(r.contact_result IN ('已接通','success'))/NULLIF(COUNT(*),0),4) AS connectedRate,
  SUM(t.weight_score) AS workloadScore,
  ROUND(SUM((t.status IN ('pending','processing')) AND NOW()>t.endDateTime)/NULLIF(COUNT(*),0),4) AS overdueRate
FROM Followup_Task t
LEFT JOIN Groups g ON g.id = t.group_id
LEFT JOIN Followup_Record r ON r.task_id = t.id
WHERE t.startDateTime >= CONVERT_TZ(:start,'+08:00','+00:00')
  AND t.startDateTime <  CONVERT_TZ(:end,'+08:00','+00:00')
GROUP BY g.name
ORDER BY completionRate DESC;
```

---

### 11) 回访计划达成（替代方案）
• 说明：若无 next_followup_date 字段，使用任务完结后“是否产生新任务”近似衡量（需要前端/运营流程约定）。先留接口占位，不强依赖。

---

### 12) 工单滞留与二次派发
• 指标：avgHandleHours、repeatTaskCount（同一客户同一 dict 在周期内>1）

```sql
SELECT 
  c.ID AS customer_id, c.name AS customer_name, d.name AS dict_name,
  COUNT(*) AS taskCount,
  SUM(t.status='completed') AS completedCount
FROM Followup_Task t
JOIN Customer c ON c.ID = t.customer_id
JOIN Followup_Task_Dict d ON d.id = t.dict_id
WHERE t.startDateTime >= CONVERT_TZ(:start,'+08:00','+00:00')
  AND t.startDateTime <  CONVERT_TZ(:end,'+08:00','+00:00')
GROUP BY c.ID, c.name, d.name
HAVING COUNT(*) > 1
ORDER BY taskCount DESC
LIMIT 200;
```

---

### 13) 话术与AI使用效果（如已启用）
• 说明：结合 Ai_Script_Records.followupTypeId 对照字典，统计使用后的接通/完成差异

---

### 14) 产能预测与排班（占位，进阶）
• 说明：基于历史趋势做移动平均预测，先提供数据导出与汇总口径

---

### 15) 随访记录质量分析
• 指标：cooperationAvg、recordCompleteness（内容长度、关键字段填写率）

```sql
SELECT 
  r.staff_id, u.Name AS staff_name,
  ROUND(AVG(r.customer_cooperation),2) AS cooperationAvg,
  ROUND(SUM(r.content IS NOT NULL AND LENGTH(r.content)>=20)/NULLIF(COUNT(*),0),4) AS completenessRate
FROM Followup_Record r
LEFT JOIN User u ON u.ID = r.staff_id
WHERE r.create_time >= CONVERT_TZ(:start,'+08:00','+00:00')
  AND r.create_time <  CONVERT_TZ(:end,'+08:00','+00:00')
GROUP BY r.staff_id, u.Name
ORDER BY cooperationAvg DESC;
```

---

### 接口设计（NestJS 建议）
- 控制器：followup-task/report.controller.ts、followup-record/report.controller.ts（与原模块同域）
- 认证：默认启用 AuthGuard；按 group/role 授权
- 公共查询参数：start、end、staffId?、groupId?、dictId?

示例签名：
```ts
// GET /followup-task/report/overview
getOverview(params: { start: string; end: string; staffId?: number; groupId?: number; dictId?: number }): Promise<OverviewDto[]>

// GET /followup-task/report/by-dict
getByDict(params: { start: string; end: string; groupId?: number; staffId?: number }): Promise<ByDictDto[]>

// GET /followup-task/report/staff-performance
getStaffPerformance(params: { start: string; end: string; groupId?: number; dictId?: number }): Promise<StaffPerfDto[]>

// GET /followup-task/report/overdue
getOverdue(params: { start: string; end: string; staffId?: number; groupId?: number; dictId?: number }): Promise<OverdueDto[]>

// GET /followup-record/report/call-efficiency
getCallEfficiency(params: { start: string; end: string; staffId?: number; dictId?: number }): Promise<CallEffDto[]>
```

数据类型说明：所有 DTO 字段显式声明类型；时间统一返回 ISO 字符串（UTC+8）。



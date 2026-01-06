# 随访任务和记录权限控制及修复

## 📋 实现内容

### 1. ✅ 修复登录模态框后页面刷新问题

**问题**：在 `/followup-tasks` 页面，当登录失效后弹出模态框重新登录，登录成功后页面一直卡在加载中。

**解决方案**：
- 修改 `public/js/session-check.js`
- 在登录成功后检查当前页面路径
- 如果是 `/followup-tasks` 页面，自动刷新整个页面

**代码变更**：
```javascript
// 检查当前页面是否是随访任务页面，如果是则刷新整个页面
if (window.location.pathname === '/followup-tasks') {
  debugLog('登录成功，刷新随访任务页面');
  setTimeout(() => {
    window.location.reload();
  }, 300);
} else {
  // 不做任何业务操作（不恢复请求、不派发事件），仅关闭登录框
  debugLog('登录成功，仅关闭登录模态框，不执行其他操作');
}
```

---

### 2. ✅ 禁止非管理员编辑/删除随访任务

**需求**：只有管理员可以编辑和删除随访任务。

**后端实现**：
- 修改 `src/followup-task/followup-task.controller.ts`
- 在 `update` 和 `remove` 方法中添加权限检查
- 判断条件：`positionId === 1` 或 `userId === 1` 或 `userRole.includes('管理员')`

**后端代码**：
```typescript
// 更新任务
async update(
  @Param("id") id: string,
  @Body() updateFollowupTaskDto: UpdateFollowupTaskDto,
  @Req() req: any
): Promise<...> {
  // 权限检查：只有管理员可以编辑随访任务
  const positionId = req.session?.positionId;
  const userRole = req.session?.userRole;
  const userId = req.session?.userId;
  
  const isAdmin = positionId === 1 || userId === 1 || userRole?.includes('管理员');
  
  if (!isAdmin) {
    throw new ForbiddenException('只有管理员可以编辑随访任务');
  }
  // ... 执行更新
}

// 删除任务
async remove(@Param("id") id: string, @Req() req: any): Promise<void> {
  // 权限检查：只有管理员可以删除随访任务
  const positionId = req.session?.positionId;
  const userRole = req.session?.userRole;
  const userId = req.session?.userId;
  
  const isAdmin = positionId === 1 || userId === 1 || userRole?.includes('管理员');
  
  if (!isAdmin) {
    throw new ForbiddenException('只有管理员可以删除随访任务');
  }
  // ... 执行删除
}
```

**前端实现**：
- 修改 `static/js/followup-panel-operations.js`
- 添加 `isCurrentUserAdmin()` 函数检查当前用户是否为管理员
- 在任务详情模态框中，默认隐藏编辑/删除按钮
- 只有管理员才显示这些按钮并启用表单字段

**前端代码**：
```javascript
// 检查当前用户是否为管理员
async function isCurrentUserAdmin() {
  try {
    const response = await fetch('/api/users/current');
    if (response.ok) {
      const user = await response.json();
      return user.positionId === 1 || user.ID === 1 || user.id === 1 || 
             (user.role && user.role.includes('管理员'));
    }
  } catch (error) {
    console.error('获取用户信息失败:', error);
  }
  return false;
}

// 在模态框显示后检查权限
const isAdmin = await isCurrentUserAdmin();
if (isAdmin) {
  document.querySelectorAll('.task-admin-only').forEach(btn => {
    btn.style.display = '';
  });
  // 启用所有表单字段
  document.querySelectorAll('#taskDetailsForm input, #taskDetailsForm select, #taskDetailsForm textarea').forEach(field => {
    field.disabled = false;
  });
} else {
  // 非管理员：禁用所有表单字段
  document.querySelectorAll('#taskDetailsForm input, #taskDetailsForm select, #taskDetailsForm textarea').forEach(field => {
    field.disabled = true;
  });
}
```

---

### 3. ✅ 禁止非执行人或超24小时编辑/删除随访记录

**需求**：
- 只有记录执行人本人可以编辑/删除自己的记录
- 记录创建超过24小时后，执行人也不能编辑/删除
- 管理员不受限制

**后端实现**：
- 修改 `src/followup-record/followup-record.controller.ts`
- 在 `update` 和 `remove` 方法中添加权限检查

**后端代码**：
```typescript
async update(
  @Param('id') id: string,
  @Body() updateFollowupRecordDto: UpdateFollowupRecordDto,
  @Req() req: any,
): Promise<...> {
  // 获取当前用户信息
  const currentUserId = req.session?.userId;
  const positionId = req.session?.positionId;
  const userRole = req.session?.userRole;
  
  // 管理员不受限制
  const isAdmin = positionId === 1 || currentUserId === 1 || userRole?.includes('管理员');
  
  if (!isAdmin) {
    // 获取记录信息
    const record = await this.followupRecordService.findOne(+id);
    
    // 检查是否是执行人本人
    if (record.staff_id !== currentUserId) {
      throw new ForbiddenException('只能编辑自己创建的随访记录');
    }
    
    // 检查是否超过24小时
    const createdTime = new Date(record.create_time);
    const now = new Date();
    const hoursDiff = (now.getTime() - createdTime.getTime()) / (1000 * 60 * 60);
    
    if (hoursDiff > 24) {
      throw new ForbiddenException('随访记录创建超过24小时后不可编辑');
    }
  }
  // ... 执行更新
}

async remove(
  @Param('id') id: string,
  @Req() req: any,
): Promise<...> {
  // 同样的权限检查逻辑
  // ...
}
```

**前端实现**：
- 修改 `static/js/followup-panel-operations.js`
- 在记录卡片的编辑/删除按钮上添加 `data-staff-id` 和 `data-create-time` 属性
- 默认隐藏这些按钮
- 添加 `checkRecordPermissions()` 函数检查权限并显示/隐藏按钮

**前端代码**：
```javascript
// 按钮HTML（默认隐藏）
<button class="btn btn-outline-primary btn-xs record-edit-btn" 
    data-record-id="${record.id}" 
    data-staff-id="${record.staffId || record.staff_id}" 
    data-create-time="${record.createTime || record.create_time}" 
    onclick="editFollowupRecord(${record.id})" 
    title="编辑记录" 
    style="display: none;">
    <i class="fas fa-edit me-1"></i>编辑
</button>

// 检查随访记录的编辑删除权限
async function checkRecordPermissions() {
  try {
    const response = await fetch('/api/users/current');
    if (!response.ok) return;
    
    const user = await response.json();
    const currentUserId = user.ID || user.id;
    const isAdmin = user.positionId === 1 || currentUserId === 1 || (user.role && user.role.includes('管理员'));
    
    // 遍历所有记录的编辑删除按钮
    document.querySelectorAll('.record-edit-btn, .record-delete-btn').forEach(btn => {
      const recordStaffId = parseInt(btn.dataset.staffId);
      const createTime = btn.dataset.createTime;
      
      // 管理员可以操作所有记录
      if (isAdmin) {
        btn.style.display = '';
        return;
      }
      
      // 非管理员：检查是否是本人创建的
      if (recordStaffId !== currentUserId) {
        btn.style.display = 'none';
        return;
      }
      
      // 检查是否超过24小时
      if (createTime) {
        const createdDate = new Date(createTime);
        const now = new Date();
        const hoursDiff = (now - createdDate) / (1000 * 60 * 60);
        
        if (hoursDiff > 24) {
          btn.style.display = 'none';
          btn.title = '记录创建超过24小时，无法编辑/删除';
        } else {
          btn.style.display = '';
        }
      } else {
        btn.style.display = '';
      }
    });
  } catch (error) {
    console.error('检查记录权限失败:', error);
  }
}
```

---

### 4. ✅ 随访记录按创建时间降序显示

**需求**：已完成的随访记录列表内，按随访记录创建时间降序显示（最新的在前）。

**实现**：
- 修改 `static/js/followup-panel-operations.js`
- 在生成记录HTML之前，对记录数组进行排序

**代码**：
```javascript
// 生成记录部分的HTML
let recordsHTML = '';
if (records && records.length > 0) {
  // 按创建时间降序排序（最新的在前）
  const sortedRecords = [...records].sort((a, b) => {
    const timeA = new Date(a.createTime || a.create_time);
    const timeB = new Date(b.createTime || b.create_time);
    return timeB - timeA; // 降序
  });
  
  recordsHTML = sortedRecords.map(record => {
    // ... 生成记录HTML
  }).join('');
}
```

---

### 5. ✅ 修复编辑随访记录PUT方法404错误

**问题**：编辑随访记录时报错 `Cannot PUT /api/followup-record/3175`

**原因**：
- 后端 controller 只定义了 `PATCH` 方法
- 前端代码使用了 `PUT` 方法

**解决方案**：
- 修改 `static/js/followup-panel-operations.js`
- 将所有更新随访记录的请求从 `PUT` 改为 `PATCH`

**代码变更**：
```javascript
// 修改前
const response = await fetch(`/api/followup-record/${recordId}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(formData)
});

// 修改后
const response = await fetch(`/api/followup-record/${recordId}`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(formData)
});
```

**修改位置**：
- `static/js/followup-panel-operations.js` 第 2906 行
- `static/js/followup-panel-operations.js` 第 6068 行

---

## 📊 测试验证

### 1. 登录模态框刷新
```
测试步骤：
1. 访问 http://localhost:3000/followup-tasks
2. 等待会话过期（或手动清除session）
3. 触发任何需要登录的操作
4. 在弹出的模态框中重新登录
5. 验证：页面自动刷新并正常加载
```

### 2. 随访任务权限
```
测试步骤（非管理员）：
1. 以非管理员身份登录
2. 打开任务详情模态框
3. 验证：
   - 编辑和删除按钮不显示
   - 所有表单字段被禁用
   - 无法提交修改

测试步骤（管理员）：
1. 以管理员身份登录（positionId=1 或 userId=1）
2. 打开任务详情模态框
3. 验证：
   - 编辑和删除按钮显示
   - 所有表单字段可编辑
   - 可以正常保存修改
```

### 3. 随访记录权限
```
测试步骤（非执行人）：
1. 查看其他人创建的随访记录
2. 验证：编辑和删除按钮不显示

测试步骤（执行人，24小时内）：
1. 查看自己创建的随访记录（24小时内）
2. 验证：编辑和删除按钮显示
3. 可以正常编辑和删除

测试步骤（执行人，超过24小时）：
1. 查看自己创建的随访记录（超过24小时）
2. 验证：编辑和删除按钮不显示

测试步骤（管理员）：
1. 以管理员身份登录
2. 查看任何随访记录
3. 验证：所有记录的编辑和删除按钮都显示
4. 可以编辑和删除任何记录
```

### 4. 记录排序
```
测试步骤：
1. 查看包含多条随访记录的任务
2. 验证：记录按创建时间降序排列
3. 最新的记录显示在最前面
```

### 5. 编辑记录
```
测试步骤：
1. 编辑一条随访记录
2. 修改内容后保存
3. 验证：
   - 请求成功（不再出现404错误）
   - 记录内容正确更新
   - 页面正常刷新
```

---

## 🔍 相关文件

### 后端文件
1. `src/followup-task/followup-task.controller.ts` - 随访任务权限控制
2. `src/followup-record/followup-record.controller.ts` - 随访记录权限控制

### 前端文件
3. `public/js/session-check.js` - 登录模态框刷新
4. `static/js/followup-panel-operations.js` - 任务和记录权限检查、排序、PUT改PATCH

---

## ⚠️ 注意事项

1. **权限判断标准**：
   - 管理员：`positionId === 1` 或 `userId === 1` 或 `userRole.includes('管理员')`
   - 这三个条件满足任意一个即为管理员

2. **24小时计算**：
   - 基于记录的 `create_time` 字段
   - 计算公式：`(now - createTime) / (1000 * 60 * 60)`
   - 超过24小时即 `hoursDiff > 24`

3. **前后端双重验证**：
   - 前端隐藏按钮是为了用户体验
   - 后端验证是真正的安全保障
   - 即使前端被绕过，后端也会拒绝非法请求

4. **HTTP方法统一**：
   - 更新操作统一使用 `PATCH` 方法
   - 不使用 `PUT` 方法

---

## 🎉 完成状态

所有5项任务已全部完成：
- ✅ 修复登录模态框后页面刷新问题
- ✅ 禁止非管理员编辑/删除随访任务
- ✅ 禁止非执行人或超24小时编辑/删除随访记录
- ✅ 随访记录按创建时间降序显示
- ✅ 修复编辑随访记录PUT方法404错误

所有代码已通过linter检查，无错误。


# 随访记录 SessionId 关联功能实现文档

## 一、功能概述

由于录音ID（record_id）生成存在延迟（可能需要几分钟或更长时间），需要通过保存 `sessionId` 来建立随访记录与录音记录之间的关联关系。

**核心功能**：
1. 通话结束时保存 sessionId 到本地存储
2. 提交随访记录时检查并保存 sessionId 到数据库
3. 跨客户切换时提示未提交的随访记录

## 二、数据库改动

### 2.1 表结构变更

在 `Followup_Record` 表中新增 `session_id` 字段。

**字段详情**：
- **字段名**：session_id
- **类型**：VARCHAR(128)
- **是否可空**：是（NULL）
- **默认值**：NULL
- **注释**：通话会话ID，用于关联录音记录表 Tel_Record.session_id
- **索引**：已添加索引 idx_session_id

### 2.2 数据库迁移SQL

```sql
-- 添加 session_id 字段
ALTER TABLE `Followup_Record` 
ADD COLUMN `session_id` VARCHAR(128) NULL 
COMMENT '通话会话ID，用于关联录音记录表 Tel_Record.session_id' 
AFTER `recording_id`;

-- 添加索引
ALTER TABLE `Followup_Record` 
ADD INDEX `idx_session_id` (`session_id`);
```

**执行状态**：✅ 已执行完成

### 2.3 关联关系

```
Followup_Record.session_id  ←→  Tel_Record.session_id
```

通过 `session_id` 字段关联两表，用于在录音ID生成前建立记录关联。

## 三、前端实现

### 3.1 本地存储设计

**localStorage 键名**：`pendingFollowupCall`

**存储数据结构**：
```javascript
{
  sessionId: "session-abc123-def456",  // 通话会话ID
  customerId: 36351,                   // 客户ID
  customerName: "张三",                // 客户姓名
  timestamp: "2025-10-23T08:30:00.000Z" // 通话结束时间
}
```

### 3.2 代码改动文件

**文件路径**：`check-in-app/static/js/followup-panel-operations.js`

### 3.3 改动点一：拨打电话前检查待提交记录

**函数**：`executePhoneCall`
**位置**：第 2986 行附近

**改动内容**：
在点击"拨打电话"按钮时，首先检查是否有待提交的通话记录。

```javascript
window.executePhoneCall = async function (taskId) {
    console.log('直接拨打电话:', taskId);

    // ========== SessionId 关联功能：拨打电话前检查待提交记录 ==========
    const pendingCallStr = localStorage.getItem('pendingFollowupCall');
    
    if (pendingCallStr) {
        try {
            const pendingCall = JSON.parse(pendingCallStr);
            const currentCustomerId = getCustomerIdFromUrl();
            
            if (pendingCall.customerId !== currentCustomerId) {
                // 弹出确认对话框
                const userChoice = await new Promise((resolve) => {
                    showPendingCallConfirm(pendingCall, resolve);
                });
                
                if (userChoice === 'cancel') {
                    return; // 取消拨打
                } else if (userChoice === 'discard') {
                    localStorage.removeItem('pendingFollowupCall');
                } else if (userChoice === 'goToSubmit') {
                    const baseUrl = window.location.origin + window.location.pathname;
                    const targetUrl = `${baseUrl}?customerId=${pendingCall.customerId}`;
                    window.open(targetUrl, '_blank');
                    return; // 中断拨打
                }
            }
        } catch (error) {
            console.error('解析失败:', error);
            localStorage.removeItem('pendingFollowupCall');
        }
    }
    // ========== SessionId 关联功能结束 ==========
    
    // 查找任务数据并执行拨打
    // ...
};
```

### 3.4 改动点二：通话结束时保存 sessionId

**函数**：`handleCallEnded`
**位置**：第 4621 行附近

**改动内容**：
```javascript
window.handleCallEnded = function (callInfo) {
    try {
        console.log('处理通话结束事件:', callInfo);

        // ... 原有代码 ...

        // ========== SessionId 关联功能：保存到 localStorage ==========
        const urlParams = new URLSearchParams(window.location.search);
        const customerId = parseInt(urlParams.get('customerId'));
        
        if (customerId && callInfo.sessionId) {
            let customerName = '未知客户';
            
            const customerNameElement = document.getElementById('customer-name');
            if (customerNameElement && customerNameElement.textContent) {
                customerName = customerNameElement.textContent.trim();
            }
            
            const pendingCall = {
                sessionId: callInfo.sessionId,
                customerId: customerId,
                customerName: customerName,
                timestamp: new Date().toISOString()
            };
            
            localStorage.setItem('pendingFollowupCall', JSON.stringify(pendingCall));
            console.log('✅ 已保存待提交的通话记录到本地:', pendingCall);
        }
        // ========== SessionId 关联功能结束 ==========
        
    } catch (error) {
        console.error('处理通话结束事件时发生错误:', error);
    }
};
```

### 3.4 改动点二：提交随访记录时的检查

**函数**：`submitInlineRecord`
**位置**：第 4758 行附近

**改动内容**：
```javascript
window.submitInlineRecord = async function (taskId) {
    console.log('提交内联随访记录，任务ID:', taskId);

    // ========== SessionId 关联功能：检查待提交的通话记录 ==========
    const pendingCallStr = localStorage.getItem('pendingFollowupCall');
    let sessionIdToSave = null;
    
    if (pendingCallStr) {
        try {
            const pendingCall = JSON.parse(pendingCallStr);
            const currentCustomerId = getCustomerIdFromUrl();
            
            console.log('📋 检测到待提交的通话记录:', pendingCall);
            console.log('📋 当前客户ID:', currentCustomerId);
            
            // 对比客户ID
            if (pendingCall.customerId !== currentCustomerId) {
                console.warn('⚠️ 客户ID不匹配，需要用户确认');
                
                // 弹出确认对话框
                const userChoice = await new Promise((resolve) => {
                    showPendingCallConfirm(pendingCall, resolve);
                });
                
                console.log('👤 用户选择:', userChoice);
                
                if (userChoice === 'cancel') {
                    console.log('❌ 用户取消提交操作');
                    return; // 中断提交
                } else if (userChoice === 'discard') {
                    console.log('🗑️ 用户选择不保存上一个随访');
                    localStorage.removeItem('pendingFollowupCall');
                    sessionIdToSave = null;
                } else if (userChoice === 'goToSubmit') {
                    console.log('🔀 用户选择去提交上一个客户的随访');
                    
                    // 动态获取当前URL
                    const baseUrl = window.location.origin + window.location.pathname;
                    const targetUrl = `${baseUrl}?customerId=${pendingCall.customerId}`;
                    
                    // 打开新标签页
                    window.open(targetUrl, '_blank');
                    
                    return; // 中断当前提交
                }
            } else {
                // 客户ID匹配，保存 sessionId
                sessionIdToSave = pendingCall.sessionId;
                console.log('✅ 客户ID匹配，将保存 sessionId:', sessionIdToSave);
            }
        } catch (error) {
            console.error('❌ 解析待提交通话记录失败:', error);
            localStorage.removeItem('pendingFollowupCall');
        }
    }
    // ========== SessionId 关联功能结束 ==========

    // ... 原有表单验证代码 ...

    // 构建数据
    const recordData = {
        customer_id: parseInt(customerId),
        task_id: parseInt(taskId),
        staff_id: parseInt(staffId),
        contact_method: contactMethod,
        contact_result: contactResult,
        content: content
    };

    // ... 其他可选字段 ...

    // ========== SessionId 关联功能：添加 sessionId 到提交数据 ==========
    if (sessionIdToSave) {
        recordData.session_id = sessionIdToSave;
        console.log('📝 添加 sessionId 到提交数据:', sessionIdToSave);
    }
    // ========== SessionId 关联功能结束 ==========

    // 提交数据
    const response = await fetch('/api/followup-record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recordData)
    });

    if (response.ok) {
        // ... 文件上传等逻辑 ...
        
        // ========== SessionId 关联功能：提交成功后清空 localStorage ==========
        if (sessionIdToSave) {
            localStorage.removeItem('pendingFollowupCall');
            console.log('✅ 已清空本地存储的通话记录');
        }
        // ========== SessionId 关联功能结束 ==========
        
        showMessage('随访记录创建成功', 'success');
    }
};
```

### 3.5 改动点三：提交随访记录时的检查

**函数**：`submitInlineRecord`
**位置**：第 4758 行附近

**改动内容**：（与改动点一逻辑相同，复用 showPendingCallConfirm 函数）

### 3.6 改动点四：确认对话框函数

**函数**：`showPendingCallConfirm`（新增）
**位置**：文件末尾（第 5754 行附近）

**完整代码**：
```javascript
/**
 * 显示待提交通话记录的确认对话框
 * @param {Object} pendingCall - 待提交的通话记录
 * @param {Function} callback - 回调函数，返回用户选择
 */
function showPendingCallConfirm(pendingCall, callback) {
    const modalHtml = `
        <div class="modal fade" id="pendingCallModal" tabindex="-1" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header border-0 pb-2">
                        <h6 class="modal-title fw-bold text-warning">
                            <i class="fas fa-exclamation-triangle me-2"></i>未提交的随访记录
                        </h6>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="关闭" id="pending-call-close"></button>
                    </div>
                    <div class="modal-body pt-2">
                        <p class="mb-2">检测到上一个客户的随访记录未提交：</p>
                        <div class="alert alert-info mb-3">
                            <strong>客户姓名：</strong>${pendingCall.customerName}<br>
                            <strong>客户ID：</strong>${pendingCall.customerId}<br>
                            <strong>通话时间：</strong>${new Date(pendingCall.timestamp).toLocaleString('zh-CN')}
                        </div>
                        <p class="text-muted small mb-0">请选择如何处理这条记录：</p>
                    </div>
                    <div class="modal-footer border-0 pt-2">
                        <button type="button" class="btn btn-secondary" id="pending-call-cancel">
                            <i class="fas fa-times me-1"></i>取消
                        </button>
                        <button type="button" class="btn btn-warning" id="pending-call-discard">
                            <i class="fas fa-trash me-1"></i>不保存上一个随访
                        </button>
                        <button type="button" class="btn btn-primary" id="pending-call-submit">
                            <i class="fas fa-external-link-alt me-1"></i>去提交
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    const existingModal = document.getElementById('pendingCallModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modalElement = document.getElementById('pendingCallModal');
    const modal = new bootstrap.Modal(modalElement);
    
    document.getElementById('pending-call-cancel').addEventListener('click', () => {
        callback('cancel');
        modal.hide();
    });
    
    document.getElementById('pending-call-discard').addEventListener('click', () => {
        callback('discard');
        modal.hide();
    });
    
    document.getElementById('pending-call-submit').addEventListener('click', () => {
        callback('goToSubmit');
        modal.hide();
    });
    
    document.getElementById('pending-call-close').addEventListener('click', () => {
        callback('cancel');
        modal.hide();
    });
    
    modalElement.addEventListener('hidden.bs.modal', () => {
        modalElement.remove();
    });
    
    modal.show();
}
```

## 四、后端实现

### 4.1 实体类更新

**文件**：`src/followup-record/entities/followup-record.entity.ts`

**新增字段**：
```typescript
@Column({ 
  name: 'session_id', 
  type: 'varchar', 
  length: 128, 
  nullable: true, 
  comment: '通话会话ID，用于关联录音记录表' 
})
sessionId: string;
```

**位置**：在 `recordingId` 字段后添加

### 4.2 创建DTO更新

**文件**：`src/followup-record/dto/create-followup-record.dto.ts`

**新增字段**：
```typescript
@ApiProperty({
  description: '通话会话ID，用于关联录音记录表',
  example: 'session-abc123-def456',
  required: false,
})
@IsString()
@IsOptional()
session_id?: string;
```

### 4.3 更新DTO更新

**文件**：`src/followup-record/dto/update-followup-record.dto.ts`

**新增字段**：
```typescript
@ApiProperty({
  description: '通话会话ID，用于关联录音记录表',
  example: 'session-abc123-def456',
  required: false,
})
@IsString()
@IsOptional()
session_id?: string;
```

### 4.4 Service 层更新

**文件**：`src/followup-record/followup-record.service.ts`

**create 方法更新**：
```typescript
const followupRecord = this.followupRecordRepository.create({
  taskId: createFollowupRecordDto.task_id,
  customerId: createFollowupRecordDto.customer_id,
  staffId: createFollowupRecordDto.staff_id,
  content: content,
  contactMethod: createFollowupRecordDto.contact_method,
  contactResult: createFollowupRecordDto.contact_result,
  callDuration: createFollowupRecordDto.call_duration,
  customerCooperation: createFollowupRecordDto.customer_cooperation,
  hasRecording: createFollowupRecordDto.has_recording,
  recordingId: createFollowupRecordDto.recording_id,
  sessionId: createFollowupRecordDto.session_id, // 新增
  paymentMethod: createFollowupRecordDto.payment_method,
  amount: createFollowupRecordDto.amount,
});
```

**update 方法更新**：
```typescript
if (updateFollowupRecordDto.session_id !== undefined) {
  updateData.sessionId = updateFollowupRecordDto.session_id;
}
```

## 五、业务流程

### 5.1 完整流程图

```
1. 用户点击"拨打电话"（触发 executePhoneCall）
   ↓
1.1 检查 localStorage 是否有待提交记录
   ├─ 无 → 继续拨打
   └─ 有 → 对比客户ID
       ├─ 匹配 → 继续拨打
       └─ 不匹配 → 弹出确认对话框
           ├─ 取消 → 中断拨打
           ├─ 不保存 → 清空 localStorage → 继续拨打
           └─ 去提交 → 打开新标签页 → 中断拨打
   ↓
2. TCCC 发起呼叫
   ↓
3. 通话进行中...
   ↓
4. 通话结束（触发 handleCallEnded）
   ↓
5. 保存到 localStorage：
   {
     sessionId: "xxx",
     customerId: 123,
     customerName: "张三",
     timestamp: "2025-10-23T08:30:00Z"
   }
   ↓
6. 用户填写随访记录表单
   ↓
7. 点击"保存记录"（触发 submitInlineRecord）
   ↓
8. 检查 localStorage 是否有 pendingFollowupCall
   ├─ 无数据 → 正常提交（不保存 session_id）
   └─ 有数据 → 继续检查
       ↓
9. 对比 customerId：
   ├─ 匹配 → 添加 session_id 到提交数据 → 提交 → 清空 localStorage
   └─ 不匹配 → 弹出确认对话框
       ↓
10. 用户选择：
    ├─ 取消 → 中断提交，保持原状
    ├─ 不保存 → 清空 localStorage → 继续提交当前客户
    └─ 去提交 → 打开新标签页（上一个客户） → 中断当前提交
```

### 5.2 用户操作场景

#### 场景1：正常流程
1. 打开客户A的工作台
2. 拨打电话并挂断
3. 填写随访记录
4. 点击"保存记录"
5. ✅ sessionId 自动保存到数据库
6. ✅ localStorage 自动清空

#### 场景2：切换客户后提交
1. 打开客户A的工作台
2. 拨打电话并挂断
3. **未提交随访记录**
4. 切换到客户B的工作台
5. 填写客户B的随访记录
6. 点击"保存记录"
7. ⚠️ 弹出提示："上一个客户 张三 的随访记录未提交"
8. 用户选择：
   - **取消**：不提交客户B的记录
   - **不保存**：放弃客户A的记录，提交客户B的记录
   - **去提交**：新标签页打开客户A的工作台

#### 场景3：点击"去提交"
1. 弹窗显示："客户 张三 的随访记录未提交"
2. 点击"去提交"按钮
3. ✅ 新标签页打开：`http://your-domain/customer-health?customerId=123`
4. ✅ 弹窗关闭
5. ✅ 原页面保持不变（未提交）

## 六、技术要点

### 6.1 动态URL拼接（不写死）

```javascript
// ❌ 错误示例（写死URL）
const targetUrl = 'http://localhost:3000/customer-health?customerId=' + customerId;

// ✅ 正确示例（动态获取）
const baseUrl = window.location.origin + window.location.pathname;
const targetUrl = `${baseUrl}?customerId=${pendingCall.customerId}`;
```

### 6.2 Promise 包装确认对话框

```javascript
const userChoice = await new Promise((resolve) => {
    showPendingCallConfirm(pendingCall, resolve);
});
```

这样可以等待用户的选择后再继续执行。

### 6.3 模态框防误关闭

```html
<div class="modal" data-bs-backdrop="static" data-bs-keyboard="false">
```

- `data-bs-backdrop="static"`：点击背景不关闭
- `data-bs-keyboard="false"`：按ESC键不关闭

### 6.4 localStorage 数据安全

```javascript
try {
    const pendingCall = JSON.parse(pendingCallStr);
    // ... 使用数据
} catch (error) {
    console.error('解析失败:', error);
    localStorage.removeItem('pendingFollowupCall'); // 清空错误数据
}
```

## 七、测试验证

### 7.1 数据库验证

```sql
-- 1. 验证字段已添加
SHOW COLUMNS FROM Followup_Record WHERE Field = 'session_id';

-- 2. 验证索引已创建
SHOW INDEX FROM Followup_Record WHERE Key_name = 'idx_session_id';

-- 3. 查看表结构
DESCRIBE Followup_Record;

-- 4. 测试关联查询
SELECT 
  fr.id AS 随访记录ID,
  fr.session_id AS 会话ID,
  fr.customer_id AS 客户ID,
  fr.create_time AS 创建时间,
  tr.record_id AS 录音ID,
  tr.duration AS 通话时长,
  tr.caller AS 主叫号码
FROM Followup_Record fr
LEFT JOIN Tel_Record tr ON fr.session_id = tr.session_id
WHERE fr.session_id IS NOT NULL
ORDER BY fr.create_time DESC
LIMIT 10;
```

### 7.2 功能测试清单

#### 测试1：通话结束保存
- [ ] 拨打电话
- [ ] 挂断电话
- [ ] 打开浏览器控制台执行：`localStorage.getItem('pendingFollowupCall')`
- [ ] 验证输出包含：sessionId、customerId、customerName

#### 测试2：正常提交流程
- [ ] 拨打电话并挂断
- [ ] 填写随访记录表单
- [ ] 点击"保存记录"
- [ ] 验证：随访记录创建成功
- [ ] 打开数据库查询：`SELECT session_id FROM Followup_Record ORDER BY id DESC LIMIT 1;`
- [ ] 验证：session_id 已保存
- [ ] 控制台执行：`localStorage.getItem('pendingFollowupCall')`
- [ ] 验证：返回 null（已清空）

#### 测试3：跨客户切换提示
- [ ] 客户A工作台拨打电话并挂断
- [ ] **不提交随访记录**
- [ ] 切换到客户B的工作台
- [ ] 填写客户B的随访记录
- [ ] 点击"保存记录"
- [ ] 验证：弹出提示框
- [ ] 验证：提示框显示客户A的姓名和ID
- [ ] 验证：有三个按钮（取消、不保存、去提交）

#### 测试4：点击"取消"按钮
- [ ] 在测试3的基础上点击"取消"
- [ ] 验证：弹窗关闭
- [ ] 验证：表单未提交
- [ ] 验证：localStorage 仍保留数据

#### 测试5：点击"不保存"按钮
- [ ] 在测试3的基础上点击"不保存上一个随访"
- [ ] 验证：弹窗关闭
- [ ] 验证：客户B的随访记录创建成功
- [ ] 验证：localStorage 已清空
- [ ] 验证：数据库中客户B的记录 session_id 为 NULL

#### 测试6：点击"去提交"按钮
- [ ] 在测试3的基础上点击"去提交"
- [ ] 验证：打开新标签页
- [ ] 验证：新标签页URL为：`当前域名/customer-health?customerId=客户A的ID`
- [ ] 验证：原页面未提交（表单仍有内容）
- [ ] 验证：localStorage 仍保留数据

#### 测试7：URL动态拼接
- [ ] 在不同环境测试（localhost、测试服务器、生产服务器）
- [ ] 验证：URL都能正确拼接，没有写死

#### 测试8：边界情况
- [ ] 手动设置错误的 localStorage 数据：`localStorage.setItem('pendingFollowupCall', '{error}')`
- [ ] 点击"保存记录"
- [ ] 验证：系统正常处理，自动清空错误数据
- [ ] 验证：能正常提交随访记录

### 7.3 验证查询SQL

```sql
-- 查询最近提交的带 session_id 的随访记录
SELECT 
  id,
  task_id,
  customer_id,
  session_id,
  contact_result,
  create_time
FROM Followup_Record
WHERE session_id IS NOT NULL
ORDER BY create_time DESC
LIMIT 5;

-- 验证 session_id 与录音记录的关联
SELECT 
  fr.id AS 随访记录ID,
  fr.session_id,
  c.name AS 客户姓名,
  tr.duration AS 通话时长秒,
  tr.record_url AS 录音URL
FROM Followup_Record fr
LEFT JOIN Customer c ON fr.customer_id = c.ID
LEFT JOIN Tel_Record tr ON fr.session_id = tr.session_id
WHERE fr.session_id IS NOT NULL
ORDER BY fr.create_time DESC
LIMIT 10;
```

## 八、注意事项

### 8.1 兼容性
- ✅ 字段设置为可空，不影响现有功能
- ✅ 前端未传 session_id 时，后端正常处理
- ✅ 老版本随访记录继续正常使用 recording_id 关联

### 8.2 数据安全
- ✅ localStorage 数据解析使用 try-catch 包裹
- ✅ 解析失败时自动清空错误数据
- ✅ 不会因为 localStorage 数据问题影响正常提交

### 8.3 用户体验
- ✅ 弹窗使用 `data-bs-backdrop="static"` 防止误关闭
- ✅ 清晰的提示文案和按钮说明
- ✅ 新标签页打开，不影响当前页面

### 8.4 调试支持
- ✅ 关键步骤添加 console.log
- ✅ 区分不同的日志类型（info、warn、error）
- ✅ 便于问题排查

## 九、功能限制说明

**本功能严格实现以下需求，不添加额外功能**：

✅ 数据库添加 `session_id` 字段
✅ 通话结束时保存 sessionId 到 localStorage
✅ 提交随访记录时检查并保存 sessionId
✅ 跨客户切换时的提示和处理
✅ 动态跳转到上一个客户的工作台（不写死URL）
✅ 点击提交时检查（不使用URL监听）

❌ **不实现**以下功能：
- 自动关联已有录音记录
- 录音记录查询功能
- sessionId 去重检查
- 批量处理历史数据
- 定时同步录音记录
- 多标签页同步
- 其他未提及的功能

## 十、实现状态

### 10.1 已完成

- ✅ 数据库迁移（字段和索引已添加）
- ✅ 前端代码实现（handleCallEnded、submitInlineRecord、showPendingCallConfirm）
- ✅ 后端实体类更新（FollowupRecord）
- ✅ 后端DTO更新（CreateFollowupRecordDto、UpdateFollowupRecordDto）
- ✅ 后端Service更新（create、update方法）

### 10.2 待测试

- ⏳ 功能测试（按照测试清单执行）
- ⏳ 跨客户场景测试
- ⏳ 边界情况测试

## 十一、常见问题

### Q1：为什么不用 recording_id 而用 session_id？
**A**：录音ID（recording_id）生成有延迟，可能需要几分钟。通话结束时能立即获取 sessionId，可以先建立关联，后续再通过 session_id 匹配录音记录。

### Q2：如果用户一直不提交会怎样？
**A**：localStorage 会一直保留数据，直到用户点击"保存记录"时触发检查。不会自动清除。

### Q3：为什么要弹窗提示而不是自动处理？
**A**：用户可能在不同客户间切换时有特殊原因（如临时查看其他客户），强制跳转或清空数据会影响用户操作。提供选择更灵活。

### Q4：localStorage 数据会跨标签页吗？
**A**：会。同域下的所有标签页共享 localStorage，但本功能只在点击提交时检查，不会主动同步。

### Q5：如果录音记录表中也没有 session_id 怎么办？
**A**：仍然可以通过 recording_id 关联。session_id 是补充方案，两种关联方式可并存。

---

**文档版本**：v1.0  
**创建日期**：2025-10-23  
**最后更新**：2025-10-23  
**实现状态**：✅ 代码已实现，待测试验证

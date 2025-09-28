# 随访记录功能更新指南

## 已实现的后端功能

### 1. 自动填充任务负责人
- **功能描述**: 当首次提交随访记录时，自动将随访执行人员填充到随访任务关联的任务负责人内
- **实现位置**: `src/followup-record/followup-record.service.ts` 的 `create` 方法
- **无需前端修改**: 此功能在后端自动处理

### 2. 删除确认框层级修复
- **问题**: 随访任务详情模态框内的删除确认框被模态框遮挡
- **解决方案**: 在 `static/css/customer-health.css` 中添加了CSS样式修复
- **修复内容**:
  ```css
  /* 确认模态框层级修复 */
  #confirmModal {
      z-index: 1070 !important;
  }
  
  #confirmModal .modal-backdrop {
      z-index: 1065 !important;
  }
  
  /* 任务详情模态框层级 */
  #taskDetailModal,
  #taskDetailsModal {
      z-index: 1060 !important;
  }
  ```

### 3. 图片上传功能
- **数据库表**: 新增 `Followup_Record_File` 表
- **API端点**:
  - `POST /api/followup-record/:id/upload-files` - 上传文件
  - `GET /api/followup-record/:id/files` - 获取文件列表
  - `DELETE /api/followup-record/file/:fileId` - 删除文件
- **文件限制**: 仅支持图片格式，单文件最大5MB，一次最多上传10个文件
- **存储位置**: `uploads/followup_record/{YYYY-MM-DD}/` 目录

### 4. 快捷选择功能
- **API端点**: `GET /api/followup-record/quick-content-options` - 获取快捷内容选项
- **默认选项包括**: "无特殊记录"、"客户配合良好，按时服药"等10个常用选项
- **自动填充**: 如果随访内容为空，自动设置为"无特殊记录"

## 前端集成建议

### 1. 图片上传功能集成

在随访记录表单中添加文件上传区域：

```html
<!-- 在随访记录表单中添加 -->
<div class="mb-3">
    <label for="followupFiles" class="form-label">上传图片</label>
    <input type="file" class="form-control" id="followupFiles" 
           multiple accept="image/*" onchange="handleFileSelect(event)">
    <div class="form-text">支持jpg, png, gif等图片格式，单文件最大5MB</div>
</div>

<!-- 文件预览区域 -->
<div id="filePreview" class="row g-2 mt-2"></div>
```

JavaScript代码示例：

```javascript
// 处理文件选择
function handleFileSelect(event) {
    const files = event.target.files;
    const preview = document.getElementById('filePreview');
    preview.innerHTML = '';
    
    Array.from(files).forEach((file, index) => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const preview = document.getElementById('filePreview');
                const col = document.createElement('div');
                col.className = 'col-md-3';
                col.innerHTML = `
                    <div class="card">
                        <img src="${e.target.result}" class="card-img-top" style="height: 100px; object-fit: cover;">
                        <div class="card-body p-2">
                            <small class="text-muted">${file.name}</small>
                        </div>
                    </div>
                `;
                preview.appendChild(col);
            };
            reader.readAsDataURL(file);
        }
    });
}

// 上传文件
async function uploadFiles(recordId) {
    const fileInput = document.getElementById('followupFiles');
    const files = fileInput.files;
    
    if (files.length === 0) return;
    
    const formData = new FormData();
    Array.from(files).forEach(file => {
        formData.append('files', file);
    });
    
    try {
        const response = await fetch(`/api/followup-record/${recordId}/upload-files`, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        if (result.code === 200) {
            showMessage(`成功上传 ${result.data.length} 个文件`, 'success');
            loadRecordFiles(recordId); // 刷新文件列表
        }
    } catch (error) {
        showMessage('文件上传失败: ' + error.message, 'error');
    }
}
```

### 2. 快捷内容选择集成

在随访内容输入区域添加快捷选择：

```html
<div class="mb-3">
    <label for="followupContent" class="form-label">随访内容</label>
    <div class="mb-2">
        <button type="button" class="btn btn-outline-secondary btn-sm" 
                onclick="showQuickOptions()">
            <i class="fas fa-bolt me-1"></i>快捷选择
        </button>
    </div>
    <textarea class="form-control" id="followupContent" rows="4" 
              placeholder="请输入随访内容，或点击快捷选择..."></textarea>
</div>
```

JavaScript代码示例：

```javascript
// 显示快捷选项
async function showQuickOptions() {
    try {
        const response = await fetch('/api/followup-record/quick-content-options');
        const result = await response.json();
        
        if (result.code === 200) {
            const options = result.data;
            let optionsHtml = options.map(option => 
                `<button type="button" class="btn btn-outline-primary me-2 mb-2" 
                         onclick="selectQuickOption('${option}')">${option}</button>`
            ).join('');
            
            // 显示在模态框或下拉面板中
            showQuickOptionsModal(optionsHtml);
        }
    } catch (error) {
        showMessage('获取快捷选项失败', 'error');
    }
}

// 选择快捷选项
function selectQuickOption(content) {
    const textarea = document.getElementById('followupContent');
    const currentContent = textarea.value.trim();
    
    if (currentContent) {
        textarea.value = currentContent + '\n' + content;
    } else {
        textarea.value = content;
    }
    
    // 关闭快捷选项面板
    closeQuickOptionsModal();
}
```

### 3. 文件列表显示

在随访记录详情中显示已上传的文件：

```javascript
// 加载文件列表
async function loadRecordFiles(recordId) {
    try {
        const response = await fetch(`/api/followup-record/${recordId}/files`);
        const result = await response.json();
        
        if (result.code === 200) {
            displayFiles(result.data);
        }
    } catch (error) {
        console.error('加载文件列表失败:', error);
    }
}

// 显示文件列表
function displayFiles(files) {
    const container = document.getElementById('fileList');
    if (!files.length) {
        container.innerHTML = '<p class="text-muted">暂无上传文件</p>';
        return;
    }
    
    container.innerHTML = files.map(file => `
        <div class="d-flex align-items-center justify-content-between mb-2">
            <div>
                <i class="fas fa-image me-2 text-primary"></i>
                <span>${file.fileName}</span>
                <small class="text-muted ms-2">(${formatFileSize(file.fileSize)})</small>
            </div>
            <div>
                <button class="btn btn-sm btn-outline-primary me-1" 
                        onclick="viewFile('${file.filePath}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" 
                        onclick="deleteFile(${file.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}
```

## 数据库更新

请执行以下SQL来创建新表：

```sql
-- 运行 migrations/create-followup-record-file-table.sql 中的SQL语句
```

## 注意事项

1. **文件存储**: 确保 `uploads/followup_record/` 目录有写入权限
2. **文件访问**: 需要配置静态文件服务来访问上传的图片
3. **安全考虑**: 文件上传已限制为图片格式，并使用UUID重命名防止冲突
4. **快捷选项**: 可以根据实际使用情况调整快捷内容选项

## 测试建议

1. 测试首次提交随访记录时任务负责人是否正确更新
2. 测试删除确认框是否能正常显示在任务详情模态框之上
3. 测试图片上传功能，包括多文件上传、格式限制、大小限制
4. 测试快捷内容选择功能，包括空内容自动填充"无特殊记录"

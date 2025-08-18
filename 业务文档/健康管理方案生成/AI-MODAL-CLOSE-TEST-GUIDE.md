# AI生成模态框自动关闭功能测试指南

## 概述

我已经在主应用 `static/js/customer-health.js` 中实现了AI生成模态框的自动关闭功能，包括：

1. **AI生成完成后自动关闭AI生成模态框**（2秒后）
2. **智能识别并关闭父级模态框**（如"新增方案"模态框）
3. **增强的调试信息**，帮助诊断问题

## 测试步骤

### 1. 基本功能测试

1. 打开主应用页面 (`/customer-health`)
2. 点击任意健康管理方案的"AI生成"按钮
3. 在AI生成模态框中选择模型和选项
4. 点击"开始AI生成"
5. 观察等待动画和进度条
6. 等待AI生成完成（或使用本地模拟生成）
7. 观察模态框是否在2秒后自动关闭

### 2. 父级模态框关闭测试

1. 点击"新增方案"按钮，打开方案类型选择模态框
2. 在方案类型选择模态框中，点击"AI生成"按钮
3. 完成AI生成流程
4. 观察两个模态框是否都能自动关闭

### 3. 调试信息查看

在浏览器开发者工具的控制台中，您应该能看到详细的调试信息：

```
开始打开AI生成模态框，方案ID: plan-123
已设置方案ID: plan-123
开始查找父级模态框...
找到可见的Bootstrap模态框数量: 1
返回Bootstrap父级模态框: plan-type-modal
识别到父级模态框: plan-type-modal 类型: Bootstrap
使用Bootstrap显示AI生成模态框
AI生成模态框已打开
AI生成完成，准备关闭模态框: {planId: "plan-123", parentModalId: "plan-type-modal", ...}
开始关闭AI生成模态框...
使用Bootstrap API关闭模态框
AI生成模态框已关闭
正在关闭父级模态框: plan-type-modal
尝试关闭模态框: plan-type-modal
找到模态框元素: <div class="modal fade" id="plan-type-modal" ...>
关闭Bootstrap模态框
使用Bootstrap API关闭模态框
模态框关闭完成: plan-type-modal
```

## 故障排除

### 如果模态框仍然不自动关闭：

1. **检查控制台错误**：查看是否有JavaScript错误
2. **检查Bootstrap版本**：确保使用Bootstrap 5.x
3. **检查模态框ID**：确保AI生成模态框的ID是 `ai-generate-modal`
4. **检查父级模态框**：确保父级模态框有正确的ID

### 常见问题：

1. **Bootstrap构造函数被重写**：在 `views/customer-health.ejs` 中，Bootstrap的Modal构造函数被重写了，这可能会影响模态框的正常工作
2. **模态框背景未清理**：如果看到黑色背景残留，说明模态框背景未正确清理
3. **父级模态框识别失败**：如果父级模态框未被识别，检查其CSS类和显示状态

## 手动测试

如果自动关闭功能仍然不工作，您可以手动测试：

1. 在浏览器控制台中运行：
```javascript
// 手动关闭AI生成模态框
const modal = bootstrap.Modal.getInstance(document.getElementById('ai-generate-modal'));
if (modal) modal.hide();

// 手动关闭父级模态框
const parentModal = bootstrap.Modal.getInstance(document.getElementById('plan-type-modal'));
if (parentModal) parentModal.hide();
```

2. 检查模态框状态：
```javascript
// 检查模态框是否可见
document.getElementById('ai-generate-modal').classList.contains('show')
document.getElementById('plan-type-modal').classList.contains('show')
```

## 技术实现细节

### 核心函数：

- `openAIGenerateModal(planId)` - 打开AI生成模态框并识别父级模态框
- `findParentModal()` - 智能识别当前可见的父级模态框
- `handleAIGeneratedContent(planId, content, model)` - 处理AI生成内容并关闭模态框
- `closeModal(modalId)` - 统一的模态框关闭函数

### 关闭策略：

1. **Bootstrap API优先**：首先尝试使用 `bootstrap.Modal.getInstance().hide()`
2. **直接操作DOM**：如果Bootstrap API失败，直接操作CSS和类
3. **背景清理**：确保移除 `.modal-backdrop` 和 `modal-open` 类
4. **延迟关闭**：使用 `setTimeout` 确保操作顺序正确

## 联系支持

如果您仍然遇到问题，请：

1. 提供浏览器控制台的完整错误信息
2. 描述具体的操作步骤
3. 提供浏览器版本和操作系统信息
4. 检查是否有其他JavaScript错误

---

**注意**：此功能需要Bootstrap 5.x和现代浏览器支持。如果使用旧版本浏览器，某些功能可能不可用。

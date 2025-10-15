# Toast 系统迁移到 SweetAlert2

## 概述

我们已将自定义的 Toast 通知系统迁移到成熟的第三方库 **SweetAlert2**，以解决以下问题：

1. ✅ Toast 显示问题（层级、动画）
2. ✅ 浏览器兼容性问题
3. ✅ 更好的用户体验和动画效果
4. ✅ 维护成本降低（使用成熟库）

## SweetAlert2 介绍

- **官网**: https://sweetalert2.github.io/
- **GitHub**: https://github.com/sweetalert2/sweetalert2
- **NPM 下载量**: 每周 1M+ 下载
- **版本**: 11.25.0
- **大小**: ~50KB (minified + gzipped)
- **浏览器支持**: IE11+, 所有现代浏览器

## 安装

已通过 pnpm 安装：

```bash
pnpm add sweetalert2
```

文件位置：
- 库文件: `static/vendor/sweetalert2/`
- 适配器: `static/js/auto-callout-tasks/toast-adapter.js`
- 自定义样式: `static/css/auto-callout-tasks/sweetalert2-custom.css`

## API 保持不变

我们创建了一个适配器 `toast-adapter.js`，保持了原有的 API 接口，**无需修改现有代码**：

### Toast 通知

```javascript
// 成功提示
toast.success('操作成功！');

// 错误提示
toast.error('操作失败！');

// 警告提示
toast.warning('请注意！');

// 信息提示
toast.info('这是一条信息');
```

### 确认对话框

```javascript
const confirmed = await toast.confirm('确定要删除吗？', {
    title: '确认操作',
    confirmText: '确定',
    cancelText: '取消'
});

if (confirmed) {
    // 用户点击了确定
}
```

### 输入对话框

```javascript
const value = await toast.prompt('请输入名称:', '默认值', {
    title: '输入信息',
    placeholder: '请输入',
    confirmText: '确定',
    cancelText: '取消'
});

if (value !== null) {
    // 用户输入了值
}
```

## 在 EJS 模板中使用

### 引入样式

```html
<!-- SweetAlert2 样式 -->
<link rel="stylesheet" href="/static/vendor/sweetalert2/sweetalert2.min.css">
<link rel="stylesheet" href="/static/css/auto-callout-tasks/sweetalert2-custom.css">
```

### 引入脚本

```html
<!-- SweetAlert2 通知系统 -->
<script src="/static/vendor/sweetalert2/sweetalert2.all.min.js"></script>
<script src="/static/js/auto-callout-tasks/toast-adapter.js"></script>
```

## 样式定制

我们已创建自定义样式 `sweetalert2-custom.css`，使 SweetAlert2 的外观与项目设计风格保持一致：

- 🎨 自定义颜色方案
- 📐 自定义尺寸和间距
- 🎭 自定义动画效果
- 📱 响应式设计优化
- 🔝 正确的 z-index 层级

### z-index 层级

- Toast 通知: `10500` (高于 Bootstrap 模态框的 1050)
- 确认/输入对话框: `10600` (高于 Toast)

## 已更新的文件

### 页面文件
- ✅ `views/auto-callout-tasks.ejs`
- ✅ `static/test-toast.html`

### 新增文件
- ✅ `static/js/auto-callout-tasks/toast-adapter.js` - API 适配器
- ✅ `static/css/auto-callout-tasks/sweetalert2-custom.css` - 自定义样式
- ✅ `static/vendor/sweetalert2/` - SweetAlert2 库文件

### 废弃文件（可选择删除）
- ❌ `static/js/auto-callout-tasks/toast.js` - 旧的自定义实现
- ❌ `static/css/auto-callout-tasks/toast.css` - 旧的样式文件

## 测试

访问测试页面进行完整测试：

```
http://localhost:3000/static/test-toast.html
```

测试项目：
1. ✅ 各种类型的 Toast（success, error, warning, info）
2. ✅ 确认对话框
3. ✅ 输入对话框
4. ✅ 在 Bootstrap 模态框中的显示
5. ✅ 多个 Toast 同时显示
6. ✅ 响应式设计（移动端）

## 迁移其他页面

如果项目中其他页面也使用了旧的 toast 系统，按以下步骤迁移：

1. **替换样式引用**:
   ```html
   <!-- 移除 -->
   <link rel="stylesheet" href="/static/css/auto-callout-tasks/toast.css">
   
   <!-- 添加 -->
   <link rel="stylesheet" href="/static/vendor/sweetalert2/sweetalert2.min.css">
   <link rel="stylesheet" href="/static/css/auto-callout-tasks/sweetalert2-custom.css">
   ```

2. **替换脚本引用**:
   ```html
   <!-- 移除 -->
   <script src="/static/js/auto-callout-tasks/toast.js"></script>
   
   <!-- 添加 -->
   <script src="/static/vendor/sweetalert2/sweetalert2.all.min.js"></script>
   <script src="/static/js/auto-callout-tasks/toast-adapter.js"></script>
   ```

3. **代码无需修改** - API 完全兼容！

## 高级用法

如果需要使用 SweetAlert2 的高级功能，可以直接使用 `Swal` 对象：

```javascript
// 自定义样式的确认框
Swal.fire({
    title: '自定义标题',
    html: '<b>自定义 HTML 内容</b>',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    // 更多选项...
});

// 加载中提示
Swal.fire({
    title: '处理中...',
    html: '请稍候',
    allowOutsideClick: false,
    didOpen: () => {
        Swal.showLoading();
    }
});

// 关闭加载提示
Swal.close();
```

详细文档: https://sweetalert2.github.io/

## 优势对比

| 特性 | 旧实现 | SweetAlert2 |
|------|--------|-------------|
| 浏览器兼容性 | 一般 | 优秀 (IE11+) |
| 动画效果 | 简单 | 丰富流畅 |
| 文件大小 | ~5KB | ~50KB |
| 功能丰富度 | 基础 | 强大 |
| 维护成本 | 自行维护 | 社区维护 |
| 文档支持 | 无 | 完善 |
| 测试覆盖 | 无 | 完整 |
| bug 修复 | 自行修复 | 快速更新 |

## 问题排查

### Toast 不显示

1. 检查控制台是否有错误
2. 确认 SweetAlert2 已加载: `console.log(typeof Swal)`
3. 确认 toast 对象已初始化: `console.log(window.toast)`

### 样式不正确

1. 确认自定义样式已加载
2. 检查样式文件路径是否正确
3. 清除浏览器缓存

### z-index 问题

如果在某些特殊场景下仍有 z-index 问题，可以在自定义样式中调整：

```css
.swal2-container {
    z-index: 999999 !important;
}
```

## 联系支持

如有问题，请：
1. 查看 SweetAlert2 官方文档
2. 检查浏览器控制台错误信息
3. 查看 `docs/toast-fix-summary.md`

## 版本历史

- **v1.0.0** (2025-10-09): 初始迁移到 SweetAlert2
  - 替换自定义 toast 系统
  - 创建 API 适配器保持兼容性
  - 添加自定义样式
  - 更新 auto-callout-tasks 页面


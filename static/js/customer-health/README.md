# 客户健康管理模块

## 概述

客户健康管理模块已从单一的超大文件（13,000+ 行）重构为模块化架构，提升了代码的可维护性、性能和开发效率。

## 模块结构

```
static/js/customer-health/
├── index.js              # 模块加载器和依赖管理
├── main.js               # 主入口文件
├── customer-info.js      # 客户信息管理模块
├── followup-tasks.js     # 随访任务管理模块
├── modal-manager.js      # 模态框管理模块
├── navigation.js         # 导航和事件管理模块
└── README.md            # 本文档
```

## 各模块功能

### 1. customer-info.js
- 客户基本信息显示和编辑
- 健康信息管理
- URL参数解析
- 客户数据填充

**主要函数:**
- `initializeCustomerHealth()` - 初始化客户健康管理页面
- `fillCustomerBasicInfo()` - 填充客户基本信息
- `fillHealthInfo()` - 填充健康信息
- `switchHealthTab()` - 切换健康信息标签

### 2. followup-tasks.js
- 随访任务加载和缓存
- 任务列表渲染
- 任务详情查看
- 任务执行操作

**主要函数:**
- `loadFollowupTasks()` - 加载随访任务数据
- `viewTaskDetails()` - 查看任务详情
- `executeTaskInPlace()` - 执行任务
- `renderTaskList()` - 渲染任务列表

### 3. modal-manager.js
- 各种模态框的显示和隐藏
- 模态框数据填充
- 确认对话框管理

**主要函数:**
- `showTaskDetailModal()` - 显示任务详情模态框
- `showFollowupRecordModal()` - 显示随访记录模态框
- `showConfirmDialog()` - 显示确认对话框
- `createFollowupExecutionModal()` - 创建随访执行模态框

### 4. navigation.js
- 页面导航管理
- 事件委托处理
- 随访执行流程
- 消息提示系统

**主要函数:**
- `goToPage()` - 页面导航
- `initializeEventListeners()` - 初始化事件监听器
- `executeFollowupWithMethod()` - 执行随访方法
- `showMessage()` - 显示消息提示

### 5. main.js
- 模块协调和初始化
- 页面生命周期管理
- 调试功能
- 全局事件处理

**主要函数:**
- `debugViewTaskDetails()` - 调试函数检查
- 页面加载和卸载处理

## 使用方法

### 方法1：使用模块加载器（推荐）

在HTML中只需引入模块加载器：

```html
<!-- 引入模块加载器，会自动加载所有依赖模块 -->
<script src="/static/js/customer-health/index.js"></script>
```

### 方法2：手动引入所有模块

```html
<!-- 按依赖顺序引入模块 -->
<script src="/static/js/customer-health/customer-info.js"></script>
<script src="/static/js/customer-health/followup-tasks.js"></script>
<script src="/static/js/customer-health/modal-manager.js"></script>
<script src="/static/js/customer-health/navigation.js"></script>
<script src="/static/js/customer-health/main.js"></script>
```

## 迁移指南

### 从原始文件迁移

1. **备份原文件**
   ```bash
   mv static/js/customer-health.js static/js/customer-health.js.backup
   ```

2. **更新HTML引用**
   
   **原来:**
   ```html
   <script src="/static/js/customer-health.js"></script>
   ```
   
   **现在:**
   ```html
   <script src="/static/js/customer-health/index.js"></script>
   ```

3. **检查功能**
   - 所有原有功能保持不变
   - 模块化后性能更好
   - 更容易维护和扩展

### 兼容性处理

如果暂时无法迁移，可以使用清理版本：

```html
<script src="/static/js/customer-health.clean.js"></script>
```

## 优化效果

### 性能提升
- **文件大小减少**: 原13,000+行减少到各模块总计约2,000行核心代码
- **加载速度**: 模块化按需加载，初始加载更快
- **内存使用**: 移除调试代码和示例数据，减少内存占用

### 可维护性提升
- **模块职责清晰**: 每个模块负责特定功能
- **代码复用**: 通用功能可跨模块共享
- **调试便利**: 问题定位更容易
- **扩展性强**: 新功能可独立开发

### 代码质量
- **移除调试代码**: 删除所有console.log、alert等调试语句
- **移除示例数据**: 删除sampleData、mockData等演示数据
- **函数职责单一**: 每个函数功能明确
- **注释完善**: 每个模块和函数都有详细说明

## 开发指南

### 添加新功能

1. **确定模块归属**: 根据功能确定应该放在哪个模块
2. **创建新模块**: 如果需要，可以创建新的专用模块
3. **更新依赖**: 在index.js中添加新模块的依赖关系
4. **测试**: 确保新功能不影响现有功能

### 调试

使用浏览器开发者工具查看模块加载状态：

```javascript
// 查看模块加载状态
console.log(window.CustomerHealthModules.getStatus());

// 重新加载所有模块
window.CustomerHealthModules.reload();
```

## 注意事项

1. **模块顺序**: 必须按依赖顺序加载模块
2. **全局变量**: 尽量避免污染全局命名空间
3. **向后兼容**: 保持原有API不变
4. **性能监控**: 定期检查页面加载性能

## 技术支持

如有问题或建议，请：
1. 检查浏览器控制台错误信息
2. 确认模块加载顺序正确
3. 验证HTML引用路径正确
4. 联系开发团队获取支持

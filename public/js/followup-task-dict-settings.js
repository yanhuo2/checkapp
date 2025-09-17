/**
 * 随访任务类别设置页面脚本
 */

class FollowupTaskDictSettings {
    constructor() {
        this.currentEditId = null;
        this.selectedIcons = [];
        this.taskDictData = [];
        this.selectedRows = new Set();
        
        this.init();
    }

    /**
     * 初始化页面
     */
    init() {
        this.bindEvents();
        this.loadCategories();
        this.loadTaskDictList();
        this.loadAvailableIcons();
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 表单提交
        document.getElementById('task-dict-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });

        // 取消按钮
        document.getElementById('cancel-btn').addEventListener('click', () => {
            this.resetForm();
        });

        // 删除按钮
        document.getElementById('delete-btn').addEventListener('click', () => {
            this.handleDelete();
        });

        // 刷新按钮
        document.getElementById('refresh-btn').addEventListener('click', () => {
            this.loadTaskDictList();
        });

        // 显示禁用项切换
        document.getElementById('show-disabled').addEventListener('change', (e) => {
            this.loadTaskDictList(e.target.checked);
        });

        // 全选复选框
        document.getElementById('select-all').addEventListener('change', (e) => {
            this.toggleSelectAll(e.target.checked);
        });

        // 批量操作按钮
        document.getElementById('batch-edit-btn').addEventListener('click', () => {
            this.showBatchEditModal();
        });

        document.getElementById('batch-delete-btn').addEventListener('click', () => {
            this.handleBatchDelete();
        });

        // 颜色选择器
        document.getElementById('color').addEventListener('change', (e) => {
            this.updateColorPreview(e.target.value);
        });

        // 图标选择器按钮
        document.getElementById('icon-picker-btn').addEventListener('click', () => {
            this.showIconPicker();
        });

        // 添加类别按钮
        document.getElementById('add-category-btn').addEventListener('click', () => {
            this.addNewCategory();
        });

        // 图标选择器模态框事件
        document.getElementById('confirm-icon-btn').addEventListener('click', () => {
            this.confirmIconSelection();
        });

        // 批量编辑模态框事件
        document.getElementById('confirm-batch-edit-btn').addEventListener('click', () => {
            this.confirmBatchEdit();
        });

        // 图标搜索
        document.getElementById('icon-search').addEventListener('input', (e) => {
            this.filterIcons(e.target.value);
        });
    }

    /**
     * 加载现有类别
     */
    async loadCategories() {
        try {
            const response = await fetch('/api/followup-task-dict/categories');
            const categories = await response.json();
            
            const categorySelect = document.getElementById('category');
            const batchCategorySelect = document.getElementById('batch-category');
            
            // 清空现有选项
            categorySelect.innerHTML = '<option value="">请选择类别</option>';
            batchCategorySelect.innerHTML = '<option value="">不修改</option>';
            
            // 添加类别选项
            categories.forEach(category => {
                const option1 = new Option(category.category, category.category);
                const option2 = new Option(category.category, category.category);
                categorySelect.add(option1);
                batchCategorySelect.add(option2);
            });
        } catch (error) {
            console.error('加载类别失败:', error);
            this.showAlert('加载类别失败', 'danger');
        }
    }

    /**
     * 加载任务字典列表
     */
    async loadTaskDictList(includeDisabled = false) {
        try {
            const url = includeDisabled 
                ? '/api/followup-task-dict/all/including-disabled'
                : '/api/followup-task-dict';
            
            const response = await fetch(url);
            this.taskDictData = await response.json();
            
            this.renderTaskDictTable();
        } catch (error) {
            console.error('加载任务字典列表失败:', error);
            this.showAlert('加载任务字典列表失败', 'danger');
        }
    }

    /**
     * 渲染任务字典表格
     */
    renderTaskDictTable() {
        const tbody = document.getElementById('task-dict-tbody');
        
        if (this.taskDictData.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center py-4">
                        <div class="empty-state">
                            <i class="fas fa-inbox"></i>
                            <h5>暂无数据</h5>
                            <p>点击上方"创建新任务类别"按钮开始添加</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.taskDictData.map(item => `
            <tr data-id="${item.id}">
                <td>
                    <input type="checkbox" class="form-check-input row-checkbox" value="${item.id}">
                </td>
                <td>
                    <div class="task-icon" style="background-color: ${item.color || '#dc3545'};">
                        <i class="${item.icon || 'fas fa-heart'}"></i>
                    </div>
                </td>
                <td>${item.category}</td>
                <td>${item.name}</td>
                <td>${item.weight_score}</td>
                <td>${item.sort_order}</td>
                <td>
                    <span class="status-badge ${item.is_active ? 'status-active' : 'status-inactive'}">
                        ${item.is_active ? '启用' : '禁用'}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-outline-primary btn-sm" onclick="taskDictSettings.editItem(${item.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-outline-danger btn-sm" onclick="taskDictSettings.deleteItem(${item.id})" 
                                ${this.getUserRole() !== 'SUPER_ADMIN' ? 'disabled' : ''}>
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        // 绑定行选择事件
        document.querySelectorAll('.row-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.handleRowSelection(e.target.value, e.target.checked);
            });
        });
    }

    /**
     * 处理表单提交
     */
    async handleFormSubmit() {
        const formData = new FormData(document.getElementById('task-dict-form'));
        const data = Object.fromEntries(formData.entries());
        
        // 数据验证
        if (!this.validateFormData(data)) {
            return;
        }

        try {
            const url = this.currentEditId 
                ? `/api/followup-task-dict/${this.currentEditId}`
                : '/api/followup-task-dict';
            
            const method = this.currentEditId ? 'PATCH' : 'POST';
            
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                this.showAlert(
                    this.currentEditId ? '更新成功' : '创建成功', 
                    'success'
                );
                this.resetForm();
                this.loadTaskDictList();
                this.loadCategories(); // 重新加载类别
            } else {
                const error = await response.json();
                this.showAlert(error.message || '操作失败', 'danger');
            }
        } catch (error) {
            console.error('提交失败:', error);
            this.showAlert('提交失败', 'danger');
        }
    }

    /**
     * 验证表单数据
     */
    validateFormData(data) {
        if (!data.category) {
            this.showAlert('请选择任务类别', 'danger');
            return false;
        }
        
        if (!data.name) {
            this.showAlert('请输入任务名称', 'danger');
            return false;
        }

        return true;
    }

    /**
     * 重置表单
     */
    resetForm() {
        document.getElementById('task-dict-form').reset();
        document.getElementById('task-dict-id').value = '';
        document.getElementById('form-title').textContent = '创建新任务类别';
        document.getElementById('delete-btn').style.display = 'none';
        this.currentEditId = null;
        
        // 重置图标和颜色预览
        this.updateIconPreview('fas fa-heart');
        this.updateColorPreview('#dc3545');
    }

    /**
     * 编辑项目
     */
    editItem(id) {
        const item = this.taskDictData.find(item => item.id === id);
        if (!item) return;

        this.currentEditId = id;
        
        // 填充表单
        document.getElementById('task-dict-id').value = item.id;
        document.getElementById('category').value = item.category;
        document.getElementById('code').value = item.code; // 保持编码值用于编辑
        document.getElementById('name').value = item.name;
        document.getElementById('weight_score').value = item.weight_score;
        document.getElementById('sort_order').value = item.sort_order;
        document.getElementById('icon').value = item.icon || 'fas fa-heart';
        document.getElementById('color').value = item.color || '#dc3545';
        
        // 更新预览
        this.updateIconPreview(item.icon || 'fas fa-heart');
        this.updateColorPreview(item.color || '#dc3545');
        
        // 更新UI
        document.getElementById('form-title').textContent = '编辑任务类别';
        document.getElementById('delete-btn').style.display = 'inline-block';
        
        // 滚动到表单
        document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth' });
    }

    /**
     * 删除项目
     */
    async deleteItem(id) {
        if (!confirm('确定要删除这个任务类别吗？')) {
            return;
        }

        try {
            const response = await fetch(`/api/followup-task-dict/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.showAlert('删除成功', 'success');
                this.loadTaskDictList();
                this.loadCategories();
            } else {
                const error = await response.json();
                this.showAlert(error.message || '删除失败', 'danger');
            }
        } catch (error) {
            console.error('删除失败:', error);
            this.showAlert('删除失败', 'danger');
        }
    }

    /**
     * 处理删除按钮点击
     */
    handleDelete() {
        if (this.currentEditId) {
            this.deleteItem(this.currentEditId);
        }
    }

    /**
     * 更新图标预览
     */
    updateIconPreview(iconClass) {
        const iconElement = document.getElementById('selected-icon');
        const textElement = document.getElementById('selected-icon-text');
        
        iconElement.className = iconClass;
        textElement.textContent = iconClass;
    }

    /**
     * 更新颜色预览
     */
    updateColorPreview(color) {
        const colorElement = document.getElementById('selected-color');
        const textElement = document.getElementById('selected-color-text');
        
        colorElement.style.backgroundColor = color;
        textElement.textContent = color;
    }

    /**
     * 显示图标选择器
     */
    showIconPicker() {
        const modal = new bootstrap.Modal(document.getElementById('iconPickerModal'));
        modal.show();
    }

    /**
     * 加载可用图标
     */
    async loadAvailableIcons() {
        try {
            const response = await fetch('/api/followup-task-dict/available-icons');
            const iconCategories = await response.json();
            
            const container = document.getElementById('icon-categories');
            container.innerHTML = iconCategories.map(category => `
                <div class="icon-category">
                    <h6>${category.category}</h6>
                    <div class="icon-grid">
                        ${category.icons.map(icon => `
                            <div class="icon-item" data-icon="${icon}">
                                <i class="${icon}"></i>
                                <span>${icon}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('');

            // 绑定图标选择事件
            document.querySelectorAll('.icon-item').forEach(item => {
                item.addEventListener('click', () => {
                    document.querySelectorAll('.icon-item').forEach(i => i.classList.remove('selected'));
                    item.classList.add('selected');
                    this.selectedIcon = item.dataset.icon;
                });
            });
        } catch (error) {
            console.error('加载图标失败:', error);
        }
    }

    /**
     * 确认图标选择
     */
    confirmIconSelection() {
        if (this.selectedIcon) {
            document.getElementById('icon').value = this.selectedIcon;
            this.updateIconPreview(this.selectedIcon);
            
            const modal = bootstrap.Modal.getInstance(document.getElementById('iconPickerModal'));
            modal.hide();
        }
    }

    /**
     * 过滤图标
     */
    filterIcons(searchTerm) {
        const categories = document.querySelectorAll('.icon-category');
        
        categories.forEach(category => {
            const items = category.querySelectorAll('.icon-item');
            let hasVisibleItems = false;
            
            items.forEach(item => {
                const iconText = item.dataset.icon.toLowerCase();
                const isVisible = iconText.includes(searchTerm.toLowerCase());
                
                item.style.display = isVisible ? 'flex' : 'none';
                if (isVisible) hasVisibleItems = true;
            });
            
            category.style.display = hasVisibleItems ? 'block' : 'none';
        });
    }

    /**
     * 添加新类别
     */
    addNewCategory() {
        const newCategory = prompt('请输入新类别名称:');
        if (newCategory && newCategory.trim()) {
            const categorySelect = document.getElementById('category');
            const option = new Option(newCategory.trim(), newCategory.trim());
            categorySelect.add(option);
            categorySelect.value = newCategory.trim();
        }
    }

    /**
     * 处理行选择
     */
    handleRowSelection(id, checked) {
        if (checked) {
            this.selectedRows.add(id);
        } else {
            this.selectedRows.delete(id);
        }
        
        this.updateBatchActions();
    }

    /**
     * 全选/取消全选
     */
    toggleSelectAll(checked) {
        document.querySelectorAll('.row-checkbox').forEach(checkbox => {
            checkbox.checked = checked;
            this.handleRowSelection(checkbox.value, checked);
        });
    }

    /**
     * 更新批量操作区域
     */
    updateBatchActions() {
        const count = this.selectedRows.size;
        const batchActions = document.getElementById('batch-actions');
        const selectedCount = document.getElementById('selected-count');
        
        if (count > 0) {
            batchActions.style.display = 'block';
            selectedCount.textContent = count;
        } else {
            batchActions.style.display = 'none';
        }
    }

    /**
     * 显示批量编辑模态框
     */
    showBatchEditModal() {
        const modal = new bootstrap.Modal(document.getElementById('batchEditModal'));
        modal.show();
    }

    /**
     * 确认批量编辑
     */
    async confirmBatchEdit() {
        const formData = new FormData(document.getElementById('batch-edit-form'));
        const updates = {};
        
        // 只收集有值的字段
        for (const [key, value] of formData.entries()) {
            if (value) {
                updates[key] = value;
            }
        }

        if (Object.keys(updates).length === 0) {
            this.showAlert('请至少选择一个要修改的字段', 'warning');
            return;
        }

        try {
            const response = await fetch('/api/followup-task-dict/batch-update', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ids: Array.from(this.selectedRows),
                    updates: updates
                })
            });

            if (response.ok) {
                this.showAlert('批量更新成功', 'success');
                this.loadTaskDictList();
                this.loadCategories();
                
                const modal = bootstrap.Modal.getInstance(document.getElementById('batchEditModal'));
                modal.hide();
                
                // 清空选择
                this.selectedRows.clear();
                this.updateBatchActions();
                document.getElementById('select-all').checked = false;
            } else {
                const error = await response.json();
                this.showAlert(error.message || '批量更新失败', 'danger');
            }
        } catch (error) {
            console.error('批量更新失败:', error);
            this.showAlert('批量更新失败', 'danger');
        }
    }

    /**
     * 处理批量删除
     */
    async handleBatchDelete() {
        if (this.selectedRows.size === 0) {
            this.showAlert('请选择要删除的项目', 'warning');
            return;
        }

        if (!confirm(`确定要删除选中的 ${this.selectedRows.size} 个项目吗？`)) {
            return;
        }

        try {
            const deletePromises = Array.from(this.selectedRows).map(id => 
                fetch(`/api/followup-task-dict/${id}`, { method: 'DELETE' })
            );

            await Promise.all(deletePromises);
            
            this.showAlert('批量删除成功', 'success');
            this.loadTaskDictList();
            this.loadCategories();
            
            // 清空选择
            this.selectedRows.clear();
            this.updateBatchActions();
            document.getElementById('select-all').checked = false;
        } catch (error) {
            console.error('批量删除失败:', error);
            this.showAlert('批量删除失败', 'danger');
        }
    }

    /**
     * 获取用户角色
     */
    getUserRole() {
        // 这里需要根据实际的用户信息获取角色
        // 暂时返回超级管理员，实际应该从session或API获取
        return 'SUPER_ADMIN';
    }

    /**
     * 显示提示信息
     */
    showAlert(message, type = 'info') {
        // 移除现有的提示
        const existingAlert = document.querySelector('.alert');
        if (existingAlert) {
            existingAlert.remove();
        }

        // 创建新的提示
        const alert = document.createElement('div');
        alert.className = `alert alert-${type} alert-dismissible fade show`;
        alert.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        // 插入到页面顶部
        const container = document.querySelector('.container-fluid');
        container.insertBefore(alert, container.firstChild);

        // 自动隐藏
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    window.taskDictSettings = new FollowupTaskDictSettings();
});

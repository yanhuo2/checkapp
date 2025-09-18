/**
 * 随访任务类别设置页面脚本
 */

class FollowupTaskDictSettings {
    constructor() {
        this.currentEditId = null;
        this.selectedIcons = [];
        this.taskDictData = [];
        this.selectedRows = new Set();
        this.availableCategories = [];
        this.selectedCategory = '';
        this.isDropdownOpen = false;
        this.highlightedIndex = -1;
        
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
        this.initColorPicker();
        this.initCategorySelector();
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

        // 新的category选择器事件
        this.bindCategorySelectorEvents();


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
            console.log('开始加载类别数据...');
            const response = await fetch('/api/followup-task-dict/categories');
            console.log('API响应状态:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const categories = await response.json();
            console.log('获取到的类别数据:', categories);
            
            // 保存类别数据
            this.availableCategories = categories.map(cat => cat.category);
            console.log('处理后的类别列表:', this.availableCategories);
            
            // 更新批量编辑的类别选择器
            const batchCategorySelect = document.getElementById('batch-category');
            if (batchCategorySelect) {
                batchCategorySelect.innerHTML = '<option value="">不修改</option>';
                categories.forEach(category => {
                    const option = new Option(category.category, category.category);
                    batchCategorySelect.add(option);
                });
            }
            
            // 更新category选择器的选项
            this.updateCategoryOptions();
            console.log('类别选择器初始化完成');
        } catch (error) {
            console.error('加载类别失败:', error);
            this.showAlert('加载类别失败: ' + error.message, 'danger');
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
        
        // 重置category选择器
        this.selectedCategory = '';
        this.updateCategoryDisplay();
        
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
        document.getElementById('code').value = item.code; // 保持编码值用于编辑
        document.getElementById('name').value = item.name;
        document.getElementById('weight_score').value = item.weight_score;
        document.getElementById('sort_order').value = item.sort_order;
        document.getElementById('icon').value = item.icon || 'fas fa-heart';
        document.getElementById('color').value = item.color || '#dc3545';
        
        // 设置选中的类别
        this.selectedCategory = item.category;
        this.updateCategoryDisplay();
        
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
            const response = await fetch(`/api/followup-task-dict/${id}/soft`, {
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
     * 初始化颜色选择器
     */
    initColorPicker() {
        const colorInput = document.getElementById('color');
        const colorPreview = document.getElementById('color-preview');
        
        // 预设颜色
        const presetColors = [
            '#dc3545', '#fd7e14', '#ffc107', '#198754', '#0d6efd',
            '#6f42c1', '#d63384', '#20c997', '#fd7e14', '#6c757d',
            '#e83e8c', '#fd7e14', '#20c997', '#0dcaf0', '#6610f2'
        ];

        // 创建颜色选择器界面
        const colorPickerContainer = document.createElement('div');
        colorPickerContainer.className = 'color-picker-container';
        colorPickerContainer.innerHTML = `
            <div class="preset-colors">
                ${presetColors.map(color => `
                    <div class="color-option" data-color="${color}" style="background-color: ${color}"></div>
                `).join('')}
            </div>
            <div class="custom-color">
                <label class="form-label">自定义颜色:</label>
                <input type="color" class="form-control form-control-color" value="${colorInput.value}">
            </div>
        `;

        // 插入到颜色输入框后面
        colorInput.parentNode.insertBefore(colorPickerContainer, colorInput.nextSibling);

        // 绑定预设颜色点击事件
        colorPickerContainer.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', () => {
                const color = option.dataset.color;
                colorInput.value = color;
                this.updateColorPreview(color);
                
                // 更新自定义颜色选择器
                colorPickerContainer.querySelector('.form-control-color').value = color;
            });
        });

        // 绑定自定义颜色变化事件
        colorPickerContainer.querySelector('.form-control-color').addEventListener('change', (e) => {
            const color = e.target.value;
            colorInput.value = color;
            this.updateColorPreview(color);
        });

        // 初始颜色预览
        this.updateColorPreview(colorInput.value);
    }

    /**
     * 更新颜色预览
     */
    updateColorPreview(color) {
        const colorPreview = document.getElementById('color-preview');
        if (colorPreview) {
            colorPreview.style.backgroundColor = color;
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
                fetch(`/api/followup-task-dict/${id}/soft`, { method: 'DELETE' })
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

    /**
     * 初始化category选择器
     */
    initCategorySelector() {
        this.updateCategoryOptions();
    }

    /**
     * 绑定category选择器事件
     */
    bindCategorySelectorEvents() {
        const categoryInput = document.getElementById('category-input');
        const searchInput = document.getElementById('category-search-input');
        const dropdown = document.getElementById('category-dropdown');

        // 输入框焦点事件
        searchInput.addEventListener('focus', () => {
            this.showDropdown();
        });

        // 输入框输入事件
        searchInput.addEventListener('input', (e) => {
            this.handleSearchInput(e.target.value);
        });

        // 输入框键盘事件
        searchInput.addEventListener('keydown', (e) => {
            this.handleKeyDown(e);
        });

        // 点击外部关闭下拉框
        document.addEventListener('click', (e) => {
            if (!categoryInput.contains(e.target)) {
                this.hideDropdown();
            }
        });

        // 下拉框选项点击事件
        dropdown.addEventListener('click', (e) => {
            if (e.target.classList.contains('category-option')) {
                const category = e.target.dataset.category;
                this.selectCategory(category);
            } else if (e.target.closest('.create-new-category')) {
                const searchValue = searchInput.value.trim();
                if (searchValue) {
                    this.createNewCategory(searchValue);
                }
            }
        });
    }

    /**
     * 更新category选项
     */
    updateCategoryOptions() {
        console.log('更新category选项，可用类别:', this.availableCategories);
        const optionsContainer = document.getElementById('category-options');
        
        if (!optionsContainer) {
            console.error('找不到category-options元素');
            return;
        }
        
        optionsContainer.innerHTML = '';

        this.availableCategories.forEach(category => {
            const option = document.createElement('div');
            option.className = 'category-option';
            option.dataset.category = category;
            option.textContent = category;
            optionsContainer.appendChild(option);
            console.log('添加类别选项:', category);
        });
        
        console.log('category选项更新完成，共', this.availableCategories.length, '个选项');
    }

    /**
     * 显示下拉框
     */
    showDropdown() {
        console.log('显示下拉框');
        const dropdown = document.getElementById('category-dropdown');
        
        if (!dropdown) {
            console.error('找不到category-dropdown元素');
            return;
        }
        
        dropdown.style.display = 'block';
        this.isDropdownOpen = true;
        this.highlightedIndex = -1;
        console.log('下拉框已显示');
    }

    /**
     * 隐藏下拉框
     */
    hideDropdown() {
        const dropdown = document.getElementById('category-dropdown');
        dropdown.style.display = 'none';
        this.isDropdownOpen = false;
        this.highlightedIndex = -1;
    }

    /**
     * 处理搜索输入
     */
    handleSearchInput(value) {
        const filteredCategories = this.availableCategories.filter(category =>
            category.toLowerCase().includes(value.toLowerCase())
        );

        const optionsContainer = document.getElementById('category-options');
        const createOption = document.getElementById('category-create-option');
        const newCategoryText = document.getElementById('new-category-text');

        // 更新选项列表
        optionsContainer.innerHTML = '';
        filteredCategories.forEach(category => {
            const option = document.createElement('div');
            option.className = 'category-option';
            option.dataset.category = category;
            option.textContent = category;
            optionsContainer.appendChild(option);
        });

        // 显示或隐藏创建新类别选项
        if (value.trim() && !this.availableCategories.includes(value.trim())) {
            newCategoryText.textContent = value.trim();
            createOption.style.display = 'block';
        } else {
            createOption.style.display = 'none';
        }

        this.highlightedIndex = -1;
        this.showDropdown();
    }

    /**
     * 处理键盘事件
     */
    handleKeyDown(e) {
        if (!this.isDropdownOpen) {
            if (e.key === 'ArrowDown' || e.key === 'Enter') {
                this.showDropdown();
                return;
            }
        }

        const options = document.querySelectorAll('.category-option');
        const createOption = document.getElementById('category-create-option');
        const totalOptions = options.length + (createOption.style.display !== 'none' ? 1 : 0);

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                this.highlightedIndex = Math.min(this.highlightedIndex + 1, totalOptions - 1);
                this.updateHighlight();
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.highlightedIndex = Math.max(this.highlightedIndex - 1, -1);
                this.updateHighlight();
                break;
            case 'Enter':
                e.preventDefault();
                if (this.highlightedIndex >= 0 && this.highlightedIndex < options.length) {
                    const category = options[this.highlightedIndex].dataset.category;
                    this.selectCategory(category);
                } else if (this.highlightedIndex === options.length && createOption.style.display !== 'none') {
                    const searchValue = e.target.value.trim();
                    if (searchValue) {
                        this.createNewCategory(searchValue);
                    }
                } else {
                    // 直接创建新类别
                    const searchValue = e.target.value.trim();
                    if (searchValue && !this.availableCategories.includes(searchValue)) {
                        this.createNewCategory(searchValue);
                    }
                }
                break;
            case 'Escape':
                this.hideDropdown();
                break;
        }
    }

    /**
     * 更新高亮选项
     */
    updateHighlight() {
        const options = document.querySelectorAll('.category-option');
        const createOption = document.getElementById('category-create-option');

        // 清除所有高亮
        options.forEach(option => option.classList.remove('selected'));
        createOption.classList.remove('selected');

        // 设置新的高亮
        if (this.highlightedIndex >= 0 && this.highlightedIndex < options.length) {
            options[this.highlightedIndex].classList.add('selected');
        } else if (this.highlightedIndex === options.length && createOption.style.display !== 'none') {
            createOption.classList.add('selected');
        }
    }

    /**
     * 选择类别
     */
    selectCategory(category) {
        this.selectedCategory = category;
        this.updateCategoryDisplay();
        this.hideDropdown();
        
        const searchInput = document.getElementById('category-search-input');
        searchInput.value = '';
    }

    /**
     * 创建新类别
     */
    createNewCategory(categoryName) {
        if (!categoryName || categoryName.length < 2) {
            this.showAlert('类别名称至少需要2个字符', 'warning');
            return;
        }

        if (this.availableCategories.includes(categoryName)) {
            this.showAlert('该类别已存在', 'warning');
            return;
        }

        // 添加到可用类别列表
        this.availableCategories.push(categoryName);
        this.availableCategories.sort();

        // 选择新创建的类别
        this.selectCategory(categoryName);
        
        // 更新选项列表
        this.updateCategoryOptions();
        
        this.showAlert(`新类别"${categoryName}"已创建`, 'success');
    }

    /**
     * 更新类别显示
     */
    updateCategoryDisplay() {
        const tagsContainer = document.getElementById('category-tags');
        const hiddenInput = document.getElementById('category');
        const searchInput = document.getElementById('category-search-input');

        // 更新隐藏输入框的值
        hiddenInput.value = this.selectedCategory;

        // 更新标签显示
        if (this.selectedCategory) {
            tagsContainer.innerHTML = `
                <div class="category-tag">
                    ${this.selectedCategory}
                    <span class="remove-tag" onclick="taskDictSettings.removeCategory()">×</span>
                </div>
            `;
            searchInput.placeholder = '';
        } else {
            tagsContainer.innerHTML = '';
            searchInput.placeholder = '请选择类别';
        }
    }

    /**
     * 移除选中的类别
     */
    removeCategory() {
        this.selectedCategory = '';
        this.updateCategoryDisplay();
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    window.taskDictSettings = new FollowupTaskDictSettings();
});

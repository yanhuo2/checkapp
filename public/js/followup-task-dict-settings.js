/**
 * 随访任务类别设置页面脚本
 */

class FollowupTaskDictSettings {
    constructor() {
        this.currentEditId = null;
        this.selectedIcons = [];
        this.taskDictData = [];
        this.availableCategories = [];
        this.selectedCategory = '';
        this.isDropdownOpen = false;
        this.highlightedIndex = -1;
        this.isSubmitting = false; // 防重复提交标志
        this.lastSubmitTime = null; // 上次提交时间
        
        // 智能类别创建相关属性
        this.isCreatingNewCategory = false; // 是否正在创建新类别
        this.newCategoryBase = ''; // 新类别的基础部分（用于拼接）
        
        // 模态框栈管理
        this.modalStack = [];
        this.parentModalInfo = null;
        
        this.init();
        this.setupModalEventListeners();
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
        // 表单提交 - 只通过按钮处理，不直接监听表单submit事件
        const taskDictForm = document.getElementById('task-dict-form');
        if (taskDictForm) {
            // 阻止表单的默认提交行为，只通过按钮处理
            taskDictForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('表单submit事件被阻止，通过按钮处理');
            });
        }

        // 创建新任务类别按钮
        const createTaskBtn = document.getElementById('create-task-btn');
        if (createTaskBtn) {
            createTaskBtn.addEventListener('click', () => {
                this.openCreateModal();
            });
        }

        // 保存按钮
        const saveBtn = document.getElementById('save-btn');
        if (saveBtn) {
            // 先移除可能存在的旧监听器
            saveBtn.removeEventListener('click', this.handleSaveClick);
            // 绑定保存按钮点击事件
            this.handleSaveClick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('保存按钮被点击');
                console.log('当前currentEditId:', this.currentEditId);
                console.log('当前isSubmitting:', this.isSubmitting);
                
                // 如果正在提交，直接返回
                if (this.isSubmitting) {
                    console.log('正在提交中，忽略重复点击');
                    return;
                }
                
                this.handleFormSubmit();
            };
            saveBtn.addEventListener('click', this.handleSaveClick);
        }

        // 删除按钮
        const deleteBtn = document.getElementById('delete-btn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                this.handleDelete();
            });
        }

        // 刷新按钮
        const refreshBtn = document.getElementById('refresh-btn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.loadTaskDictList();
            });
        }

        // 颜色选择器
        const colorInput = document.getElementById('color');
        if (colorInput) {
            colorInput.addEventListener('change', (e) => {
                this.updateColorPreview(e.target.value);
            });
        }

        // 颜色选择按钮
        const colorPickerBtn = document.getElementById('color-picker-btn');
        if (colorPickerBtn) {
            colorPickerBtn.addEventListener('click', () => {
                if (colorInput) {
                    colorInput.click();
                }
            });
        }

        // 图标选择器按钮
        const iconPickerBtn = document.getElementById('icon-picker-btn');
        if (iconPickerBtn) {
            iconPickerBtn.addEventListener('click', () => {
                this.showIconPicker();
            });
        }

        // 新的category选择器事件
        this.bindCategorySelectorEvents();

        // 图标选择器模态框事件
        const confirmIconBtn = document.getElementById('confirm-icon-btn');
        if (confirmIconBtn) {
            confirmIconBtn.addEventListener('click', () => {
                this.confirmIconSelection();
            });
        }

        // 批量编辑模态框事件
        const confirmBatchEditBtn = document.getElementById('confirm-batch-edit-btn');
        if (confirmBatchEditBtn) {
            confirmBatchEditBtn.addEventListener('click', () => {
                this.confirmBatchEdit();
            });
        }

        // 图标搜索
        const iconSearch = document.getElementById('icon-search');
        if (iconSearch) {
            iconSearch.addEventListener('input', (e) => {
                console.log('[initEventListeners] 图标搜索:', e.target.value);
                this.loadAvailableIcons(1, e.target.value);
            });
        }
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
    async loadTaskDictList() {
        try {
            const url = '/api/followup-task-dict/all/including-disabled';
            
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.taskDictData = data;
            
            await this.renderTaskDictTable();
        } catch (error) {
            console.error('加载任务字典列表失败:', error);
            this.showAlert('加载任务字典列表失败', 'danger');
            // 设置空数据以避免渲染错误
            this.taskDictData = [];
            await this.renderTaskDictTable();
        }
    }

    /**
     * 渲染任务字典表格
     */
    async renderTaskDictTable() {
        const tbody = document.getElementById('task-dict-tbody');
        
        if (!tbody) {
            console.warn('Task dict table body not found');
            return;
        }
        
        if (this.taskDictData.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="text-center py-4">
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

        // 获取用户角色
        const userRole = await this.getUserRole();
        
        // 构建表格行HTML
        const rowsHtml = this.taskDictData.map(item => {
            const deleteButton = userRole === 'SUPER_ADMIN' ? `
                <button class="btn btn-outline-danger btn-sm" onclick="taskDictSettings.hardDeleteItem(${item.id})" 
                        title="删除（仅系统管理员）">
                    <i class="fas fa-trash"></i>
                </button>
            ` : '';
            
            
            return `
                <tr data-id="${item.id}">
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
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" 
                                   ${item.is_active ? 'checked' : ''} 
                                   onchange="taskDictSettings.toggleStatus(${item.id})"
                                   id="status-${item.id}">
                            <label class="form-check-label" for="status-${item.id}">
                                <span class="status-badge ${item.is_active ? 'status-active' : 'status-inactive'}">
                                    ${item.is_active ? '启用' : '禁用'}
                                </span>
                            </label>
                        </div>
                    </td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-outline-primary btn-sm" onclick="taskDictSettings.editItem(${item.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                            ${deleteButton}
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
        
        tbody.innerHTML = rowsHtml;
        
    }
    

    /**
     * 处理表单提交
     */
    async handleFormSubmit() {
        console.log('=== handleFormSubmit 被调用 ===');
        console.log('currentEditId:', this.currentEditId);
        console.log('isSubmitting:', this.isSubmitting);
        console.log('调用堆栈:', new Error().stack);
        
        // 防重复提交检查 - 使用更严格的检查
        if (this.isSubmitting) {
            console.log('正在提交中，忽略重复提交');
            return;
        }
        
        // 检查是否在短时间内被重复调用（防止快速双击）
        const now = Date.now();
        if (this.lastSubmitTime && (now - this.lastSubmitTime) < 1000) {
            console.log('提交过于频繁，忽略重复调用');
            return;
        }
        this.lastSubmitTime = now;
        
        // 立即设置提交状态，防止并发调用
        this.isSubmitting = true;
        
        // 保存当前的编辑ID，防止在异步操作中被重置
        const currentEditId = this.currentEditId;
        console.log('保存的编辑ID:', currentEditId);
        
        const form = document.getElementById('task-dict-form');
        if (!form) {
            console.warn('Task dict form not found');
            this.isSubmitting = false;
            return;
        }
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // 数据验证
        if (!this.validateFormData(data)) {
            this.isSubmitting = false;
            return;
        }

        // 处理数据格式，确保符合后端DTO要求
        const processedData = this.processFormData(data, currentEditId);

        try {
            const url = currentEditId 
                ? `/api/followup-task-dict/${currentEditId}`
                : '/api/followup-task-dict';
            
            const method = currentEditId ? 'PATCH' : 'POST';
            
            console.log('提交的数据:', processedData);
            console.log('请求URL:', url);
            console.log('请求方法:', method);
            
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(processedData)
            });

            if (response.ok) {
                console.log('提交成功，当前模式:', currentEditId ? '编辑' : '创建');
                this.showAlert(
                    currentEditId ? '更新成功' : '创建成功', 
                    'success'
                );
                this.closeModal();
                this.loadTaskDictList();
                this.loadCategories(); // 重新加载类别
            } else {
                const error = await response.json();
                this.showAlert(error.message || '操作失败', 'danger');
            }
        } catch (error) {
            console.error('提交失败:', error);
            this.showAlert('提交失败', 'danger');
        } finally {
            this.isSubmitting = false;
        }
    }

    /**
     * 处理表单数据，确保符合后端DTO要求
     */
    processFormData(data, currentEditId) {
        const processedData = {
            category: data.category,
            name: data.name,
            weight_score: parseFloat(data.weight_score) || 0,
            sort_order: parseInt(data.sort_order) || 1,
            is_auto: false, // 用户创建的非系统自动生成
            is_active: true, // 默认启用
            parent_id: parseInt(data.parent_id) || 0,
            icon: data.icon || 'fas fa-heart',
            color: data.color || '#dc3545'
        };

        // 如果是编辑模式，保留code字段
        if (currentEditId && data.code) {
            processedData.code = data.code;
        }

        // 如果是创建模式，确保不包含任何id相关字段
        if (!currentEditId) {
            delete processedData.id;
            delete processedData.task_dict_id;
        }

        console.log('处理后的数据:', processedData);
        console.log('当前模式:', currentEditId ? '编辑' : '创建');
        return processedData;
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
     * 打开创建模态框
     */
    openCreateModal() {
        // 先清理所有现有的模态框
        this.forceCloseAllModals();
        
        this.resetForm();
        document.getElementById('modal-title').textContent = '创建新任务类别';
        const modalElement = document.getElementById('taskDictModal');
        if (modalElement) {
            const modal = new bootstrap.Modal(modalElement);
            modal.show();
            
            // 保存到模态框栈
            this.pushModal(modalElement, modal, 'create');
        }
    }

    /**
     * 打开编辑模态框
     */
    openEditModal(taskDictId) {
        // 先清理所有现有的模态框
        this.forceCloseAllModals();
        
        this.loadTaskDictForEdit(taskDictId);
        document.getElementById('modal-title').textContent = '编辑任务类别';
        const modalElement = document.getElementById('taskDictModal');
        if (modalElement) {
            const modal = new bootstrap.Modal(modalElement);
            modal.show();
            
            // 保存到模态框栈
            this.pushModal(modalElement, modal, 'edit');
        }
    }

    /**
     * 关闭模态框
     */
    closeModal() {
        const modalElement = document.getElementById('taskDictModal');
        if (modalElement) {
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                modal.hide();
                // 确保模态框完全关闭后销毁实例
                modalElement.addEventListener('hidden.bs.modal', () => {
                    try {
                        if (modal && typeof modal.dispose === 'function') {
                            modal.dispose();
                        }
                    } catch (error) {
                        console.warn('模态框dispose时出错:', error);
                    }
                    // 从栈中弹出当前模态框
                    this.popModal();
                }, { once: true });
            }
        }
        this.resetForm();
    }

    /**
     * 重置表单
     */
    resetForm() {
        document.getElementById('task-dict-form').reset();
        document.getElementById('task-dict-id').value = '';
        document.getElementById('modal-title').textContent = '创建新任务类别';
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
        this.openEditModal(id);
    }

    /**
     * 加载任务类别数据用于编辑
     */
    loadTaskDictForEdit(id) {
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
        document.getElementById('delete-btn').style.display = 'inline-block';
    }

    /**
     * 切换启用/禁用状态
     */
    async toggleStatus(id) {
        try {
            const response = await fetch(`/api/followup-task-dict/${id}/toggle`, {
                method: 'PATCH'
            });

            if (response.ok) {
                this.showAlert('状态切换成功', 'success');
                this.loadTaskDictList();
            } else {
                const error = await response.json();
                this.showAlert(error.message || '状态切换失败', 'danger');
            }
        } catch (error) {
            console.error('状态切换失败:', error);
            this.showAlert('状态切换失败', 'danger');
        }
    }

    /**
     * 硬删除项目（仅系统管理员）
     */
    async hardDeleteItem(id) {
        if (!confirm('确定要永久删除这个任务类别吗？此操作不可恢复！')) {
            return;
        }

        try {
            const response = await fetch(`/api/followup-task-dict/${id}/hard`, {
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
     * 删除项目（软删除）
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
                this.closeModal();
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
     * 更新图标预览
     */
    updateIconPreview(iconClass) {
        const iconElement = document.getElementById('selected-icon');
        const colorInput = document.getElementById('color');
        
        if (iconElement) {
            iconElement.className = iconClass;
        }
        
        // 同步当前选择的颜色到图标
        if (colorInput && colorInput.value && iconElement) {
            iconElement.style.color = colorInput.value;
        }
    }

    /**
     * 更新颜色预览
     */
    updateColorPreview(color) {
        const colorElement = document.getElementById('selected-color');
        const textElement = document.getElementById('selected-color-text');
        
        if (colorElement) {
            colorElement.style.backgroundColor = color;
        }
        
        if (textElement) {
            textElement.textContent = color;
        }
    }


    /**
     * 显示图标选择器
     */
    showIconPicker() {
        const modalElement = document.getElementById('iconPickerModal');
        if (!modalElement) {
            console.warn('Icon picker modal not found');
            return;
        }
        
        // 获取当前打开的模态框（创建或编辑模态框）
        const currentModal = this.getCurrentModal();
        if (currentModal) {
            // 保存父模态框信息，但不关闭它
            this.saveParentModalInfo(currentModal.element, currentModal.instance, currentModal.type);
            console.log(`[showIconPicker] 保存父模态框: ${currentModal.type}`);
        }
        
        const modal = new bootstrap.Modal(modalElement);
        
        // 监听模态框显示事件，自动加载图标
        modalElement.addEventListener('shown.bs.modal', () => {
            console.log('[showIconPicker] 图标选择器已显示，开始加载图标');
            this.loadAvailableIcons(1, '');
        });
        
        modal.show();
    }

    /**
     * 加载可用图标（支持分页和搜索）
     */
    async loadAvailableIcons(page = 1, searchTerm = '') {
        try {
            console.log('[loadAvailableIcons] 开始加载图标，页码:', page, '搜索词:', searchTerm);
            
            // 首先尝试从API加载
            try {
                const params = new URLSearchParams({
                    page: page.toString(),
                    pageSize: '50',
                    ...(searchTerm && { search: searchTerm })
                });
                
                const response = await fetch(`/api/followup-task-dict/available-icons?${params}`);
                
                if (response.ok) {
                    const data = await response.json();
                    
                    // 检查数据结构
                    if (data && data.categories) {
                        console.log('[loadAvailableIcons] API加载成功，图标数量:', data.categories.length);
                        this.renderIconCategories(data.categories);
                        this.updatePagination(data.pagination);
                        return;
                    }
                }
                
                console.log('[loadAvailableIcons] API加载失败，状态码:', response.status);
            } catch (apiError) {
                console.log('[loadAvailableIcons] API请求失败:', apiError.message);
            }
            
            // 如果API失败，使用本地图标数据
            console.log('[loadAvailableIcons] 使用本地图标数据');
            const localIcons = this.getLocalIconData();
            const filteredIcons = this.filterIcons(localIcons, searchTerm);
            
            // 计算总图标数
            const totalIcons = filteredIcons.reduce((total, category) => total + category.icons.length, 0);
            const totalPages = Math.ceil(totalIcons / 50);
            
            const paginatedIcons = this.paginateIcons(filteredIcons, page, 50);
            
            this.renderIconCategories(paginatedIcons);
            this.updatePagination({
                currentPage: page,
                totalPages: totalPages,
                totalIcons: totalIcons,
                hasNext: page < totalPages,
                hasPrev: page > 1
            });
            
        } catch (error) {
            console.error('加载图标失败:', error);
            this.showAlert('加载图标失败: ' + error.message, 'danger');
            
            // 显示空状态
            const container = document.getElementById('icon-categories');
            if (container) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-exclamation-triangle"></i>
                        <h5>图标加载失败</h5>
                        <p>请检查网络连接或联系管理员</p>
                    </div>
                `;
            }
        }
    }

    /**
     * 获取本地图标数据
     */
    getLocalIconData() {
        return [
            {
                category: "基础图标",
                icons: [
                    "fas fa-user", "fas fa-users", "fas fa-user-plus", "fas fa-user-minus", "fas fa-user-times",
                    "fas fa-user-check", "fas fa-user-edit", "fas fa-user-cog", "fas fa-user-shield", "fas fa-user-gear",
                    "fas fa-user-graduate", "fas fa-user-tie", "fas fa-user-friends", "fas fa-user-clock",
                    "fas fa-home", "fas fa-building", "fas fa-warehouse", "fas fa-store", "fas fa-store-alt",
                    "fas fa-envelope", "fas fa-envelope-open", "fas fa-envelope-square", "fas fa-mail-bulk",
                    "fas fa-phone", "fas fa-phone-alt", "fas fa-phone-square", "fas fa-phone-volume", "fas fa-mobile",
                    "fas fa-calendar", "fas fa-calendar-alt", "fas fa-calendar-check", "fas fa-calendar-times", "fas fa-calendar-day",
                    "fas fa-clock", "fas fa-stopwatch", "fas fa-hourglass-start", "fas fa-hourglass-half", "fas fa-hourglass-end",
                    "fas fa-check", "fas fa-times", "fas fa-plus", "fas fa-minus", "fas fa-equals", "fas fa-xmark",
                    "fas fa-edit", "fas fa-eraser", "fas fa-pencil-alt", "fas fa-pen", "fas fa-pen-fancy", "fas fa-pen-to-square",
                    "fas fa-trash", "fas fa-trash-alt", "fas fa-trash-restore", "fas fa-trash-restore-alt", "fas fa-trash-can",
                    "fas fa-save", "fas fa-download", "fas fa-upload", "fas fa-file", "fas fa-file-alt", "fas fa-file-pdf",
                    "fas fa-search", "fas fa-search-plus", "fas fa-search-minus", "fas fa-filter", "fas fa-magnifying-glass"
                ]
            },
            {
                category: "医疗健康",
                icons: [
                    "fas fa-heart", "fas fa-heartbeat", "fas fa-heart-broken", "fas fa-heart-circle", "fas fa-heart-pulse",
                    "fas fa-stethoscope", "fas fa-user-md", "fas fa-user-nurse", "fas fa-ambulance", "fas fa-truck-medical",
                    "fas fa-hospital", "fas fa-hospital-alt", "fas fa-clinic-medical", "fas fa-hospital-user", "fas fa-hospital-wide",
                    "fas fa-pills", "fas fa-capsules", "fas fa-prescription-bottle", "fas fa-prescription-bottle-alt", "fas fa-pills-bottle",
                    "fas fa-thermometer-half", "fas fa-thermometer-quarter", "fas fa-thermometer-three-quarters", "fas fa-thermometer-full",
                    "fas fa-band-aid", "fas fa-first-aid", "fas fa-syringe", "fas fa-vial", "fas fa-vials", "fas fa-syringe-vial",
                    "fas fa-x-ray", "fas fa-microscope", "fas fa-dna", "fas fa-virus", "fas fa-virus-slash", "fas fa-virus-covid",
                    "fas fa-lungs", "fas fa-lungs-virus", "fas fa-brain", "fas fa-eye", "fas fa-eye-dropper", "fas fa-eye-low-vision",
                    "fas fa-hand-holding-medical", "fas fa-hand-holding-heart", "fas fa-hands-wash", "fas fa-hands-holding",
                    "fas fa-user-injured", "fas fa-wheelchair", "fas fa-wheelchair-move", "fas fa-crutch", "fas fa-walking-aid"
                ]
            },
            {
                category: "任务状态",
                icons: [
                    "fas fa-exclamation-triangle", "fas fa-exclamation-circle", "fas fa-exclamation", "fas fa-triangle-exclamation",
                    "fas fa-info-circle", "fas fa-info", "fas fa-question-circle", "fas fa-question", "fas fa-circle-question",
                    "fas fa-check-circle", "fas fa-times-circle", "fas fa-ban", "fas fa-lock", "fas fa-unlock", "fas fa-lock-open",
                    "fas fa-pause-circle", "fas fa-play-circle", "fas fa-stop-circle", "fas fa-play", "fas fa-pause", "fas fa-stop",
                    "fas fa-forward", "fas fa-backward", "fas fa-step-forward", "fas fa-step-backward", "fas fa-fast-forward", "fas fa-fast-backward",
                    "fas fa-sync", "fas fa-sync-alt", "fas fa-redo", "fas fa-undo", "fas fa-undo-alt", "fas fa-refresh", "fas fa-rotate",
                    "fas fa-circle", "fas fa-circle-dot", "fas fa-circle-check", "fas fa-circle-xmark", "fas fa-circle-exclamation",
                    "fas fa-square", "fas fa-square-check", "fas fa-square-xmark", "fas fa-square-exclamation", "fas fa-square-plus"
                ]
            },
            {
                category: "通知提醒",
                icons: [
                    "fas fa-bell", "fas fa-bell-slash", "fas fa-bell-on", "fas fa-bell-ring", "fas fa-bell-concierge",
                    "fas fa-exclamation", "fas fa-bullhorn", "fas fa-megaphone", "fas fa-flag", "fas fa-flag-checkered",
                    "fas fa-flag-usa", "fas fa-star", "fas fa-star-half-alt", "fas fa-star-of-life", "fas fa-star-and-crescent",
                    "fas fa-star-of-david", "fas fa-bookmark", "fas fa-bookmark-alt", "fas fa-tag", "fas fa-tags",
                    "fas fa-paper-plane", "fas fa-paper-plane-alt", "fas fa-share", "fas fa-share-alt", "fas fa-share-square",
                    "fas fa-reply", "fas fa-reply-all", "fas fa-forward", "fas fa-envelope-circle-check", "fas fa-message"
                ]
            },
            {
                category: "商务办公",
                icons: [
                    "fas fa-briefcase", "fas fa-suitcase", "fas fa-suitcase-rolling", "fas fa-laptop", "fas fa-laptop-code",
                    "fas fa-desktop", "fas fa-monitor", "fas fa-keyboard", "fas fa-mouse", "fas fa-mouse-pointer",
                    "fas fa-print", "fas fa-print-slash", "fas fa-fax", "fas fa-calculator", "fas fa-chart-line",
                    "fas fa-chart-bar", "fas fa-chart-pie", "fas fa-chart-area", "fas fa-table", "fas fa-table-tennis",
                    "fas fa-clipboard", "fas fa-clipboard-list", "fas fa-clipboard-check", "fas fa-folder", "fas fa-folder-open",
                    "fas fa-folder-plus", "fas fa-folder-minus", "fas fa-file-invoice", "fas fa-file-invoice-dollar",
                    "fas fa-receipt", "fas fa-handshake", "fas fa-handshake-angle", "fas fa-coins", "fas fa-dollar-sign"
                ]
            },
            {
                category: "交通出行",
                icons: [
                    "fas fa-car", "fas fa-truck", "fas fa-bus", "fas fa-train", "fas fa-plane", "fas fa-helicopter",
                    "fas fa-ship", "fas fa-bicycle", "fas fa-motorcycle", "fas fa-scooter", "fas fa-walking",
                    "fas fa-running", "fas fa-hiking", "fas fa-map", "fas fa-map-marker", "fas fa-map-marker-alt",
                    "fas fa-route", "fas fa-road", "fas fa-street-view", "fas fa-compass", "fas fa-location-dot"
                ]
            },
            {
                category: "教育学习",
                icons: [
                    "fas fa-graduation-cap", "fas fa-school", "fas fa-chalkboard", "fas fa-chalkboard-teacher",
                    "fas fa-book", "fas fa-books", "fas fa-book-open", "fas fa-book-reader", "fas fa-journal-whills",
                    "fas fa-pen-nib", "fas fa-pencil", "fas fa-highlighter", "fas fa-marker", "fas fa-paint-brush",
                    "fas fa-palette", "fas fa-calculator", "fas fa-ruler", "fas fa-compass", "fas fa-microscope",
                    "fas fa-flask", "fas fa-atom", "fas fa-dna", "fas fa-vial", "fas fa-test-tube"
                ]
            },
            {
                category: "科技数码",
                icons: [
                    "fas fa-laptop", "fas fa-desktop", "fas fa-mobile", "fas fa-tablet", "fas fa-keyboard",
                    "fas fa-mouse", "fas fa-headphones", "fas fa-microphone", "fas fa-camera", "fas fa-video",
                    "fas fa-tv", "fas fa-radio", "fas fa-satellite", "fas fa-satellite-dish", "fas fa-wifi",
                    "fas fa-bluetooth", "fas fa-usb", "fas fa-memory", "fas fa-hard-drive", "fas fa-server",
                    "fas fa-database", "fas fa-cloud", "fas fa-cloud-upload", "fas fa-cloud-download", "fas fa-code"
                ]
            },
            {
                category: "生活娱乐",
                icons: [
                    "fas fa-music", "fas fa-headphones", "fas fa-microphone", "fas fa-guitar", "fas fa-piano",
                    "fas fa-gamepad", "fas fa-chess", "fas fa-dice", "fas fa-puzzle-piece", "fas fa-trophy",
                    "fas fa-medal", "fas fa-award", "fas fa-gift", "fas fa-birthday-cake", "fas fa-champagne-glasses",
                    "fas fa-utensils", "fas fa-coffee", "fas fa-mug-hot", "fas fa-pizza-slice", "fas fa-hamburger",
                    "fas fa-ice-cream", "fas fa-candy-cane", "fas fa-cookie", "fas fa-cake", "fas fa-wine-glass"
                ]
            },
            {
                category: "运动健身",
                icons: [
                    "fas fa-dumbbell", "fas fa-running", "fas fa-walking", "fas fa-hiking", "fas fa-swimmer",
                    "fas fa-bicycle", "fas fa-motorcycle", "fas fa-scooter", "fas fa-skating", "fas fa-skiing",
                    "fas fa-snowboarding", "fas fa-surfing", "fas fa-volleyball", "fas fa-basketball", "fas fa-football",
                    "fas fa-soccer-ball", "fas fa-baseball", "fas fa-tennis-ball", "fas fa-golf-ball", "fas fa-bowling-ball",
                    "fas fa-trophy", "fas fa-medal", "fas fa-award", "fas fa-ribbon", "fas fa-flag"
                ]
            },
            {
                category: "天气环境",
                icons: [
                    "fas fa-sun", "fas fa-moon", "fas fa-cloud", "fas fa-cloud-rain", "fas fa-cloud-sun",
                    "fas fa-cloud-moon", "fas fa-snowflake", "fas fa-rainbow", "fas fa-bolt", "fas fa-wind",
                    "fas fa-thermometer-half", "fas fa-thermometer-quarter", "fas fa-thermometer-three-quarters", "fas fa-thermometer-full",
                    "fas fa-umbrella", "fas fa-umbrella-beach", "fas fa-tree", "fas fa-leaf", "fas fa-seedling",
                    "fas fa-mountain", "fas fa-hill", "fas fa-water", "fas fa-waves", "fas fa-fire"
                ]
            },
            {
                category: "安全防护",
                icons: [
                    "fas fa-shield", "fas fa-shield-alt", "fas fa-shield-halved", "fas fa-shield-check", "fas fa-shield-xmark",
                    "fas fa-lock", "fas fa-unlock", "fas fa-key", "fas fa-fingerprint", "fas fa-id-card",
                    "fas fa-passport", "fas fa-credit-card", "fas fa-wallet", "fas fa-sack-dollar", "fas fa-coins",
                    "fas fa-camera", "fas fa-video", "fas fa-eye", "fas fa-eye-slash", "fas fa-user-secret",
                    "fas fa-mask", "fas fa-helmet-safety", "fas fa-hard-hat", "fas fa-vest", "fas fa-vest-patches"
                ]
            }
        ];
    }

    /**
     * 过滤图标
     */
    filterIcons(icons, searchTerm) {
        if (!searchTerm || !searchTerm.trim()) {
            return icons;
        }
        
        const searchLower = searchTerm.toLowerCase();
        return icons.map(category => ({
            ...category,
            icons: category.icons.filter(icon => 
                icon.toLowerCase().includes(searchLower)
            )
        })).filter(category => category.icons.length > 0);
    }

    /**
     * 分页图标
     */
    paginateIcons(categories, page, pageSize) {
        // 将所有图标扁平化
        const allIcons = [];
        for (const category of categories) {
            for (const icon of category.icons) {
                allIcons.push({
                    icon: icon,
                    category: category.category
                });
            }
        }
        
        // 计算分页
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedIcons = allIcons.slice(startIndex, endIndex);
        
        // 按分类重新组织
        const categoryMap = new Map();
        for (const item of paginatedIcons) {
            if (!categoryMap.has(item.category)) {
                categoryMap.set(item.category, []);
            }
            categoryMap.get(item.category).push(item.icon);
        }
        
        // 转换为最终格式
        const result = [];
        for (const [category, icons] of categoryMap.entries()) {
            result.push({
                category: category,
                icons: icons
            });
        }
        
        return result;
    }

    /**
     * 渲染图标分类
     */
    renderIconCategories(categories) {
        const container = document.getElementById('icon-categories');
        
        if (!container) {
            console.warn('Icon categories container not found');
            return;
        }
        
        // 检查数据有效性
        if (!categories || !Array.isArray(categories)) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h5>数据格式错误</h5>
                    <p>无法加载图标数据</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = categories.map(category => {
            // 检查分类数据有效性
            if (!category || !category.category || !Array.isArray(category.icons)) {
                return '';
            }
            
            return `
                <div class="icon-category">
                    <h6>${category.category}</h6>
                    <div class="icon-grid">
                        ${category.icons.map(icon => {
                            if (!icon || typeof icon !== 'string') {
                                return '';
                            }
                            return `
                                <div class="icon-item" data-icon="${icon}" title="${icon}">
                                    <i class="${icon}"></i>
                                    <span class="icon-name">${icon.replace('fas fa-', '')}</span>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        }).join('');

        // 绑定图标选择事件
        document.querySelectorAll('.icon-item').forEach(item => {
            item.addEventListener('click', () => {
                document.querySelectorAll('.icon-item').forEach(i => i.classList.remove('selected'));
                item.classList.add('selected');
                this.selectedIcon = item.dataset.icon;
            });
        });
    }

    /**
     * 更新分页控件
     */
    updatePagination(pagination) {
        const paginationContainer = document.getElementById('icon-pagination');
        if (!paginationContainer) return;

        const { currentPage, totalPages, hasNext, hasPrev } = pagination;
        
        // 安全获取搜索输入框的值
        const searchInput = document.getElementById('icon-search');
        const searchValue = searchInput ? searchInput.value : '';
        
        paginationContainer.innerHTML = `
            <div class="pagination-info">
                第 ${currentPage} 页，共 ${totalPages} 页
            </div>
            <div class="pagination-controls">
                <button class="btn btn-outline-secondary btn-sm" 
                        ${!hasPrev ? 'disabled' : ''} 
                        onclick="taskDictSettings.loadAvailableIcons(${currentPage - 1}, '${searchValue}')">
                    <i class="fas fa-chevron-left"></i> 上一页
                </button>
                <button class="btn btn-outline-secondary btn-sm" 
                        ${!hasNext ? 'disabled' : ''} 
                        onclick="taskDictSettings.loadAvailableIcons(${currentPage + 1}, '${searchValue}')">
                    下一页 <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        `;
    }

    /**
     * 确认图标选择
     */
    confirmIconSelection() {
        if (this.selectedIcon) {
            const iconInput = document.getElementById('icon');
            if (iconInput) {
                iconInput.value = this.selectedIcon;
            }
            this.updateIconPreview(this.selectedIcon);
            
            const modalElement = document.getElementById('iconPickerModal');
            if (modalElement) {
                const modal = bootstrap.Modal.getInstance(modalElement);
                if (modal) {
                    modal.hide();
                    // 确保模态框完全关闭后销毁实例并恢复父模态框
                    modalElement.addEventListener('hidden.bs.modal', () => {
                        try {
                            if (modal && typeof modal.dispose === 'function') {
                                modal.dispose();
                            }
                        } catch (error) {
                            console.warn('模态框dispose时出错:', error);
                        }
                        // 恢复父模态框
                        this.restoreParentModal();
                    }, { once: true });
                }
            }
        }
    }

    /**
     * 搜索图标
     */
    searchIcons(searchTerm) {
        // 使用防抖来避免频繁请求
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
            this.loadAvailableIcons(1, searchTerm);
        }, 300);
    }


    /**
     * 初始化颜色选择器
     */
    initColorPicker() {
        const colorInput = document.getElementById('color');
        
        if (!colorInput) {
            console.warn('Color input not found');
            return;
        }
        
        // 绑定颜色变化事件
        colorInput.addEventListener('change', (e) => {
            const color = e.target.value;
            this.updateColorPreview(color);
        });

        // 初始颜色预览
        this.updateColorPreview(colorInput.value);
    }

    /**
     * 更新颜色预览
     */
    updateColorPreview(color) {
        const colorPreview = document.getElementById('selected-color');
        const colorText = document.getElementById('selected-color-text');
        const selectedIcon = document.getElementById('selected-icon');
        
        if (colorPreview) {
            colorPreview.style.backgroundColor = color;
        }
        
        if (colorText) {
            colorText.textContent = color;
        }
        
        if (selectedIcon) {
            selectedIcon.style.color = color;
        }
    }


    /**
     * 设置模态框事件监听器
     */
    setupModalEventListeners() {
        // 监听所有模态框的关闭事件
        document.addEventListener('hidden.bs.modal', (event) => {
            const modalElement = event.target;
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                // 销毁模态框实例
                try {
                    if (typeof modal.dispose === 'function') {
                        modal.dispose();
                    }
                } catch (error) {
                    console.warn('模态框dispose时出错:', error);
                }
            }
            
            // 清理遮罩层
            this.cleanupBackdrops();
        });

        // 监听页面点击事件，处理遮罩层问题
        document.addEventListener('click', (event) => {
            // 如果点击的是遮罩层，确保清理
            if (event.target.classList.contains('modal-backdrop')) {
                this.cleanupBackdrops();
            }
        });
    }

    /**
     * 清理遮罩层
     */
    cleanupBackdrops() {
        // 移除所有遮罩层
        const backdrops = document.querySelectorAll('.modal-backdrop');
        backdrops.forEach(backdrop => {
            backdrop.remove();
        });

        // 恢复body的滚动
        document.body.classList.remove('modal-open');
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';
    }

    /**
     * 推送模态框到栈中
     */
    pushModal(modalElement, modalInstance, modalType) {
        this.modalStack.push({
            element: modalElement,
            instance: modalInstance,
            type: modalType,
            timestamp: Date.now()
        });
        console.log(`[ModalStack] 推送模态框: ${modalType}, 栈大小: ${this.modalStack.length}`);
    }

    /**
     * 从栈中弹出模态框
     */
    popModal() {
        if (this.modalStack.length > 0) {
            const modalInfo = this.modalStack.pop();
            console.log(`[ModalStack] 弹出模态框: ${modalInfo.type}, 剩余栈大小: ${this.modalStack.length}`);
            return modalInfo;
        }
        return null;
    }

    /**
     * 获取当前栈顶模态框
     */
    getCurrentModal() {
        return this.modalStack.length > 0 ? this.modalStack[this.modalStack.length - 1] : null;
    }

    /**
     * 保存父模态框信息
     */
    saveParentModalInfo(modalElement, modalInstance, modalType) {
        this.parentModalInfo = {
            element: modalElement,
            instance: modalInstance,
            type: modalType,
            timestamp: Date.now()
        };
        console.log(`[ModalStack] 保存父模态框信息: ${modalType}`);
    }

    /**
     * 恢复父模态框
     */
    restoreParentModal() {
        if (this.parentModalInfo) {
            console.log(`[ModalStack] 恢复父模态框: ${this.parentModalInfo.type}`);
            const modal = new bootstrap.Modal(this.parentModalInfo.element);
            modal.show();
            
            // 清理父模态框信息
            this.parentModalInfo = null;
            return true;
        }
        return false;
    }

    /**
     * 强制关闭所有模态框并清理遮罩层
     */
    forceCloseAllModals() {
        // 关闭所有Bootstrap模态框
        const modals = document.querySelectorAll('.modal.show');
        modals.forEach(modalElement => {
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                modal.hide();
                // 立即销毁实例
                setTimeout(() => {
                    try {
                        if (modal && typeof modal.dispose === 'function') {
                            modal.dispose();
                        }
                    } catch (error) {
                        console.warn('模态框dispose时出错:', error);
                    }
                }, 100);
            }
        });

        // 清理遮罩层
        this.cleanupBackdrops();
    }

    /**
     * 获取用户角色
     */
    async getUserRole() {
        try {
            const response = await fetch('/api/auth/current-user');
            
            if (response.ok) {
                const user = await response.json();
                
                // 根据用户名或ID判断角色
                if (user.Username === 'setup' || user.ID === 1) {
                    return 'SUPER_ADMIN';
                } else if (user.positionId === 2 || user.positionId == 2 || user.positionId === "2") {
                    return 'HEALTH_MANAGER';
                } else if (user.positionId === 3 || user.positionId == 3 || user.positionId === "3") {
                    return 'DOCTOR';
                } else {
                    return 'HEALTH_STAFF';
                }
            }
        } catch (error) {
            console.error('获取用户角色失败:', error);
        }
        
        // 默认返回健管师角色
        return 'HEALTH_MANAGER';
    }

    /**
     * 显示提示信息
     */
    showAlert(message, type = 'info') {
        // 检查document.body是否存在
        if (!document.body) {
            console.warn('Document body not found, cannot show alert');
            return;
        }
        
        // 移除现有的提示弹窗
        const existingModal = document.getElementById('alert-modal');
        if (existingModal) {
            existingModal.remove();
        }

        // 创建提示弹窗
        const modal = document.createElement('div');
        modal.id = 'alert-modal';
        modal.className = 'modal fade';
        modal.setAttribute('data-bs-backdrop', 'true');
        modal.setAttribute('data-bs-keyboard', 'true');
        modal.innerHTML = `
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-body text-center py-4">
                        <div class="alert-icon mb-3">
                            <i class="fas ${this.getAlertIcon(type)} fa-3x text-${type === 'success' ? 'success' : type === 'danger' ? 'danger' : type === 'warning' ? 'warning' : 'info'}"></i>
                        </div>
                        <h5 class="mb-3">${message}</h5>
                        <div class="text-muted small">点击任意位置关闭或3秒后自动关闭</div>
                    </div>
                </div>
            </div>
        `;

        // 添加到页面
        document.body.appendChild(modal);

        // 显示弹窗
        const bsModal = new bootstrap.Modal(modal, {
            backdrop: true,
            keyboard: true
        });
        bsModal.show();

        // 点击弹窗背景关闭
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                bsModal.hide();
            }
        });

        // 3秒后自动关闭
        setTimeout(() => {
            if (modal.parentNode) {
                bsModal.hide();
            }
        }, 3000);

        // 弹窗关闭后移除元素
        modal.addEventListener('hidden.bs.modal', () => {
            if (modal.parentNode) {
                modal.remove();
            }
        });
    }

    /**
     * 获取提示图标
     */
    getAlertIcon(type) {
        if (!type) {
            return 'fa-info-circle';
        }
        
        switch (type) {
            case 'success':
                return 'fa-check-circle';
            case 'danger':
                return 'fa-exclamation-circle';
            case 'warning':
                return 'fa-exclamation-triangle';
            default:
                return 'fa-info-circle';
        }
    }

    /**
     * 初始化category选择器
     */
    initCategorySelector() {
        // 检查类别选择器元素是否存在
        const categoryInput = document.getElementById('category-input');
        const searchInput = document.getElementById('category-search-input');
        const dropdown = document.getElementById('category-dropdown');
        
        if (!categoryInput || !searchInput || !dropdown) {
            console.warn('Category selector elements not found, skipping initialization');
            return;
        }
        
        this.updateCategoryOptions();
    }

    /**
     * 绑定category选择器事件
     */
    bindCategorySelectorEvents() {
        const categoryInput = document.getElementById('category-input');
        const searchInput = document.getElementById('category-search-input');
        const dropdown = document.getElementById('category-dropdown');

        if (!categoryInput || !searchInput || !dropdown) {
            console.warn('Category selector elements not found');
            return;
        }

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

        // 检查是否有可用类别
        if (!this.availableCategories || this.availableCategories.length === 0) {
            console.log('没有可用类别');
            return;
        }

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

        // 智能类别创建逻辑
        if (value.trim() && !this.availableCategories.includes(value.trim())) {
            // 检查是否输入的是现有类别名+新内容
            let isPartialMatch = false;
            let matchedCategory = '';
            
            // 首先检查是否以现有类别名开头
            for (const existingCategory of this.availableCategories) {
                if (value.startsWith(existingCategory)) {
                    isPartialMatch = true;
                    matchedCategory = existingCategory;
                    break;
                }
            }
            
            // 如果没有匹配到现有类别，但用户已经选择了类别，则基于已选择的类别创建
            if (!isPartialMatch && this.selectedCategory && value.trim()) {
                isPartialMatch = true;
                matchedCategory = this.selectedCategory;
            }
            
            if (isPartialMatch) {
                // 用户正在基于现有类别创建新类别
                this.isCreatingNewCategory = true;
                this.newCategoryBase = matchedCategory;
                
                // 如果用户已经选择了类别，则显示基于已选择类别的创建提示
                if (this.selectedCategory && !value.startsWith(this.selectedCategory)) {
                    newCategoryText.textContent = `基于已选择的 "${this.selectedCategory}" 创建新类别: "${this.selectedCategory}${value.trim()}"`;
                } else {
                    newCategoryText.textContent = `基于 "${matchedCategory}" 创建新类别: "${value.trim()}"`;
                }
                createOption.style.display = 'block';
            } else {
                // 完全新的类别
                this.isCreatingNewCategory = false;
                this.newCategoryBase = '';
                newCategoryText.textContent = `创建新类别: "${value.trim()}"`;
                createOption.style.display = 'block';
            }
        } else {
            // 用户输入了现有类别名，重置创建状态
            this.isCreatingNewCategory = false;
            this.newCategoryBase = '';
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
        
        // 重置创建状态（用户选择了现有类别）
        this.isCreatingNewCategory = false;
        this.newCategoryBase = '';
        
        this.updateCategoryDisplay();
        this.hideDropdown();
        
        const searchInput = document.getElementById('category-search-input');
        searchInput.value = '';
    }

    /**
     * 创建新类别
     */
    createNewCategory(categoryName) {
        if (!categoryName || categoryName.length < 1) {
            this.showAlert('类别名称不能为空', 'warning');
            return;
        }

        // 智能拼接逻辑：如果用户正在创建新类别，且输入的是现有类别名+新内容
        let finalCategoryName = categoryName;
        
        if (this.isCreatingNewCategory && this.newCategoryBase) {
            // 检查是否输入的是现有类别名
            if (this.availableCategories.includes(categoryName)) {
                // 用户选择了现有类别，重置创建状态
                this.isCreatingNewCategory = false;
                this.newCategoryBase = '';
                this.selectCategory(categoryName);
                return;
            }
            
            // 检查是否输入的是现有类别名+新内容
            for (const existingCategory of this.availableCategories) {
                if (categoryName.startsWith(existingCategory)) {
                    // 提取新内容部分
                    const newPart = categoryName.substring(existingCategory.length);
                    if (newPart.trim()) {
                        finalCategoryName = existingCategory + newPart;
                        break;
                    }
                }
            }
            
            // 如果用户已经选择了类别，且输入的不是以该类别开头，则拼接
            if (this.selectedCategory && !categoryName.startsWith(this.selectedCategory)) {
                finalCategoryName = this.selectedCategory + categoryName;
            }
        }

        if (this.availableCategories.includes(finalCategoryName)) {
            this.showAlert('该类别已存在', 'warning');
            return;
        }

        // 添加到可用类别列表
        this.availableCategories.push(finalCategoryName);
        this.availableCategories.sort();

        // 选择新创建的类别
        this.selectCategory(finalCategoryName);
        
        // 重置创建状态
        this.isCreatingNewCategory = false;
        this.newCategoryBase = '';
        
        // 更新选项列表
        this.updateCategoryOptions();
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

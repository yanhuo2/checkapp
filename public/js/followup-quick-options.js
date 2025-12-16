/**
 * 随访快捷选项管理页面
 */

let categories = [];
let options = [];
let paymentOptions = [];

// 页面加载完成后初始化
$(document).ready(function() {
    loadCategories();
    loadPaymentOptions();
    
    // 监听标签页切换
    $('#options-tab').on('shown.bs.tab', function() {
        loadOptions();
    });
    
    // 分类颜色选择器事件监听
    $('#categoryColor').on('input', function() {
        $('#categoryColorText').val($(this).val());
    });
});

// ==================== 分类管理 ====================

/**
 * 加载分类列表
 */
async function loadCategories() {
    try {
        const response = await fetch('/api/followup-quick-option/categories');
        const result = await response.json();
        
        if (result.code === 200) {
            categories = result.data;
            renderCategories();
            updateCategorySelect();
        } else {
            showMessage('加载分类失败', 'error');
        }
    } catch (error) {
        console.error('加载分类失败:', error);
        showMessage('加载分类失败: ' + error.message, 'error');
    }
}

/**
 * 渲染分类列表
 */
function renderCategories() {
    const tbody = $('#categoriesTableBody');
    tbody.empty();
    
    if (categories.length === 0) {
        tbody.html('<tr><td colspan="7" class="text-center text-muted">暂无数据</td></tr>');
        return;
    }
    
    categories.forEach(category => {
        const colorDisplay = category.color 
            ? `<span class="badge" style="background-color: ${category.color}; color: ${getContrastColor(category.color)}; min-width: 60px;">${category.color}</span>`
            : '<span class="text-muted">未设置</span>';
            
        const row = `
            <tr>
                <td>${category.sortOrder}</td>
                <td><code>${category.categoryId}</code></td>
                <td>${category.name}</td>
                <td>${colorDisplay}</td>
                <td>
                    ${category.hasPaymentOptions 
                        ? '<span class="badge bg-success">是</span>' 
                        : '<span class="badge bg-secondary">否</span>'}
                </td>
                <td>
                    ${category.isActive 
                        ? '<span class="badge badge-active">启用</span>' 
                        : '<span class="badge badge-inactive">禁用</span>'}
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="editCategory(${category.id})">
                            <i class="fas fa-edit"></i> 编辑
                        </button>
                        <button class="btn btn-outline-danger" onclick="deleteCategory(${category.id})">
                            <i class="fas fa-trash"></i> 删除
                        </button>
                    </div>
                </td>
            </tr>
        `;
        tbody.append(row);
    });
}

/**
 * 显示分类模态框
 */
function showCategoryModal(id = null) {
    $('#categoryId').val('');
    $('#categoryCategoryId').val('').prop('disabled', false);
    $('#categoryName').val('');
    $('#categorySortOrder').val(0);
    $('#categoryIsActive').prop('checked', true);
    $('#categoryHasPayment').prop('checked', false);
    $('#categoryColor').val('#28a745');
    $('#categoryColorText').val('#28a745');
    
    if (id) {
        const category = categories.find(c => c.id === id);
        if (category) {
            $('#categoryModalTitle').text('编辑分类');
            $('#categoryId').val(category.id);
            $('#categoryCategoryId').val(category.categoryId).prop('disabled', true);
            $('#categoryName').val(category.name);
            $('#categorySortOrder').val(category.sortOrder);
            $('#categoryIsActive').prop('checked', category.isActive);
            $('#categoryHasPayment').prop('checked', category.hasPaymentOptions);
            const color = category.color || '#28a745';
            $('#categoryColor').val(color);
            $('#categoryColorText').val(color);
        }
    } else {
        $('#categoryModalTitle').text('添加分类');
    }
    
    const modal = new bootstrap.Modal(document.getElementById('categoryModal'));
    modal.show();
}

/**
 * 编辑分类
 */
function editCategory(id) {
    showCategoryModal(id);
}

/**
 * 保存分类
 */
async function saveCategory() {
    const id = $('#categoryId').val();
    const data = {
        categoryId: $('#categoryCategoryId').val().trim(),
        name: $('#categoryName').val().trim(),
        sortOrder: parseInt($('#categorySortOrder').val()) || 0,
        isActive: $('#categoryIsActive').is(':checked'),
        hasPaymentOptions: $('#categoryHasPayment').is(':checked'),
        color: $('#categoryColor').val() || null,
    };
    
    if (!data.categoryId || !data.name) {
        showMessage('请填写必填项', 'error');
        return;
    }
    
    try {
        const url = id 
            ? `/api/followup-quick-option/categories/${id}`
            : '/api/followup-quick-option/categories';
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        
        const result = await response.json();
        
        if (result.code === 200) {
            showMessage(id ? '更新成功' : '创建成功', 'success');
            bootstrap.Modal.getInstance(document.getElementById('categoryModal')).hide();
            loadCategories();
        } else {
            showMessage(result.message || '操作失败', 'error');
        }
    } catch (error) {
        console.error('保存分类失败:', error);
        showMessage('操作失败: ' + error.message, 'error');
    }
}

/**
 * 删除分类
 */
async function deleteCategory(id) {
    if (!confirm('确定要删除此分类吗？删除后该分类下的所有选项也会被删除。')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/followup-quick-option/categories/${id}`, {
            method: 'DELETE',
        });
        
        const result = await response.json();
        
        if (result.code === 200) {
            showMessage('删除成功', 'success');
            loadCategories();
        } else {
            showMessage(result.message || '删除失败', 'error');
        }
    } catch (error) {
        console.error('删除分类失败:', error);
        showMessage('删除失败: ' + error.message, 'error');
    }
}

/**
 * 更新分类下拉选择框
 */
function updateCategorySelect() {
    const select = $('#optionCategoryId');
    select.empty();
    select.append('<option value="">请选择分类</option>');
    
    categories.forEach(category => {
        select.append(`<option value="${category.id}">${category.name}</option>`);
    });
}

// ==================== 选项管理 ====================

/**
 * 加载选项列表
 */
async function loadOptions() {
    try {
        const response = await fetch('/api/followup-quick-option/options');
        const result = await response.json();
        
        if (result.code === 200) {
            options = result.data;
            renderOptions();
        } else {
            showMessage('加载选项失败', 'error');
        }
    } catch (error) {
        console.error('加载选项失败:', error);
        showMessage('加载选项失败: ' + error.message, 'error');
    }
}

/**
 * 渲染选项列表（按分类分组）
 */
function renderOptions() {
    const container = $('#optionsByCategory');
    container.empty();
    
    if (categories.length === 0) {
        container.html('<div class="text-center text-muted py-4">请先添加分类</div>');
        return;
    }
    
    categories.forEach(category => {
        const categoryOptions = options.filter(opt => opt.categoryId === category.id);
        
        const categoryHtml = `
            <div class="card mb-3">
                <div class="card-header">
                    <h6 class="mb-0">
                        <i class="fas fa-folder me-2"></i>${category.name}
                        <span class="badge bg-secondary ms-2">${categoryOptions.length}项</span>
                    </h6>
                </div>
                <div class="card-body">
                    <div id="options-category-${category.id}">
                        ${categoryOptions.length === 0 
                            ? '<div class="text-muted text-center py-2">暂无内容</div>'
                            : categoryOptions.map(opt => `
                                <div class="option-item">
                                    <div class="option-content">
                                        <span class="badge bg-light text-dark me-2">${opt.sortOrder}</span>
                                        ${opt.content}
                                        ${!opt.isActive ? '<span class="badge badge-inactive ms-2">禁用</span>' : ''}
                                    </div>
                                    <div class="option-actions">
                                        <button class="btn btn-sm btn-outline-primary" onclick="editOption(${opt.id})">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="btn btn-sm btn-outline-danger" onclick="deleteOption(${opt.id})">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            `).join('')
                        }
                    </div>
                </div>
            </div>
        `;
        
        container.append(categoryHtml);
    });
}

/**
 * 显示选项模态框
 */
function showOptionModal(id = null) {
    $('#optionId').val('');
    $('#optionCategoryId').val('');
    $('#optionContent').val('');
    $('#optionSortOrder').val(0);
    $('#optionIsActive').prop('checked', true);
    
    if (id) {
        const option = options.find(o => o.id === id);
        if (option) {
            $('#optionModalTitle').text('编辑内容');
            $('#optionId').val(option.id);
            $('#optionCategoryId').val(option.categoryId);
            $('#optionContent').val(option.content);
            $('#optionSortOrder').val(option.sortOrder);
            $('#optionIsActive').prop('checked', option.isActive);
        }
    } else {
        $('#optionModalTitle').text('添加内容');
    }
    
    const modal = new bootstrap.Modal(document.getElementById('optionModal'));
    modal.show();
}

/**
 * 编辑选项
 */
function editOption(id) {
    showOptionModal(id);
}

/**
 * 保存选项
 */
async function saveOption() {
    const id = $('#optionId').val();
    const data = {
        categoryId: parseInt($('#optionCategoryId').val()),
        content: $('#optionContent').val().trim(),
        sortOrder: parseInt($('#optionSortOrder').val()) || 0,
        isActive: $('#optionIsActive').is(':checked'),
    };
    
    if (!data.categoryId || !data.content) {
        showMessage('请填写必填项', 'error');
        return;
    }
    
    try {
        const url = id 
            ? `/api/followup-quick-option/options/${id}`
            : '/api/followup-quick-option/options';
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        
        const result = await response.json();
        
        if (result.code === 200) {
            showMessage(id ? '更新成功' : '创建成功', 'success');
            bootstrap.Modal.getInstance(document.getElementById('optionModal')).hide();
            loadOptions();
        } else {
            showMessage(result.message || '操作失败', 'error');
        }
    } catch (error) {
        console.error('保存选项失败:', error);
        showMessage('操作失败: ' + error.message, 'error');
    }
}

/**
 * 删除选项
 */
async function deleteOption(id) {
    if (!confirm('确定要删除此内容吗？')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/followup-quick-option/options/${id}`, {
            method: 'DELETE',
        });
        
        const result = await response.json();
        
        if (result.code === 200) {
            showMessage('删除成功', 'success');
            loadOptions();
        } else {
            showMessage(result.message || '删除失败', 'error');
        }
    } catch (error) {
        console.error('删除选项失败:', error);
        showMessage('删除失败: ' + error.message, 'error');
    }
}

// ==================== 支付方式管理 ====================

/**
 * 加载支付方式列表
 */
async function loadPaymentOptions() {
    try {
        const response = await fetch('/api/followup-quick-option/payment-options');
        const result = await response.json();
        
        if (result.code === 200) {
            paymentOptions = result.data;
            renderPaymentOptions();
        } else {
            showMessage('加载支付方式失败', 'error');
        }
    } catch (error) {
        console.error('加载支付方式失败:', error);
        showMessage('加载支付方式失败: ' + error.message, 'error');
    }
}

/**
 * 渲染支付方式列表
 */
function renderPaymentOptions() {
    const tbody = $('#paymentTableBody');
    tbody.empty();
    
    if (paymentOptions.length === 0) {
        tbody.html('<tr><td colspan="4" class="text-center text-muted">暂无数据</td></tr>');
        return;
    }
    
    paymentOptions.forEach(payment => {
        const row = `
            <tr>
                <td>${payment.sortOrder}</td>
                <td>${payment.name}</td>
                <td>
                    ${payment.isActive 
                        ? '<span class="badge badge-active">启用</span>' 
                        : '<span class="badge badge-inactive">禁用</span>'}
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="editPayment(${payment.id})">
                            <i class="fas fa-edit"></i> 编辑
                        </button>
                        <button class="btn btn-outline-danger" onclick="deletePayment(${payment.id})">
                            <i class="fas fa-trash"></i> 删除
                        </button>
                    </div>
                </td>
            </tr>
        `;
        tbody.append(row);
    });
}

/**
 * 显示支付方式模态框
 */
function showPaymentModal(id = null) {
    $('#paymentId').val('');
    $('#paymentName').val('');
    $('#paymentSortOrder').val(0);
    $('#paymentIsActive').prop('checked', true);
    
    if (id) {
        const payment = paymentOptions.find(p => p.id === id);
        if (payment) {
            $('#paymentModalTitle').text('编辑支付方式');
            $('#paymentId').val(payment.id);
            $('#paymentName').val(payment.name);
            $('#paymentSortOrder').val(payment.sortOrder);
            $('#paymentIsActive').prop('checked', payment.isActive);
        }
    } else {
        $('#paymentModalTitle').text('添加支付方式');
    }
    
    const modal = new bootstrap.Modal(document.getElementById('paymentModal'));
    modal.show();
}

/**
 * 编辑支付方式
 */
function editPayment(id) {
    showPaymentModal(id);
}

/**
 * 保存支付方式
 */
async function savePayment() {
    const id = $('#paymentId').val();
    const data = {
        name: $('#paymentName').val().trim(),
        sortOrder: parseInt($('#paymentSortOrder').val()) || 0,
        isActive: $('#paymentIsActive').is(':checked'),
    };
    
    if (!data.name) {
        showMessage('请填写支付方式名称', 'error');
        return;
    }
    
    try {
        const url = id 
            ? `/api/followup-quick-option/payment-options/${id}`
            : '/api/followup-quick-option/payment-options';
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        
        const result = await response.json();
        
        if (result.code === 200) {
            showMessage(id ? '更新成功' : '创建成功', 'success');
            bootstrap.Modal.getInstance(document.getElementById('paymentModal')).hide();
            loadPaymentOptions();
        } else {
            showMessage(result.message || '操作失败', 'error');
        }
    } catch (error) {
        console.error('保存支付方式失败:', error);
        showMessage('操作失败: ' + error.message, 'error');
    }
}

/**
 * 删除支付方式
 */
async function deletePayment(id) {
    if (!confirm('确定要删除此支付方式吗？')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/followup-quick-option/payment-options/${id}`, {
            method: 'DELETE',
        });
        
        const result = await response.json();
        
        if (result.code === 200) {
            showMessage('删除成功', 'success');
            loadPaymentOptions();
        } else {
            showMessage(result.message || '删除失败', 'error');
        }
    } catch (error) {
        console.error('删除支付方式失败:', error);
        showMessage('删除失败: ' + error.message, 'error');
    }
}

// ==================== 辅助函数 ====================

/**
 * 根据背景颜色获取对比文本颜色
 */
function getContrastColor(hexColor) {
    // 移除 # 号
    const hex = hexColor.replace('#', '');
    
    // 转换为 RGB
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    // 计算亮度
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    
    // 根据亮度返回黑色或白色
    return brightness > 128 ? '#000000' : '#ffffff';
}


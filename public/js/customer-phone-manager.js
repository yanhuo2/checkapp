/**
 * 客户手机号码管理模块
 * 支持客户绑定多个手机号码，并为每个号码设置标签
 */

// 全局变量存储客户手机号码
window.customerPhones = [];

/**
 * 加载客户的所有手机号码
 */
async function loadCustomerPhones(customerId) {
    try {
        const response = await fetch(`/api/customer-phone/customer/${customerId}`);
        if (!response.ok) {
            throw new Error('获取手机号码失败');
        }

        const result = await response.json();
        if (result.success) {
            window.customerPhones = result.data || [];
            renderPhonesList();
        }
    } catch (error) {
        console.error('加载手机号码失败:', error);
        showMessage('加载手机号码失败', 'error');
    }
}

/**
 * 渲染手机号码列表 - 多行显示，使用徽章样式
 */
function renderPhonesList() {
    const container = document.getElementById('customer-phones-list');
    if (!container) return;

    if (!window.customerPhones || window.customerPhones.length === 0) {
        container.innerHTML = '<span class="text-muted">暂无手机号码</span>';
        return;
    }

    const html = window.customerPhones.map((phone, index) => {
        const isPrimary = phone.isPrimary === 1;
        const label = phone.label || '';  // 显示时也不显示默认值
        const phoneLabel = window.customerPhones.length > 1 ? `手机号码 ${index + 1}` : '手机号码';
        
        return `
            <div class="phone-item">
                <span class="phone-number">${phone.phone}</span>
                ${label ? `<span class="badge phone-label-badge">
                    ${label}${isPrimary ? '<i class="fas fa-star"></i>' : ''}
                </span>` : (isPrimary ? '<span class="badge phone-label-badge"><i class="fas fa-star"></i></span>' : '')}
            </div>
        `;
    }).join('');

    container.innerHTML = html;
}

/**
 * 打开手机号码管理对话框
 */
async function managePhoneNumbers() {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = parseInt(urlParams.get('customerId'));

    if (!customerId) {
        showMessage('无法获取客户ID', 'error');
        return;
    }

    // 加载最新的手机号码数据
    await loadCustomerPhones(customerId);

    // 创建对话框HTML
    const dialogHtml = `
        <div class="phone-manager-dialog">
            <div class="dialog-header">
                <h5>管理手机号码</h5>
            </div>
            <div class="dialog-body">
                <div class="mb-3">
                    <button class="btn btn-primary btn-sm" onclick="showAddPhoneForm()">
                        <i class="fas fa-plus me-1"></i>添加手机号码
                    </button>
                </div>
                <div id="phone-manager-list">
                    ${renderPhoneManagerList()}
                </div>
            </div>
        </div>
    `;

    // 使用SweetAlert2显示对话框
    Swal.fire({
        title: '手机号码管理',
        html: dialogHtml,
        width: '600px',
        showConfirmButton: false,
        showCloseButton: true,
        customClass: {
            container: 'phone-manager-container'
        }
    });
}

/**
 * 渲染手机号码管理列表
 */
function renderPhoneManagerList() {
    if (!window.customerPhones || window.customerPhones.length === 0) {
        return '<p class="text-muted text-center">暂无手机号码</p>';
    }

    return window.customerPhones.map(phone => {
        const isPrimary = phone.isPrimary === 1;
        const label = phone.label || '本人';
        
        return `
            <div class="phone-manager-item card mb-2">
                <div class="card-body p-3">
                    <div class="d-flex align-items-center">
                        <div class="flex-grow-1">
                            <div class="fw-bold">${phone.phone}</div>
                            <small class="text-muted">标签：${label}</small>
                            ${isPrimary ? '<span class="badge bg-primary ms-2">主要号码</span>' : ''}
                        </div>
                        <div class="btn-group">
                            ${!isPrimary ? `
                                <button class="btn btn-sm btn-outline-primary" onclick="setAsPrimary(${phone.ID})" title="设为主要号码">
                                    <i class="fas fa-star"></i>
                                </button>
                            ` : ''}
                            <button class="btn btn-sm btn-outline-secondary" onclick="editPhone(${phone.ID}, '${phone.phone}', '${label}')" title="编辑">
                                <i class="fas fa-edit"></i>
                            </button>
                            ${window.customerPhones.length > 1 ? `
                                <button class="btn btn-sm btn-outline-danger" onclick="deletePhone(${phone.ID})" title="删除">
                                    <i class="fas fa-trash"></i>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * 显示添加手机号码表单
 */
async function showAddPhoneForm() {
    const { value: formValues } = await Swal.fire({
        title: '添加手机号码',
        html: `
            <div class="form-group mb-3">
                <label for="phone-input" class="form-label">手机号码</label>
                <input type="tel" id="phone-input" class="swal2-input" placeholder="请输入手机号码或座机号码">
            </div>
            <div class="form-group mb-3">
                <label for="label-input" class="form-label">联系人标签</label>
                <input type="text" id="label-input" class="swal2-input" placeholder="例如：儿子、女儿、配偶" value="本人">
            </div>
            <div class="form-check">
                <input type="checkbox" id="is-primary-input" class="form-check-input">
                <label for="is-primary-input" class="form-check-label">设为主要号码</label>
            </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: '添加',
        cancelButtonText: '取消',
        preConfirm: () => {
            const phone = document.getElementById('phone-input').value;
            const label = document.getElementById('label-input').value;
            const isPrimary = document.getElementById('is-primary-input').checked;

            if (!phone) {
                Swal.showValidationMessage('请输入手机号码');
                return false;
            }

            // 验证手机号格式（支持手机号和座机号）
            const mobilePattern = /^1[3-9]\d{9}$/;
            const landlinePattern = /^0\d{2,3}-?\d{7,8}$/;
            if (!mobilePattern.test(phone) && !landlinePattern.test(phone)) {
                Swal.showValidationMessage('电话号码格式不正确，请输入11位手机号或座机号码');
                return false;
            }

            if (!label) {
                Swal.showValidationMessage('请输入标签');
                return false;
            }

            return { phone, label, isPrimary };
        }
    });

    if (formValues) {
        await addPhone(formValues.phone, formValues.label, formValues.isPrimary);
    }
}

/**
 * 添加手机号码
 */
async function addPhone(phone, label, isPrimary) {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = parseInt(urlParams.get('customerId'));

    try {
        const response = await fetch('/api/customer-phone', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                customerId,
                phone,
                label,
                isPrimary
            }),
        });

        const result = await response.json();

        if (result.success) {
            showMessage('添加成功', 'success');
            await loadCustomerPhones(customerId);
            managePhoneNumbers(); // 刷新管理对话框
        } else {
            throw new Error(result.message || '添加失败');
        }
    } catch (error) {
        console.error('添加手机号码失败:', error);
        showMessage(error.message || '添加手机号码失败', 'error');
    }
}

/**
 * 编辑手机号码
 */
async function editPhone(phoneId, currentPhone, currentLabel) {
    const { value: formValues } = await Swal.fire({
        title: '编辑手机号码',
        html: `
            <div class="form-group mb-3">
                <label for="phone-input" class="form-label">手机号码</label>
                <input type="tel" id="phone-input" class="swal2-input" value="${currentPhone}" placeholder="请输入手机号码或座机号码">
            </div>
            <div class="form-group mb-3">
                <label for="label-input" class="form-label">联系人标签</label>
                <input type="text" id="label-input" class="swal2-input" value="${currentLabel}">
            </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: '保存',
        cancelButtonText: '取消',
        preConfirm: () => {
            const phone = document.getElementById('phone-input').value;
            const label = document.getElementById('label-input').value;

            if (!phone) {
                Swal.showValidationMessage('请输入手机号码');
                return false;
            }

            // 验证手机号格式（支持手机号和座机号）
            const mobilePattern = /^1[3-9]\d{9}$/;
            const landlinePattern = /^0\d{2,3}-?\d{7,8}$/;
            if (!mobilePattern.test(phone) && !landlinePattern.test(phone)) {
                Swal.showValidationMessage('电话号码格式不正确，请输入11位手机号或座机号码');
                return false;
            }

            if (!label) {
                Swal.showValidationMessage('请输入标签');
                return false;
            }

            return { phone, label };
        }
    });

    if (formValues) {
        await updatePhone(phoneId, formValues.phone, formValues.label);
    }
}

/**
 * 更新手机号码
 */
async function updatePhone(phoneId, phone, label) {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = parseInt(urlParams.get('customerId'));

    try {
        const response = await fetch(`/api/customer-phone/${phoneId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                phone,
                label
            }),
        });

        const result = await response.json();

        if (result.success) {
            showMessage('更新成功', 'success');
            await loadCustomerPhones(customerId);
            managePhoneNumbers(); // 刷新管理对话框
        } else {
            throw new Error(result.message || '更新失败');
        }
    } catch (error) {
        console.error('更新手机号码失败:', error);
        showMessage(error.message || '更新手机号码失败', 'error');
    }
}

/**
 * 删除手机号码
 */
async function deletePhone(phoneId) {
    const result = await Swal.fire({
        title: '确认删除',
        text: '确定要删除这个手机号码吗？',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        confirmButtonColor: '#d33',
    });

    if (!result.isConfirmed) {
        return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const customerId = parseInt(urlParams.get('customerId'));

    try {
        const response = await fetch(`/api/customer-phone/${phoneId}`, {
            method: 'DELETE',
        });

        const deleteResult = await response.json();

        if (deleteResult.success) {
            showMessage('删除成功', 'success');
            await loadCustomerPhones(customerId);
            managePhoneNumbers(); // 刷新管理对话框
        } else {
            throw new Error(deleteResult.message || '删除失败');
        }
    } catch (error) {
        console.error('删除手机号码失败:', error);
        showMessage(error.message || '删除手机号码失败', 'error');
    }
}

/**
 * 设置为主要号码
 */
async function setAsPrimary(phoneId) {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = parseInt(urlParams.get('customerId'));

    try {
        const response = await fetch(`/api/customer-phone/${phoneId}/set-primary`, {
            method: 'PUT',
        });

        const result = await response.json();

        if (result.success) {
            showMessage('设置成功', 'success');
            await loadCustomerPhones(customerId);
            managePhoneNumbers(); // 刷新管理对话框
        } else {
            throw new Error(result.message || '设置失败');
        }
    } catch (error) {
        console.error('设置主要号码失败:', error);
        showMessage(error.message || '设置主要号码失败', 'error');
    }
}

/**
 * 拨打电话（带号码选择）
 */
async function callPhone(phoneNumber, label) {
    console.log(`准备拨打电话: ${phoneNumber} (${label})`);
    
    // 检查TCCC是否已初始化
    if (!window.tcccIntegration || !window.tcccIntegration.isInitialized) {
        showMessage('正在初始化呼叫中心系统...', 'info');
        
        let initSuccess = false;
        if (typeof window.initializeTCCC === 'function') {
            initSuccess = await window.initializeTCCC();
        }
        
        if (!initSuccess) {
            showMessage('呼叫系统初始化失败，无法发起外呼', 'error');
            return;
        }
    }

    // 等待一段时间让座席状态更新
    showMessage('正在检查座席状态...', 'info');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 检查是否可以发起呼叫
    if (!window.tcccIntegration || !window.tcccIntegration.canMakeCall()) {
        const status = window.tcccIntegration ? window.tcccIntegration.getStatusText() : '未知';
        showMessage(`当前状态不允许外呼: ${status}`, 'warning');
        return;
    }

    showMessage(`正在呼叫 ${phoneNumber} (${label})...`, 'info');

    try {
        // 使用腾讯云呼叫中心发起呼叫
        await window.tcccIntegration.makeOutboundCall(phoneNumber);
        showMessage('外呼已发起，请等待客户接听...', 'success');
    } catch (error) {
        console.error('外呼失败:', error);
        showMessage(`外呼失败: ${error.message}`, 'error');
    }
}

// 临时存储编辑中的手机号码数据
window.editingPhones = [];

/**
 * 在编辑模态框中渲染手机号码列表
 */
function renderEditPhonesList() {
    const container = document.getElementById('edit-phones-list');
    if (!container) return;

    if (!window.editingPhones || window.editingPhones.length === 0) {
        container.innerHTML = '<p class="text-muted">暂无手机号码</p>';
        return;
    }

    const html = window.editingPhones.map((phone, index) => {
        const isPrimary = phone.isPrimary === 1;
        const label = phone.label || '';
        const phoneValue = phone.phone || '';
        
        return `
            <div class="edit-phone-item" data-temp-id="${phone.tempId || phone.ID}">
                <span class="text-muted" style="min-width: 40px;">号码${index + 1}</span>
                <input type="tel" class="form-control phone-input" value="${phoneValue}" 
                       data-temp-id="${phone.tempId || phone.ID}"
                       placeholder="请输入手机号或座机号" required>
                <input type="text" class="form-control phone-label-input" value="${label}" 
                       placeholder="如：本人、儿子、女儿、父亲、母亲等" required>
                <div class="phone-action-buttons">
                    ${!isPrimary ? `
                        <button type="button" class="btn btn-sm btn-outline-warning phone-primary-btn" 
                                onclick="markAsPrimaryInEdit(${index})" title="设为主要号码">
                            <i class="far fa-star me-1"></i>设为主要
                        </button>
                    ` : `
                        <button type="button" class="btn btn-sm btn-warning phone-primary-btn" disabled title="主要号码">
                            <i class="fas fa-star me-1"></i>主要号码
                        </button>
                    `}
                    ${window.editingPhones.length > 1 ? `
                        <button type="button" class="btn btn-sm btn-outline-danger phone-delete-btn" 
                                onclick="removePhoneInEdit(${index})" title="删除此号码">
                            <i class="fas fa-trash-alt me-1"></i>删除
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = html;
}

/**
 * 验证手机号码格式（支持手机号和座机号）
 */
function validatePhoneNumber(input) {
    const phoneNumber = input.value.trim();
    
    // 如果为空，移除所有验证样式
    if (!phoneNumber) {
        input.classList.remove('is-invalid', 'is-valid');
        return true;
    }
    
    // 验证手机号码格式：1开头，第二位是3-9，后面9位数字
    // 或座机号码格式：0开头，2-3位区号，7-8位号码（支持带横线）
    const mobilePattern = /^1[3-9]\d{9}$/;
    const landlinePattern = /^0\d{2,3}-?\d{7,8}$/;
    
    if (mobilePattern.test(phoneNumber) || landlinePattern.test(phoneNumber)) {
        input.classList.remove('is-invalid');
        input.classList.add('is-valid');
        return true;
    } else {
        input.classList.remove('is-valid');
        input.classList.add('is-invalid');
        return false;
    }
}

/**
 * 处理手机号码输入框失焦事件
 */
async function handlePhoneBlur(input, phoneId) {
    const newPhone = input.value.trim();
    const phoneItem = input.closest('.edit-phone-item');
    const originalPhone = phoneItem ? phoneItem.getAttribute('data-original-phone') : '';
    
    // 如果号码没有变化，只进行验证显示，不调用更新API
    if (newPhone === originalPhone) {
        validatePhoneNumber(input);
        return;
    }
    
    // 如果号码有变化，先验证格式
    if (newPhone && !validatePhoneNumber(input)) {
        // 格式错误，不调用API
        return;
    }
    
    // 格式正确或为空，调用更新API
    await updatePhoneInModal(phoneId, newPhone, null);
    
    // 更新成功后，更新原始值
    if (phoneItem) {
        phoneItem.setAttribute('data-original-phone', newPhone);
    }
}

/**
 * 初始化编辑中的手机号码数据
 */
function initEditingPhones() {
    // 深拷贝并确保所有现有号码都标记为非新增
    window.editingPhones = (window.customerPhones || []).map(phone => ({
        ...phone,
        isNew: false // 明确标记现有号码为非新增
    }));
}

/**
 * 在编辑中添加新手机号码
 */
function addPhoneInModal() {
    const newPhone = {
        tempId: Date.now(), // 临时ID
        phone: '',
        label: '',
        isPrimary: window.editingPhones.length === 0 ? 1 : 0,
        isNew: true
    };
    
    window.editingPhones.push(newPhone);
    renderEditPhonesList();
}

/**
 * 在编辑中标记为主要号码
 */
function markAsPrimaryInEdit(index) {
    // 在重新渲染前，先保存用户当前输入的内容
    const phoneInputs = document.querySelectorAll('#edit-phones-list .phone-input');
    const labelInputs = document.querySelectorAll('#edit-phones-list .phone-label-input');
    
    // 更新编辑中的手机号码数据
    phoneInputs.forEach((input, i) => {
        if (window.editingPhones[i]) {
            window.editingPhones[i].phone = input.value.trim();
        }
    });
    
    labelInputs.forEach((input, i) => {
        if (window.editingPhones[i]) {
            window.editingPhones[i].label = input.value.trim();
        }
    });
    
    // 设置主要号码
    window.editingPhones.forEach((phone, i) => {
        phone.isPrimary = i === index ? 1 : 0;
    });
    
    // 重新渲染列表
    renderEditPhonesList();
}

/**
 * 在编辑中删除手机号码
 */
function removePhoneInEdit(index) {
    if (window.editingPhones.length <= 1) {
        showMessage('至少需要保留一个手机号码', 'warning');
        return;
    }
    
    // 在重新渲染前，先保存用户当前输入的内容
    const phoneInputs = document.querySelectorAll('#edit-phones-list .phone-input');
    const labelInputs = document.querySelectorAll('#edit-phones-list .phone-label-input');
    
    // 更新编辑中的手机号码数据
    phoneInputs.forEach((input, i) => {
        if (window.editingPhones[i]) {
            window.editingPhones[i].phone = input.value.trim();
        }
    });
    
    labelInputs.forEach((input, i) => {
        if (window.editingPhones[i]) {
            window.editingPhones[i].label = input.value.trim();
        }
    });
    
    const phone = window.editingPhones[index];
    if (phone.ID) {
        // 标记为删除
        phone.isDeleted = true;
    } else {
        // 新添加的直接移除
        window.editingPhones.splice(index, 1);
    }
    
    // 如果删除的是主要号码，将第一个设为主要
    const hasPrimary = window.editingPhones.some(p => !p.isDeleted && p.isPrimary === 1);
    if (!hasPrimary) {
        const firstActive = window.editingPhones.find(p => !p.isDeleted);
        if (firstActive) {
            firstActive.isPrimary = 1;
        }
    }
    
    // 过滤掉已删除的
    window.editingPhones = window.editingPhones.filter(p => !p.isDeleted);
    renderEditPhonesList();
}

/**
 * 保存所有手机号码修改
 */
async function saveAllPhoneChanges() {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = parseInt(urlParams.get('customerId'));
    
    try {
        // 1. 验证所有手机号码
        const phoneInputs = document.querySelectorAll('.edit-phone-item .phone-input');
        const labelInputs = document.querySelectorAll('.edit-phone-item .phone-label-input');
        
        const phones = [];
        let hasError = false;
        
        phoneInputs.forEach((input, index) => {
            const phone = input.value.trim();
            const label = labelInputs[index].value.trim();
            
            // 验证手机号格式
            if (!phone) {
                input.classList.add('is-invalid');
                hasError = true;
                return;
            }
            
            // 验证手机号格式（支持手机号和座机号）
            const mobilePattern = /^1[3-9]\d{9}$/;
            const landlinePattern = /^0\d{2,3}-?\d{7,8}$/;
            if (!mobilePattern.test(phone) && !landlinePattern.test(phone)) {
                input.classList.add('is-invalid');
                hasError = true;
                return;
            }
            
            // 验证标签
            if (!label) {
                labelInputs[index].classList.add('is-invalid');
                hasError = true;
                return;
            }
            
            input.classList.remove('is-invalid');
            labelInputs[index].classList.remove('is-invalid');
            
            const editPhone = window.editingPhones[index];
            const hasRealId = editPhone.ID && typeof editPhone.ID === 'number' && editPhone.ID > 0 && editPhone.ID < 1000000000000;
            phones.push({
                phone,
                label,
                isPrimary: editPhone.isPrimary,
                ID: hasRealId ? editPhone.ID : undefined,
                tempId: editPhone.tempId,
                isNew: editPhone.isNew === true || !hasRealId // 明确检查 isNew 或没有真实 ID
            });
        });
        
        if (hasError) {
            showMessage('请填写所有必填项，电话号码格式不正确（支持11位手机号或座机号码）', 'error');
            return false;
        }
        
        // 至少需要一个手机号码
        if (phones.length === 0) {
            showMessage('至少需要保留一个手机号码', 'error');
            return false;
        }
        
        // 2. 检查是否有重复号码
        const phoneNumbers = phones.map(p => p.phone);
        const uniquePhones = new Set(phoneNumbers);
        if (phoneNumbers.length !== uniquePhones.size) {
            showMessage('不能绑定重复的手机号码', 'error');
            return false;
        }
        
        // 3. 找出需要删除的号码（原有的但不在新列表中的）
        const newPhoneIds = phones.filter(p => p.ID).map(p => p.ID);
        const phonesToDelete = window.customerPhones.filter(p => !newPhoneIds.includes(p.ID));
        
        for (const oldPhone of phonesToDelete) {
            const deleteResponse = await fetch(`/api/customer-phone/${oldPhone.ID}`, {
                method: 'DELETE'
            });
            
            if (!deleteResponse.ok) {
                const deleteResult = await deleteResponse.json();
                throw new Error(deleteResult.message || '删除号码失败');
            }
        }
        
        // 4. 更新或添加号码
        for (const phone of phones) {
            console.log('处理号码:', phone);
            if (phone.isNew) {
                // 添加新号码
                const addResponse = await fetch('/api/customer-phone', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        customerId: customerId,
                        phone: phone.phone,
                        label: phone.label,
                        isPrimary: phone.isPrimary === 1
                    }),
                });
                
                if (!addResponse.ok) {
                    const addResult = await addResponse.json();
                    throw new Error(addResult.message || '添加号码失败');
                }
            } else if (phone.ID) {
                // 更新现有号码
                const updateResponse = await fetch(`/api/customer-phone/${phone.ID}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        phone: phone.phone,
                        label: phone.label,
                        isPrimary: phone.isPrimary === 1
                    }),
                });
                
                if (!updateResponse.ok) {
                    const updateResult = await updateResponse.json();
                    throw new Error(updateResult.message || '更新号码失败');
                }
            }
        }
        
        // 5. 重新加载数据并更新显示
        await loadCustomerPhones(customerId);
        renderPhonesList();
        
        return true;
    } catch (error) {
        console.error('保存手机号码失败:', error);
        showMessage('保存手机号码失败: ' + error.message, 'error');
        return false;
    }
}

/**
 * 旧的添加函数（保留以防其他地方调用）
 */
async function addPhoneInModal_old() {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = parseInt(urlParams.get('customerId'));

    try {
        const response = await fetch('/api/customer-phone', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                customerId,
                phone: '',
                label: '本人',
                isPrimary: window.customerPhones.length === 0
            }),
        });

        const result = await response.json();

        if (result.success) {
            await loadCustomerPhones(customerId);
            renderEditPhonesList();
            renderPhonesList();
            showMessage('添加成功，请输入手机号码', 'success');
        } else {
            throw new Error(result.message || '添加失败');
        }
    } catch (error) {
        console.error('添加手机号码失败:', error);
        showMessage(error.message || '添加手机号码失败', 'error');
    }
}

/**
 * 在编辑模态框中更新手机号码
 */
async function updatePhoneInModal(phoneId, phone, label) {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = parseInt(urlParams.get('customerId'));

    const updateData = {};
    
    // 处理手机号码更新
    if (phone !== null) {
        const trimmedPhone = phone.trim();
        
        // 只有非空号码才验证格式（支持手机号和座机号）
        if (trimmedPhone) {
            const mobilePattern = /^1[3-9]\d{9}$/;
            const landlinePattern = /^0\d{2,3}-?\d{7,8}$/;
            if (!mobilePattern.test(trimmedPhone) && !landlinePattern.test(trimmedPhone)) {
                showMessage('电话号码格式不正确，请输入11位手机号或座机号码', 'error');
                // 重新加载以恢复原值
                await loadCustomerPhones(customerId);
                renderEditPhonesList();
                return;
            }
        }
        
        updateData.phone = trimmedPhone;
    }
    
    // 处理标签更新
    if (label !== null) {
        updateData.label = label;
    }

    try {
        const response = await fetch(`/api/customer-phone/${phoneId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updateData),
        });

        const result = await response.json();

        if (result.success) {
            await loadCustomerPhones(customerId);
            renderEditPhonesList();
            renderPhonesList();
        } else {
            throw new Error(result.message || '更新失败');
        }
    } catch (error) {
        console.error('更新手机号码失败:', error);
        showMessage(error.message || '更新手机号码失败', 'error');
        // 重新加载以恢复原值
        await loadCustomerPhones(customerId);
        renderEditPhonesList();
    }
}

/**
 * 在编辑模态框中设置主要号码
 */
async function setPrimaryInModal(phoneId) {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = parseInt(urlParams.get('customerId'));

    try {
        const response = await fetch(`/api/customer-phone/${phoneId}/set-primary`, {
            method: 'PUT',
        });

        const result = await response.json();

        if (result.success) {
            await loadCustomerPhones(customerId);
            renderEditPhonesList();
            renderPhonesList();
            showMessage('设置成功', 'success');
        } else {
            throw new Error(result.message || '设置失败');
        }
    } catch (error) {
        console.error('设置主要号码失败:', error);
        showMessage(error.message || '设置主要号码失败', 'error');
    }
}

/**
 * 在编辑模态框中删除手机号码
 */
async function deletePhoneInModal(phoneId) {
    if (!confirm('确定要删除这个手机号码吗？')) {
        return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const customerId = parseInt(urlParams.get('customerId'));

    try {
        const response = await fetch(`/api/customer-phone/${phoneId}`, {
            method: 'DELETE',
        });

        const result = await response.json();

        if (result.success) {
            await loadCustomerPhones(customerId);
            renderEditPhonesList();
            renderPhonesList();
            showMessage('删除成功', 'success');
        } else {
            throw new Error(result.message || '删除失败');
        }
    } catch (error) {
        console.error('删除手机号码失败:', error);
        showMessage(error.message || '删除手机号码失败', 'error');
    }
}

// 导出函数到全局作用域
window.loadCustomerPhones = loadCustomerPhones;
window.renderPhonesList = renderPhonesList;
window.renderEditPhonesList = renderEditPhonesList;
window.initEditingPhones = initEditingPhones;
window.addPhoneInModal = addPhoneInModal;
window.markAsPrimaryInEdit = markAsPrimaryInEdit;
window.removePhoneInEdit = removePhoneInEdit;
window.saveAllPhoneChanges = saveAllPhoneChanges;
window.updatePhoneInModal = updatePhoneInModal;
window.setPrimaryInModal = setPrimaryInModal;
window.deletePhoneInModal = deletePhoneInModal;
window.validatePhoneNumber = validatePhoneNumber;
window.handlePhoneBlur = handlePhoneBlur;
window.managePhoneNumbers = managePhoneNumbers;
window.showAddPhoneForm = showAddPhoneForm;
window.addPhone = addPhone;
window.editPhone = editPhone;
window.updatePhone = updatePhone;
window.deletePhone = deletePhone;
window.setAsPrimary = setAsPrimary;
window.callPhone = callPhone;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = parseInt(urlParams.get('customerId'));
    
    if (customerId) {
        loadCustomerPhones(customerId);
    }
});


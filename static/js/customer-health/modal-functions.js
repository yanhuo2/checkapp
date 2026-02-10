/**
 * 模态框相关函数
 * 用于处理客户健康管理页面的各种模态框功能
 */

// 右上角 Toast 提示辅助函数（使用 SweetAlert2）
function showToast(message, type = 'success') {
    if (typeof Swal !== 'undefined') {
        const iconMap = {
            success: 'success',
            error: 'error',
            warning: 'warning',
            info: 'info'
        };
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: iconMap[type] || 'info',
            title: message,
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.addEventListener('mouseenter', Swal.stopTimer);
                toast.addEventListener('mouseleave', Swal.resumeTimer);
            }
        });
    } else if (window.toast) {
        window.toast[type](message);
    } else {
        alert(message);
    }
}

// 确认对话框辅助函数（使用 SweetAlert2）
async function showConfirm(message) {
    if (typeof Swal !== 'undefined') {
        const result = await Swal.fire({
            title: '确认操作',
            text: message,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            confirmButtonColor: '#007bff',
            cancelButtonColor: '#6c757d'
        });
        return result.isConfirmed;
    } else if (window.toast && window.toast.confirm) {
        return await window.toast.confirm(message);
    } else {
        return confirm(message);
    }
}

// 添加打卡目标函数
async function addCheckinGoal() {
    console.log('打开添加打卡目标模态框');

    // 加载下拉选项
    await loadCheckinGoalOptions();

    // 清空/重置表单
    document.getElementById('goal-type').value = '';
    document.getElementById('goal-operator').value = '>=';
    document.getElementById('goal-quantity').value = '';
    document.getElementById('goal-quantity-required').value = '1';
    document.getElementById('goal-unit').value = '';
    document.getElementById('goal-interval').value = '';

    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('checkinGoalModal'));
    modal.show();
}

// 加载打卡目标下拉选项
async function loadCheckinGoalOptions() {
    try {
        // 并行加载打卡类型、单位、频率
        const [typesRes, unitsRes, intervalsRes] = await Promise.all([
            fetch('/api/checkin-type').then(r => r.json()),
            fetch('/api/checkin-unit').then(r => r.json()),
            fetch('/api/checkin-interval').then(r => r.json())
        ]);

        // 填充打卡类型
        const typeSelect = document.getElementById('goal-type');
        typeSelect.innerHTML = '<option value="">请选择打卡类型</option>';
        typesRes.forEach(type => {
            typeSelect.innerHTML += `<option value="${type.ID}">${type.name}</option>`;
        });

        // 填充单位
        const unitSelect = document.getElementById('goal-unit');
        unitSelect.innerHTML = '<option value="">请选择单位</option>';
        unitsRes.forEach(unit => {
            unitSelect.innerHTML += `<option value="${unit.ID}">${unit.name}</option>`;
        });

        // 填充频率
        const intervalSelect = document.getElementById('goal-interval');
        intervalSelect.innerHTML = '<option value="">请选择频率</option>';
        intervalsRes.forEach(interval => {
            intervalSelect.innerHTML += `<option value="${interval.ID}">${interval.name}</option>`;
        });

        console.log('打卡目标下拉选项加载完成');
    } catch (error) {
        console.error('加载打卡目标选项失败:', error);
    }
}

// 保存打卡目标函数（创建新目标）
async function saveCheckinGoal() {
    console.log('保存打卡目标');

    const urlParams = new URLSearchParams(window.location.search);
    const customerId = urlParams.get('customerId');

    // 从多个来源获取手机号
    let phone = window.currentCustomer?.phone ||
        window.currentCustomer?.Phone ||
        document.getElementById('customer-phone')?.textContent?.trim() ||
        document.getElementById('contact-customer-phone')?.textContent?.trim();

    // 排除无效值
    if (phone === '未知' || phone === '未知号码' || phone === '-' || phone === '') {
        phone = null;
    }

    console.log('获取到的手机号:', phone);
    console.log('客户ID:', customerId);

    if (!phone) {
        alert('无法获取客户手机号，请确保客户信息已加载');
        return;
    }

    const goalData = {
        customerId: parseInt(customerId),
        checkinTypeId: parseInt(document.getElementById('goal-type').value),
        quantity: parseFloat(document.getElementById('goal-quantity').value) || 0,
        unitId: parseInt(document.getElementById('goal-unit').value),
        intervalId: parseInt(document.getElementById('goal-interval').value),
        comparisonOperator: document.getElementById('goal-operator').value || '>=',
        isQuantityRequired: document.getElementById('goal-quantity-required').value === '1'
    };

    // 验证必填字段
    if (!goalData.checkinTypeId) {
        alert('请选择打卡类型');
        return;
    }
    if (!goalData.unitId) {
        alert('请选择单位');
        return;
    }
    if (!goalData.intervalId) {
        alert('请选择频率');
        return;
    }
    if (!goalData.quantity) {
        alert('请输入数量');
        return;
    }

    try {
        const response = await fetch('/api/checkin-goal', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(goalData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || '创建失败');
        }

        // 关闭模态框
        const modalEl = document.getElementById('checkinGoalModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) {
            modal.hide();
        } else if (modalEl) {
            // 备用关闭方式
            modalEl.classList.remove('show');
            modalEl.style.display = 'none';
            document.body.classList.remove('modal-open');
            const backdrop = document.querySelector('.modal-backdrop');
            if (backdrop) backdrop.remove();
        }

        // 刷新打卡目标列表
        if (typeof loadCheckinGoals === 'function') {
            loadCheckinGoals();
        }

        // 使用右上角 toast 提示
        showToast('打卡目标创建成功！', 'success');
    } catch (error) {
        console.error('创建打卡目标失败:', error);
        showToast('创建打卡目标失败: ' + error.message, 'error');
    }
}

// 全局存储当前加载的目标数据
let currentCheckinGoals = [];

// 加载打卡目标
async function loadCheckinGoals() {
    const container = document.getElementById('checkin-goals-cards');
    if (!container) return;

    // 显示加载状态
    container.innerHTML = `
        <div class="text-center text-muted py-4">
            <i class="fas fa-spinner fa-spin me-2"></i>正在加载打卡目标...
        </div>
    `;

    try {
        // 获取客户ID
        let customerId = window.currentCustomerId ||
            (window.currentCustomer && window.currentCustomer.ID) ||
            new URLSearchParams(window.location.search).get('customerId');

        // 尝试从隐藏域或DOM元素获取
        if (!customerId) {
            const customerIdEl = document.getElementById('customer-id-hidden') ||
                document.querySelector('[data-customer-id]');
            if (customerIdEl) {
                customerId = customerIdEl.value || customerIdEl.dataset.customerId;
            }
        }

        console.log('loadCheckinGoals - 获取到的客户ID:', customerId);

        if (!customerId) {
            container.innerHTML = `
                <div class="empty-goals-state">
                    <i class="fas fa-exclamation-circle"></i>
                    <p>无法获取客户ID</p>
                </div>
            `;
            return;
        }

        const response = await fetch(`/api/checkin-goal/by-customer?customerId=${customerId}`);
        if (!response.ok) {
            throw new Error('获取打卡目标失败');
        }

        const goals = await response.json();
        currentCheckinGoals = goals;

        renderCheckinGoalCards(goals);
        updateCheckinStatsFromGoals(goals);

    } catch (error) {
        console.error('加载打卡目标失败:', error);
        container.innerHTML = `
            <div class="empty-goals-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>加载失败: ${error.message}</p>
                <button class="btn btn-outline-primary btn-sm mt-2" onclick="loadCheckinGoals()">
                    <i class="fas fa-redo me-1"></i>重试
                </button>
            </div>
        `;
    }
}

// 渲染打卡目标卡片
function renderCheckinGoalCards(goals) {
    const container = document.getElementById('checkin-goals-cards');
    if (!container) return;

    if (!goals || goals.length === 0) {
        container.innerHTML = `
            <div class="empty-goals-state">
                <i class="fas fa-bullseye"></i>
                <p>暂无打卡目标</p>
                <p class="text-muted" style="font-size: 0.85rem;">点击上方"新增目标"或选择推荐模板创建</p>
            </div>
        `;
        return;
    }

    const cardsHtml = goals.map(goal => {
        const typeName = goal.Checkin_Type_Name || '未知类型';
        const unitName = goal.Unit_Name || '';
        const intervalName = goal.Interval_Name || '';
        const quantity = goal.Quantity || 0;
        const icon = getGoalIcon(goal.Checkin_Type_ID);
        const iconColor = getGoalIconColor(goal.Checkin_Type_ID);

        return `
            <div class="checkin-goal-card" data-goal-id="${goal.ID}">
                <div class="goal-card-header">
                    <div class="goal-card-title">
                        <div class="goal-icon" style="background: ${iconColor}20;">
                            <i class="${icon}" style="color: ${iconColor};"></i>
                        </div>
                        <span class="goal-name">${typeName}</span>
                    </div>
                    <span class="goal-status-badge active">进行中</span>
                </div>
                <div class="goal-card-details">
                    目标：${goal.comparison_operator || '>='} ${quantity} ${unitName} / ${intervalName}
                </div>
                <div class="goal-card-actions">
                    <button class="goal-action-btn view" onclick="viewGoalDetail(${goal.ID})">
                        <i class="fas fa-eye me-1"></i>查看详情
                    </button>
                    <button class="goal-action-btn edit" onclick="editCheckinGoal(${goal.ID})">
                        <i class="fas fa-edit me-1"></i>编辑目标
                    </button>
                    <button class="goal-action-btn delete" onclick="deleteCheckinGoal(${goal.ID})">
                        <i class="fas fa-trash me-1"></i>删除
                    </button>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = cardsHtml;
}

// 获取目标类型图标
function getGoalIcon(typeId) {
    const iconMap = {
        1: 'fas fa-walking',      // 走路
        2: 'fas fa-running',      // 跑步
        3: 'fas fa-fire',         // 卡路里控制
        4: 'fas fa-utensils',     // 饮食
        5: 'fas fa-apple-alt',    // 蔬果摄入
        8: 'fas fa-child',        // 跳绳
        18: 'fas fa-shoe-prints'  // 快走
    };
    return iconMap[typeId] || 'fas fa-bullseye';
}

// 获取目标类型颜色
function getGoalIconColor(typeId) {
    const colorMap = {
        1: '#d97706',   // 走路 - 橙色
        2: '#dc2626',   // 跑步 - 红色
        3: '#f59e0b',   // 卡路里 - 黄色
        4: '#10b981',   // 饮食 - 绿色
        5: '#22c55e',   // 蔬果 - 浅绿
        8: '#8b5cf6',   // 跳绳 - 紫色
        18: '#0ea5e9'   // 快走 - 蓝色
    };
    return colorMap[typeId] || '#6366f1';
}

// 查看目标详情
async function viewGoalDetail(goalId) {
    const goal = currentCheckinGoals.find(g => g.ID === goalId);
    if (!goal) {
        showToast('目标不存在', 'error');
        return;
    }

    const typeName = goal.Checkin_Type_Name || '未知类型';
    const unitName = goal.Unit_Name || '';
    const intervalName = goal.Interval_Name || '';
    const quantity = goal.Quantity || 0;
    const icon = getGoalIcon(goal.Checkin_Type_ID);
    const iconColor = getGoalIconColor(goal.Checkin_Type_ID);

    // 确定值字段的显示名称（运动显示热量，饮食显示卡路里）
    // 运动类型: 走路(1), 跑步(2), 跳绳(8), 快走(18)
    // 饮食类型: 饮食(4), 蔬果摄入(5)
    const isExercise = [1, 2, 3, 8, 18].includes(goal.Checkin_Type_ID);
    const valueLabel = isExercise ? '热量(千卡)' : '卡路里';

    const detailContent = document.getElementById('goalDetailContent');
    detailContent.innerHTML = `
        <div class="goal-detail-info">
            <div class="text-center mb-4">
                <div style="width: 60px; height: 60px; border-radius: 12px; background: ${iconColor}20; 
                     display: inline-flex; align-items: center; justify-content: center; margin-bottom: 10px;">
                    <i class="${icon}" style="font-size: 1.8rem; color: ${iconColor};"></i>
                </div>
                <h5>${typeName}</h5>
            </div>
            
            <div class="row mb-3">
                <div class="col-md-6">
                    <div class="detail-row">
                        <span class="detail-label">目标数量：</span>
                        <span class="detail-value">${goal.comparison_operator || '>='} ${quantity} ${unitName}</span>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="detail-row">
                        <span class="detail-label">执行频率：</span>
                        <span class="detail-value">${intervalName}</span>
                    </div>
                </div>
            </div>
            
            <div class="row mb-3">
                <div class="col-md-6">
                    <div class="detail-row">
                        <span class="detail-label">目标ID：</span>
                        <span class="detail-value">${goal.ID}</span>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="detail-row">
                        <span class="detail-label">客户ID：</span>
                        <span class="detail-value">${goal.Customer_ID}</span>
                    </div>
                </div>
            </div>
            
            <hr>
            
            <h6><i class="fas fa-history me-2"></i>打卡记录</h6>
            <div id="checkin-records-container">
                <div class="text-center text-muted py-3">
                    <i class="fas fa-spinner fa-spin me-2"></i>正在加载打卡记录...
                </div>
            </div>
        </div>
    `;

    // 设置编辑按钮事件
    document.getElementById('editGoalBtn').onclick = function () {
        const detailModal = bootstrap.Modal.getInstance(document.getElementById('goalDetailModal'));
        if (detailModal) detailModal.hide();
        editCheckinGoal(goalId);
    };

    // 显示弹窗
    const modal = new bootstrap.Modal(document.getElementById('goalDetailModal'));
    modal.show();

    // 异步加载打卡记录
    loadCheckinRecordsForGoal(goal);
}

// 加载指定目标的打卡记录
async function loadCheckinRecordsForGoal(goal) {
    const container = document.getElementById('checkin-records-container');
    if (!container) return;

    try {
        // 获取客户ID
        let customerId = window.currentCustomerId ||
            (window.currentCustomer && window.currentCustomer.ID) ||
            new URLSearchParams(window.location.search).get('customerId') ||
            goal.Customer_ID;

        if (!customerId) {
            const customerIdEl = document.getElementById('customer-id-hidden') ||
                document.querySelector('[data-customer-id]');
            if (customerIdEl) {
                customerId = customerIdEl.value || customerIdEl.dataset.customerId;
            }
        }

        if (!customerId) {
            container.innerHTML = `
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    无法获取客户ID,无法加载打卡记录
                </div>
            `;
            return;
        }

        console.log('加载打卡记录,客户ID:', customerId, ', 目标类型ID:', goal.Checkin_Type_ID, ', 目标类别:', goal.Category);

        // 根据目标类型选择不同的 API
        const isDiet = goal.Category === 'diet';
        let records = [];

        if (isDiet) {
            // 饮食类型：查询饮食记录(已重构为customerId)
            const response = await fetch(`/api/diet-records/query?customerId=${encodeURIComponent(customerId)}`);
            if (!response.ok) {
                throw new Error('获取饮食记录失败');
            }
            const data = await response.json();
            // 饮食记录格式转换，适配渲染函数
            records = (data.records || []).map(r => ({
                id: r.id,
                Completion_Time: r.record_time,
                calories: r.calories,
                description: r.description,
                meal_type_name: r.meal_type_name
            }));
            console.log('获取到的饮食记录:', records);
        } else {
            // 运动类型:查询打卡记录(已重构为customerId)
            const response = await fetch(`/api/checkin-records/query?customerId=${encodeURIComponent(customerId)}`);
            if (!response.ok) {
                throw new Error('获取打卡记录失败');
            }
            const allRecords = await response.json();
            console.log('获取到的所有打卡记录:', allRecords);

            // 按目标的打卡类型ID过滤记录
            records = allRecords.filter(record =>
                record.checkinTypeId === goal.Checkin_Type_ID ||
                record.Checkin_Type_ID === goal.Checkin_Type_ID
            );
            console.log(`过滤后的记录（类型ID=${goal.Checkin_Type_ID}）:`, records);
        }

        // 渲染记录表格
        renderCheckinRecordsTable(container, records, goal);

    } catch (error) {
        console.error('加载打卡记录失败:', error);
        container.innerHTML = `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-circle me-2"></i>
                加载打卡记录失败: ${error.message}
            </div>
        `;
    }
}

// 渲染打卡记录表格
function renderCheckinRecordsTable(container, records, goal) {
    if (!records || records.length === 0) {
        container.innerHTML = `
            <div class="alert alert-info">
                <i class="fas fa-info-circle me-2"></i>
                暂无打卡记录，客户可通过移动端进行打卡操作
            </div>
        `;
        return;
    }

    // 判断是否为运动类型（根据数据库的 category 字段判断）
    // category = 'exercise' 表示运动类型，显示数量（如公里、步数等）
    // category = 'diet' 表示饮食类型，显示卡路里
    const isDiet = goal.Category === 'diet';

    // 按时间倒序排列
    records.sort((a, b) => {
        const timeA = new Date(a.completionTime || a.Completion_Time);
        const timeB = new Date(b.completionTime || b.Completion_Time);
        return timeB - timeA;
    });

    let tableHtml;
    if (isDiet) {
        // 饮食类型：显示餐食类型、描述、卡路里
        tableHtml = `
            <div class="table-responsive" style="max-height: 300px; overflow-y: auto;">
                <table class="table table-sm table-hover" style="table-layout: fixed;">
                    <thead style="position: sticky; top: 0; background: white; z-index: 1;">
                        <tr>
                            <th style="width: 12%; text-align: center;">序号</th>
                            <th style="width: 18%; text-align: center;">餐食</th>
                            <th style="width: 45%; text-align: center;">记录时间</th>
                            <th style="width: 25%; text-align: center;">卡路里</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${records.map((record, index) => {
            const time = record.Completion_Time || record.record_time;
            const formattedTime = time ? formatDateTime(time) : '-';
            const mealType = record.meal_type_name || '未知';
            const calories = record.calories || 0;

            return `
                                <tr>
                                    <td style="text-align: center;">${index + 1}</td>
                                    <td style="text-align: center;"><span class="badge bg-primary">${mealType}</span></td>
                                    <td style="text-align: center;">${formattedTime}</td>
                                    <td style="text-align: center;">${calories} 卡</td>
                                </tr>
                            `;
        }).join('')}
                    </tbody>
                </table>
            </div>
            <div class="text-muted" style="font-size: 0.85rem; margin-top: 8px;">
                共 ${records.length} 条饮食记录
            </div>
        `;
    } else {
        // 运动类型：显示数量和单位
        tableHtml = `
            <div class="table-responsive" style="max-height: 300px; overflow-y: auto;">
                <table class="table table-sm table-hover" style="table-layout: fixed;">
                    <thead style="position: sticky; top: 0; background: white; z-index: 1;">
                        <tr>
                            <th style="width: 15%; text-align: center;">序号</th>
                            <th style="width: 50%; text-align: center;">打卡时间</th>
                            <th style="width: 35%; text-align: center;">数量</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${records.map((record, index) => {
            const time = record.completionTime || record.Completion_Time;
            const formattedTime = time ? formatDateTime(time) : '-';
            const qty = record.quantity || record.Quantity || '-';
            const unitName = record.unit?.name || record.Unit_Name || '';

            return `
                                <tr>
                                    <td style="text-align: center;">${index + 1}</td>
                                    <td style="text-align: center;">${formattedTime}</td>
                                    <td style="text-align: center;">${qty} ${unitName}</td>
                                </tr>
                            `;
        }).join('')}
                    </tbody>
                </table>
            </div>
            <div class="text-muted" style="font-size: 0.85rem; margin-top: 8px;">
                共 ${records.length} 条打卡记录
            </div>
        `;
    }

    container.innerHTML = tableHtml;
}

// 格式化日期时间
function formatDateTime(dateStr) {
    if (!dateStr) return '-';
    try {
        const date = new Date(dateStr);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}`;
    } catch (e) {
        return dateStr;
    }
}

// 编辑打卡目标
function editCheckinGoal(goalId) {
    const goal = currentCheckinGoals.find(g => g.ID === goalId);
    if (!goal) {
        alert('目标不存在');
        return;
    }

    // 填充表单
    document.getElementById('edit-goal-id').value = goal.ID;

    // 填充类型选项
    const typeSelect = document.getElementById('edit-goal-type');
    typeSelect.innerHTML = `<option value="${goal.Checkin_Type_ID}">${goal.Checkin_Type_Name || '未知类型'}</option>`;

    // 填充其他字段
    document.getElementById('edit-goal-quantity').value = goal.Quantity || '';

    // 填充单位选项
    const unitSelect = document.getElementById('edit-goal-unit');
    unitSelect.innerHTML = `
        <option value="2" ${goal.Unit_ID == 2 ? 'selected' : ''}>步数</option>
        <option value="3" ${goal.Unit_ID == 3 ? 'selected' : ''}>千卡</option>
        <option value="4" ${goal.Unit_ID == 4 ? 'selected' : ''}>公里</option>
        <option value="5" ${goal.Unit_ID == 5 ? 'selected' : ''}>卡路里</option>
        <option value="6" ${goal.Unit_ID == 6 ? 'selected' : ''}>杯</option>
        <option value="7" ${goal.Unit_ID == 7 ? 'selected' : ''}>份</option>
        <option value="8" ${goal.Unit_ID == 8 ? 'selected' : ''}>分钟</option>
    `;

    // 填充频率选项
    const intervalSelect = document.getElementById('edit-goal-interval');
    intervalSelect.innerHTML = `
        <option value="1" ${goal.Interval_ID == 1 ? 'selected' : ''}>每天</option>
        <option value="2" ${goal.Interval_ID == 2 ? 'selected' : ''}>每周</option>
    `;

    // 填充比较符
    document.getElementById('edit-goal-operator').value = goal.comparison_operator || '>=';

    // 显示编辑弹窗
    const modal = new bootstrap.Modal(document.getElementById('editGoalModal'));
    modal.show();
}

// 更新打卡目标
async function updateCheckinGoal() {
    const goalId = document.getElementById('edit-goal-id').value;
    if (!goalId) {
        alert('目标ID无效');
        return;
    }

    // 从当前目标列表中获取原目标数据
    const originalGoal = currentCheckinGoals.find(g => g.ID == goalId);
    if (!originalGoal) {
        alert('无法找到原目标数据');
        return;
    }

    // 从多个来源获取手机号
    let phone = window.currentCustomer?.phone ||
        window.currentCustomer?.Phone ||
        document.getElementById('customer-phone')?.textContent?.trim() ||
        document.getElementById('contact-customer-phone')?.textContent?.trim() ||
        originalGoal.phone;

    // 排除无效值
    if (phone === '未知' || phone === '未知号码' || phone === '-' || phone === '' || phone === '加载中...') {
        phone = null;
    }

    if (!phone) {
        alert('无法获取客户手机号');
        return;
    }

    // 获取客户ID
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = urlParams.get('customerId') ||
        originalGoal.Customer_ID?.toString() ||
        window.currentCustomerId?.toString();

    if (!customerId) {
        alert('无法获取客户ID');
        return;
    }

    const updateData = {
        phone: phone,
        customerId: customerId.toString(),
        checkinTypeId: parseInt(document.getElementById('edit-goal-type').value) || originalGoal.Checkin_Type_ID,
        quantity: parseFloat(document.getElementById('edit-goal-quantity').value) || 0,
        unitId: parseInt(document.getElementById('edit-goal-unit').value),
        intervalId: parseInt(document.getElementById('edit-goal-interval').value),
        comparisonOperator: document.getElementById('edit-goal-operator').value || '>='
    };

    console.log('更新打卡目标数据:', updateData);

    try {
        const response = await fetch(`/api/checkin-goal/${goalId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updateData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || '更新失败');
        }

        // 关闭弹窗
        const modalEl = document.getElementById('editGoalModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) {
            modal.hide();
        } else if (modalEl) {
            modalEl.classList.remove('show');
            modalEl.style.display = 'none';
            document.body.classList.remove('modal-open');
            const backdrop = document.querySelector('.modal-backdrop');
            if (backdrop) backdrop.remove();
        }

        // 刷新列表
        loadCheckinGoals();

        showToast('打卡目标更新成功！', 'success');
    } catch (error) {
        console.error('更新打卡目标失败:', error);
        showToast('更新失败: ' + error.message, 'error');
    }
}

// 删除打卡目标
async function deleteCheckinGoal(goalId) {
    // 使用确认对话框
    const confirmed = await showConfirm('确定要删除这个打卡目标吗？此操作不可恢复。');

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`/api/checkin-goal/${goalId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || '删除失败');
        }

        // 刷新列表
        loadCheckinGoals();

        showToast('打卡目标已删除', 'success');
    } catch (error) {
        console.error('删除打卡目标失败:', error);
        showToast('删除失败: ' + error.message, 'error');
    }
}

// 从目标数据更新统计（调用真实API获取数据）
async function updateCheckinStatsFromGoals(goals) {
    const totalEl = document.getElementById('total-checkins');
    const rateEl = document.getElementById('checkin-rate');
    const streakEl = document.getElementById('streak-days');

    // 先显示加载中
    if (totalEl) totalEl.textContent = '...';
    if (rateEl) rateEl.textContent = '...';
    if (streakEl) streakEl.textContent = '...';

    try {
        // 获取客户ID
        let customerId = window.currentCustomerId ||
            window.currentCustomer?.id ||
            window.currentCustomer?.ID ||
            document.getElementById('customer-id-hidden')?.value;

        if (!customerId) {
            if (totalEl) totalEl.textContent = '0';
            if (rateEl) rateEl.textContent = '0%';
            if (streakEl) streakEl.textContent = '0';
            return;
        }

        // 调用API获取打卡记录
        const response = await fetch(`/api/checkin-records/query?customerId=${encodeURIComponent(customerId)}`);
        if (!response.ok) {
            throw new Error('获取打卡记录失败');
        }

        const records = await response.json();

        // 1. 总打卡次数
        const totalCheckins = records.length;

        // 2. 计算完成率（基于目标数量和打卡记录）
        let completionRate = 0;
        if (goals.length > 0 && totalCheckins > 0) {
            // 简单计算：每个目标的打卡次数 / 期望次数
            // 假设每个目标每天打卡一次，计算过去30天的完成率
            const expectedCheckins = goals.length * 30; // 30天内的期望打卡次数
            completionRate = Math.min(100, Math.round((totalCheckins / expectedCheckins) * 100));
        }

        // 3. 计算连续打卡天数
        const streakDays = calculateStreakDays(records);

        // 更新显示
        if (totalEl) totalEl.textContent = totalCheckins;
        if (rateEl) rateEl.textContent = completionRate + '%';
        if (streakEl) streakEl.textContent = streakDays;

    } catch (error) {
        console.error('更新打卡统计失败:', error);
        if (totalEl) totalEl.textContent = '0';
        if (rateEl) rateEl.textContent = '0%';
        if (streakEl) streakEl.textContent = '0';
    }
}

// 计算连续打卡天数
function calculateStreakDays(records) {
    if (!records || records.length === 0) return 0;

    // 获取所有打卡日期（去重）
    const checkinDates = new Set();
    records.forEach(record => {
        const time = record.completionTime || record.Completion_Time;
        if (time) {
            const date = new Date(time);
            const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            checkinDates.add(dateStr);
        }
    });

    if (checkinDates.size === 0) return 0;

    // 转换为数组并排序（倒序）
    const sortedDates = Array.from(checkinDates).sort().reverse();

    // 从最近的日期开始计算连续天数
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let checkDate = new Date(today);

    for (let i = 0; i < 365; i++) { // 最多检查365天
        const dateStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;

        if (checkinDates.has(dateStr)) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1); // 检查前一天
        } else if (i === 0) {
            // 今天没打卡，从昨天开始检查
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            // 连续中断
            break;
        }
    }

    return streak;
}

// 页面加载时初始化打卡目标
document.addEventListener('DOMContentLoaded', function () {
    // 延迟加载，等待客户数据
    // 尝试多次检查数据是否就绪
    let retryCount = 0;
    const maxRetries = 10;

    function tryLoadGoals() {
        retryCount++;
        const phone = window.currentCustomer?.phone ||
            window.currentCustomer?.Phone ||
            document.getElementById('customer-phone')?.textContent?.trim() ||
            document.getElementById('contact-customer-phone')?.textContent?.trim();

        // 排除无效值
        const isValidPhone = phone && phone !== '未知' && phone !== '未知号码' && phone !== '-' && phone !== '' && phone !== '加载中...';

        if (isValidPhone) {
            console.log('tryLoadGoals - 找到有效手机号:', phone, ', 开始加载打卡目标');
            loadCheckinGoals();
        } else if (retryCount < maxRetries) {
            console.log(`tryLoadGoals - 第${retryCount}次尝试，未找到有效手机号，1秒后重试...`);
            setTimeout(tryLoadGoals, 1000);
        } else {
            console.log('tryLoadGoals - 达到最大重试次数，停止尝试');
        }
    }

    // 首次延迟1秒后开始尝试
    setTimeout(tryLoadGoals, 1000);
});

// 监听客户数据加载完成
if (typeof window.addEventListener === 'function') {
    window.addEventListener('customerDataLoaded', function () {
        console.log('customerDataLoaded 事件触发，加载打卡目标');
        loadCheckinGoals();
    });
}

// 保存客户关系函数
function saveRelation() {
    console.log('保存客户关系');

    const relationData = {
        relationType: document.getElementById('edit-relation-type').value,
        name: document.getElementById('relation-name').value,
        phone: document.getElementById('relation-phone').value,
        type: document.getElementById('relation-type').value
    };

    console.log('保存关系数据:', relationData);

    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('relationModal'));
    modal.hide();

    alert('客户关系添加成功！');
}

// 保存健康信息函数
function saveHealthItem() {
    console.log('保存健康信息');

    const healthData = {
        name: document.getElementById('health-item-name').value,
        content: document.getElementById('edit-health-content').value,
        date: document.getElementById('health-item-date').value,
        notes: document.getElementById('health-item-notes').value
    };

    console.log('保存健康信息数据:', healthData);

    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('healthItemModal'));
    modal.hide();

    alert('健康信息添加成功！');
}

// 婚姻状况字符串转数值函数
function convertMaritalStatusToNumber(maritalStatusText) {
    const maritalStatusMap = {
        '未婚': 1,
        '已婚': 2,
        '离异': 3,
        '丧偶': 4
    };
    return maritalStatusMap[maritalStatusText] || 0; // 默认为0（未知）
}

// 医保类型数值转字符串函数
function getInsuranceTypeName(insuranceTypeNumber) {
    const insuranceTypeMap = {
        1: '城镇职工基本医疗保险',
        2: '城镇居民基本医疗保险',
        3: '新型农村合作医疗',
        4: '商业医疗保险',
        5: '其他'
    };
    return insuranceTypeMap[insuranceTypeNumber] || '未知';
}

// 保存基本信息函数
function saveBasicInfo() {
    console.log('saveBasicInfo被调用');

    try {
        // 获取当前客户ID
        const urlParams = new URLSearchParams(window.location.search);
        const customerId = parseInt(urlParams.get('customerId'));

        if (!customerId) {
            alert('无法获取客户ID');
            return;
        }

        // 收集表单数据
        const formData = {
            id: customerId, // 使用主键ID
            name: document.getElementById('edit-name').value.trim(),
            gender: document.getElementById('edit-gender').value,
            birthday: document.getElementById('edit-birthday').value,
            customerId: document.getElementById('edit-idcard').value.trim(), // 身份证号作为客户编号
            phone: document.getElementById('edit-phone').value.trim(),
            email: document.getElementById('edit-email').value.trim() === '-' ? null : (document.getElementById('edit-email').value.trim() || null),
            height: parseFloat(document.getElementById('edit-height').value) || null,
            weight: parseFloat(document.getElementById('edit-weight').value) || null,
            marital_status: document.getElementById('edit-marital').value,
            occupation: document.getElementById('edit-occupation').value.trim() || null,
            blood_type: document.getElementById('edit-bloodtype').value || null,
            insurance_type: parseInt(document.getElementById('edit-insurance').value) || null,
            emergency_contact: document.getElementById('edit-emergency-contact').value.trim() || null,
            emergency_phone: document.getElementById('edit-emergency-phone').value.trim() || null,
            address: document.getElementById('edit-address').value.trim() || null
        };

        console.log('表单数据:', formData);

        // 基本验证
        if (!formData.name) {
            alert('姓名不能为空');
            return;
        }

        if (!formData.customerId) {
            alert('身份证号不能为空');
            return;
        }

        // 显示加载状态
        const saveButton = document.querySelector('#basicInfoModal .btn-primary');
        const originalText = saveButton.textContent;
        saveButton.textContent = '保存中...';
        saveButton.disabled = true;

        // 发送API请求
        fetch('/api/customers/update', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        })
            .then(response => {
                console.log('API响应状态:', response.status);
                return response.json().then(data => {
                    if (!response.ok) {
                        throw new Error(data.message || `HTTP ${response.status}: 更新失败`);
                    }
                    return data;
                });
            })
            .then(result => {
                console.log('更新成功:', result);

                // 更新页面显示的信息
                document.getElementById('customer-name').textContent = formData.name;
                document.getElementById('customer-gender').textContent = formData.gender;
                document.getElementById('customer-birthday').textContent = formData.birthday;
                document.getElementById('customer-idcard').textContent = formData.customerId;
                document.getElementById('customer-phone').textContent = formData.phone || '-';
                document.getElementById('customer-email').textContent = formData.email || '-';
                document.getElementById('customer-height').textContent = formData.height ? `${formData.height}cm` : '-';
                document.getElementById('customer-weight').textContent = formData.weight ? `${formData.weight}kg` : '-';
                document.getElementById('customer-marital').textContent = formData.marital_status;
                document.getElementById('customer-occupation').textContent = formData.occupation || '-';
                document.getElementById('customer-blood-type').textContent = formData.blood_type || '-';
                document.getElementById('customer-insurance-type').textContent = formData.insurance_type ? getInsuranceTypeName(formData.insurance_type) : '-';
                document.getElementById('customer-emergency-contact').textContent = formData.emergency_contact || '-';
                document.getElementById('customer-emergency-phone').textContent = formData.emergency_phone || '-';
                document.getElementById('customer-address').textContent = formData.address || '-';

                // 更新localStorage，通知其他页面客户信息已更新
                const customerUpdateEvent = {
                    type: 'customer_updated',
                    customerId: formData.id,
                    customerName: formData.name,
                    timestamp: new Date().toISOString(),
                    updatedFields: Object.keys(formData).filter(key => key !== 'id')
                };

                // 存储到localStorage
                localStorage.setItem('customer_update_event', JSON.stringify(customerUpdateEvent));

                // 触发storage事件（用于同域下的其他页面监听）
                window.dispatchEvent(new StorageEvent('storage', {
                    key: 'customer_update_event',
                    newValue: JSON.stringify(customerUpdateEvent),
                    oldValue: null,
                    storageArea: localStorage
                }));

                console.log('客户信息更新事件已发送到localStorage:', customerUpdateEvent);

                // 更新页面标题
                const pageTitle = document.querySelector('.customer-title h3');
                if (pageTitle) {
                    pageTitle.innerHTML = `<i class="fas fa-user me-2"></i>客户档案 - ${formData.name}`;
                }

                // 关闭模态框
                const modal = bootstrap.Modal.getInstance(document.getElementById('basicInfoModal'));
                if (modal) {
                    modal.hide();
                }

                // 显示成功消息
                if (typeof showMessage === 'function') {
                    showMessage('客户信息更新成功', 'success');
                } else {
                    alert('客户信息更新成功');
                }

                console.log('页面信息更新完成');
            })
            .catch(error => {
                console.error('更新失败:', error);
                alert(`更新失败: ${error.message}`);
            })
            .finally(() => {
                // 恢复按钮状态
                saveButton.textContent = originalText;
                saveButton.disabled = false;
            });

    } catch (error) {
        console.error('保存时出错:', error);
        alert(`保存时出错: ${error.message}`);
    }
}

// 客户搜索功能
function setupCustomerSearch() {
    const searchInput = document.getElementById('customer-search-input');
    const searchResults = document.getElementById('customer-search-results');

    if (!searchInput) return;

    searchInput.addEventListener('input', function () {
        const query = this.value.trim();
        if (query.length < 2) {
            searchResults.style.display = 'none';
            return;
        }

        // 模拟搜索结果
        const mockResults = [
            { id: 1, name: '张三', phone: '13800138001' },
            { id: 2, name: '李四', phone: '13800138002' },
            { id: 3, name: '王五', phone: '13800138003' }
        ];

        const filteredResults = mockResults.filter(customer =>
            customer.name.includes(query) || customer.phone.includes(query)
        );

        displaySearchResults(filteredResults);
    });
}

// 显示搜索结果
function displaySearchResults(results) {
    const searchResults = document.getElementById('customer-search-results');

    if (results.length === 0) {
        searchResults.innerHTML = '<div class="no-results">未找到匹配的客户</div>';
        searchResults.style.display = 'block';
        return;
    }

    const resultsHtml = results.map(customer => `
        <div class="search-result-item" onclick="selectCustomer(${customer.id}, '${customer.name}', '${customer.phone}')">
            <div class="customer-name">${customer.name}</div>
            <div class="customer-phone text-muted">${customer.phone}</div>
        </div>
    `).join('');

    searchResults.innerHTML = resultsHtml;
    searchResults.style.display = 'block';
}

// 选择客户
function selectCustomer(id, name, phone) {
    const selectedInfo = document.getElementById('selected-customer-info');
    const selectedName = document.getElementById('selected-customer-name');
    const selectedPhone = document.getElementById('selected-customer-phone');
    const searchResults = document.getElementById('customer-search-results');

    selectedName.textContent = name;
    selectedPhone.textContent = phone;
    selectedInfo.style.display = 'block';
    searchResults.style.display = 'none';

    console.log('选择客户:', { id, name, phone });
}

// 生成AI话术（模态框版本）
function generateAIScriptModal() {
    console.log('生成AI话术（模态框版本）');

    const formData = {
        followupType: document.getElementById('ai-script-followup-type').value,
        tone: document.getElementById('ai-script-tone').value,
        length: document.getElementById('ai-script-length').value,
        focus: document.getElementById('ai-script-focus').value,
        requirements: document.getElementById('ai-script-requirements').value
    };

    console.log('AI话术生成参数:', formData);

    // 模拟AI生成的话术
    const mockScript = `您好，我是健康管理师。根据您的体检报告，我想和您聊聊健康管理的事情。

您的${formData.followupType}结果显示需要特别关注一些指标。建议您：

1. 定期复查相关指标
2. 保持良好的生活习惯
3. 适当调整饮食结构
4. 坚持适量运动

如果您有任何疑问，随时可以联系我们。祝您身体健康！`;

    // 显示预览
    const contentDiv = document.getElementById('ai-script-content');

    if (contentDiv) {
        contentDiv.value = mockScript;
    }

    // 显示使用按钮
    document.getElementById('use-ai-script-btn').style.display = 'inline-block';
}


// 保存自定义话术
function saveCustomScript() {
    console.log('保存自定义话术');

    const scriptData = {
        title: document.getElementById('custom-script-title').value,
        content: document.getElementById('custom-script-content').value
    };

    if (!scriptData.title || !scriptData.content) {
        alert('请填写话术标题和内容');
        return;
    }

    console.log('保存话术数据:', scriptData);

    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('customScriptModal'));
    modal.hide();

    alert('自定义话术保存成功！');
}

// 确认转移
function confirmTransfer() {
    console.log('确认转移客户');

    const transferData = {
        reason: document.getElementById('transfer-reason').value,
        targetManager: document.getElementById('target-manager').value,
        notes: document.getElementById('transfer-notes').value
    };

    if (!transferData.reason || !transferData.targetManager) {
        alert('请填写转移原因和目标健康管理师');
        return;
    }

    console.log('转移数据:', transferData);

    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('transferModal'));
    modal.hide();

    alert('客户转移成功！');
}

// 导出所有函数到全局作用域
window.addCheckinGoal = addCheckinGoal;
window.saveCheckinGoal = saveCheckinGoal;
window.saveRelation = saveRelation;
window.saveHealthItem = saveHealthItem;
window.saveBasicInfo = saveBasicInfo;
window.generateAIScriptModal = generateAIScriptModal;
window.saveCustomScript = saveCustomScript;
window.confirmTransfer = confirmTransfer;
window.setupCustomerSearch = setupCustomerSearch;
window.selectCustomer = selectCustomer;

// 打卡目标管理函数导出
window.loadCheckinGoals = loadCheckinGoals;
window.renderCheckinGoalCards = renderCheckinGoalCards;
window.viewGoalDetail = viewGoalDetail;
window.editCheckinGoal = editCheckinGoal;
window.updateCheckinGoal = updateCheckinGoal;
window.deleteCheckinGoal = deleteCheckinGoal;

console.log('模态框函数已加载');
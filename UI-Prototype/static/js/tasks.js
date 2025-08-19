// 任务管理相关函数

// 依赖检查和初始化
function initTasksModule() {
    if (typeof sampleData === 'undefined') {
        console.error('sampleData未定义，任务模块无法工作');
        return false;
    }
    if (typeof taskTypes === 'undefined') {
        console.error('taskTypes未定义，任务模块无法工作');
        return false;
    }
    if (typeof taskTypeConfig === 'undefined') {
        console.error('taskTypeConfig未定义，任务模块无法工作');
        return false;
    }
    return true;
}

// 全局变量
let currentCustomer = null;
let selectedTaskType = '';
let filteredTasks = [];
let taskCurrentDate = typeof formatDate === 'function' ? formatDate(new Date()) : new Date().toISOString().split('T')[0];

// 加载任务分类（按时间顺序）
function loadTaskCategories() {
    // 检查依赖
    if (!initTasksModule()) {
        return;
    }
    
    const container = document.getElementById('task-categories');
    if (!container) {
        console.warn('任务分类容器不存在，ID: task-categories');
        return;
    }
    
    // 获取日期范围 - 调整排序：今天 → 明天 → 后天等未来几天 → 前几日（降序）
    const today = new Date();
    const dateRanges = [];
    
    // 今天
    dateRanges.push(formatDate(today));
    
    // 未来几天（明天、后天、大后天等）
    for (let i = 1; i <= 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        dateRanges.push(formatDate(date));
    }
    
    // 前几日（降序）- 昨天、前天、大前天...
    for (let i = 1; i <= 15; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        dateRanges.push(formatDate(date));
    }
    
    let html = '';
    let hasSelectedDefault = false;
    
    dateRanges.forEach(date => {
        const stats = calculateTaskStats(date);
        const dateObj = new Date(date);
        const isToday = date === formatDate(new Date());
        const isTomorrow = date === formatDate(addDays(new Date(), 1));
        const isYesterday = date === formatDate(addDays(new Date(), -1));
        const dayAfterTomorrow = date === formatDate(addDays(new Date(), 2));
        
        let displayDate;
        if (isToday) {
            displayDate = '今天';
        } else if (isTomorrow) {
            displayDate = '明天';
        } else if (dayAfterTomorrow) {
            displayDate = '后天';
        } else if (isYesterday) {
            displayDate = '昨天';
        } else {
            displayDate = formatDateShort(date);
        }
        
        // 获取该日期有任务的类型，并按优先级排序
        const tasksForDate = taskTypes.filter(taskType => {
            const taskStat = stats[taskType];
            return taskStat && taskStat.pending > 0; // 只显示有待处理任务的类型
        });
        
        if (tasksForDate.length > 0) {
            html += `<div class="date-group ${isToday ? 'date-today' : ''}">`;
            html += `<div class="date-header">${displayDate}</div>`;
            
            tasksForDate.forEach(taskType => {
                const taskStat = stats[taskType];
                const typeConfig = taskTypeConfig[taskType];
                
                // 如果还没有选中默认项，则选中第一个任务类型
                let isActive = '';
                if (!hasSelectedDefault && !selectedTaskType) {
                    selectedTaskType = taskType;
                    taskCurrentDate = date;
                    // 更新日期显示 - 检查元素是否存在
                    const currentDateDisplay = document.getElementById('current-date-display');
                    if (currentDateDisplay) {
                        currentDateDisplay.textContent = formatDateChinese(date);
                    }
                    isActive = 'active';
                    hasSelectedDefault = true;
                } else if (selectedTaskType === taskType && taskCurrentDate === date) {
                    isActive = 'active';
                }
                
                html += `
                    <div class="task-category-item ${isActive}" onclick="selectTaskCategory('${taskType}', '${date}')" style="border-left: 4px solid ${typeConfig.color};">
                        <div class="category-header">
                            <div class="category-icon" style="color: ${typeConfig.color};">
                                <i class="${typeConfig.icon}"></i>
                            </div>
                            <div class="category-content">
                                <h6 class="category-title">${taskType}</h6>
                                <div class="category-stats">
                                    <span class="task-progress">${taskStat.completed}/${taskStat.total}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            html += '</div>';
        }
    });
    
    if (html === '') {
        html = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <p>暂无待处理任务</p>
            </div>
        `;
    }
    
    container.innerHTML = html;
    
    // 如果设置了默认选中项，触发筛选
    if (hasSelectedDefault && selectedTaskType) {
        filterTasks();
    }
}

// 选择任务分类
function selectTaskCategory(taskType, date) {
    if (selectedTaskType === taskType && taskCurrentDate === date) {
        selectedTaskType = '';
    } else {
        selectedTaskType = taskType;
        if (date) {
            taskCurrentDate = date;
            // 更新日期显示 - 检查元素是否存在
            const currentDateDisplay = document.getElementById('current-date-display');
            if (currentDateDisplay) {
                currentDateDisplay.textContent = formatDateChinese(date);
            }
        }
    }
    
    loadTaskCategories();
    filterTasks();
}

// 计算任务统计
function calculateTaskStats(date) {
    // 检查依赖
    if (!initTasksModule()) {
        return {};
    }
    
    const dayTasks = sampleData.followUpTasks.filter(task => task.taskDate === date);
    const stats = {};
    
    taskTypes.forEach(taskType => {
        const typeTasks = dayTasks.filter(task => task.taskType === taskType);
        stats[taskType] = {
            total: typeTasks.length,
            completed: typeTasks.filter(task => task.status === 'completed').length,
            pending: typeTasks.filter(task => task.status === 'pending').length,
            failed: typeTasks.filter(task => task.status === 'failed').length
        };
    });
    
    return stats;
}

// 按日期筛选任务
function filterTasksByDate() {
    // 这个函数已经被filterTasksByDateRange替代，保留为兼容性
    console.warn('filterTasksByDate已废弃，请使用filterTasksByDateRange');
    filterTasksByDateRange();
}

// 按日期范围筛选任务
function filterTasksByDateRange() {
    // 重置选中的任务类型
    selectedTaskType = '';
    
    // 重新加载任务分类和任务列表
    loadTaskCategories();
    filterTasks();
}

// 筛选任务
function filterTasks() {
    // 检查依赖
    if (!initTasksModule()) {
        return;
    }
    
    const statusFilterEl = document.getElementById('status-filter');
    const typeFilterEl = document.getElementById('type-filter');
    
    const statusFilter = statusFilterEl ? statusFilterEl.value : '';
    const typeFilter = typeFilterEl ? typeFilterEl.value : '';
    
    // 获取日期范围
    const startDate = document.getElementById('start-date')?.value;
    const endDate = document.getElementById('end-date')?.value;
    
    filteredTasks = sampleData.followUpTasks.filter(task => {
        let dateMatch = true;
        
        // 如果有日期范围，使用日期范围筛选
        if (startDate && endDate) {
            const taskDate = new Date(task.taskDate);
            const start = new Date(startDate);
            const end = new Date(endDate);
            dateMatch = taskDate >= start && taskDate <= end;
        } else if (taskCurrentDate) {
            // 如果没有日期范围，使用单一日期
            dateMatch = task.taskDate === taskCurrentDate;
        }
        
        const statusMatch = !statusFilter || task.status === statusFilter;
        const typeMatch = !typeFilter || task.taskType === typeFilter;
        const categoryMatch = !selectedTaskType || task.taskType === selectedTaskType;
        
        return dateMatch && statusMatch && typeMatch && categoryMatch;
    });
    
    loadTasks();
}

// 加载任务列表
function loadTasks() {
    const container = document.getElementById('task-list');
    const countInfo = document.getElementById('task-count-info');
    
    if (!container) {
        console.warn('任务列表容器不存在，ID: task-list');
        return;
    }
    
    // 更新任务数量信息
    const totalTasks = filteredTasks.length;
    const completedTasks = filteredTasks.filter(task => task.status === 'completed').length;
    const pendingTasks = filteredTasks.filter(task => task.status === 'pending').length;
    
    if (countInfo) {
        countInfo.textContent = `共 ${totalTasks} 个任务，已完成 ${completedTasks} 个，待处理 ${pendingTasks} 个`;
    }
    
    if (filteredTasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-times"></i>
                <p>该日期暂无任务</p>
            </div>
        `;
        return;
    }
    
    // 生成表格样式的任务列表 - 删除重大阳性列
    const tableHtml = `
        <div class="table-responsive">
            <table class="table table-hover task-table">
                <thead>
                    <tr>
                        <th>客户姓名</th>
                        <th>手机号码</th>
                        <th>任务状态</th>
                        <th>预计下次拨打时间</th>
                        <th>上次拨打时间</th>
                        <th>通话时长</th>
                        <th>客服人员</th>
                        <th>上次接入状态</th>
                        <th>客户配合度</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
                    ${filteredTasks.map(task => {
                        const customer = sampleData.customers.find(c => c.id === task.customerId);
                        if (!customer) {
                            console.warn('客户不存在:', task.customerId);
                            return '';
                        }
                        const statusConfig = window.statusConfig && window.statusConfig[task.status] ? window.statusConfig[task.status] : { class: 'text-muted', icon: 'fas fa-question', text: '未知状态' };
                        
                        // 模拟一些数据
                        const nextCallTime = getNextCallTime(task);
                        const lastCallTime = getLastCallTime(task);
                        const callDuration = getCallDuration(task);
                        const lastCallStatus = getLastCallStatus(task);
                        
                        // 生成星级评分HTML
                        const cooperationStars = generateStarsHtml(customer.cooperationLevel || 3);
                        
                        return `
                            <tr class="task-row" onclick="openCustomerHealth(${customer.id}, 'tasks')">
                                <td><strong>${task.customerName}</strong></td>
                                <td>
                                    <span class="task-phone-display">
                                        ${task.customerPhone}
                                    </span>
                                </td>
                                <td>
                                    <span class="status-badge ${statusConfig.class}">
                                        <i class="${statusConfig.icon}"></i>
                                        ${statusConfig.text}
                                    </span>
                                </td>
                                <td>${nextCallTime}</td>
                                <td>${lastCallTime}</td>
                                <td>${callDuration}</td>
                                <td>${task.assignedTo}</td>
                                <td>
                                    <span class="call-status ${lastCallStatus.class}">
                                        ${lastCallStatus.text}
                                    </span>
                                </td>
                                <td>
                                    <div class="cooperation-level">
                                        ${cooperationStars}
                                    </div>
                                </td>
                                                    <td class="actions">
                        <button class="btn btn-primary btn-sm" onclick="openCustomerHealth(${task.customerId}, 'tasks')">
                            <i class="fas fa-user-md"></i> 健康管理
                        </button>
                    </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    container.innerHTML = tableHtml;
}

// 刷新任务
function refreshTasks() {
    const btn = event.target.closest('button');
    const originalHtml = btn.innerHTML;
    
    btn.innerHTML = '<div class="loading me-2"></div>刷新中...';
    btn.disabled = true;
    
    setTimeout(() => {
        filterTasks();
        loadTaskCategories();
        btn.innerHTML = originalHtml;
        btn.disabled = false;
        showSuccessMessage('任务列表已刷新');
    }, 800);
}

// 完成任务
function completeTask(taskId) {
    const task = sampleData.followUpTasks.find(t => t.id === taskId);
    if (task) {
        task.status = 'completed';
        filterTasks();
        loadTaskCategories();
        showSuccessMessage('任务已标记为完成');
    }
} 
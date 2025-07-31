// 任务管理相关函数

// ================================
// CallCenter API 功能 (新增)
// ================================

// CallCenter API 相关全局变量
let callCenterTaskCategories = {};
let callCenterCurrentTaskId = null;
let callCenterCurrentDateRange = {
    start: null,
    end: null
};
let useCallCenterAPI = false; // 数据源切换标志

/**
 * 登录 CallCenter
 */
async function loginCallCenter() {
    try {
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) {
            console.warn('CallCenter 未加载，使用样本数据');
            return false;
        }

        // 使用默认账号和验证码登录
        await callCenter.login('15155121779', '000000');
        return true;
    } catch (error) {
        console.error('CallCenter 登录失败:', error);
        return false;
    }
}

/**
 * 从 CallCenter API 加载任务组
 */
async function loadCallCenterTaskGroups() {
    try {
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) {
            console.warn('CallCenter 未加载，切换到样本数据');
            useCallCenterAPI = false;
            return null;
        }

        // 检查登录状态
        if (!callCenter.isLoggedIn()) {
            const loginSuccess = await loginCallCenter();
            if (!loginSuccess) {
                useCallCenterAPI = false;
                return null;
            }
        }

        // 获取任务列表
        const response = await callCenter.fetchTaskList();
        if (response && response.items && response.items.length > 0) {
            return response.items;
        }
        return null;
    } catch (error) {
        console.error('加载 CallCenter 任务组失败:', error);
        useCallCenterAPI = false;
        return null;
    }
}

/**
 * 从 CallCenter API 加载客户列表
 */
async function loadCallCenterCustomers(taskGroupId) {
    try {
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) {
            return null;
        }

        const response = await callCenter.fetchCustomerList(taskGroupId);
        if (response && response.items && response.items.length > 0) {
            return response.items;
        }
        return null;
    } catch (error) {
        console.error('加载 CallCenter 客户列表失败:', error);
        return null;
    }
}

/**
 * 处理 CallCenter 任务分类
 */
function processCallCenterTaskCategories(tasks) {
    callCenterTaskCategories = {};

    const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;

    // 使用CallCenter类的转换方法
    const transformedTasks = callCenter ? callCenter.transformTaskGroupsToUI(tasks) : tasks;

    transformedTasks.forEach(task => {
        const taskId = task.id;
        callCenterTaskCategories[taskId] = {
            id: taskId,
            name: task.name,
            startDateTime: task.startDateTime,
            endDateTime: task.endDateTime,
            totalCount: task.totalCount,
            completedCount: task.completedCount,
            projectName: task.project?.name || '未知项目'
        };
    });
}

/**
 * 渲染 CallCenter 任务分类 - 改为按日期分组显示，保持原有UI风格
 */
function renderCallCenterTaskCategories() {
    const container = document.getElementById('task-categories');
    if (!container) return;

    if (Object.keys(callCenterTaskCategories).length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>暂无任务组</p></div>';
        return;
    }

    // 按日期分组任务
    const tasksByDate = {};
    Object.values(callCenterTaskCategories).forEach(task => {
        const startDate = new Date(task.startDateTime);
        const dateKey = formatDate(startDate);

        if (!tasksByDate[dateKey]) {
            tasksByDate[dateKey] = [];
        }
        tasksByDate[dateKey].push(task);
    });

    // 生成按日期分组的HTML，保持原有样式
    let html = '';
    let hasSelectedDefault = false;

    // 按日期排序
    const sortedDates = Object.keys(tasksByDate).sort((a, b) => new Date(b) - new Date(a));

    sortedDates.forEach(date => {
        const tasks = tasksByDate[date];
        const dateObj = new Date(date);
        const isToday = date === formatDate(new Date());
        const isTomorrow = date === formatDate(addDays(new Date(), 1));
        const isYesterday = date === formatDate(addDays(new Date(), -1));

        let displayDate;
        if (isToday) {
            displayDate = '今天';
        } else if (isTomorrow) {
            displayDate = '明天';
        } else if (isYesterday) {
            displayDate = '昨天';
        } else {
            displayDate = formatDateShort(date);
        }

        html += `<div class="date-group ${isToday ? 'date-today' : ''}">`;
        html += `<div class="date-header">${displayDate}</div>`;

        tasks.forEach(task => {
            const completionPercentage = task.totalCount > 0 ? Math.round((task.completedCount / task.totalCount) * 100) : 0;
            const isActive = callCenterCurrentTaskId === task.id ? 'active' : '';

            // 如果还没有选中默认项，选中第一个任务
            if (!hasSelectedDefault) {
                callCenterCurrentTaskId = task.id;
                hasSelectedDefault = true;

                // 更新标题显示
                setTimeout(() => {
                    const currentDateDisplay = document.getElementById('current-date-display');
                    if (currentDateDisplay) {
                        currentDateDisplay.textContent = displayDate;
                    }
                }, 100);
            }

            html += `
                <div class="task-category-item ${isActive}" onclick="selectCallCenterTaskGroup('${task.id}', '${date}')" style="border-left: 4px solid #007bff;">
                    <div class="category-header">
                        <div class="category-icon" style="color: #007bff;">
                            <i class="fas fa-phone-alt"></i>
                        </div>
                        <div class="category-content">
                            <h6 class="category-title">${task.name}</h6>
                            <div class="category-stats">
                                <small class="text-muted">${task.projectName}</small><br>
                                <span class="task-progress">${task.completedCount}/${task.totalCount} (${completionPercentage}%)</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        html += '</div>';
    });

    container.innerHTML = html;

    // 如果有默认选中的任务，自动加载
    if (hasSelectedDefault && callCenterCurrentTaskId) {
        setTimeout(() => {
            selectCallCenterTaskGroup(callCenterCurrentTaskId);
        }, 200);
    }
}

/**
 * 选择 CallCenter 任务组
 */
async function selectCallCenterTaskGroup(taskId, selectedDate = null) {
    if (callCenterCurrentTaskId === taskId) return;

    callCenterCurrentTaskId = taskId;

    // 更新UI选中状态
    document.querySelectorAll('.task-category-item').forEach(item => {
        item.classList.remove('active');
    });

    // 使用更灵活的选择器
    const selectedItem = document.querySelector(`.task-category-item[onclick*="'${taskId}'"]`);
    if (selectedItem) {
        selectedItem.classList.add('active');
    }

    // 更新日期显示
    if (selectedDate) {
        const currentDateDisplay = document.getElementById('current-date-display');
        if (currentDateDisplay) {
            const dateObj = new Date(selectedDate);
            const isToday = selectedDate === formatDate(new Date());
            const isTomorrow = selectedDate === formatDate(addDays(new Date(), 1));
            const isYesterday = selectedDate === formatDate(addDays(new Date(), -1));

            let displayDate;
            if (isToday) {
                displayDate = '今天';
            } else if (isTomorrow) {
                displayDate = '明天';
            } else if (isYesterday) {
                displayDate = '昨天';
            } else {
                displayDate = formatDateShort(selectedDate);
            }

            currentDateDisplay.textContent = displayDate;
        }
    }

    // 加载客户列表
    await loadCallCenterCustomerList(taskId);
}

/**
 * 加载 CallCenter 客户列表
 */
async function loadCallCenterCustomerList(taskGroupId) {
    try {
        const container = document.getElementById('task-list');
        if (!container) return;

        // 显示加载状态
        container.innerHTML = '<div class="text-center p-3"><i class="fas fa-spinner fa-spin"></i> 正在加载客户列表...</div>';

        // 获取任务组信息
        const taskGroup = callCenterTaskCategories[taskGroupId];
        if (!taskGroup) {
            container.innerHTML = '<div class="alert alert-danger m-3">任务组不存在</div>';
            return;
        }

        // 更新标题和统计信息
        const currentDateDisplay = document.getElementById('current-date-display');
        const taskCountInfo = document.getElementById('task-count-info');

        if (currentDateDisplay) {
            currentDateDisplay.textContent = taskGroup.name;
        }
        if (taskCountInfo) {
            taskCountInfo.textContent = `共 ${taskGroup.totalCount} 个客户，已完成 ${taskGroup.completedCount} 个`;
        }

        // 获取客户列表
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) {
            container.innerHTML = '<div class="alert alert-danger m-3">CallCenter 未初始化</div>';
            return;
        }

        const response = await callCenter.fetchCustomerList(taskGroupId);
        if (!response || !response.items || response.items.length === 0) {
            container.innerHTML = '<div class="alert alert-info m-3">该任务组暂无客户</div>';
            return;
        }

        // 使用CallCenter类转换数据格式
        const transformedCustomers = callCenter.transformCustomersToUI(response.items);

        // 渲染客户列表
        renderCallCenterCustomerList(transformedCustomers, taskGroup);
    } catch (error) {
        console.error('加载 CallCenter 客户列表失败:', error);
        document.getElementById('task-list').innerHTML = '<div class="alert alert-danger m-3">加载客户列表失败，请重试</div>';
    }
}

/**
 * 渲染 CallCenter 客户列表 - 支持日期筛选
 */
function renderCallCenterCustomerList(customers, taskGroup) {
    const container = document.getElementById('task-list');

    // 应用日期筛选
    const filteredCustomers = applyCallCenterDateFilter(customers);

    if (filteredCustomers.length === 0) {
        container.innerHTML = '<div class="alert alert-info m-3">当前时间范围内没有客户数据</div>';
        return;
    }

    // 创建客户列表表格 - 根据文档要求的字段格式
    const tableHtml = `
        <div class="table-responsive">
            <table class="table table-hover customer-call-table">
                <thead>
                    <tr>
                        <th>客户姓名</th>
                        <th>客户号码</th>
                        <th>血脂风险等级</th>
                        <th>任务状态</th>
                        <th>上次拨打时间</th>
                        <th>预计下次拨打时间</th>
                        <th>通话时长</th>
                        <th>坐席</th>
                        <th>上次接入状态</th>
                        <th>客户配合度</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
                    ${filteredCustomers.map(customer => {
        const callCenter = window.CallCenter.getInstance();

        // 格式化时间显示
        const lastCallTime = customer.lastContactedDateTime ?
            callCenter.formatDateTime(new Date(customer.lastContactedDateTime)) : '从未联系';

        // 格式化通话时长
        const callDuration = callCenter.formatCallDuration(customer.lastContactedDuration);

        // 生成客户配合度评分星级
        const cooperationStars = generateCooperationStars(customer.cooperationLevel);

        // 血脂风险等级显示
        const lipidRiskLevel = window.LipidRiskLevel.getDisplayName(customer.lipidRiskLevel);
        const lipidRiskClass = window.LipidRiskLevel.getRiskClass(customer.lipidRiskLevel);

        return `
                            <tr class="customer-row" data-customer-id="${customer.customerId}">
                                <td>
                                    <div class="customer-name-cell">
                                        <div class="customer-avatar">${customer.customerName.charAt(0)}</div>
                                        <div class="customer-info">
                                            <div class="name">${customer.customerName}</div>
                                            <div class="gender-age">${customer.gender}/${customer.age}岁</div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <span class="phone-number">${customer.customerPhone}</span>
                                </td>
                                <td>
                                    <span class="badge ${lipidRiskClass}">${lipidRiskLevel}</span>
                                </td>
                                <td>
                                    <span class="badge ${customer.taskStatusClass}">${customer.taskStatusText}</span>
                                </td>
                                <td>
                                    <span class="last-call-time">${lastCallTime}</span>
                                </td>
                                <td>
                                    <span class="next-call-time">${customer.nextCallTime}</span>
                                </td>
                                <td>
                                    <span class="call-duration">${callDuration}</span>
                                </td>
                                <td>
                                    <span class="seat-name">${customer.lastContactedSeat}</span>
                                </td>
                                <td>
                                    <span class="call-status">${customer.lastContactedStatus}</span>
                                </td>
                                <td>
                                    <div class="cooperation-level">
                                        ${cooperationStars}
                                    </div>
                                </td>
                                <td>
                                    <div class="customer-actions">
                                        <button class="btn btn-sm btn-primary" onclick="startCall('${customer.customerId}')">
                                            <i class="fas fa-phone"></i> 拨打
                                        </button>
                                        <button class="btn btn-sm btn-outline-info" onclick="viewCustomerDetail('${customer.customerId}')">
                                            <i class="fas fa-eye"></i> 详情
                                        </button>
                                    </div>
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

/**
 * 为CallCenter数据应用日期筛选
 */
function applyCallCenterDateFilter(customers) {
    // 获取日期筛选条件
    const startDateEl = document.getElementById('start-date');
    const endDateEl = document.getElementById('end-date');

    const startDate = startDateEl ? startDateEl.value : null;
    const endDate = endDateEl ? endDateEl.value : null;

    // 如果没有设置日期筛选，返回所有客户
    if (!startDate || !endDate) {
        return customers;
    }

    const startDateTime = new Date(startDate);
    const endDateTime = new Date(endDate);
    endDateTime.setHours(23, 59, 59, 999); // 设置为当天结束时间

    // 根据任务创建时间或最后联系时间进行筛选
    return customers.filter(customer => {
        // 使用任务创建时间作为主要筛选依据
        let filterDate = null;

        if (customer.rawData && customer.rawData.creationTime) {
            filterDate = new Date(customer.rawData.creationTime);
        } else if (customer.lastContactedDateTime) {
            // 如果没有创建时间，使用最后联系时间
            filterDate = new Date(customer.lastContactedDateTime);
        } else {
            // 如果都没有，使用当前时间（显示在今天）
            filterDate = new Date();
        }

        return filterDate >= startDateTime && filterDate <= endDateTime;
    });
}

/**
 * 生成客户配合度星级评分HTML
 * @param {number} level - 配合度等级 (0-5)
 */
function generateCooperationStars(level) {
    const maxStars = 5;
    let starsHtml = '';

    for (let i = 1; i <= maxStars; i++) {
        if (i <= level) {
            starsHtml += '<i class="fas fa-star text-warning"></i>';
        } else {
            starsHtml += '<i class="far fa-star text-muted"></i>';
        }
    }

    return `<div class="star-rating" title="配合度: ${level}/5">${starsHtml}</div>`;
}

/**
 * 处理日期范围变化 - 统一入口
 */
function handleDateRangeChange() {
    if (useCallCenterAPI && callCenterCurrentTaskId) {
        // CallCenter模式：重新加载当前任务组的客户列表
        loadCallCenterCustomerList(callCenterCurrentTaskId);
    } else {
        // 样本数据模式：使用原有筛选逻辑
        filterTasksByDateRange();
    }
}

/**
 * 开始拨打电话
 * @param {string} customerId - 客户ID
 */
function startCall(customerId) {
    // TODO: 实现拨打电话功能
    console.log(`拨打客户: ${customerId}`);
    alert(`正在拨打客户 ${customerId} 的电话...`);
}

/**
 * 查看客户详情
 * @param {string} customerId - 客户ID
 */
function viewCustomerDetail(customerId) {
    // TODO: 实现查看客户详情功能
    console.log(`查看客户详情: ${customerId}`);
    alert(`查看客户 ${customerId} 的详情...`);
}

/**
 * 显示 CallCenter 客户详情
 */
function showCallCenterCustomerDetail(customerId) {
    alert(`查看 CallCenter 客户ID: ${customerId} 的详情`);
}

/**
 * 显示 CallCenter 联系客户对话框
 */
function showCallCenterContactDialog(customerId) {
    alert(`联系 CallCenter 客户ID: ${customerId}`);
}

/**
 * 切换数据源
 */
async function switchDataSource(useAPI = false) {
    console.log(`正在切换数据源，使用API: ${useAPI}`);
    useCallCenterAPI = useAPI;

    if (useCallCenterAPI) {
        try {
            // 检查CallCenter是否可用
            if (!window.CallCenter) {
                throw new Error('CallCenter 类未加载');
            }

            // 尝试加载 CallCenter 数据
            console.log('开始加载 CallCenter 任务组...');
            const tasks = await loadCallCenterTaskGroups();

            if (tasks && tasks.length > 0) {
                console.log(`成功加载 ${tasks.length} 个任务组`);
                processCallCenterTaskCategories(tasks);
                renderCallCenterTaskCategories();

                // 显示成功消息
                if (typeof showSuccessMessage === 'function') {
                    showSuccessMessage('已连接到 CallCenter API');
                }
            } else {
                throw new Error('未获取到任务数据');
            }
        } catch (error) {
            console.error('CallCenter API 使用失败:', error);
            // API 加载失败，回退到样本数据
            useCallCenterAPI = false;
            console.log('回退到样本数据源');
            await switchToSampleDataMode();

            // 显示警告消息
            if (typeof showError === 'function') {
                showError('CallCenter API 连接失败，已切换到样本数据模式');
            }
        }
    } else {
        // 使用样本数据
        console.log('使用样本数据源');
        await switchToSampleDataMode();
    }
}

/**
 * 切换到样本数据模式，恢复原有UI行为
 */
async function switchToSampleDataMode() {
    // 重置CallCenter相关状态
    callCenterCurrentTaskId = null;
    callCenterTaskCategories = {};

    // 恢复原有的任务分类和筛选逻辑
    loadTaskCategories();

    // 设置默认日期范围（近3天）
    setTimeout(() => {
        if (typeof setDateRangeAndUpdateButton === 'function') {
            const recentButton = document.querySelector('.btn-outline-primary[onclick*="recent3"]');
            if (recentButton) {
                setDateRangeAndUpdateButton(recentButton, 'recent3');
            }
        }
    }, 100);
}

// ================================
// 原有功能保持不变
// ================================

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

// 加载任务分类（按时间顺序，支持多数据源）
async function loadTaskCategories() {
    const container = document.getElementById('task-categories');
    if (!container) {
        console.warn('任务分类容器不存在，ID: task-categories');
        return;
    }

    // 如果启用了 CallCenter API，优先使用 API 数据
    if (useCallCenterAPI) {
        const tasks = await loadCallCenterTaskGroups();
        if (tasks) {
            processCallCenterTaskCategories(tasks);
            renderCallCenterTaskCategories();
            return;
        } else {
            // API 失败，回退到样本数据
            useCallCenterAPI = false;
            console.warn('CallCenter API 不可用，回退到样本数据');
        }
    }

    // 使用样本数据
    loadSampleDataTaskCategories();
}

// 加载样本数据任务分类（原有逻辑）
function loadSampleDataTaskCategories() {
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

// 筛选任务 - 增强支持CallCenter
function filterTasks() {
    // 如果当前是CallCenter模式，直接返回，由CallCenter自己的筛选逻辑处理
    if (useCallCenterAPI) {
        return;
    }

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
                            <tr class="task-row" onclick="openCustomerDetail(${customer.id})">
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

// 刷新任务 (增强版，支持 CallCenter)
async function refreshTasks() {
    const btn = event.target.closest('button');
    const originalHtml = btn.innerHTML;

    btn.innerHTML = '<div class="loading me-2"></div>刷新中...';
    btn.disabled = true;

    try {
        if (useCallCenterAPI) {
            // 保存当前选中的任务ID
            const savedTaskId = callCenterCurrentTaskId;

            // 重新加载 CallCenter 任务列表
            const tasks = await loadCallCenterTaskGroups();
            if (tasks) {
                processCallCenterTaskCategories(tasks);
                renderCallCenterTaskCategories();

                // 如果之前有选中的任务，尝试重新选中
                if (savedTaskId && callCenterTaskCategories[savedTaskId]) {
                    await selectCallCenterTaskGroup(savedTaskId);
                } else if (Object.keys(callCenterTaskCategories).length > 0) {
                    // 否则选择第一个任务
                    await selectCallCenterTaskGroup(Object.keys(callCenterTaskCategories)[0]);
                }
            } else {
                // CallCenter 加载失败，回退到样本数据
                useCallCenterAPI = false;
                filterTasks();
                loadTaskCategories();
            }
        } else {
            // 使用原有的样本数据刷新逻辑
            filterTasks();
            loadTaskCategories();
        }

        showSuccessMessage('任务列表已刷新');
    } catch (error) {
        console.error('刷新任务失败:', error);
        showError('刷新任务失败，请重试');
    } finally {
        btn.innerHTML = originalHtml;
        btn.disabled = false;
    }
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
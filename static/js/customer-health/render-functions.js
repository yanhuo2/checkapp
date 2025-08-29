/**
 * 数据渲染相关函数
 * 用于处理客户健康管理页面的各种数据渲染功能
 */

// 渲染打卡目标列表
function renderCheckinGoals() {
    console.log('渲染打卡目标列表');
    
    // 这里应该从API获取数据
    // const goals = await getCheckinGoals();
    
    // 模拟数据
    const goals = [
        {
            id: 1,
            name: '每日步数',
            type: '运动',
            target: '10000',
            unit: '步',
            frequency: 'daily',
            startDate: '2024-01-01',
            endDate: '2024-12-31',
            progress: 75,
            status: 'active'
        },
        {
            id: 2,
            name: '每日饮水',
            type: '健康',
            target: '8',
            unit: '杯',
            frequency: 'daily',
            startDate: '2024-01-01',
            endDate: '2024-12-31',
            progress: 60,
            status: 'active'
        }
    ];
    
    const container = document.getElementById('checkin-goals-container');
    if (!container) return;
    
    container.innerHTML = goals.map(goal => `
        <div class="col-md-6 col-lg-4 mb-3">
            <div class="card h-100">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h6 class="card-title mb-0">${goal.name}</h6>
                        <span class="badge bg-${goal.status === 'active' ? 'success' : 'secondary'}">${goal.status === 'active' ? '进行中' : '已完成'}</span>
                    </div>
                    <p class="card-text text-muted small mb-2">
                        <i class="bi bi-target"></i> ${goal.target} ${goal.unit} | 
                        <i class="bi bi-calendar"></i> ${goal.frequency === 'daily' ? '每日' : goal.frequency}
                    </p>
                    <div class="progress mb-3" style="height: 6px;">
                        <div class="progress-bar" role="progressbar" style="width: ${goal.progress}%" aria-valuenow="${goal.progress}" aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <small class="text-muted">进度: ${goal.progress}%</small>
                        <div class="btn-group btn-group-sm">
                            <button type="button" class="btn btn-outline-primary btn-sm" onclick="viewCheckinGoal(${goal.id})">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button type="button" class="btn btn-outline-warning btn-sm" onclick="editCheckinGoal(${goal.id})">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button type="button" class="btn btn-outline-danger btn-sm" onclick="deleteCheckinGoal(${goal.id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// 渲染客户关系列表
function renderRelations() {
    console.log('渲染客户关系列表');
    
    // 这里应该从API获取数据
    // const relations = await getRelations();
    
    // 模拟数据
    const relations = [
        {
            id: 1,
            relationType: '配偶',
            name: '张三',
            phone: '138****0000',
            type: '紧急联系人'
        },
        {
            id: 2,
            relationType: '子女',
            name: '张小三',
            phone: '13900139000',
            type: '紧急联系人'
        }
    ];
    
    const container = document.getElementById('relations-container');
    if (!container) return;
    
    container.innerHTML = relations.map(relation => `
        <div class="col-md-6 col-lg-4 mb-3">
            <div class="card h-100">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h6 class="card-title mb-0">${relation.name}</h6>
                        <span class="badge bg-info">${relation.relationType}</span>
                    </div>
                    <p class="card-text text-muted small mb-2">
                        <i class="bi bi-telephone"></i> ${relation.phone}<br>
                        <i class="bi bi-tag"></i> ${relation.type}
                    </p>
                    <div class="d-flex justify-content-end">
                        <div class="btn-group btn-group-sm">
                            <button type="button" class="btn btn-outline-warning btn-sm" onclick="editRelation(${relation.id})">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button type="button" class="btn btn-outline-danger btn-sm" onclick="deleteRelation(${relation.id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// 渲染健康信息列表
function renderHealthItems() {
    console.log('渲染健康信息列表');
    
    // 这里应该从API获取数据
    // const healthItems = await getHealthItems();
    
    // 模拟数据
    const healthItems = [
        {
            id: 1,
            name: '过敏史',
            content: '对青霉素过敏',
            date: '2024-01-15',
            notes: '需要特别注意用药'
        },
        {
            id: 2,
            name: '慢性疾病',
            content: '高血压',
            date: '2024-01-10',
            notes: '需要定期监测血压'
        }
    ];
    
    const container = document.getElementById('health-items-container');
    if (!container) return;
    
    container.innerHTML = healthItems.map(item => `
        <div class="col-md-6 col-lg-4 mb-3">
            <div class="card h-100">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h6 class="card-title mb-0">${item.name}</h6>
                        <small class="text-muted">${item.date}</small>
                    </div>
                    <p class="card-text">${item.content}</p>
                    ${item.notes ? `<p class="card-text text-muted small"><i class="bi bi-info-circle"></i> ${item.notes}</p>` : ''}
                    <div class="d-flex justify-content-end">
                        <div class="btn-group btn-group-sm">
                            <button type="button" class="btn btn-outline-primary btn-sm" onclick="viewHealthItem(${item.id})">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button type="button" class="btn btn-outline-warning btn-sm" onclick="editHealthItem(${item.id})">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button type="button" class="btn btn-outline-danger btn-sm" onclick="deleteHealthItem(${item.id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// 渲染打卡记录列表
function renderCheckinRecords() {
    console.log('渲染打卡记录列表');
    
    // 这里应该从API获取数据
    // const records = await getCheckinRecords();
    
    // 模拟数据
    const records = [
        {
            id: 1,
            goalName: '每日步数',
            value: '8500',
            unit: '步',
            date: '2024-01-20',
            notes: '今天走路比较多'
        },
        {
            id: 2,
            goalName: '每日饮水',
            value: '6',
            unit: '杯',
            date: '2024-01-20',
            notes: '需要多喝水'
        }
    ];
    
    const container = document.getElementById('checkin-records-container');
    if (!container) return;
    
    container.innerHTML = records.map(record => `
        <div class="col-md-6 col-lg-4 mb-3">
            <div class="card h-100">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h6 class="card-title mb-0">${record.goalName}</h6>
                        <small class="text-muted">${record.date}</small>
                    </div>
                    <p class="card-text">
                        <span class="h5 text-primary">${record.value}</span> ${record.unit}
                    </p>
                    ${record.notes ? `<p class="card-text text-muted small"><i class="bi bi-chat"></i> ${record.notes}</p>` : ''}
                    <div class="d-flex justify-content-end">
                        <div class="btn-group btn-group-sm">
                            <button type="button" class="btn btn-outline-warning btn-sm" onclick="editCheckinRecord(${record.id})">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button type="button" class="btn btn-outline-danger btn-sm" onclick="deleteCheckinRecord(${record.id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// 渲染健康提醒列表
function renderHealthReminders() {
    console.log('渲染健康提醒列表');
    
    // 这里应该从API获取数据
    // const reminders = await getHealthReminders();
    
    // 模拟数据
    const reminders = [
        {
            id: 1,
            title: '测量血压',
            content: '记得测量今天的血压',
            date: '2024-01-20',
            time: '09:00',
            priority: 'high',
            status: 'pending'
        },
        {
            id: 2,
            title: '服药提醒',
            content: '服用降压药',
            date: '2024-01-20',
            time: '20:00',
            priority: 'medium',
            status: 'pending'
        }
    ];
    
    const container = document.getElementById('health-reminders-container');
    if (!container) return;
    
    container.innerHTML = reminders.map(reminder => `
        <div class="col-md-6 col-lg-4 mb-3">
            <div class="card h-100 border-${reminder.priority === 'high' ? 'danger' : reminder.priority === 'medium' ? 'warning' : 'info'}">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h6 class="card-title mb-0">${reminder.title}</h6>
                        <span class="badge bg-${reminder.priority === 'high' ? 'danger' : reminder.priority === 'medium' ? 'warning' : 'info'}">${reminder.priority === 'high' ? '高' : reminder.priority === 'medium' ? '中' : '低'}</span>
                    </div>
                    <p class="card-text">${reminder.content}</p>
                    <p class="card-text text-muted small">
                        <i class="bi bi-calendar"></i> ${reminder.date} ${reminder.time}
                    </p>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="badge bg-${reminder.status === 'completed' ? 'success' : 'secondary'}">${reminder.status === 'completed' ? '已完成' : '待处理'}</span>
                        <div class="btn-group btn-group-sm">
                            ${reminder.status === 'pending' ? `
                                <button type="button" class="btn btn-outline-success btn-sm" onclick="markReminderCompleted(${reminder.id})">
                                    <i class="bi bi-check"></i>
                                </button>
                            ` : ''}
                            <button type="button" class="btn btn-outline-warning btn-sm" onclick="editHealthReminder(${reminder.id})">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button type="button" class="btn btn-outline-danger btn-sm" onclick="deleteHealthReminder(${reminder.id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// 渲染健康数据统计
function renderHealthStats() {
    console.log('渲染健康数据统计');
    
    // 这里应该从API获取统计数据
    // const stats = await getHealthStats();
    
    // 模拟数据
    const stats = {
        totalGoals: 5,
        activeGoals: 3,
        completedGoals: 2,
        totalRecords: 25,
        thisMonthRecords: 8,
        totalReminders: 10,
        pendingReminders: 3,
        completedReminders: 7
    };
    
    // 更新统计卡片
    const containers = {
        'total-goals': stats.totalGoals,
        'active-goals': stats.activeGoals,
        'completed-goals': stats.completedGoals,
        'total-records': stats.totalRecords,
        'month-records': stats.thisMonthRecords,
        'total-reminders': stats.totalReminders,
        'pending-reminders': stats.pendingReminders,
        'completed-reminders': stats.completedReminders
    };
    
    Object.entries(containers).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    });
}

// 渲染图表
function renderCharts() {
    console.log('渲染健康数据图表');
    
    // 这里应该使用Chart.js或其他图表库渲染图表
    // 由于没有引入图表库，这里只是占位符
    
    const chartContainers = [
        'health-progress-chart',
        'monthly-records-chart',
        'goal-completion-chart'
    ];
    
    chartContainers.forEach(id => {
        const container = document.getElementById(id);
        if (container) {
            container.innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="bi bi-graph-up" style="font-size: 2rem;"></i>
                    <p class="mt-2">图表区域</p>
                    <small>需要引入图表库来显示数据可视化</small>
                </div>
            `;
        }
    });
}

// 初始化页面数据
function initializePageData() {
    console.log('初始化页面数据');
    
    // 渲染所有数据
    renderCheckinGoals();
    renderRelations();
    renderHealthItems();
    renderCheckinRecords();
    renderHealthReminders();
    renderHealthStats();
    renderCharts();
}

// 导出函数到全局作用域
window.renderCheckinGoals = renderCheckinGoals;
window.renderRelations = renderRelations;
window.renderHealthItems = renderHealthItems;
window.renderCheckinRecords = renderCheckinRecords;
window.renderHealthReminders = renderHealthReminders;
window.renderHealthStats = renderHealthStats;
window.renderCharts = renderCharts;
window.initializePageData = initializePageData;

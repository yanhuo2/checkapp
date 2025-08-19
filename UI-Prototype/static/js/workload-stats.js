/**
 * 工作量统计和分配功能
 */

// 团队成员数据
const workloadTeamMembers = [
    {
        id: 'user_001',
        name: '李医生',
        role: '健康管理师',
        maxWorkload: 100,
        currentTasks: 15,
        completedToday: 8,
        workloadScore: 75
    },
    {
        id: 'user_002',
        name: '张护士',
        role: '护理师',
        maxWorkload: 80,
        currentTasks: 12,
        completedToday: 6,
        workloadScore: 60
    },
    {
        id: 'user_003',
        name: '王客服',
        role: '客服专员',
        maxWorkload: 120,
        currentTasks: 18,
        completedToday: 10,
        workloadScore: 90
    },
    {
        id: 'user_004',
        name: '刘助理',
        role: '助理',
        maxWorkload: 60,
        currentTasks: 8,
        completedToday: 4,
        workloadScore: 40
    }
];

// 任务权重配置
const taskWeights = {
    '重大阳性检后随访': 15,
    '重大阳性复查提醒': 12,
    'VIP检后随访': 10,
    '重点公司检后随访': 8,
    '常规检后随访': 5,
    '检前提醒': 3,
    '预约确认': 2,
    '年度复查提醒': 4
};

// 初始化工作量统计
window.initializeWorkloadStats = function() {
    window.updateTodayWorkloadStats();
    window.renderTeamWorkload();
}

// 更新今日工作量统计
window.updateTodayWorkloadStats = function() {
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = (window.sampleData && window.sampleData.tasks) ? window.sampleData.tasks.filter(task => 
        task.date === today && task.assignee === '李医生'
    ) : [];
    
    const totalTasks = todayTasks.length;
    const completedTasks = todayTasks.filter(task => task.status === 'completed').length;
    const workloadScore = todayTasks.reduce((sum, task) => sum + (taskWeights[task.type] || 5), 0);
    
    const totalTasksEl = document.getElementById('total-tasks-today');
    const completedTasksEl = document.getElementById('completed-tasks-today');
    const workloadScoreEl = document.getElementById('workload-score-today');
    
    if (totalTasksEl) totalTasksEl.textContent = totalTasks;
    if (completedTasksEl) completedTasksEl.textContent = completedTasks;
    if (workloadScoreEl) workloadScoreEl.textContent = workloadScore;
}

// 更新统计页面的工作量统计
window.updateStatisticsPageWorkloadStats = function() {
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = window.sampleData ? window.sampleData.tasks.filter(task => 
        task.date === today && task.assignee === '李医生'
    ) : [];
    
    const totalTasks = todayTasks.length;
    const completedTasks = todayTasks.filter(task => task.status === 'completed').length;
    const workloadScore = todayTasks.reduce((sum, task) => sum + (taskWeights[task.type] || 5), 0);
    
    const totalTasksEl = document.getElementById('stats-total-tasks-today');
    const completedTasksEl = document.getElementById('stats-completed-tasks-today');
    const workloadScoreEl = document.getElementById('stats-workload-score-today');
    
    if (totalTasksEl) totalTasksEl.textContent = totalTasks;
    if (completedTasksEl) completedTasksEl.textContent = completedTasks;
    if (workloadScoreEl) workloadScoreEl.textContent = workloadScore;
}

// 渲染团队工作量
window.renderTeamWorkload = function() {
    const container = document.getElementById('team-workload-list');
    if (!container) return;
    
    container.innerHTML = workloadTeamMembers.map(member => {
        const workloadPercentage = Math.round((member.workloadScore / member.maxWorkload) * 100);
        const isOverloaded = workloadPercentage > 85;
        
        return `
            <div class="team-member-item">
                <div class="team-member-info">
                    <div class="team-member-avatar">${member.name.charAt(0)}</div>
                    <div class="team-member-name">${member.name}</div>
                </div>
                <div class="workload-indicator">
                    <div class="workload-bar">
                        <div class="workload-fill" style="width: ${Math.min(workloadPercentage, 100)}%"></div>
                    </div>
                    <span class="workload-percentage ${isOverloaded ? 'workload-overload' : ''}">${workloadPercentage}%</span>
                </div>
            </div>
        `;
    }).join('');
}

// 渲染统计页面的团队工作量
window.renderStatisticsPageTeamWorkload = function() {
    const container = document.getElementById('stats-team-workload-list');
    if (!container) return;
    
    container.innerHTML = workloadTeamMembers.map(member => {
        const workloadPercentage = Math.round((member.workloadScore / member.maxWorkload) * 100);
        const isOverloaded = workloadPercentage > 85;
        
        return `
            <div class="team-member-item">
                <div class="team-member-info">
                    <div class="team-member-avatar">${member.name.charAt(0)}</div>
                    <div class="team-member-name">${member.name}</div>
                </div>
                <div class="workload-indicator">
                    <div class="workload-bar">
                        <div class="workload-fill" style="width: ${Math.min(workloadPercentage, 100)}%"></div>
                    </div>
                    <span class="workload-percentage ${isOverloaded ? 'workload-overload' : ''}">${workloadPercentage}%</span>
                </div>
            </div>
        `;
    }).join('');
}

// 显示工作量详情
window.showWorkloadDetails = function() {
    const modalContent = `
        <div class="custom-modal" id="workload-detail-modal">
            <div class="custom-modal-content" style="max-width: 800px;">
                <div class="custom-modal-header">
                    <h3><i class="fas fa-chart-bar me-2"></i>工作量详细统计</h3>
                    <span class="close" onclick="this.closest('.custom-modal').remove()">&times;</span>
                </div>
                <div class="custom-modal-body">
                    <div class="row">
                        <div class="col-md-6">
                            <h5>团队成员详情</h5>
                            ${workloadTeamMembers.map(member => `
                                <div class="card mb-2">
                                    <div class="card-body p-3">
                                        <div class="d-flex justify-content-between align-items-center">
                                            <div>
                                                <strong>${member.name}</strong>
                                                <small class="text-muted d-block">${member.role}</small>
                                            </div>
                                            <div class="text-end">
                                                <div class="workload-score">
                                                    <i class="fas fa-tasks me-1"></i>${member.workloadScore}
                                                </div>
                                            </div>
                                        </div>
                                        <div class="mt-2">
                                            <small>当前任务: ${member.currentTasks}个 | 今日完成: ${member.completedToday}个</small>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        <div class="col-md-6">
                            <h5>任务权重配置</h5>
                            ${Object.entries(taskWeights).map(([type, weight]) => `
                                <div class="d-flex justify-content-between py-1">
                                    <span>${type}</span>
                                    <span class="badge bg-primary">${weight}分</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalContent);
}

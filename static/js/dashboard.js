/**
 * dashboard.js - 仪表板和统计功能
 * 从 followup-tasks.ejs 提取的代码，保持原有功能不变
 */

// ===========================================
// 工作量统计和分配功能
// ===========================================

// 团队成员数据 - 检查是否已经在全局作用域中声明
let teamMembers;
if (typeof window.teamMembers !== 'undefined') {
    teamMembers = window.teamMembers;
} else {
    teamMembers = [
        {
            id: 'user_001',
            name: '李医生', // 默认值，可以被用户数据覆盖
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
}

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
function initializeWorkloadStats() {
    updateTodayWorkloadStats();
    renderTeamWorkload();
}

// 更新今日工作量统计
function updateTodayWorkloadStats() {
    const today = new Date().toISOString().split('T')[0];
    const currentUserName = getCurrentUserName(); // 动态获取用户名

    const todayTasks = (window.sampleData && window.sampleData.tasks) ? window.sampleData.tasks.filter(task =>
        task.date === today && task.assignee === currentUserName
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
function updateStatisticsPageWorkloadStats() {
    const today = new Date().toISOString().split('T')[0];
    const currentUserName = getCurrentUserName(); // 动态获取用户名

    const todayTasks = window.sampleData ? window.sampleData.tasks.filter(task =>
        task.date === today && task.assignee === currentUserName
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
function renderTeamWorkload() {
    const container = document.getElementById('team-workload-list');
    if (!container) return;

    container.innerHTML = teamMembers.map(member => {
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
function renderStatisticsPageTeamWorkload() {
    const container = document.getElementById('stats-team-workload-list');
    if (!container) return;

    container.innerHTML = teamMembers.map(member => {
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
function showWorkloadDetails() {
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
                            ${teamMembers.map(member => `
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

// 首页仪表板功能

// 打卡功能
function performCheckOut() {
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5);
    const checkOutTimeEl = document.getElementById('checkOutTime');
    const workDurationEl = document.getElementById('workDuration');

    if (checkOutTimeEl) {
        checkOutTimeEl.textContent = currentTime;
        checkOutTimeEl.className = 'badge bg-success';
    }

    // 计算工作时长
    const checkInTime = '08:30';
    const checkIn = new Date(`2024-01-01 ${checkInTime}`);
    const checkOut = new Date(`2024-01-01 ${currentTime}`);
    const diffMs = checkOut - checkIn;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (workDurationEl) {
        workDurationEl.textContent = `${diffHours}小时${diffMinutes}分`;
    }

    // 更新按钮
    if (event && event.target) {
        event.target.innerHTML = '<i class="fas fa-check me-1"></i>已打卡';
        event.target.disabled = true;
        event.target.className = 'btn btn-success btn-sm';
    }

    if (typeof showToast === 'function') {
        showToast('下班打卡成功！', 'success');
    }
}

// 查看详细分析
function viewDetailedAnalysis() {
    if (typeof showToast === 'function') {
        showToast('正在打开详细分析报告...', 'info');
    }

    setTimeout(() => {
        alert('详细分析功能：\n\n1. 客户健康风险评估\n2. 疾病趋势分析\n3. 预防建议报告\n4. 干预效果评估\n\n详细报告已生成，可导出PDF格式。');
    }, 1000);
}

// 初始化仪表板数据
function initializeDashboard() {
    // 模拟实时数据更新
    setTimeout(() => {
        updateBusinessStats();
    }, 2000);
}

// 更新业务统计数据
function updateBusinessStats() {
    const stats = {
        totalCustomers: Math.floor(Math.random() * 50) + 150,
        activeCustomers: Math.floor(Math.random() * 30) + 80,
        completedTasks: Math.floor(Math.random() * 20) + 35,
        pendingTasks: Math.floor(Math.random() * 15) + 10
    };

    Object.entries(stats).forEach(([key, value]) => {
        const element = document.getElementById(key);
        if (element) {
            animateCounter(element, parseInt(element.textContent), value);
        }
    });

    // 更新完成率
    const completionRate = Math.round((stats.completedTasks / (stats.completedTasks + stats.pendingTasks)) * 100);
    const completionRateEl = document.getElementById('completionRate');
    const completionPercentageEl = document.getElementById('completionPercentage');

    if (completionRateEl) {
        completionRateEl.style.width = completionRate + '%';
    }
    if (completionPercentageEl) {
        completionPercentageEl.textContent = completionRate + '%';
    }
}

// 数字动画效果
function animateCounter(element, start, end) {
    const duration = 1000;
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
    }, 16);
}

// 通用提示功能
function showToast(message, type = 'info') {
    // 创建 toast 元素
    const toast = document.createElement('div');
    toast.className = `alert alert-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'info'} toast-message`;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        animation: slideIn 0.3s ease-out;
    `;
    toast.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'} me-2"></i>
            ${message}
        </div>
    `;

    // 添加动画样式
    if (!document.querySelector('#toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(toast);

    // 3秒后自动消失
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

// 工具函数：获取当前用户名
function getCurrentUserName() {
    // 尝试从多个来源获取用户名
    if (typeof window.user !== 'undefined' && window.user && window.user.name) {
        return window.user.name;
    }

    // 从团队成员中获取第一个作为默认值
    return teamMembers[0].name;
}

// 监听来自其他页面的消息
window.addEventListener('message', function (event) {
    if (event.data && event.data.action === 'showPage') {
        showPage(event.data.page);
    }
});

// 自动初始化
document.addEventListener('DOMContentLoaded', function () {
    // 延迟初始化，确保其他脚本已加载
    setTimeout(() => {
        initializeWorkloadStats();
        initializeDashboard();
    }, 1000);
});
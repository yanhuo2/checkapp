/**
 * 仪表板工具函数和通用功能
 */

// 页面导航和消息监听
window.addEventListener('message', function(event) {
    if (event.data && event.data.action === 'showPage') {
        showPage(event.data.page);
    }
});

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
    
    if (completionRateEl) completionRateEl.style.width = completionRate + '%';
    if (completionPercentageEl) completionPercentageEl.textContent = completionRate + '%';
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

// 页面加载时检查哈希值
document.addEventListener('DOMContentLoaded', function() {
    const hash = window.location.hash.substring(1); // 去掉 # 号
    if (hash && ['customers', 'tasks', 'statistics'].includes(hash)) {
        showPage(hash);
    } else {
        // 默认显示随访任务页面
        showPage('tasks');
    }
    
    // 初始化工作量统计
    setTimeout(() => {
        window.initializeWorkloadStats();
    }, 1000);
    
    // 初始化仪表板
    initializeDashboard();
});

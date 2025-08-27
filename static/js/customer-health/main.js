/**
 * 客户健康管理主入口文件
 * 负责协调各个模块的初始化和页面加载
 */

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function () {
    // 初始化客户信息管理
    if (typeof initializeCustomerHealth === 'function') {
        initializeCustomerHealth();
    }

    // 初始化导航和事件管理
    if (typeof initializeNavigation === 'function') {
        initializeNavigation();
    }

    // 检查Bootstrap是否正确加载
    if (typeof bootstrap === 'undefined') {
        console.error('Bootstrap未正确加载');
        if (typeof showMessage === 'function') {
            showMessage('页面加载不完整，请刷新页面重试', 'error');
        } else {
            alert('页面加载不完整，请刷新页面重试');
        }
        return;
    }

    // 测试模态框是否可用
    setTimeout(() => {
        const testModal = document.getElementById('basicInfoModal');
        if (testModal) {
            console.log('基本信息模态框元素已找到');
        } else {
            console.error('基本信息模态框元素未找到');
        }

        // 延迟执行调试检查和函数修复
        setTimeout(() => {
            if (typeof debugViewTaskDetails === 'function') {
                debugViewTaskDetails();
            }
            
            // 强制加载任务数据如果还没有
            if (typeof loadFollowupTasks === 'function' && 
                (!window.currentTasksData || window.currentTasksData.length === 0)) {
                loadFollowupTasks().catch(error => {
                    console.error('强制加载任务数据失败:', error);
                });
            }
        }, 2000);
    }, 1000);
});

/**
 * 调试函数 - 检查关键函数是否存在
 */
function debugViewTaskDetails() {
    const checks = [
        { name: 'viewTaskDetails', func: window.viewTaskDetails },
        { name: 'executeTaskInPlace', func: window.executeTaskInPlace },
        { name: 'showTaskDetailModal', func: window.showTaskDetailModal },
        { name: 'loadFollowupTasks', func: window.loadFollowupTasks }
    ];

    checks.forEach(check => {
        if (typeof check.func === 'function') {
            console.log(`✓ ${check.name} 函数已正确加载`);
        } else {
            console.error(`✗ ${check.name} 函数未找到`);
        }
    });

    // 检查任务数据
    if (window.currentTasksData) {
        console.log(`任务数据缓存状态: ${window.currentTasksData.length} 条任务`);
    } else {
        console.warn('任务数据缓存未初始化');
    }
}

/**
 * 窗口大小改变时的处理
 */
window.addEventListener('resize', function() {
    // 重新调整布局
    if (typeof adjustLayout === 'function') {
        adjustLayout();
    }
});

/**
 * 页面离开前的清理
 */
window.addEventListener('beforeunload', function() {
    // 清理定时器
    if (window.healthPageTimers) {
        window.healthPageTimers.forEach(timer => clearTimeout(timer));
    }
    
    // 清理事件监听器
    if (window.healthPageListeners) {
        window.healthPageListeners.forEach(listener => {
            listener.element.removeEventListener(listener.event, listener.handler);
        });
    }
});

// 导出调试函数
window.debugViewTaskDetails = debugViewTaskDetails;
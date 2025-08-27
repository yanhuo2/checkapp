/**
 * 客户健康管理页面 - 清理后版本（不含示例数据）
 * 此文件替代原始的customer-health.js，移除了所有示例数据引用
 * 使用真实API数据和模块化架构
 */

// 重要提示：此文件已被模块化，推荐使用以下模块化版本：
console.warn('customer-health.js 已被模块化重构，推荐使用模块化版本：');
console.warn('- /static/js/customer-health/index.js (模块加载器)');
console.warn('- 或手动引入各个模块文件');

// 全局变量
window.currentCustomerId = null;
let fromPage = 'customers';

// 立即定义全局导航函数，确保按钮点击时可用
window.goToPage = function (pageName) {
    try {
        switch (pageName) {
            case 'tasks':
                window.location.href = '/followup-tasks';
                break;
            case 'customers':
                window.location.href = '/CustomerList';
                break;
            case 'statistics':
                window.location.href = '/statistics';
                break;
            default:
                window.location.href = '/followup-tasks';
        }
    } catch (error) {
        console.error('导航错误:', error);
        window.location.href = '/followup-tasks';
    }
};

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function () {
    // 检查是否使用了模块化版本
    if (window.CustomerHealthModules) {
        console.log('检测到模块化版本已加载，跳过旧版本初始化');
        return;
    }
    
    initializeCustomerHealth();
    
    // 延迟执行其他初始化
    setTimeout(() => {
        if (typeof initializeCheckinManagement === 'function') {
            initializeCheckinManagement();
        }
        if (typeof loadFollowupTasks === 'function') {
            loadFollowupTasks();
        }
    }, 1000);
});

// 初始化客户健康管理页面
function initializeCustomerHealth() {
    // 从URL参数获取客户ID和来源页面
    const urlParams = new URLSearchParams(window.location.search);
    currentCustomerId = parseInt(urlParams.get('customerId'));
    fromPage = urlParams.get('from') || 'customers';
    const taskId = urlParams.get('taskId');

    // 设置全局客户ID
    window.currentCustomerId = currentCustomerId;

    if (!currentCustomerId) {
        console.warn('缺少客户ID参数，请重新选择客户');
        showMessage('缺少客户ID参数，请重新选择客户', 'warning');
        return;
    }

    // 从API加载客户数据
    loadCustomerData(currentCustomerId).then(customer => {
        if (customer) {
            window.currentCustomer = customer;
            if (typeof fillCustomerBasicInfo === 'function') {
                fillCustomerBasicInfo(customer);
            }
            if (typeof fillHealthInfo === 'function') {
                fillHealthInfo(customer);
            }
        } else {
            showMessage('客户数据加载失败', 'error');
        }
    }).catch(error => {
        console.error('加载客户数据失败:', error);
        showMessage('客户数据加载失败：' + error.message, 'error');
    });

    // 处理taskId参数
    if (taskId && typeof viewTaskDetails === 'function') {
        setTimeout(() => {
            viewTaskDetails(taskId).catch(error => {
                console.error('显示任务详情失败:', error);
                showMessage('无法显示任务详情：' + error.message, 'error');
            });
        }, 2000);
    }
}

/**
 * 从API加载客户数据
 */
async function loadCustomerData(customerId) {
    try {
        const response = await fetch(`/customer/${customerId}`);
        if (!response.ok) {
            throw new Error(`获取客户数据失败: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('API调用失败:', error);
        return null;
    }
}

/**
 * 显示消息提示
 */
function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `alert alert-${type === 'error' ? 'danger' : type === 'warning' ? 'warning' : 'info'} alert-dismissible fade show position-fixed`;
    messageDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    messageDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(messageDiv);

    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 5000);
}

/**
 * 安全设置元素内容
 */
function safeSetText(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = text;
    }
}

/**
 * 填充客户基本信息
 */
function fillCustomerBasicInfo(customer) {
    if (!customer) return;
    
    safeSetText('customer-name', customer.name || '-');
    safeSetText('customer-gender', customer.gender || '-');
    safeSetText('customer-age', customer.age ? `${customer.age}岁` : '-');
    safeSetText('customer-phone', customer.phone || '-');
    safeSetText('customer-height', customer.height ? `${customer.height}cm` : '-');
    safeSetText('customer-weight', customer.weight ? `${customer.weight}kg` : '-');
}

/**
 * 填充健康信息
 */
function fillHealthInfo(customer) {
    if (!customer || !customer.medicalHistory) return;
    
    // 这里可以添加健康信息填充逻辑
    console.log('健康信息已加载:', customer.medicalHistory);
}

// 显示迁移提示
function showMigrationNotice() {
    if (localStorage.getItem('migration-notice-dismissed')) {
        return;
    }
    
    const notice = document.createElement('div');
    notice.className = 'alert alert-info alert-dismissible fade show position-fixed';
    notice.style.cssText = 'top: 20px; left: 20px; right: 20px; z-index: 9999; max-width: 600px; margin: 0 auto;';
    notice.innerHTML = `
        <h6><i class="fas fa-info-circle"></i> 代码优化建议</h6>
        <p class="mb-0">建议使用新的模块化版本以获得更好的性能和维护性。</p>
        <button type="button" class="btn-close" data-bs-dismiss="alert" onclick="localStorage.setItem('migration-notice-dismissed', 'true')"></button>
    `;

    document.body.appendChild(notice);

    setTimeout(() => {
        if (notice.parentNode) {
            notice.remove();
        }
    }, 10000);
}

// 在页面加载完成后显示迁移提示
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showMigrationNotice);
} else {
    showMigrationNotice();
}

// 导出主要函数到全局作用域以保持兼容性
window.initializeCustomerHealth = initializeCustomerHealth;
window.loadCustomerData = loadCustomerData;
window.showMessage = showMessage;

/**
 * 客户健康管理页面 - 清理优化版本
 * 此文件已移除演示数据和调试代码，提升性能和可维护性
 * 
 * 模块化结构：
 * - customer-info.js: 客户信息管理
 * - followup-tasks.js: 随访任务管理
 * - modal-manager.js: 模态框管理
 * - navigation.js: 导航和事件管理
 * - main.js: 主入口文件
 */

// 重要提示：此文件已被模块化，请使用以下文件替代：
console.warn('customer-health.js 已被模块化重构，请更新HTML引用以下文件：');
console.warn('1. /static/js/customer-health/customer-info.js');
console.warn('2. /static/js/customer-health/followup-tasks.js'); 
console.warn('3. /static/js/customer-health/modal-manager.js');
console.warn('4. /static/js/customer-health/navigation.js');
console.warn('5. /static/js/customer-health/main.js');

// 为了向后兼容，保留必要的全局函数引用
// 实际功能已移动到相应模块中

// 从模块中导入的函数（如果模块已加载）
if (typeof window.initializeCustomerHealth === 'function') {
    window.initializeCustomerHealth();
}

if (typeof window.initializeNavigation === 'function') {
    window.initializeNavigation();
}

// 显示迁移提示
function showMigrationNotice() {
    const notice = document.createElement('div');
    notice.className = 'alert alert-warning alert-dismissible fade show position-fixed';
    notice.style.cssText = 'top: 20px; left: 20px; right: 20px; z-index: 9999; max-width: 600px; margin: 0 auto;';
    notice.innerHTML = `
        <h6><i class="fas fa-info-circle"></i> 代码重构通知</h6>
        <p class="mb-0">客户健康管理页面已进行模块化重构，原单文件已拆分为多个模块以提升性能和可维护性。</p>
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(notice);

    // 5秒后自动消失
    setTimeout(() => {
        if (notice.parentNode) {
            notice.remove();
        }
    }, 5000);
}

// 页面加载完成后显示迁移提示
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showMigrationNotice);
} else {
    showMigrationNotice();
}

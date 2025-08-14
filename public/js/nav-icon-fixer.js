/**
 * 导航图标修复脚本
 * 
 * 此脚本用于确保导航栏中的图标颜色始终正确显示
 * 它会在页面加载后以及定期检查图标颜色
 */

(function() {
    // 页面加载完成后执行
    document.addEventListener('DOMContentLoaded', function() {
        // 立即修复图标
        fixNavIcons();
        
        // 每200毫秒检查一次图标颜色，确保快速响应
        setInterval(fixNavIcons, 200);
        
        // 监听URL变化
        window.addEventListener('popstate', fixNavIcons);
    });
    
    /**
     * 修复导航图标颜色
     */
    function fixNavIcons() {
        // 获取当前路径
        const pathname = window.location.pathname;
        
        // 首先清除所有活动状态
        document.querySelectorAll('.nav-pill').forEach(item => {
            item.classList.remove('active');
        });
        
        // 根据路径设置活动状态
        if (pathname === '/' || pathname.includes('/followup-tasks')) {
            // 随访任务页面 - 强制选中状态
            const taskNav = document.querySelector('.nav-pill[href="/followup-tasks"]');
            if (taskNav) {
                taskNav.classList.add('active');
            }
        } else if (pathname.includes('/CustomerList') || pathname.includes('/customer-health')) {
            // 客户管理页面和客户详情页面
            const customerNav = document.querySelector('.nav-pill[href="/CustomerList"]');
            if (customerNav) {
                customerNav.classList.add('active');
            }
        } else if (pathname.includes('/excel-import-v2') || pathname.includes('/bmi-calculator')) {
            // 工具页面
            const toolsNav = document.querySelector('.nav-pill.dropdown-toggle i.fa-tools')?.closest('.nav-pill');
            if (toolsNav) {
                toolsNav.classList.add('active');
            }
        } else if (pathname.includes('/statistics') || pathname.includes('/Statistics')) {
            // 统计数据页面
            const statsNav = document.querySelector('.nav-pill.dropdown-toggle i.fa-chart-bar')?.closest('.nav-pill');
            if (statsNav) {
                statsNav.classList.add('active');
            }
        } else if (pathname.includes('/Setup') || pathname.includes('/Users') || pathname.includes('/api/batch-sync')) {
            // 管理后台页面
            const adminNav = document.querySelector('.nav-pill.dropdown-toggle i.fa-cogs')?.closest('.nav-pill');
            if (adminNav) {
                adminNav.classList.add('active');
            }
        }
        
        // 重置所有图标颜色
        document.querySelectorAll('.nav-pill i').forEach(icon => {
            icon.style.color = '#64748b'; // 修改为与字体相同的颜色
        });
        
        // 设置活动项的图标颜色为白色
        document.querySelectorAll('.nav-pill.active i').forEach(icon => {
            icon.style.color = 'white';
        });

        // 特别处理客户详情页面
        if (pathname.includes('/customer-health')) {
            // 确保所有Font Awesome图标都正确显示
            document.querySelectorAll('.fas, .fa, .far').forEach(icon => {
                // 如果图标在活动导航项中，设置为白色，否则保持原样
                if (icon.closest('.nav-pill.active')) {
                    icon.style.color = 'white';
                }
            });
        }
    }
})(); 
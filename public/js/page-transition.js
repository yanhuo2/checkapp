/**
 * page-transition.js
 * 简化版 - 确保页面不出现白屏
 */

(function() {
    // 立即设置背景色和确保页面可见性
    document.documentElement.style.backgroundColor = '#f5f7fa';
    document.body.style.backgroundColor = '#f5f7fa';
    document.documentElement.style.opacity = '1';
    document.body.style.opacity = '1';
    
    // 页面加载完成后确保内容显示
    document.addEventListener('DOMContentLoaded', function() {
        console.log('page-transition.js: DOMContentLoaded');
        
        // 如果在详情页，立即显示内容
        if (window.location.pathname.includes('customer-health')) {
            console.log('在客户健康页面，确保内容显示');
            const mainContent = document.getElementById('main-content');
            if (mainContent) {
                mainContent.style.display = 'block';
                mainContent.style.opacity = '1';
            }
            
            const loading = document.getElementById('loading');
            if (loading) {
                loading.style.display = 'none';
            }
        }
    });
    
    // 确保页面加载完成后内容显示
    window.addEventListener('load', function() {
        console.log('page-transition.js: load事件');
        document.body.style.opacity = '1';
        
        // 再次检查确保内容显示
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.style.display = 'block';
            mainContent.style.opacity = '1';
        }
    });
})(); 
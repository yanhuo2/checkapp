/**
 * 客户健康管理页面 - 导航模块
 */

(function() {
    'use strict';

    // 导航相关变量
    let fromPage = 'customers';

    // 页面导航功能
    window.goToPage = function(pageName) {
        console.log('导航到页面:', pageName);
        try {
            switch(pageName) {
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
                    console.log('未知页面:', pageName);
                    window.location.href = '/followup-tasks';
            }
        } catch (error) {
            console.error('导航错误:', error);
            // 降级处理
            window.location.href = '/followup-tasks';
        }
    };

    // 返回上一页
    window.goBack = function() {
        if (fromPage === 'tasks') {
            window.location.href = '/followup-tasks';
        } else {
            window.location.href = '/CustomerList';
        }
    };

    // 设置来源页面
    window.setFromPage = function(page) {
        fromPage = page;
    };

    // 获取来源页面
    window.getFromPage = function() {
        return fromPage;
    };

})();
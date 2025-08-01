/**
 * 客户健康管理页面 - 主入口模块
 */

(function() {
    'use strict';

    // 页面初始化
    function initializeCustomerHealth() {
        console.log('开始初始化客户健康管理页面...');

        // 显示加载页面
        if (window.showLoading) {
            window.showLoading();
        }

        // 初始化客户数据
        if (!window.initializeCustomerData || !window.initializeCustomerData()) {
            console.error('客户数据初始化失败');
            return;
        }

        // 模拟加载延迟
        setTimeout(() => {
            const customer = window.getCurrentCustomer();
            if (!customer) {
                console.error('无法获取客户数据');
                return;
            }

            // 填充UI数据
            if (window.fillCustomerBasicInfo) {
                window.fillCustomerBasicInfo(customer);
            }
            
            if (window.fillHealthInfo) {
                window.fillHealthInfo(customer);
            }

            if (window.fillCustomerRelations && customer.relations) {
                window.fillCustomerRelations(customer.relations);
            }

            if (window.fillExamRecords && customer.examRecords) {
                window.fillExamRecords(customer.examRecords);
            }

            if (window.fillQuestionnaires && customer.questionnaires) {
                window.fillQuestionnaires(customer.questionnaires);
            }

            // 初始化各功能模块
            initializeModules();

            // 隐藏加载页面
            if (window.hideLoading) {
                window.hideLoading();
            }

            console.log('客户健康管理页面初始化完成');
        }, 1000);
    }

    // 初始化各功能模块
    function initializeModules() {
        // 获取当前客户ID
        const urlParams = new URLSearchParams(window.location.search);
        const customerId = parseInt(urlParams.get('customerId'));

        // 健康信息管理模块由customer-health.js统一初始化，避免重复调用

        // 初始化健康管理模块
        if (window.initializeHealthManagement) {
            window.initializeHealthManagement();
        }

        // 初始化打卡管理模块
        if (window.initializeCheckinManagement) {
            window.initializeCheckinManagement();
        }

        // 初始化随访管理模块
        if (window.initializeFollowupManagement) {
            window.initializeFollowupManagement();
        }

        // 初始化布局调整功能
        if (window.initializeLayoutResizer) {
            window.initializeLayoutResizer();
        }
    }

    // DOM加载完成后初始化
    document.addEventListener('DOMContentLoaded', function() {
        console.log('DOM加载完成，开始初始化...');
        
        // 检查必要的依赖
        if (typeof bootstrap === 'undefined') {
            console.error('Bootstrap未正确加载');
            alert('页面加载不完整，请刷新页面重试');
            return;
        }

        if (!window.sampleData) {
            console.error('示例数据未加载');
            alert('数据文件加载失败，请刷新页面重试');
            return;
        }

        // 延迟初始化，确保所有脚本加载完成
        setTimeout(initializeCustomerHealth, 100);
    });

    // 错误处理
    window.addEventListener('error', function(event) {
        console.error('页面错误:', event.error);
    });

    // 未处理的Promise错误
    window.addEventListener('unhandledrejection', function(event) {
        console.error('未处理的Promise错误:', event.reason);
    });

})();
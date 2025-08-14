/**
 * 客户健康管理页面 - 数据加载模块
 */

(function() {
    'use strict';

    // 当前客户ID
    let currentCustomerId = null;
    let currentCustomer = null;

    // 初始化客户数据
    window.initializeCustomerData = function() {
        console.log('开始初始化客户健康管理页面');
        console.log('当前URL:', window.location.href);
        
        // 从URL参数获取客户ID和来源页面
        const urlParams = new URLSearchParams(window.location.search);
        currentCustomerId = parseInt(urlParams.get('customerId'));
        const fromPage = urlParams.get('from') || 'customers';
        const mockDataParam = urlParams.get('mockData');
        
        console.log('解析的客户ID:', currentCustomerId);
        console.log('来源页面:', fromPage);
        
        // 设置来源页面
        if (window.setFromPage) {
            window.setFromPage(fromPage);
        }
        
        // 检查sampleData是否正确加载
        if (!window.sampleData || !sampleData.customers) {
            console.error('示例数据未正确加载');
            alert('数据加载失败，请刷新页面重试');
            return false;
        }
        
        console.log('可用客户数量:', sampleData.customers.length);
        console.log('客户ID列表:', sampleData.customers.map(c => c.id));
        
        if (!currentCustomerId) {
            console.warn('缺少客户ID参数，使用默认客户ID 1646');
            currentCustomerId = 1646;
            // 更新URL参数
            const newUrl = new URL(window.location);
            newUrl.searchParams.set('customerId', currentCustomerId);
            window.history.replaceState({}, '', newUrl);
        }
        
        let customer = sampleData.customers.find(c => c.id === currentCustomerId);
        
        // 如果没有找到客户但有模拟数据，使用模拟数据
        if (!customer && mockDataParam) {
            try {
                customer = JSON.parse(decodeURIComponent(mockDataParam));
                // 将模拟客户添加到sampleData中以便后续使用
                sampleData.customers.push(customer);
            } catch (e) {
                console.error('解析模拟数据失败:', e);
            }
        }
        
        // 注释掉fallback逻辑，因为我们现在依赖API数据而不是sample数据
        // 如果在sample数据中找不到客户，这是正常的，因为我们会从API加载数据
        if (!customer) {
            console.log(`客户ID ${currentCustomerId} 在示例数据中不存在，将通过API加载数据`);
            // 创建一个临时的客户对象，真实数据会通过API加载
            customer = {
                id: currentCustomerId,
                name: '加载中...',
                loading: true
            };
        }
        
        currentCustomer = customer;
        console.log('加载的客户数据:', customer);
        
        return true;
    };

    // 获取当前客户数据
    window.getCurrentCustomer = function() {
        return currentCustomer;
    };

    // 获取当前客户ID
    window.getCurrentCustomerId = function() {
        return currentCustomerId;
    };

    // 显示加载页面
    window.showLoading = function() {
        console.log('调用showLoading函数');
        const loadingElement = document.getElementById('loading');
        const mainContent = document.getElementById('main-content');
        
        if (mainContent) {
            console.log('显示loading，隐藏main-content');
            mainContent.style.display = 'none';
        }
        
        if (loadingElement) {
            loadingElement.style.opacity = '1';
            loadingElement.style.display = 'block';
        } else {
            console.error('找不到loading元素!');
        }
    };

    // 隐藏加载页面
    window.hideLoading = function() {
        console.log('调用hideLoading函数');
        const loadingElement = document.getElementById('loading');
        const mainContent = document.getElementById('main-content');
        
        // 淡出加载指示器
        if (loadingElement) {
            console.log('隐藏loading元素');
            loadingElement.style.display = 'none';
        } else {
            console.error('找不到loading元素!');
        }
        
        // 显示主内容
        if (mainContent) {
            console.log('显示main-content元素');
            // 直接显示内容
            mainContent.style.display = 'block';
            mainContent.style.opacity = '1';
        } else {
            console.error('找不到main-content元素!');
        }
    };

    // 在文档加载完成后执行
    document.addEventListener('DOMContentLoaded', function() {
        // 确保背景颜色一致
        document.body.style.backgroundColor = '#f5f7fa';
    });

})();
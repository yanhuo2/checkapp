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
        
        // 如果仍然没有找到客户，使用默认的第一个客户并更新URL
        if (!customer) {
            console.warn(`客户ID ${currentCustomerId} 不存在，使用默认客户`);
            customer = sampleData.customers[0];
            currentCustomerId = customer.id;
            
            // 更新URL参数但不刷新页面
            const newUrl = new URL(window.location);
            newUrl.searchParams.set('customerId', currentCustomerId);
            window.history.replaceState({}, '', newUrl);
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
        const loadingElement = document.getElementById('loading');
        const mainContent = document.getElementById('main-content');
        
        if (loadingElement) {
            loadingElement.style.display = 'block';
        }
        if (mainContent) {
            mainContent.style.display = 'none';
        }
    };

    // 隐藏加载页面
    window.hideLoading = function() {
        const loadingElement = document.getElementById('loading');
        const mainContent = document.getElementById('main-content');
        
        if (loadingElement) {
            loadingElement.style.display = 'none';
        }
        if (mainContent) {
            mainContent.style.display = 'block';
        }
    };

})();
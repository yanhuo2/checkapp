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
        
        // 检查apiData是否正确加载
        if (!window.apiData || !apiData.customers) {
            console.error('示例数据未正确加载');
            alert('数据加载失败，请刷新页面重试');
            return false;
        }
        
        console.log('可用客户数量:', apiData.customers.length);
        console.log('客户ID列表:', apiData.customers.map(c => c.id));
        
        if (!currentCustomerId) {
            console.warn('缺少客户ID参数，无法加载客户数据');
            showMessage('缺少客户ID参数，请重新选择客户', 'error');
            return false;
        }
        
        let customer = apiData.customers.find(c => c.id === currentCustomerId);
        
        // 如果没有找到客户但有模拟数据，使用模拟数据
        if (!customer && mockDataParam) {
            try {
                customer = JSON.parse(decodeURIComponent(mockDataParam));
                // 将模拟客户添加到apiData中以便后续使用
                apiData.customers.push(customer);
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

    // 更新客户标题信息（显示姓名、性别、年龄）
    window.updateCustomerTitle = function(customerData) {
        const titleInfo = document.getElementById('customer-title-info');
        if (!titleInfo) {
            console.warn('找不到customer-title-info元素');
            return;
        }

        if (!customerData || !customerData.name) {
            titleInfo.textContent = '';
            return;
        }

        // 计算年龄
        let age = '';
        if (customerData.birthday) {
            const birthDate = new Date(customerData.birthday);
            const today = new Date();
            let calculatedAge = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                calculatedAge--;
            }
            age = `${calculatedAge}岁`;
        } else if (customerData.age) {
            age = `${customerData.age}岁`;
        }

        // 构建标题信息：姓名 / 性别 / 年龄
        const parts = [customerData.name];
        if (customerData.gender) {
            parts.push(customerData.gender);
        }
        if (age) {
            parts.push(age);
        }

        // 只有在有姓名的情况下才显示（添加前导的 " - "）
        if (parts.length > 0) {
            titleInfo.textContent = ' - ' + parts.join(' / ');
        }

        console.log('✅ 客户标题已更新:', titleInfo.textContent);
    };

})();
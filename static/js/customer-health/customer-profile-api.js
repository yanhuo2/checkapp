/**
 * 客户健康管理页面 - 客户档案API模块
 */

(function () {
    'use strict';

    // API基础URL
    const API_BASE_URL = '/api';

    /**
     * 根据客户编号获取客户档案基本信息
     * @param {string} customerNumber 客户编号（身份证号）
     * @returns {Promise<Object>} 客户档案信息
     */
    async function fetchCustomerProfile(customerNumber) {
        try {
            console.log('开始获取客户档案信息, 客户编号:', customerNumber);

            const response = await fetch(`${API_BASE_URL}/customer-profile/${customerNumber}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error(`客户编号 ${customerNumber} 不存在`);
                }
                throw new Error(`HTTP错误! 状态: ${response.status}`);
            }

            const profileData = await response.json();
            console.log('成功获取客户档案信息:', profileData);

            return profileData;
        } catch (error) {
            console.error('获取客户档案信息失败:', error);
            throw error;
        }
    }

    /**
     * 根据客户ID获取客户档案基本信息
     * @param {number} customerId 客户ID
     * @returns {Promise<Object>} 客户档案信息
     */
    async function fetchCustomerProfileById(customerId) {
        try {
            console.log('开始获取客户档案信息, 客户ID:', customerId);

            const response = await fetch(`${API_BASE_URL}/customer-profile-by-id/${customerId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error(`客户ID ${customerId} 不存在`);
                }
                throw new Error(`HTTP错误! 状态: ${response.status}`);
            }

            const profileData = await response.json();
            console.log('成功获取客户档案信息:', profileData);

            return profileData;
        } catch (error) {
            console.error('获取客户档案信息失败:', error);
            throw error;
        }
    }

    /**
     * 填充客户基本信息到页面
     * @param {Object} profile 客户档案信息
     */
    function fillCustomerBasicInfo(profile) {
        console.log('开始填充客户基本信息到页面:', profile);

        // 使用现有的setInfoItemContent函数填充信息
        if (typeof window.setInfoItemContent === 'function') {
            window.setInfoItemContent('customer-name', profile.name || '-');
            window.setInfoItemContent('customer-gender', profile.gender || '-');
            window.setInfoItemContent('customer-age', profile.age ? `${profile.age}岁` : '-');
            window.setInfoItemContent('customer-birthday', profile.birthday || '-');
            window.setInfoItemContent('customer-idcard', profile.customerNumber || '-');
            window.setInfoItemContent('customer-phone', profile.phone || '-');
            window.setInfoItemContent('customer-email', profile.email || '-');
            window.setInfoItemContent('customer-address', profile.address || '-');
            window.setInfoItemContent('customer-height', profile.height ? `${profile.height}cm` : '-');
            window.setInfoItemContent('customer-weight', profile.weight ? `${profile.weight}kg` : '-');
            window.setInfoItemContent('customer-marital', profile.maritalStatus || '-');
            window.setInfoItemContent('customer-occupation', profile.occupation || '-');
            window.setInfoItemContent('customer-blood-type', profile.bloodType || '-');
            window.setInfoItemContent('customer-emergency-contact', profile.emergencyContact || '-');
            window.setInfoItemContent('customer-emergency-phone', profile.emergencyPhone || '-');
            window.setInfoItemContent('customer-check-group', profile.checkGroupName || '-');
            window.setInfoItemContent('customer-insurance-type', profile.insuranceType || '-');
            window.setInfoItemContent('contact-customer-name', profile.name || '-');
            window.setInfoItemContent('contact-customer-phone', profile.phone || '-');

            // 更新联系客户标签页中显示的电话号码
            const phoneDisplayEl = document.getElementById('customer-phone-display');
            if (phoneDisplayEl && profile.phone) {
                // 检查是否有格式化电话号码的函数
                const formattedPhone = typeof window.formatPhone === 'function' ?
                    window.formatPhone(profile.phone) : profile.phone;
                phoneDisplayEl.textContent = formattedPhone;
            }
        } else {
            console.warn('setInfoItemContent函数不存在，使用直接DOM操作');
            // 备用方案：直接操作DOM
            const fields = {
                'customer-name': profile.name,
                'customer-gender': profile.gender,
                'customer-age': profile.age ? `${profile.age}岁` : '-',
                'customer-birthday': profile.birthday,
                'customer-idcard': profile.customerNumber,
                'customer-phone': profile.phone,
                'customer-email': profile.email,
                'customer-address': profile.address,
                'customer-height': profile.height ? `${profile.height}cm` : '-',
                'customer-weight': profile.weight ? `${profile.weight}kg` : '-',
                'customer-marital': profile.maritalStatus,
                'customer-occupation': profile.occupation,
                'customer-blood-type': profile.bloodType,
                'customer-emergency-contact': profile.emergencyContact,
                'customer-emergency-phone': profile.emergencyPhone,
                'customer-insurance-type': profile.insuranceType,
                'contact-customer-name': profile.name,
                'contact-customer-phone': profile.phone,
            };

            Object.entries(fields).forEach(([id, value]) => {
                const element = document.getElementById(id);
                if (element) {
                    element.textContent = value || '-';
                }
            });

            // 更新联系客户标签页中显示的电话号码
            const phoneDisplayEl = document.getElementById('customer-phone-display');
            if (phoneDisplayEl && profile.phone) {
                // 检查是否有格式化电话号码的函数
                const formattedPhone = typeof window.formatPhone === 'function' ?
                    window.formatPhone(profile.phone) : profile.phone;
                phoneDisplayEl.textContent = formattedPhone;
            }
        }

        console.log('客户基本信息填充完成');
    }

    /**
     * 加载客户档案数据
     * @param {string|number} customerIdOrNumber 客户ID或客户编号
     */
    async function loadCustomerProfile(customerIdOrNumber) {
        try {
            // 显示加载状态
            const loadingElement = document.getElementById('loading');
            const mainContent = document.getElementById('main-content');

            if (loadingElement) loadingElement.style.display = 'block';
            if (mainContent) mainContent.style.display = 'none';

            let profile;

            // 判断是ID还是身份证号
            if (customerIdOrNumber && customerIdOrNumber.toString().length > 10) {
                // 身份证号，使用原有方法
                profile = await fetchCustomerProfile(customerIdOrNumber);
            } else {
                // 数字ID，使用新方法
                profile = await fetchCustomerProfileById(customerIdOrNumber);
            }

            // 填充到页面
            fillCustomerBasicInfo(profile);

            // 隐藏加载状态，显示主内容
            if (loadingElement) loadingElement.style.display = 'none';
            if (mainContent) mainContent.style.display = 'block';

            // 更新页面标题（仅更新文本部分，保留图标）
            const pageTitleText = document.getElementById('archive-title-text');
            if (pageTitleText) {
                pageTitleText.textContent = `客户档案 - ${profile.name}`;
            } else {
                // 兼容旧结构
                const pageTitle = document.querySelector('.column-header h3');
                if (pageTitle) {
                    // 这种方式会覆盖掉转诊图标，因此尽量使用上面的方式
                    pageTitle.innerHTML = `<i class="fas fa-user-circle me-2 text-primary"></i>客户档案 - ${profile.name}`;
                }
            }

            // 更新随访操作面板信息
            updateFollowupPanelInfo(profile);

            return profile;
        } catch (error) {
            console.error('加载客户档案失败:', error);

            // 隐藏加载状态
            const loadingElement = document.getElementById('loading');
            if (loadingElement) loadingElement.style.display = 'none';

            // 显示错误信息
            if (typeof window.showMessage === 'function') {
                window.showMessage(`加载客户档案失败: ${error.message}`, 'error');
            } else {
                alert(`加载客户档案失败: ${error.message}`);
            }

            throw error;
        }
    }

    /**
     * 初始化客户档案模块
     */
    function initializeCustomerProfile() {
        console.log('初始化客户档案模块');

        // 从URL参数获取客户ID
        const urlParams = new URLSearchParams(window.location.search);
        const customerId = urlParams.get('customerId');

        if (!customerId) {
            console.error('缺少客户ID参数');
            if (typeof window.showMessage === 'function') {
                window.showMessage('缺少客户ID参数', 'error');
            }
            return;
        }

        console.log('客户ID:', customerId);

        // 加载客户档案
        loadCustomerProfile(customerId).catch(error => {
            console.error('初始化客户档案失败:', error);
        });
    }

    /**
     * 更新随访操作面板中的客户信息
     * @param {Object} profile 客户档案信息
     */
    function updateFollowupPanelInfo(profile) {
        console.log('更新随访操作面板的客户信息:', profile);

        // 检查是否有updateCustomerContactInfo函数（在customer-health.js中定义）
        if (typeof window.updateCustomerContactInfo === 'function') {
            // 调用现有函数更新随访操作面板
            window.updateCustomerContactInfo();
        } else {
            console.warn('updateCustomerContactInfo函数不存在，使用直接DOM操作');

            // 直接更新联系客户标签页中的客户信息
            const nameEl = document.getElementById('contact-customer-name');
            const phoneEl = document.getElementById('contact-customer-phone');
            const phoneDisplayEl = document.getElementById('customer-phone-display');

            if (nameEl && profile.name) nameEl.textContent = profile.name;

            if (phoneEl && profile.phone) {
                // 检查是否有格式化电话号码的函数
                const formattedPhone = typeof window.formatPhone === 'function' ?
                    window.formatPhone(profile.phone) : profile.phone;
                phoneEl.textContent = formattedPhone;
            }

            if (phoneDisplayEl && profile.phone) {
                // 检查是否有格式化电话号码的函数
                const formattedPhone = typeof window.formatPhone === 'function' ?
                    window.formatPhone(profile.phone) : profile.phone;
                phoneDisplayEl.textContent = formattedPhone;
            }
        }
    }

    // 暴露API到全局
    window.CustomerProfileAPI = {
        fetchCustomerProfile,
        fetchCustomerProfileById,
        fillCustomerBasicInfo,
        loadCustomerProfile,
        updateFollowupPanelInfo,
        initializeCustomerProfile
    };

    // 在DOM加载完成后自动初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeCustomerProfile);
    } else {
        // 如果DOM已经加载完成，立即初始化
        setTimeout(initializeCustomerProfile, 100);
    }

})();
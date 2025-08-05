/**
 * 客户体检记录管理模块
 * Customer Medical Records Manager
 * 
 * 功能包括：
 * - 体检记录数据加载和渲染
 * - 折叠卡片交互
 * - 阳性指标解读
 * - 体检记录操作（查看、下载、编辑等）
 * - 体格测量和检查项目展示
 */

class CustomerMedicalRecords {
    constructor() {
        this.currentCustomer = null;
        this.container = null;
        this.isInitialized = false;
    }

    /**
     * 初始化体检记录模块
     */
    init() {
        if (this.isInitialized) return;
        
        console.log('初始化客户体检记录模块');
        this.container = document.getElementById('exam-records-list');
        this.setupEventListeners();
        this.injectStyles();
        this.isInitialized = true;
    }

    /**
     * 注入必要的样式
     */
    injectStyles() {
        if (document.getElementById('customer-medical-records-styles')) {
            return; // 已经注入过了
        }
        
        const style = document.createElement('style');
        style.id = 'customer-medical-records-styles';
        style.textContent = `
            /* 测量网格样式 */
            .measurements-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                gap: 12px;
                margin-top: 12px;
            }
            
            .measurement-item {
                background: #f8f9fa;
                padding: 12px;
                border-radius: 6px;
                text-align: center;
                border: 1px solid #e9ecef;
            }
            
            .measurement-label {
                font-size: 12px;
                color: #6c757d;
                margin-bottom: 4px;
            }
            
            .measurement-value {
                font-size: 16px;
                font-weight: 600;
                color: #212529;
            }
            
            .measurement-value .unit {
                font-size: 12px;
                color: #6c757d;
                font-weight: 400;
            }
            
            /* 检查项目样式 */
            .exam-sub-item {
                border: 1px solid #e9ecef;
                border-radius: 6px;
                overflow: hidden;
            }
            
            .exam-sub-header {
                background: #f8f9fa;
                padding: 12px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid #e9ecef;
            }
            
            .exam-sub-title {
                font-size: 14px;
                font-weight: 600;
                color: #495057;
                margin: 0;
            }
            
            .exam-sub-content {
                padding: 12px;
            }
            
            /* 检查项目容器和表头样式 */
            .exam-items-container {
                margin-top: 10px;
            }
            
            .exam-items-header {
                display: grid;
                grid-template-columns: 2fr 2fr 1fr 1.5fr 1fr;
                gap: 10px;
                background: #f8f9fa;
                padding: 10px;
                border: 1px solid #dee2e6;
                border-bottom: none;
                border-radius: 6px 6px 0 0;
                font-weight: 600;
                font-size: 13px;
                color: #495057;
            }
            
            .exam-header-item {
                text-align: center;
                padding: 4px;
            }
            
            .exam-items-grid {
                border: 1px solid #dee2e6;
                border-top: none;
                border-radius: 0 0 6px 6px;
                overflow: hidden;
            }
            
            .exam-item {
                display: grid;
                grid-template-columns: 2fr 2fr 1fr 1.5fr 1fr;
                gap: 10px;
                padding: 10px;
                border-bottom: 1px solid #e9ecef;
                align-items: center;
            }
            
            .exam-item:last-child {
                border-bottom: none;
            }
            
            /* 异常行整行变红 */
            .exam-item.abnormal-row {
                background-color: #fff5f5;
                border-left: 3px solid #f56565;
            }
            
            .exam-item-name,
            .exam-item-value,
            .exam-item-unit,
            .exam-item-reference {
                text-align: center;
                font-size: 13px;
                padding: 4px;
            }
            
            .exam-item-status {
                text-align: center;
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 500;
            }
            
            /* 状态颜色样式 - 与AdviceEdit_MedicalRecords.js保持一致 */
            .status-normal {
                background: #d4edda;
                color: #155724;
            }
            
            .status-abnormal {
                background: #f8d7da;
                color: #721c24;
            }
            
            .status-low {
                background: #d1ecf1;
                color: #0c5460;
            }
            
            .status-high {
                background: #f8d7da;
                color: #721c24;
            }
            
            .status-warning {
                background: #fff3cd;
                color: #856404;
            }
            
            .exam-results-table {
                margin-bottom: 0;
            }
            
            .exam-results-table th {
                background: #f8f9fa;
                font-size: 12px;
                padding: 8px;
                border: 1px solid #dee2e6;
            }
            
            .exam-results-table td {
                font-size: 13px;
                padding: 8px;
                border: 1px solid #dee2e6;
            }
            
            /* 诊断标签样式 */
            .diagnosis-list {
                margin-top: 8px;
            }
            
            .bg-danger-soft {
                background-color: #f8d7da !important;
            }
            
            /* 影像结果样式 */
            .imaging-result {
                font-size: 14px;
                line-height: 1.6;
                color: #495057;
            }
        `;
        
        document.head.appendChild(style);
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        console.log('🎯 设置体检记录事件监听器');
        
        // 监听体检记录选项卡激活事件
        const examTab = document.querySelector('a[href="#exam-records-tab"]');
        console.log('📑 体检记录选项卡元素:', examTab);
        
        if (examTab) {
            examTab.addEventListener('shown.bs.tab', () => {
                console.log('📋 体检记录选项卡被激活');
                this.loadExamRecordsData();
            });
            
            // 也监听点击事件，作为备用
            examTab.addEventListener('click', () => {
                console.log('🖱️ 体检记录选项卡被点击');
                setTimeout(() => this.loadExamRecordsData(), 100);
            });
        }

        // 如果当前选项卡已经是活跃状态，直接加载数据
        const examTabPane = document.getElementById('exam-records-tab');
        console.log('📄 体检记录选项卡面板:', examTabPane);
        
        if (examTabPane && examTabPane.classList.contains('active')) {
            console.log('🎯 体检记录选项卡当前是活跃状态，直接加载数据');
            this.loadExamRecordsData();
        }
        
        // 延迟检查，确保DOM完全加载
        setTimeout(() => {
            const examTabAfterDelay = document.querySelector('a[href="#exam-records-tab"]');
            const examTabPaneAfterDelay = document.getElementById('exam-records-tab');
            console.log('⏰ 延迟检查 - 选项卡:', examTabAfterDelay);
            console.log('⏰ 延迟检查 - 面板:', examTabPaneAfterDelay);
            
            if (examTabPaneAfterDelay && examTabPaneAfterDelay.classList.contains('active')) {
                console.log('⏰ 延迟检查发现选项卡是活跃的，加载数据');
                this.loadExamRecordsData();
            }
        }, 1000);
    }

    /**
     * 加载体检记录数据
     */
    async loadExamRecordsData() {
        console.log('🔍 开始加载体检记录数据');
        console.log('🌐 当前URL:', window.location.href);
        
        try {
            // 获取当前客户ID
            const urlParams = new URLSearchParams(window.location.search);
            const customerId = urlParams.get('customerId') || window.currentCustomerId;
            
            console.log('📋 URL参数:', Object.fromEntries(urlParams));
            console.log('👤 客户ID:', customerId);
            console.log('🌍 全局客户ID:', window.currentCustomerId);
            
            if (!customerId) {
                console.warn('⚠️ 未找到客户ID，使用模拟数据');
                this.renderFallbackExamData();
                return;
            }
            
            console.log('🚀 开始加载客户体检记录，客户ID:', customerId);
            
            // 直接调用基于客户ID的体检记录加载函数
            await this.loadAllPhysicalExamRecordsByCustomerId(customerId);
            
        } catch (error) {
            console.error('❌ 加载体检记录出错:', error);
            this.renderFallbackExamData();
        }
    }

    /**
     * 获取当前订单ID
     */
    async getCurrentOrderId() {
        // 尝试从多个可能的位置获取订单ID
        const orderIdElement = document.getElementById('order-id');
        if (orderIdElement) {
            return orderIdElement.value;
        }
        
        // 从URL参数获取
        const urlParams = new URLSearchParams(window.location.search);
        let orderId = urlParams.get('orderId');
        if (orderId) {
            return orderId;
        }
        
        // 从全局变量获取
        if (window.currentOrderId) {
            return window.currentOrderId;
        }
        
        // 如果没有订单ID，但有客户ID，尝试获取该客户的第一个订单
        const customerId = urlParams.get('customerId') || window.currentCustomerId;
        if (customerId) {
            try {
                console.log(`基于客户ID ${customerId} 获取订单`);
                const response = await fetch(`/api/orders/by-customer/${customerId}`);
                if (response.ok) {
                    const ordersData = await response.json();
                    let orders = [];
                    
                    // 适配不同格式的API返回
                    if (Array.isArray(ordersData)) {
                        orders = ordersData;
                    } else if (ordersData.data && Array.isArray(ordersData.data)) {
                        orders = ordersData.data;
                    } else if (ordersData.code === 200 && ordersData.data && Array.isArray(ordersData.data)) {
                        orders = ordersData.data;
                    }
                    
                    // 过滤有效订单并按时间排序，取最新的订单
                    const validOrders = orders.filter(order => {
                        return order.Order_Code || order.Order_Time || order.pkg_name || order.Check_Group_Name;
                    }).sort((a, b) => {
                        const dateA = a.Order_Time ? new Date(a.Order_Time) : new Date(0);
                        const dateB = b.Order_Time ? new Date(b.Order_Time) : new Date(0);
                        return dateB - dateA; // 最新的在前
                    });
                    
                    if (validOrders.length > 0) {
                        orderId = validOrders[0].ID;
                        console.log(`找到客户${customerId}的最新订单ID: ${orderId}`);
                        return orderId;
                    }
                }
            } catch (error) {
                console.error('获取客户订单失败:', error);
            }
        }
        
        return null;
    }

    /**
     * 基于客户ID加载所有体检记录 - 采用与AdviceEdit_MedicalRecords.js相同的逻辑
     */
    async loadAllPhysicalExamRecordsByCustomerId(customerId) {
        try {
            console.log('🏥 开始加载体检记录，客户ID:', customerId);
            console.log('📦 容器元素:', this.container);
            
            if (!customerId) {
                console.error('未找到客户ID');
                if (this.container) {
                    this.container.innerHTML = '<div class="alert alert-danger">未找到客户ID，无法加载体检记录</div>';
                }
                return;
            }
            
            // 检查是否已经加载过，避免重复加载
            if (this.container && this.container.dataset.loaded === 'true') {
                console.log('✅ 体检记录已加载，跳过重复加载');
                return;
            }
            
            // 获取客户的所有订单
            console.log(`请求客户所有订单API: /api/orders/by-customer/${customerId}`);
            const allOrdersResponse = await fetch(`/api/orders/by-customer/${customerId}`);
            
            if (!allOrdersResponse.ok) {
                throw new Error(`获取客户所有订单失败: ${allOrdersResponse.status} ${allOrdersResponse.statusText}`);
            }
            
            // 解析订单数据，适配新格式 - 与AdviceEdit_MedicalRecords.js完全一致
            const allOrdersData = await allOrdersResponse.json();
            let allOrders = [];
            
            // 正确处理不同格式的返回数据
            if (Array.isArray(allOrdersData)) {
                allOrders = allOrdersData;
            } else if (allOrdersData.data && Array.isArray(allOrdersData.data)) {
                allOrders = allOrdersData.data;
            } else if (allOrdersData.code === 200 && allOrdersData.data && Array.isArray(allOrdersData.data)) {
                // 处理带有code和message的新格式API响应
                allOrders = allOrdersData.data;
            }
            
            // 过滤掉可能混入的客户数据（有些API会将客户ID作为订单返回）
            allOrders = allOrders.filter(order => {
                // 确保它是订单而不是客户ID
                return order.Order_Code || order.Order_Time || order.pkg_name || order.Check_Group_Name;
            });
            
            // 处理订单数据，确保pkg_name字段有值
            allOrders = allOrders.map(order => {
                // 如果pkg_name为空，直接设置为"暂无套餐"
                if (!order.pkg_name) {
                    order.pkg_name = '暂无套餐';
                }
                return order;
            });
            
            console.log('客户所有订单 (过滤后):', allOrders);
            
            // 处理没有订单的情况
            if (allOrders.length === 0) {
                if (this.container) {
                    this.container.innerHTML = '<div class="alert alert-info">暂无体检记录数据</div>';
                }
                return;
            }
            
            // 请求体检记录数据
            console.log(`请求体检记录API: /api/physical-exam-record/by-customer/${customerId}`);
            const response = await fetch(`/api/physical-exam-record/by-customer/${customerId}`);
            
            if (!response.ok) {
                throw new Error(`获取体检记录失败: ${response.status} ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('通过客户ID获取的体检记录数据:', data);
            
            // 基于所有订单创建记录，确保每个订单都显示 - 与AdviceEdit_MedicalRecords.js完全一致
            const orderBasedRecords = allOrders.map(order => {
                // 查找对应的体检记录
                const matchedRecord = data && data.length > 0 ? 
                    data.find(record => record.orderId === order.ID) : null;
                
                // 如果有匹配的体检记录，使用体检记录数据，否则使用订单数据创建基础记录
                return matchedRecord || {
                    ID: order.ID,
                    userId: order.Customer_ID,
                    orderId: order.ID,
                    Order_ID: order.ID,
                    exam_date: order.Order_Time,
                    pkg_name: order.pkg_name || '暂无套餐',
                    height: null,
                    weight: null,
                    bmi: null
                };
            });
            
            console.log('基于订单创建的完整记录:', orderBasedRecords);
            
            // 渲染体检记录
            await this.renderMultiPhysicalExamRecords(orderBasedRecords, allOrders, null);
            
            // 标记为已加载，避免重复加载
            if (this.container) {
                this.container.dataset.loaded = 'true';
            }
            
        } catch (error) {
            console.error('加载体检记录出错:', error);
            if (this.container) {
                this.container.innerHTML = `<div class="alert alert-danger">加载体检记录失败: ${error.message}</div>`;
            }
        }
    }

    /**
     * 加载客户的所有体检记录（基于订单ID - 保留原有接口）
     */
    async loadAllPhysicalExamRecords(orderId) {
        try {
            console.log('开始加载体检记录，订单ID:', orderId);
            
            // 检查是否已经加载过，避免重复加载
            if (this.container && this.container.dataset.loaded === 'true') {
                console.log('体检记录已加载，跳过重复加载');
                return;
            }
            
            // 首先获取当前订单信息以获取客户ID
            console.log(`请求客户订单API: /api/orders/${orderId}`);
            let orderResponse = await fetch(`/api/orders/${orderId}`);
            
            if (!orderResponse.ok) {
                throw new Error(`获取订单信息失败: ${orderResponse.status} ${orderResponse.statusText}`);
            }
            
            let orderData = await orderResponse.json();
            console.log('获取的订单数据:', orderData);
            
            // 适配不同格式的API返回
            let orderDetails;
            if (Array.isArray(orderData)) {
                orderDetails = orderData[0];
            } else if (orderData.data && Array.isArray(orderData.data)) {
                orderDetails = orderData.data[0];
            } else {
                orderDetails = orderData;
            }
            
            const customerId = orderDetails?.Customer_ID || orderDetails?.customer_id;
            
            if (!customerId) {
                throw new Error('未能从订单数据中获取客户ID');
            }
            
            console.log('提取的客户ID:', customerId);
            
            // 获取客户的所有订单
            console.log(`请求客户所有订单API: /api/orders/by-customer/${customerId}`);
            const allOrdersResponse = await fetch(`/api/orders/by-customer/${customerId}`);
            
            if (!allOrdersResponse.ok) {
                throw new Error(`获取客户所有订单失败: ${allOrdersResponse.status} ${allOrdersResponse.statusText}`);
            }
            
            // 解析订单数据，适配新格式
            const allOrdersData = await allOrdersResponse.json();
            let allOrders = [];
            
            if (Array.isArray(allOrdersData)) {
                allOrders = allOrdersData;
            } else if (allOrdersData.data && Array.isArray(allOrdersData.data)) {
                allOrders = allOrdersData.data;
            } else if (allOrdersData.code === 200 && allOrdersData.data && Array.isArray(allOrdersData.data)) {
                allOrders = allOrdersData.data;
            }
            
            // 过滤订单数据并确保pkg_name字段
            allOrders = allOrders.filter(order => {
                return order.Order_Code || order.Order_Time || order.pkg_name || order.Check_Group_Name;
            }).map(order => {
                if (!order.pkg_name) {
                    order.pkg_name = '暂无套餐';
                }
                return order;
            });
            
            console.log('客户所有订单 (过滤后):', allOrders);
            
            // 请求体检记录数据
            console.log(`请求体检记录API: /api/physical-exam-record/by-customer/${customerId}`);
            const response = await fetch(`/api/physical-exam-record/by-customer/${customerId}`);
            
            if (!response.ok) {
                throw new Error(`获取体检记录失败: ${response.status} ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('通过客户ID获取的体检记录数据:', data);
            
            // 基于所有订单创建记录
            const orderBasedRecords = allOrders.map(order => {
                const matchedRecord = data && data.length > 0 ? 
                    data.find(record => record.orderId === order.ID) : null;
                
                return matchedRecord || {
                    ID: order.ID,
                    userId: order.Customer_ID,
                    orderId: order.ID,
                    Order_ID: order.ID,
                    exam_date: order.Order_Time,
                    pkg_name: order.pkg_name || '暂无套餐',
                    height: null,
                    weight: null,
                    bmi: null
                };
            });
            
            console.log('基于订单创建的完整记录:', orderBasedRecords);
            
            // 渲染体检记录
            await this.renderMultiPhysicalExamRecords(orderBasedRecords, allOrders, orderId);
            
            // 标记为已加载
            if (this.container) {
                this.container.dataset.loaded = 'true';
            }
            
        } catch (error) {
            console.error('加载体检记录出错:', error);
            if (this.container) {
                this.container.innerHTML = `<div class="alert alert-danger">加载体检记录失败: ${error.message}</div>`;
            }
        }
    }

    /**
     * 获取当前客户数据
     */
    getCurrentCustomer() {
        // 优先从当前加载的客户数据获取
        if (window.currentCustomer) {
            return window.currentCustomer;
        } 
        
        if (window.currentCustomerId && window.sampleData) {
            return window.sampleData.customers.find(c => c.id === window.currentCustomerId);
        } 
        
        if (window.sampleData && window.sampleData.customers.length > 0) {
            // 使用第一个客户作为示例
            return window.sampleData.customers[0];
        }
        
        return null;
    }

    /**
     * 创建模拟客户数据
     */
    createMockCustomer() {
        return {
            id: 1,
            name: '张三',
            idCard: '110101199001011234'
        };
    }

    /**
     * 渲染多个体检记录 - 采用与AdviceEdit_MedicalRecords.js相同的逻辑
     */
    async renderMultiPhysicalExamRecords(records, orders, currentOrderId) {
        if (!this.container) return;
        
        // 清空容器
        this.container.innerHTML = '';
        
        console.log('📋 开始渲染体检记录，记录数:', records?.length, '订单数:', orders?.length);
        
        // 如果没有记录，显示提示信息
        if (!records || records.length === 0) {
            this.container.innerHTML = '<div class="alert alert-info">暂无体检记录数据</div>';
            return;
        }
        
        // 由于传入的records已经是基于订单创建的，每个record对应一个order，直接渲染
        // 按日期排序，最新的在前面 - 与AdviceEdit_MedicalRecords.js完全一致
        const sortedRecords = records.sort((a, b) => {
            const dateA = a.exam_date ? new Date(a.exam_date) : new Date(0);
            const dateB = b.exam_date ? new Date(b.exam_date) : new Date(0);
            return dateB - dateA;
        });
        
        console.log('📅 按日期排序后的记录:', sortedRecords);
        
        // 转换为原有格式并渲染
        for (let i = 0; i < sortedRecords.length; i++) {
            const record = sortedRecords[i];
            const order = orders.find(o => o.ID === record.orderId) || {
                ID: record.orderId,
                pkg_name: record.pkg_name,
                Order_Time: record.exam_date,
                Order_Code: '',
                data_source_name: '未知医院'
            };
            
            console.log(`🏥 处理第${i+1}个记录:`, {
                recordId: record.ID,
                orderId: order.ID,
                pkgName: order.pkg_name,
                examDate: record.exam_date
            });
            
            // 获取医院信息和报告信息
            const hospitalName = await this.getHospitalName(order);
            const reportInfo = await this.getReportInfo(order.ID);
            
            // 获取诊断情况
            const diagnosisData = await this.getDiagnosisData(order.ID);
            
            // 转换为原有的exam对象格式
            const examData = {
                id: order.ID,
                packageName: order.pkg_name || '暂无套餐',
                hospital: hospitalName,
                examDate: order.Order_Time ? new Date(order.Order_Time).toLocaleDateString('zh-CN') : '未知日期',
                orderNo: order.Order_Code || '无订单号',
                status: '已完成',
                reportUrl: reportInfo.hasReport ? reportInfo.url : '#',
                positiveIndicators: diagnosisData, // 诊断情况作为阳性指标
                // 添加体检记录的体格测量数据
                physicalData: {
                    height: record.height,
                    weight: record.weight,
                    bmi: record.bmi,
                    systolic_pressure: record.systolic_pressure,
                    diastolic_pressure: record.diastolic_pressure,
                    waist: record.waist,
                    hip: record.hip,
                    bust: record.bust
                }
            };
            
            console.log(`📝 生成的examData:`, examData);
            
            // 使用原有的renderExamCard函数
            const examCardHTML = this.renderExamCard(examData);
            this.container.insertAdjacentHTML('beforeend', examCardHTML);
            
            // 异步加载检查项目数据
            this.loadExamItemsForRecord(examData.id);
        }
        
        console.log('✅ 体检记录渲染完成，总共渲染了', sortedRecords.length, '条记录');
    }

    /**
     * 获取医院名称
     */
    async getHospitalName(order) {
        try {
            if (order.data_source_name) {
                return order.data_source_name;
            }
            
            // 如果订单中没有医院信息，尝试从API获取
            const orderResponse = await fetch(`/api/orders/${order.ID}`);
            if (orderResponse.ok) {
                const orderData = await orderResponse.json();
                const orderInfo = Array.isArray(orderData) ? (orderData[0] || {}) : 
                               (orderData.data && Array.isArray(orderData.data)) ? (orderData.data[0] || {}) : 
                               orderData;
                return orderInfo.data_source_name || '未知医院';
            }
        } catch (error) {
            console.error('获取医院信息失败:', error);
        }
        return '未知医院';
    }

    /**
     * 获取电子报告信息
     */
    async getReportInfo(orderId) {
        try {
            const reportResponse = await fetch(`/api/orders/report/${orderId}`);
            if (reportResponse.ok) {
                const reportData = await reportResponse.json();
                if (reportData && reportData.reportUrl) {
                    return {
                        hasReport: true,
                        url: reportData.reportUrl
                    };
                }
            }
        } catch (error) {
            console.error('获取报告信息失败:', error);
        }
        return {
            hasReport: false,
            url: ''
        };
    }

    /**
     * 获取诊断数据
     */
    async getDiagnosisData(orderId) {
        try {
            const orderResponse = await fetch(`/api/orders/${orderId}`);
            if (orderResponse.ok) {
                const orderData = await orderResponse.json();
                const orderInfo = Array.isArray(orderData) ? (orderData[0] || {}) : 
                               (orderData.data && Array.isArray(orderData.data)) ? (orderData.data[0] || {}) : 
                               orderData;
                
                // 获取诊断情况
                const diagnosisNames =
                    orderInfo.diagnosis_names ||
                    orderInfo.diagnosisNames ||
                    orderInfo.DiagnosisNames ||
                    orderInfo.diagnosis_name ||
                    '';
                
                if (diagnosisNames) {
                    const normalizedDiagnosisNames = diagnosisNames.replace(/,/g, '，');
                    const diagnosisArray = normalizedDiagnosisNames
                        .split(/，|\|\|\|/)
                        .map((name) => name.trim())
                        .filter(Boolean);
                    
                    // 转换为原有格式
                    return diagnosisArray.map(name => ({
                        name: name,
                        value: '阳性',
                        note: '请注意相关指标',
                        interpretation: '建议咨询医生获取详细解释'
                    }));
                }
            }
        } catch (error) {
            console.error('获取诊断数据失败:', error);
        }
        return [];
    }

    /**
     * 为特定记录加载检查项目
     */
    async loadExamItemsForRecord(orderId) {
        try {
            const container = document.getElementById(`exam-items-${orderId}`);
            if (!container) return;
            
            // 获取检查项目
            const examsResponse = await fetch(`/api/exam/by-order/${orderId}`);
            const detailsResponse = await fetch(`/api/exam-details/by-order/${orderId}`);
            
            let exams = [];
            let details = [];
            
            if (examsResponse.ok) {
                exams = await examsResponse.json();
            }
            
            if (detailsResponse.ok) {
                details = await detailsResponse.json();
            }
            
            if (exams.length === 0) {
                container.innerHTML = '<div class="text-muted text-center py-3">暂无检查项目数据</div>';
                return;
            }
            
            // 按照项目分组详情数据
            const detailsByExam = {};
            if (details && details.length > 0) {
                details.forEach((detail) => {
                    const examId = detail.Exam_Main_ID;
                    if (!detailsByExam[examId]) {
                        detailsByExam[examId] = [];
                    }
                    detailsByExam[examId].push(detail);
                });
            }
            
            // 渲染检查项目
            let html = '';
            exams.forEach((exam) => {
                const examId = exam.ID;
                const examDetails = detailsByExam[examId] || [];
                
                html += this.renderExamCategory(exam, examDetails);
            });
            
            container.innerHTML = html;
            
        } catch (error) {
            console.error('加载检查项目失败:', error);
            const container = document.getElementById(`exam-items-${orderId}`);
            if (container) {
                container.innerHTML = '<div class="text-danger text-center py-3">检查项目加载失败</div>';
            }
        }
    }

    /**
     * 渲染单个检查项目分类
     */
    renderExamCategory(exam, details) {
        const reportButton = exam.ReportURL ? 
            `<button class="btn-report btn-small" onclick="window.open('${exam.ReportURL}', '_blank')" style="margin-left: 10px;">
                <i class="fas fa-file-pdf me-1"></i>电子报告
            </button>` : '';
        
        let itemsHTML = '';
        
        if (details.length === 0) {
            itemsHTML = '<div class="text-muted">暂无详细数据</div>';
        } else {
            // 判断是否为影像类型
            const isImagingExam = details.length === 1 && 
                                 details[0].Item_Name === null && 
                                 details[0].Unit === null;
            
            if (isImagingExam) {
                // 影像类型显示文本
                itemsHTML = `<div class="imaging-result">${details[0].Text_Value || ''}</div>`;
            } else {
                // 常规检查显示表格
                const sortedDetails = details.sort((a, b) => {
                    const sortA = a.Sort !== undefined ? a.Sort : 999;
                    const sortB = b.Sort !== undefined ? b.Sort : 999;
                    return sortA - sortB;
                });
                
                // 添加表头
                itemsHTML = `
                    <div class="exam-items-container">
                        <div class="exam-items-header">
                            <div class="exam-header-item">检查项目</div>
                            <div class="exam-header-item">检测结果</div>
                            <div class="exam-header-item">单位</div>
                            <div class="exam-header-item">参考范围</div>
                            <div class="exam-header-item">状态</div>
                        </div>
                        <div class="exam-items-grid">
                `;
                
                sortedDetails.forEach((detail) => {
                    const itemName = detail.Item_Name || '';
                    const textValue = detail.Text_Value || '';
                    const unit = detail.Unit || '';
                    const refRange = detail.Ref_Range || '';
                    const resultFlag = detail.Result_Flag || '';
                    const isRisk = detail.Is_Risk || false;
                    
                    const statusClass = this.getStatusClass(resultFlag, isRisk);
                    const statusText = this.getStatusText(resultFlag);
                    
                    // 如果是异常且有Result_Flag值，整行变红
                    const rowClass = (resultFlag && isRisk === true) ? 'exam-item abnormal-row' : 'exam-item';
                    
                    itemsHTML += `
                        <div class="${rowClass}">
                            <div class="exam-item-name">${itemName}</div>
                            <div class="exam-item-value">${textValue}</div>
                            <div class="exam-item-unit">${unit}</div>
                            <div class="exam-item-reference">${refRange}</div>
                            <div class="exam-item-status ${statusClass}">${statusText}</div>
                        </div>
                    `;
                });
                
                itemsHTML += `
                        </div>
                    </div>
                `;
            }
        }
        
        return `
            <div class="exam-category">
                <div class="category-title">
                    ${exam.Exam_Name || '未知检查项目'}
                    ${reportButton}
                </div>
                ${itemsHTML}
            </div>
        `;
    }

    /**
     * 降级渲染函数 - 当主要函数不可用时使用
     */
    renderFallbackExamData() {
        if (!this.container) return;
        
        // 模拟体检记录数据
        const mockExamData = this.getMockExamData();
        
        if (mockExamData.length === 0) {
            this.container.innerHTML = `
                <div class="no-exams-message">
                    <i class="fas fa-clipboard-list"></i>
                    <div style="font-size: 16px; font-weight: 500; margin-bottom: 8px;">暂无体检记录</div>
                    <div style="font-size: 14px; opacity: 0.7;">当前客户尚未上传体检记录</div>
                </div>
            `;
            return;
        }
        
        this.container.innerHTML = mockExamData.map(exam => this.renderExamCard(exam)).join('');
    }

    /**
     * 构建单个体检记录的内容
     */
    async buildExamRecordContent(record, orderId) {
        try {
            console.log(`开始构建体检记录内容，订单ID: ${orderId}，记录:`, record);
            
            // 获取订单信息
            console.log(`请求订单API: /api/orders/${orderId}`);
            const orderResponse = await fetch(`/api/orders/${orderId}`);
            if (!orderResponse.ok) {
                console.error(`获取订单信息失败: ${orderResponse.status} ${orderResponse.statusText}`);
                return this.buildBasicContentFromRecord(record);
            }
            
            const orderData = await orderResponse.json();
            console.log(`订单 ${orderId} 数据:`, orderData);
            
            // 适配不同格式的API返回
            const orderInfo = Array.isArray(orderData) ? (orderData[0] || {}) : 
                           (orderData.data && Array.isArray(orderData.data)) ? (orderData.data[0] || {}) : 
                           orderData;
            
            // 获取诊断情况
            const diagnosisNames =
                orderInfo.diagnosis_names ||
                orderInfo.diagnosisNames ||
                orderInfo.DiagnosisNames ||
                orderInfo.diagnosis_name ||
                '';
            
            const normalizedDiagnosisNames = diagnosisNames ? diagnosisNames.replace(/,/g, '，') : '';
            const diagnosisArray = normalizedDiagnosisNames
                ? normalizedDiagnosisNames
                    .split(/，|\|\|\|/)
                    .map((name) => name.trim())
                    .filter(Boolean)
                : [];
            
            // 获取检查项目
            let exams = [];
            let details = [];
            
            try {
                const examsResponse = await fetch(`/api/exam/by-order/${orderId}`);
                if (examsResponse.ok) {
                    exams = await examsResponse.json();
                    console.log(`订单${orderId}的检查项目数据:`, exams);
                }
                
                const detailsResponse = await fetch(`/api/exam-details/by-order/${orderId}`);
                if (detailsResponse.ok) {
                    details = await detailsResponse.json();
                    console.log(`订单${orderId}的检查项目详情数据:`, details);
                }
            } catch (error) {
                console.error(`获取检查项目数据出错 (orderId: ${orderId}):`, error);
            }
            
            // 检查项目是否存在
            const hasExams = exams && exams.length > 0;
            console.log(`订单${orderId}的检查项目数量:`, exams.length);
            
            // 构建HTML - 使用原有的样式结构
            let html = `
                <!-- 诊断情况 -->
                <div class="detail-section">
                    <h6 class="detail-section-title">
                        <i class="fas fa-stethoscope text-danger"></i>
                        诊断情况
                    </h6>
                    <div class="diagnosis-list">
                        ${diagnosisArray.length > 0 
                          ? diagnosisArray.map(name => `<span class="badge bg-danger-soft text-danger me-1 mb-1">${name}</span>`).join('') 
                          : '<span class="text-muted">暂无诊断信息</span>'}
                    </div>
                </div>
                
                <!-- 体格测量 -->
                <div class="detail-section">
                    <h6 class="detail-section-title">
                        <i class="fas fa-ruler text-info"></i>
                        体格测量
                    </h6>
                    <div class="measurements-grid">
                        <div class="measurement-item">
                            <div class="measurement-label">身高</div>
                            <div class="measurement-value">${record.height || '--'} <span class="unit">cm</span></div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">体重</div>
                            <div class="measurement-value">${record.weight || '--'} <span class="unit">kg</span></div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">BMI</div>
                            <div class="measurement-value">${record.bmi || '--'}</div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">血压</div>
                            <div class="measurement-value">
                                ${record.systolic_pressure || '--'}/${record.diastolic_pressure || '--'} <span class="unit">mmHg</span>
                            </div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">腰围</div>
                            <div class="measurement-value">${record.waist || '--'} <span class="unit">cm</span></div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">臀围</div>
                            <div class="measurement-value">${record.hip || '--'} <span class="unit">cm</span></div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">胸围</div>
                            <div class="measurement-value">${record.bust || '--'} <span class="unit">cm</span></div>
                        </div>
                    </div>
                </div>
            `;
            
            // 添加检查项目
            html += `
                <!-- 检查项目 -->
                <div class="detail-section">
                    <h6 class="detail-section-title">
                        <i class="fas fa-microscope text-success"></i>
                        检查项目
                    </h6>
                    <div class="exam-items-container">
            `;
            
            if (hasExams) {
                // 按照项目分组详情数据
                const detailsByExam = {};
                if (details && details.length > 0) {
                    details.forEach((detail) => {
                        const examId = detail.Exam_Main_ID;
                        if (!detailsByExam[examId]) {
                            detailsByExam[examId] = [];
                        }
                        detailsByExam[examId].push(detail);
                    });
                }
                
                // 渲染每个检查项目
                exams.forEach((exam) => {
                    const examId = exam.ID;
                    const examDetails = detailsByExam[examId] || [];
                    
                    // 判断检查类型
                    const isImagingExam = this.isImagingType(examDetails);
                    
                    if (isImagingExam) {
                        // 渲染影像类型检查（如肝胆脾检查）
                        html += this.renderImagingExamWithStyles(exam, examDetails);
                    } else {
                        // 渲染常规检查（如血常规）
                        html += this.renderRegularExamWithStyles(exam, examDetails);
                    }
                });
            } else {
                // 没有检查项目数据，显示提示信息
                html += `<div class="text-muted text-center py-3">暂无检查项目数据</div>`;
            }
            
            html += `
                    </div>
                </div>
            `;
            
            return html;
        } catch (error) {
            console.error('构建体检记录内容出错:', error);
            return `<div class="alert alert-danger">加载体检记录详情失败: ${error.message}</div>`;
        }
    }

    /**
     * 从记录中构建基本内容（当无法获取订单信息时使用）
     */
    buildBasicContentFromRecord(record) {
        return `
            <!-- 体格测量 -->
            <div class="physical-measurements-container">
                <h3>体格测量</h3>
                <div class="row">
                    <div class="col-lg-3 col-md-4 col-6 mb-3">
                        <div class="measurement-item">
                            <div class="measurement-label">身高</div>
                            <div class="measurement-value">${record.height || '--'} <span class="unit">cm</span></div>
                        </div>
                    </div>
                    <div class="col-lg-3 col-md-4 col-6 mb-3">
                        <div class="measurement-item">
                            <div class="measurement-label">体重</div>
                            <div class="measurement-value">${record.weight || '--'} <span class="unit">kg</span></div>
                        </div>
                    </div>
                    <div class="col-lg-3 col-md-4 col-6 mb-3">
                        <div class="measurement-item">
                            <div class="measurement-label">BMI</div>
                            <div class="measurement-value">${record.bmi || '--'}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 获取模拟体检记录数据
     */
    getMockExamData() {
        return [
            {
                examId: 'E20240115001',
                packageName: '高端全身体检套餐',
                hospital: '北京协和医院',
                orderNo: 'ORDER20240115001',
                examDate: '2024-01-15',
                status: '已完成',
                reportUrl: '#',
                positiveIndicators: [
                    {
                        name: '血脂异常',
                        value: '总胆固醇 5.8 mmol/L',
                        note: '总胆固醇偏高，存在心血管疾病风险',
                        interpretation: '总胆固醇是评估心血管疾病风险的重要指标。当总胆固醇水平超过5.2mmol/L时，被认为是高胆固醇血症，会增加动脉粥样硬化和冠心病的风险。',
                        dietAdvice: '减少饱和脂肪和胆固醇摄入，多食用富含纤维的食物如燕麦、豆类、蔬菜和水果。避免油炸食品和高脂肪肉类。',
                        exerciseAdvice: '建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。运动可以提高HDL胆固醇，改善血脂代谢。',
                        treatmentAdvice: '建议3个月后复查血脂，如生活方式干预后仍异常，可考虑他汀类药物治疗。定期监测肝功能。'
                    },
                    {
                        name: '肝功能异常', 
                        value: 'ALT 52 U/L',
                        note: '丙氨酸氨基转移酶轻度升高',
                        interpretation: 'ALT是肝细胞损伤的敏感指标。轻度升高可能与脂肪肝、药物、饮酒或其他肝脏疾病有关。',
                        dietAdvice: '避免高脂、高糖食物，减少酒精摄入，多食用新鲜蔬菜水果，保持营养均衡。',
                        exerciseAdvice: '适量运动有助于改善脂肪肝，建议每周3-4次中等强度运动，每次30-45分钟。',
                        treatmentAdvice: '建议1个月后复查肝功能，排除药物性肝损伤，必要时进行肝脏超声检查。'
                    }
                ]
            },
            {
                examId: 'E20240120001', 
                packageName: '女性专项体检套餐',
                hospital: '北京大学第一医院',
                orderNo: 'ORDER20240120001',
                examDate: '2024-01-20',
                status: '已完成',
                reportUrl: '#',
                positiveIndicators: []
            }
        ];
    }

    /**
     * 判断是否为影像类型检查
     */
    isImagingType(details) {
        // 如果只有一个detail且itemName和unit都为null，则为影像类型
        return (
            details.length === 1 && 
            details[0] && 
            details[0].Item_Name === null && 
            details[0].Unit === null
        );
    }

    /**
     * 渲染影像类型检查
     */
    renderImagingExam(exam, details) {
        const detail = details[0] || {};
        const text = detail.Text_Value || '';
        
        // 添加电子报告按钮，如果有URL的话
        const reportButton = exam.ReportURL ? 
            `<a href="${exam.ReportURL}" target="_blank" class="btn btn-sm btn-primary report-btn ms-2">
                <i class="fas fa-file-pdf me-1"></i>电子报告
            </a>` : '';
        
        return `
            <div class="exam-item">
                <div class="exam-item-header" style="cursor:pointer">
                    <div class="d-flex justify-content-between align-items-center w-100">
                        <h5 class="exam-item-title mb-0">${exam.Exam_Name || '未知检查项目'}</h5>
                        <div class="d-flex align-items-center">
                            ${reportButton}
                            <i class="fas fa-chevron-up toggle-icon ms-2"></i>
                        </div>
                    </div>
                </div>
                <div class="exam-item-content">
                    <div class="imaging-text">${this.formatImagingText(text)}</div>
                </div>
            </div>
        `;
    }

    /**
     * 格式化影像检查文本
     */
    formatImagingText(text) {
        if (!text) return '';
        
        // 替换换行符为HTML换行
        return text
            .replace(/\n/g, '<br>')
            .replace(/。/g, '。<br>')
            .replace(/<br><br>/g, '<br>')
            .replace(/：/g, '：<br>');
    }

    /**
     * 渲染常规检查
     */
    renderRegularExam(exam, details) {
        if (!details || details.length === 0) {
            // 添加电子报告按钮，如果有URL的话
            const reportButton = exam.ReportURL ? 
                `<a href="${exam.ReportURL}" target="_blank" class="btn btn-sm btn-primary report-btn ms-2">
                    <i class="fas fa-file-pdf me-1"></i>电子报告
                </a>` : '';
            
            return `
                <div class="exam-item">
                    <div class="exam-item-header" style="cursor:pointer">
                        <div class="d-flex justify-content-between align-items-center w-100">
                            <h5 class="exam-item-title mb-0">${exam.Exam_Name || '未知检查项目'}</h5>
                            <div class="d-flex align-items-center">
                                ${reportButton}
                                <i class="fas fa-chevron-up toggle-icon ms-2"></i>
                            </div>
                        </div>
                    </div>
                    <div class="exam-item-content">
                        <div class="alert alert-info">暂无详细数据</div>
                    </div>
                </div>
            `;
        }
        
        // 按照Sort字段排序详情，如果没有Sort字段则保持原顺序
        const sortedDetails = [...details].sort((a, b) => {
            const sortA = a.Sort !== undefined ? a.Sort : 999;
            const sortB = b.Sort !== undefined ? b.Sort : 999;
            return sortA - sortB;
        });
        
        // 构建表格HTML
        let tableHtml = `
            <table class="exam-detail-table">
                <thead>
                    <tr>
                        <th style="width: 20%">检查项目</th>
                        <th style="width: 40%">检测结果</th>
                        <th style="width: 10%">单位</th>
                        <th style="width: 20%">参考范围</th>
                        <th style="width: 10%">状态</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        // 添加表格行
        sortedDetails.forEach((detail) => {
            const itemName = detail.Item_Name || '';
            const textValue = detail.Text_Value || '';
            const unit = detail.Unit || '';
            const refRange = detail.Ref_Range || '';
            const resultFlag = detail.Result_Flag || '';
            const isRisk = detail.Is_Risk || false;
            
            tableHtml += `
                <tr>
                    <td>${itemName}</td>
                    <td>${textValue}</td>
                    <td>${unit}</td>
                    <td>${refRange}</td>
                    <td class="${this.getStatusClass(resultFlag, isRisk)}">${this.getStatusText(resultFlag)}</td>
                </tr>
            `;
        });
        
        tableHtml += `
                </tbody>
            </table>
        `;
        
        // 添加电子报告按钮，如果有URL的话
        const reportButton = exam.ReportURL ? 
            `<a href="${exam.ReportURL}" target="_blank" class="btn btn-sm btn-primary report-btn ms-2">
                <i class="fas fa-file-pdf me-1"></i>电子报告
            </a>` : '';
        
        return `
            <div class="exam-item">
                <div class="exam-item-header" style="cursor:pointer">
                    <div class="d-flex justify-content-between align-items-center w-100">
                        <h5 class="exam-item-title mb-0">${exam.Exam_Name || '未知检查项目'}</h5>
                        <div class="d-flex align-items-center">
                            ${reportButton}
                            <i class="fas fa-chevron-up toggle-icon ms-2"></i>
                        </div>
                    </div>
                </div>
                <div class="exam-item-content">
                    ${tableHtml}
                </div>
            </div>
        `;
    }

    /**
     * 获取状态文本 - Result_Flag是纯文本，直接显示
     */
    getStatusText(resultFlag) {
        return resultFlag || '';
    }

    /**
     * 获取状态CSS类 - 只根据Is_Risk判断
     */
    getStatusClass(resultFlag, isRisk) {
        // 如果Result_Flag没有值，不显示颜色
        if (!resultFlag) {
            return '';
        }
        
        // Is_Risk为true就是阳性（异常），false就是阴性（正常）
        if (isRisk === true) {
            return 'status-abnormal';  // 阳性 - 红色
        } else {
            return 'status-normal';    // 阴性 - 绿色
        }
    }

    /**
     * 渲染影像类型检查（带样式）
     */
    renderImagingExamWithStyles(exam, details) {
        const detail = details[0] || {};
        const text = detail.Text_Value || '';
        
        return `
            <div class="exam-sub-item mb-3">
                <div class="exam-sub-header">
                    <h7 class="exam-sub-title">${exam.Exam_Name || '未知检查项目'}</h7>
                    ${exam.ReportURL ? `
                        <a href="${exam.ReportURL}" target="_blank" class="btn btn-sm btn-outline-primary">
                            <i class="fas fa-file-pdf me-1"></i>报告
                        </a>
                    ` : ''}
                </div>
                <div class="exam-sub-content">
                    <div class="imaging-result">${this.formatImagingText(text)}</div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染常规检查（带样式）
     */
    renderRegularExamWithStyles(exam, details) {
        if (!details || details.length === 0) {
            return `
                <div class="exam-sub-item mb-3">
                    <div class="exam-sub-header">
                        <h7 class="exam-sub-title">${exam.Exam_Name || '未知检查项目'}</h7>
                        ${exam.ReportURL ? `
                            <a href="${exam.ReportURL}" target="_blank" class="btn btn-sm btn-outline-primary">
                                <i class="fas fa-file-pdf me-1"></i>报告
                            </a>
                        ` : ''}
                    </div>
                    <div class="exam-sub-content">
                        <div class="text-muted">暂无详细数据</div>
                    </div>
                </div>
            `;
        }
        
        // 按照Sort字段排序详情
        const sortedDetails = [...details].sort((a, b) => {
            const sortA = a.Sort !== undefined ? a.Sort : 999;
            const sortB = b.Sort !== undefined ? b.Sort : 999;
            return sortA - sortB;
        });
        
        // 构建检查结果表格
        let tableHtml = `
            <table class="table table-sm exam-results-table">
                <thead>
                    <tr>
                        <th>检查项目</th>
                        <th>检测结果</th>
                        <th>单位</th>
                        <th>参考范围</th>
                        <th>状态</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        sortedDetails.forEach((detail) => {
            const itemName = detail.Item_Name || '';
            const textValue = detail.Text_Value || '';
            const unit = detail.Unit || '';
            const refRange = detail.Ref_Range || '';
            const resultFlag = detail.Result_Flag || '';
            const isRisk = detail.Is_Risk || false;
            
            tableHtml += `
                <tr>
                    <td>${itemName}</td>
                    <td><strong>${textValue}</strong></td>
                    <td>${unit}</td>
                    <td>${refRange}</td>
                    <td>
                        <span class="badge ${this.getStatusBadgeClass(resultFlag, isRisk)}">
                            ${this.getStatusText(resultFlag)}
                        </span>
                    </td>
                </tr>
            `;
        });
        
        tableHtml += `
                </tbody>
            </table>
        `;
        
        return `
            <div class="exam-sub-item mb-3">
                <div class="exam-sub-header">
                    <h7 class="exam-sub-title">${exam.Exam_Name || '未知检查项目'}</h7>
                    ${exam.ReportURL ? `
                        <a href="${exam.ReportURL}" target="_blank" class="btn btn-sm btn-outline-primary">
                            <i class="fas fa-file-pdf me-1"></i>报告
                        </a>
                    ` : ''}
                </div>
                <div class="exam-sub-content">
                    ${tableHtml}
                </div>
            </div>
        `;
    }

    /**
     * 获取状态徽章CSS类
     */
    getStatusBadgeClass(resultFlag, isRisk) {
        // 如果Result_Flag没有值，不显示颜色
        if (!resultFlag) {
            return '';
        }
        
        // Is_Risk为true就是阳性（异常），false就是阴性（正常）
        if (isRisk === true) {
            return 'bg-danger';        // 阳性 - 红色徽章
        } else {
            return 'bg-success';       // 阴性 - 绿色徽章
        }
    }

    /**
     * 渲染体检记录卡片
     */
    renderExamCard(exam) {
        const positiveCount = exam.positiveIndicators ? exam.positiveIndicators.length : 0;
        
        return `
            <div class="collapse-card">
                <div class="collapse-card-header" onclick="customerMedicalRecords.toggleCollapseCard(this)">
                    <div>
                        <div class="collapse-card-title">
                            ${exam.packageName}
                        </div>
                        <div class="collapse-card-meta">
                            <span><i class="fas fa-hospital me-1"></i>${exam.hospital}</span>
                            <span><i class="fas fa-calendar-alt me-1"></i>${exam.examDate}</span>
                        </div>
                        <div class="collapse-card-summary">
                            <span class="summary-item">
                                <i class="fas fa-hashtag me-1"></i>订单号: ${exam.orderNo}
                            </span>
                            <span class="summary-item ${exam.status === '已完成' ? 'status-completed' : 'status-pending'}">
                                <i class="fas fa-${exam.status === '已完成' ? 'check-circle' : 'clock'} me-1"></i>状态: ${exam.status}
                            </span>
                            <a href="${exam.reportUrl}" target="_blank" class="btn-report" onclick="event.stopPropagation();">
                                <i class="fas fa-file-pdf me-1"></i>电子报告
                            </a>
                            ${positiveCount > 0 ? `<span class="summary-item status-abnormal">
                                <i class="fas fa-exclamation-triangle me-1"></i>阳性指标: ${positiveCount}项
                            </span>` : `<span class="summary-item status-completed">
                                <i class="fas fa-heart me-1"></i>无异常指标
                            </span>`}
                        </div>
                    </div>
                    <div class="collapse-toggle">
                        <i class="fas fa-chevron-down"></i>
                    </div>
                </div>
                <div class="collapse-card-body">
                    <div class="exam-details">
                        ${this.renderPositiveIndicators(exam.positiveIndicators)}
                        ${this.renderPhysicalMeasurements(exam.physicalData)}
                        ${this.renderExamCategories(exam)}
                        ${this.renderExamActions(exam)}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染阳性指标部分
     */
    renderPositiveIndicators(positiveIndicators) {
        if (!positiveIndicators || positiveIndicators.length === 0) {
            return `
                <div class="detail-section">
                    <div class="detail-section-title">
                        <i class="fas fa-heart text-success"></i>
                        检查结果
                    </div>
                    <div class="normal-result">
                        <i class="fas fa-check-circle text-success me-2"></i>
                        本次体检各项指标均正常，请继续保持健康的生活方式。
                    </div>
                </div>
            `;
        }

        return `
            <div class="detail-section">
                <div class="detail-section-title">
                    <i class="fas fa-exclamation-triangle"></i>
                    诊断结果（阳性指标）
                </div>
                ${positiveIndicators.map(indicator => `
                    <div class="positive-indicator">
                        <div class="indicator-header">
                            <span class="indicator-name">${indicator.name}</span>
                            <span class="indicator-value">${indicator.value}</span>
                        </div>
                        <div class="indicator-note">${indicator.note}</div>
                        <div class="indicator-actions">
                            <button class="btn-interpret" onclick="customerMedicalRecords.toggleInterpretation(this)">查看解读</button>
                        </div>
                        <div class="interpretation-content" style="display: none;">
                            <div class="interpretation-section">
                                <div class="interpretation-title">医学解释</div>
                                <div class="interpretation-text">${indicator.interpretation || '暂无详细解释'}</div>
                            </div>
                            <div class="interpretation-section">
                                <div class="interpretation-title">饮食建议</div>
                                <div class="interpretation-text">${indicator.dietAdvice || indicator.advice || '请遵医嘱'}</div>
                            </div>
                            <div class="interpretation-section">
                                <div class="interpretation-title">运动建议</div>
                                <div class="interpretation-text">${indicator.exerciseAdvice || '建议适量运动'}</div>
                            </div>
                            <div class="interpretation-section">
                                <div class="interpretation-title">治疗建议</div>
                                <div class="interpretation-text">${indicator.treatmentAdvice || '请咨询专科医生'}</div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    /**
     * 渲染体格测量部分 - 使用真实数据
     */
    renderPhysicalMeasurements(physicalData = {}) {
        return `
            <div class="detail-section">
                <div class="detail-section-title">
                    <i class="fas fa-ruler"></i>
                    体格测量
                </div>
                <div class="measurements-grid">
                    <div class="measurement-item">
                        <div class="measurement-label">身高</div>
                        <div class="measurement-value">${physicalData.height || '--'} ${physicalData.height ? 'cm' : ''}</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">体重</div>
                        <div class="measurement-value">${physicalData.weight || '--'} ${physicalData.weight ? 'kg' : ''}</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">BMI</div>
                        <div class="measurement-value">${physicalData.bmi || '--'}</div>
                        <div class="measurement-reference">参考: 18.5-23.9</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">血压</div>
                        <div class="measurement-value">${physicalData.systolic_pressure || '--'}/${physicalData.diastolic_pressure || '--'} ${(physicalData.systolic_pressure && physicalData.diastolic_pressure) ? 'mmHg' : ''}</div>
                        <div class="measurement-reference">参考: <140/90</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">腰围</div>
                        <div class="measurement-value">${physicalData.waist || '--'} ${physicalData.waist ? 'cm' : ''}</div>
                        <div class="measurement-reference">参考: <90</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">臀围</div>
                        <div class="measurement-value">${physicalData.hip || '--'} ${physicalData.hip ? 'cm' : ''}</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">胸围</div>
                        <div class="measurement-value">${physicalData.bust || '--'} ${physicalData.bust ? 'cm' : ''}</div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染检查项目分类 - 使用真实数据
     */
    renderExamCategories(exam) {
        return `
            <div class="detail-section">
                <div class="detail-section-title">
                    <i class="fas fa-stethoscope"></i>
                    检查项目情况
                </div>
                <div id="exam-items-${exam.id}" class="exam-categories-container">
                    <div class="text-center py-3">
                        <div class="spinner-border spinner-border-sm text-primary" role="status">
                            <span class="visually-hidden">Loading...</span>
                        </div>
                        <span class="ms-2 text-muted">加载检查项目中...</span>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染血常规检查
     */
    renderBloodRoutine(examId) {
        return `
            <div class="exam-category">
                <div class="category-title">
                    血常规
                    <button class="btn-report btn-small" onclick="customerMedicalRecords.openElectronicReport('${examId}', '血常规')" style="margin-left: 10px;">
                        <i class="fas fa-file-pdf me-1"></i>电子报告
                    </button>
                </div>
                <div class="exam-items-grid">
                    <div class="exam-item">
                        <div class="exam-item-name">白细胞计数</div>
                        <div class="exam-item-value">6.8 ×10⁹/L</div>
                        <div class="exam-item-reference">3.5-9.5</div>
                        <div class="exam-item-status status-normal">正常</div>
                    </div>
                    <div class="exam-item">
                        <div class="exam-item-name">红细胞计数</div>
                        <div class="exam-item-value">4.5 ×10¹²/L</div>
                        <div class="exam-item-reference">4.3-5.8</div>
                        <div class="exam-item-status status-normal">正常</div>
                    </div>
                    <div class="exam-item">
                        <div class="exam-item-name">血红蛋白</div>
                        <div class="exam-item-value">145 g/L</div>
                        <div class="exam-item-reference">130-175</div>
                        <div class="exam-item-status status-normal">正常</div>
                    </div>
                    <div class="exam-item">
                        <div class="exam-item-name">血小板计数</div>
                        <div class="exam-item-value">280 ×10⁹/L</div>
                        <div class="exam-item-reference">125-350</div>
                        <div class="exam-item-status status-normal">正常</div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染肝功能检查
     */
    renderLiverFunction(examId) {
        return `
            <div class="exam-category">
                <div class="category-title">
                    肝功能
                    <button class="btn-report btn-small" onclick="customerMedicalRecords.openElectronicReport('${examId}', '肝功能')" style="margin-left: 10px;">
                        <i class="fas fa-file-pdf me-1"></i>电子报告
                    </button>
                </div>
                <div class="exam-items-grid">
                    <div class="exam-item abnormal">
                        <div class="exam-item-name">ALT</div>
                        <div class="exam-item-value">52 U/L</div>
                        <div class="exam-item-reference">7-40</div>
                        <div class="exam-item-status status-abnormal">异常</div>
                    </div>
                    <div class="exam-item">
                        <div class="exam-item-name">AST</div>
                        <div class="exam-item-value">38 U/L</div>
                        <div class="exam-item-reference">13-35</div>
                        <div class="exam-item-status status-normal">正常</div>
                    </div>
                    <div class="exam-item">
                        <div class="exam-item-name">总胆红素</div>
                        <div class="exam-item-value">18 μmol/L</div>
                        <div class="exam-item-reference">5-21</div>
                        <div class="exam-item-status status-normal">正常</div>
                    </div>
                    <div class="exam-item">
                        <div class="exam-item-name">直接胆红素</div>
                        <div class="exam-item-value">5 μmol/L</div>
                        <div class="exam-item-reference">0-6.8</div>
                        <div class="exam-item-status status-normal">正常</div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染血脂检查
     */
    renderBloodLipids(examId) {
        return `
            <div class="exam-category">
                <div class="category-title">
                    血脂检查
                    <button class="btn-report btn-small" onclick="customerMedicalRecords.openElectronicReport('${examId}', '血脂检查')" style="margin-left: 10px;">
                        <i class="fas fa-file-pdf me-1"></i>电子报告
                    </button>
                </div>
                <div class="exam-items-grid">
                    <div class="exam-item abnormal">
                        <div class="exam-item-name">总胆固醇</div>
                        <div class="exam-item-value">5.8 mmol/L</div>
                        <div class="exam-item-reference">3.1-5.2</div>
                        <div class="exam-item-status status-abnormal">异常</div>
                    </div>
                    <div class="exam-item abnormal">
                        <div class="exam-item-name">甘油三酯</div>
                        <div class="exam-item-value">2.1 mmol/L</div>
                        <div class="exam-item-reference">0.56-1.70</div>
                        <div class="exam-item-status status-abnormal">异常</div>
                    </div>
                    <div class="exam-item">
                        <div class="exam-item-name">HDL胆固醇</div>
                        <div class="exam-item-value">1.2 mmol/L</div>
                        <div class="exam-item-reference">>1.04</div>
                        <div class="exam-item-status status-normal">正常</div>
                    </div>
                    <div class="exam-item abnormal">
                        <div class="exam-item-name">LDL胆固醇</div>
                        <div class="exam-item-value">3.8 mmol/L</div>
                        <div class="exam-item-reference"><3.37</div>
                        <div class="exam-item-status status-abnormal">异常</div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染外科检查
     */
    renderSurgicalExam(examId) {
        return `
            <div class="exam-category">
                <div class="category-title">
                    外科检查
                    <button class="btn-report btn-small" onclick="customerMedicalRecords.openElectronicReport('${examId}', '外科检查')" style="margin-left: 10px;">
                        <i class="fas fa-file-pdf me-1"></i>电子报告
                    </button>
                </div>
                <div class="exam-items-grid">
                    <div class="exam-item">
                        <div class="exam-item-name">甲状腺</div>
                        <div class="exam-item-value">未触及肿大</div>
                        <div class="exam-item-reference"></div>
                        <div class="exam-item-status status-normal">正常</div>
                    </div>
                    <div class="exam-item">
                        <div class="exam-item-name">四肢</div>
                        <div class="exam-item-value">四肢活动正常，无畸形</div>
                        <div class="exam-item-reference"></div>
                        <div class="exam-item-status status-normal">正常</div>
                    </div>
                    <div class="exam-item">
                        <div class="exam-item-name">淋巴结</div>
                        <div class="exam-item-value">浅表淋巴结未触及肿大</div>
                        <div class="exam-item-reference"></div>
                        <div class="exam-item-status status-normal">正常</div>
                    </div>
                    <div class="exam-item">
                        <div class="exam-item-name">腹部</div>
                        <div class="exam-item-value">腹软，无压痛，肝脾未触及</div>
                        <div class="exam-item-reference"></div>
                        <div class="exam-item-status status-normal">正常</div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染操作按钮
     */
    renderExamActions(exam) {
        return `
            <div class="detail-section">
                <div class="detail-section-title">
                    <i class="fas fa-cogs"></i>
                    操作
                </div>
                <div class="exam-actions">
                    <button class="btn btn-sm btn-outline-primary" onclick="customerMedicalRecords.viewExamDetail('${exam.examId}')">
                        <i class="fas fa-eye me-1"></i>查看详情
                    </button>
                    <button class="btn btn-sm btn-outline-secondary" onclick="customerMedicalRecords.downloadReport('${exam.reportUrl}')">
                        <i class="fas fa-download me-1"></i>下载报告
                    </button>
                    <button class="btn btn-sm btn-outline-info" onclick="customerMedicalRecords.openElectronicReport('${exam.examId}', 'exam')">
                        <i class="fas fa-file-pdf me-1"></i>电子报告
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * 折叠卡片功能
     */
    toggleCollapseCard(headerElement) {
        const card = headerElement.closest('.collapse-card');
        const body = card.querySelector('.collapse-card-body');
        const toggle = headerElement.querySelector('.collapse-toggle');
        const isExpanded = body.classList.contains('expanded');

        if (isExpanded) {
            // 折叠
            body.classList.remove('expanded');
            headerElement.classList.remove('expanded');
            toggle.classList.remove('expanded');
        } else {
            // 展开
            body.classList.add('expanded');
            headerElement.classList.add('expanded');
            toggle.classList.add('expanded');
        }
    }

    /**
     * 阳性指标解读功能 - 调用外部API获取解读
     */
    async toggleInterpretation(buttonElement) {
        const interpretationContent = buttonElement.closest('.positive-indicator').querySelector('.interpretation-content');
        const indicatorElement = buttonElement.closest('.positive-indicator');
        const indicatorName = indicatorElement.querySelector('.indicator-name').textContent.trim();
        
        // 如果已经展开，则收起
        if (interpretationContent.style.display === 'block') {
            interpretationContent.style.display = 'none';
            buttonElement.textContent = '查看解读';
            return;
        }

        // 显示加载状态
        buttonElement.textContent = '加载中...';
        buttonElement.disabled = true;

        try {
            // 获取当前客户ID
            const urlParams = new URLSearchParams(window.location.search);
            const customerId = urlParams.get('customerId') || '1646';
            
            // 调用后端API获取解读
            const response = await fetch(`/api/customer-health-info/interpretation/${customerId}?key=${encodeURIComponent(indicatorName)}`);
            const result = await response.json();

            if (result.success && result.data) {
                // 更新解读内容
                this.updateInterpretationContent(interpretationContent, result.data, indicatorName);
                interpretationContent.style.display = 'block';
                buttonElement.textContent = '收起解读';
            } else {
                // 显示错误信息或使用默认内容
                this.updateInterpretationContent(interpretationContent, result.data || {}, indicatorName);
                interpretationContent.style.display = 'block';
                buttonElement.textContent = '收起解读';
            }
        } catch (error) {
            console.error('获取解读失败:', error);
            // 显示错误提示
            interpretationContent.innerHTML = `
                <div class="interpretation-section">
                    <div class="interpretation-title">获取解读失败</div>
                    <div class="interpretation-text">暂时无法获取详细解读信息，请稍后重试。</div>
                </div>
            `;
            interpretationContent.style.display = 'block';
            buttonElement.textContent = '收起解读';
        } finally {
            buttonElement.disabled = false;
        }
    }

    /**
     * 更新解读内容显示
     */
    updateInterpretationContent(container, apiData, indicatorName) {
        const message = apiData.message || {};
        const medicalAdvice = apiData.medicalAdvice || {};
        const lifeAdvice = apiData.lifeAdvice || {};

        container.innerHTML = `
            <div class="interpretation-section">
                <div class="interpretation-title">${indicatorName}</div>
                <div class="interpretation-text">${message.content || '暂无详细解释'}</div>
            </div>
            <div class="interpretation-section">
                <div class="interpretation-title">饮食建议</div>
                <div class="interpretation-text">${lifeAdvice.food || '请遵医嘱，保持均衡饮食'}</div>
            </div>
            <div class="interpretation-section">
                <div class="interpretation-title">运动建议</div>
                <div class="interpretation-text">${lifeAdvice.exercise || '建议适量运动'}</div>
            </div>
            <div class="interpretation-section">
                <div class="interpretation-title">治疗建议</div>
                <div class="interpretation-text">
                    复查时间：${medicalAdvice.interval || 6}个月<br>
                    复查项目：${medicalAdvice.checkItem || '相关检查'}<br>
                    推荐科室：${medicalAdvice.department || '专科门诊'}
                </div>
            </div>
        `;
    }



    /**
     * 查看体检详情
     */
    viewExamDetail(examId) {
        alert('查看体检详情: ' + examId);
    }

    /**
     * 下载报告
     */
    downloadReport(reportUrl) {
        if (reportUrl && reportUrl !== '#') {
            window.open(reportUrl, '_blank');
        } else {
            alert('报告文件暂不可用');
        }
    }

    /**
     * 打开电子报告
     */
    openElectronicReport(examId, category) {
        alert('打开电子报告: ' + examId + ' - ' + category);
    }


}

// 创建全局实例
window.customerMedicalRecords = new CustomerMedicalRecords();

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 等待数据管理器初始化完成
    if (typeof dataManager !== 'undefined') {
        dataManager.init();
    }
    
    // 初始化体检记录模块
    window.customerMedicalRecords.init();
});

// 兼容性函数 - 保持与现有代码的兼容性
window.loadExamRecordsData = function() {
    return window.customerMedicalRecords.loadExamRecordsData();
};

window.toggleCollapseCard = function(headerElement) {
    return window.customerMedicalRecords.toggleCollapseCard(headerElement);
};

window.toggleInterpretation = async function(buttonElement) {
    return await window.customerMedicalRecords.toggleInterpretation(buttonElement);
};



window.viewExamDetail = function(examId) {
    return window.customerMedicalRecords.viewExamDetail(examId);
};

window.downloadReport = function(reportUrl) {
    return window.customerMedicalRecords.downloadReport(reportUrl);
};

window.openElectronicReport = function(examId, category) {
    return window.customerMedicalRecords.openElectronicReport(examId, category);
};


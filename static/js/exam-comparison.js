/**
 * 体检记录对比页面功能模块
 * Exam Records Comparison Module
 */

class ExamComparison {
    constructor() {
        this.customerId = null;
        this.examRecords = [];
        this.container = null;
        this.isLoading = false;
    }

    /**
     * 初始化对比功能
     */
    init() {
        console.log('🔍 初始化体检记录对比功能');
        
        // 获取客户ID
        this.customerId = this.getCustomerIdFromUrl();
        this.container = document.getElementById('comparison-columns');
        
        if (!this.customerId) {
            this.showError('缺少客户ID参数');
            return;
        }
        
        console.log('👤 客户ID:', this.customerId);
        
        // 加载客户信息和体检记录数据
        this.loadCustomerInfo();
        this.loadExamRecords();
    }

    /**
     * 从URL获取客户ID
     */
    getCustomerIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('customerId');
    }

    /**
     * 加载客户基本信息
     */
    async loadCustomerInfo() {
        try {
            console.log('📋 加载客户基本信息...');
            const response = await fetch(`/api/health-record/basic-info/${this.customerId}`);
            if (!response.ok) {
                throw new Error(`获取客户信息失败: ${response.status}`);
            }
            
            const customerData = await response.json();
            console.log('✅ 客户信息加载成功:', customerData);
            
            this.renderCustomerColumn(customerData);
        } catch (error) {
            console.error('❌ 加载客户信息失败:', error);
            // 即使客户信息加载失败，也显示基本的客户列
            this.renderCustomerColumnFallback();
        }
    }

    /**
     * 渲染客户信息列
     */
    renderCustomerColumn(customerData) {
        // 处理客户数据
        const customer = customerData.data || customerData;
        const name = customer.name || customer.Name || '未知客户';
        const phone = customer.phone || customer.Phone || '-';
        const gender = customer.gender || customer.Gender || '-';
        const age = this.calculateAge(customer.birthday || customer.Birthday);
        const idCard = customer.customerNumber || customer.Customer_Number || '-';
        
        // 创建客户信息列
        const customerColumn = document.createElement('div');
        customerColumn.className = 'customer-column';
        customerColumn.innerHTML = `
            <div class="customer-header">
                <div class="customer-title">客户档案</div>
                <div class="customer-subtitle">基本信息</div>
            </div>
            <div class="customer-content">
                <div class="customer-avatar">${name.charAt(0)}</div>
                <div class="customer-name">${name}</div>
                <div class="customer-id">客户ID: ${this.customerId}</div>
                
                <div class="customer-info-item">
                    <div class="customer-info-icon">
                        <i class="fas fa-venus-mars"></i>
                    </div>
                    <div class="customer-info-details">
                        <div class="customer-info-label">性别</div>
                        <div class="customer-info-value">${gender}</div>
                    </div>
                </div>
                
                <div class="customer-info-item">
                    <div class="customer-info-icon">
                        <i class="fas fa-birthday-cake"></i>
                    </div>
                    <div class="customer-info-details">
                        <div class="customer-info-label">年龄</div>
                        <div class="customer-info-value">${age}岁</div>
                    </div>
                </div>
                
                <div class="customer-info-item">
                    <div class="customer-info-icon">
                        <i class="fas fa-phone"></i>
                    </div>
                    <div class="customer-info-details">
                        <div class="customer-info-label">手机号</div>
                        <div class="customer-info-value">${phone}</div>
                    </div>
                </div>
                
                <div class="customer-info-item">
                    <div class="customer-info-icon">
                        <i class="fas fa-id-card"></i>
                    </div>
                    <div class="customer-info-details">
                        <div class="customer-info-label">身份证</div>
                        <div class="customer-info-value">${this.maskIdCard(idCard)}</div>
                    </div>
                </div>
            </div>
        `;
        
        // 插入到容器的最前面
        this.container.insertBefore(customerColumn, this.container.firstChild);
    }

    /**
     * 渲染客户信息列（备用版本）
     */
    renderCustomerColumnFallback() {
        const customerColumn = document.createElement('div');
        customerColumn.className = 'customer-column';
        customerColumn.innerHTML = `
            <div class="customer-header">
                <div class="customer-title">客户档案</div>
                <div class="customer-subtitle">基本信息</div>
            </div>
            <div class="customer-content">
                <div class="customer-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="customer-name">客户信息</div>
                <div class="customer-id">客户ID: ${this.customerId}</div>
                
                <div class="customer-info-item">
                    <div class="customer-info-icon">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="customer-info-details">
                        <div class="customer-info-label">状态</div>
                        <div class="customer-info-value">信息加载失败</div>
                    </div>
                </div>
            </div>
        `;
        
        // 插入到容器的最前面
        this.container.insertBefore(customerColumn, this.container.firstChild);
    }

    /**
     * 计算年龄
     */
    calculateAge(birthday) {
        if (!birthday) return '-';
        
        try {
            const birthDate = new Date(birthday);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            
            return age > 0 ? age : '-';
        } catch (error) {
            return '-';
        }
    }

    /**
     * 遮罩身份证号
     */
    maskIdCard(idCard) {
        if (!idCard || idCard === '-') return '-';
        if (idCard.length < 8) return idCard;
        return idCard.replace(/(\d{6})\d+(\d{4})/, '$1****$2');
    }

    /**
     * 加载体检记录数据
     */
    async loadExamRecords() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        console.log('📊 开始加载体检记录数据...');
        
        try {
            // 获取客户的所有订单
            const ordersResponse = await fetch(`/api/orders/by-customer/${this.customerId}`);
            if (!ordersResponse.ok) {
                throw new Error(`获取订单失败: ${ordersResponse.status}`);
            }
            
            const ordersData = await ordersResponse.json();
            let orders = Array.isArray(ordersData) ? ordersData : (ordersData.data || []);
            
            console.log('📋 获取到订单数据:', orders.length, '个订单');
            
            // 获取体检记录
            const examResponse = await fetch(`/api/physical-exam-record/by-customer/${this.customerId}`);
            if (!examResponse.ok) {
                throw new Error(`获取体检记录失败: ${examResponse.status}`);
            }
            
            const examData = await examResponse.json();
            console.log('🩺 获取到体检记录:', examData);
            
            // 获取检查项目数据（模拟）
            const examItemsData = await this.getExamItemsData();
            
            // 合并订单和体检记录数据
            this.examRecords = this.mergeOrdersAndExamData(orders, examData, examItemsData);
            
            console.log('✅ 合并后的体检记录:', this.examRecords);
            
            // 渲染对比界面
            this.renderComparisonColumns();
            
        } catch (error) {
            console.error('❌ 加载体检记录失败:', error);
            this.showError('加载体检记录失败: ' + error.message);
        } finally {
            this.isLoading = false;
        }
    }

    /**
     * 获取检查项目数据（模拟数据）
     */
    async getExamItemsData() {
        // 这里可以调用真实的API获取检查项目数据
        // 目前使用模拟数据
        return {
            bloodRoutine: {
                name: '血常规',
                items: [
                    { name: '白细胞计数', unit: '×10⁹/L', referenceRange: '3.5-9.5' },
                    { name: '红细胞计数', unit: '×10¹²/L', referenceRange: '4.3-5.8' },
                    { name: '血红蛋白', unit: 'g/L', referenceRange: '130-175' },
                    { name: '血小板计数', unit: '×10⁹/L', referenceRange: '125-350' }
                ]
            },
            bloodBiochemistry: {
                name: '生化检查',
                items: [
                    { name: '总胆固醇', unit: 'mmol/L', referenceRange: '3.1-5.2' },
                    { name: '甘油三酯', unit: 'mmol/L', referenceRange: '0.45-1.7' },
                    { name: '血糖', unit: 'mmol/L', referenceRange: '3.9-6.1' },
                    { name: '尿酸', unit: 'μmol/L', referenceRange: '208-428' }
                ]
            },
            liverFunction: {
                name: '肝功能',
                items: [
                    { name: 'ALT', unit: 'U/L', referenceRange: '9-50' },
                    { name: 'AST', unit: 'U/L', referenceRange: '15-40' },
                    { name: '总胆红素', unit: 'μmol/L', referenceRange: '5.1-22.2' }
                ]
            },
            kidneyFunction: {
                name: '肾功能',
                items: [
                    { name: '肌酐', unit: 'μmol/L', referenceRange: '57-111' },
                    { name: '尿素氮', unit: 'mmol/L', referenceRange: '3.6-9.5' }
                ]
            }
        };
    }

    /**
     * 合并订单和体检数据
     */
    mergeOrdersAndExamData(orders, examData, examItemsData) {
        // 按时间倒序排列订单（最新的在前）
        const sortedOrders = orders.sort((a, b) => new Date(b.Order_Time) - new Date(a.Order_Time));
        
        return sortedOrders.slice(0, 10).map((order, index) => {
            // 查找对应的体检记录
            const examRecord = examData.find(record => record.orderId === order.ID) || {};
            
            // 生成模拟的检查数据
            const mockExamItems = this.generateMockExamItems(examItemsData, index);
            
            return {
                orderId: order.ID,
                orderCode: order.Order_Code,
                examDate: order.Order_Time,
                packageName: order.pkg_name || order.Check_Group_Name || '基础体检套餐',
                hospital: order.Hospital_Name || '黄冈中医院',
                // 体格测量数据
                measurements: {
                    height: examRecord.height || this.generateMockMeasurement('height', index),
                    weight: examRecord.weight || this.generateMockMeasurement('weight', index),
                    bmi: examRecord.bmi || this.calculateBMI(examRecord.height, examRecord.weight, index),
                    systolicPressure: examRecord.systolic_pressure || this.generateMockMeasurement('systolic', index),
                    diastolicPressure: examRecord.diastolic_pressure || this.generateMockMeasurement('diastolic', index),
                    waist: examRecord.waist || this.generateMockMeasurement('waist', index),
                    hip: examRecord.hip || this.generateMockMeasurement('hip', index)
                },
                // 检查项目数据
                examItems: mockExamItems,
                // 阳性指标
                positiveIndicators: this.generatePositiveIndicators(mockExamItems)
            };
        });
    }

    /**
     * 生成模拟的检查项目数据
     */
    generateMockExamItems(examItemsData, index) {
        const result = {};
        
        Object.keys(examItemsData).forEach(category => {
            result[category] = {
                name: examItemsData[category].name,
                items: examItemsData[category].items.map(item => ({
                    name: item.name,
                    value: this.generateMockValue(item.name, item.referenceRange, index),
                    unit: item.unit,
                    referenceRange: item.referenceRange,
                    status: Math.random() > 0.7 ? 'abnormal' : 'normal' // 30%概率异常
                }))
            };
        });
        
        return result;
    }

    /**
     * 生成模拟测量值
     */
    generateMockMeasurement(type, index) {
        const baseValues = {
            height: 165,
            weight: 65,
            systolic: 120,
            diastolic: 80,
            waist: 75,
            hip: 95
        };
        
        const variation = (Math.random() - 0.5) * 10; // ±5的变化
        const timeVariation = index * (Math.random() - 0.5) * 2; // 随时间的轻微变化
        
        return Math.round((baseValues[type] + variation + timeVariation) * 10) / 10;
    }

    /**
     * 计算BMI
     */
    calculateBMI(height, weight, index) {
        const h = height || this.generateMockMeasurement('height', index);
        const w = weight || this.generateMockMeasurement('weight', index);
        
        return Math.round((w / Math.pow(h / 100, 2)) * 10) / 10;
    }

    /**
     * 生成模拟检查值
     */
    generateMockValue(itemName, referenceRange, index) {
        const [min, max] = referenceRange.split('-').map(v => parseFloat(v));
        const range = max - min;
        const baseValue = min + range * 0.5; // 中位数
        const variation = (Math.random() - 0.5) * range * 0.4; // ±20%的变化
        
        return Math.round((baseValue + variation) * 100) / 100;
    }

    /**
     * 生成阳性指标
     */
    generatePositiveIndicators(examItems) {
        const indicators = [];
        
        Object.values(examItems).forEach(category => {
            category.items.forEach(item => {
                if (item.status === 'abnormal') {
                    indicators.push({
                        name: item.name,
                        value: item.value,
                        unit: item.unit,
                        referenceRange: item.referenceRange,
                        interpretation: this.getInterpretation(item.name, item.value, item.referenceRange)
                    });
                }
            });
        });
        
        return indicators;
    }

    /**
     * 获取指标解读
     */
    getInterpretation(itemName, value, referenceRange) {
        const interpretations = {
            '总胆固醇': '血脂偏高，建议控制饮食，增加运动，必要时药物治疗。',
            '甘油三酯': '甘油三酯升高，需要低脂饮食，控制体重。',
            '血糖': '血糖异常，建议进一步检查糖化血红蛋白，注意饮食控制。',
            '血压收缩压': '血压偏高，建议监测血压变化，必要时就医。',
            'ALT': '肝功能异常，建议避免饮酒，复查肝功能。',
            '尿酸': '尿酸升高，建议低嘌呤饮食，多饮水。'
        };
        
        return interpretations[itemName] || '数值异常，建议咨询医生进行进一步评估。';
    }

    /**
     * 渲染对比列
     */
    renderComparisonColumns() {
        if (!this.examRecords || this.examRecords.length === 0) {
            this.showNoData();
            return;
        }
        
        console.log('🎨 渲染对比列，记录数量:', this.examRecords.length);
        
        // 保存客户信息栏（如果存在）
        const customerColumn = this.container.querySelector('.customer-column');
        
        this.container.innerHTML = '';
        
        // 如果客户信息栏存在，先重新添加
        if (customerColumn) {
            this.container.appendChild(customerColumn);
        }
        
        this.examRecords.forEach((record, index) => {
            const column = this.createExamColumn(record, index);
            this.container.appendChild(column);
        });
        
        // 初始化导航功能
        this.initNavigation();
    }

    /**
     * 创建体检记录列
     */
    createExamColumn(record, index) {
        const column = document.createElement('div');
        column.className = 'exam-column';
        column.id = `exam-column-${index}`;
        
        // 格式化日期
        const examDate = new Date(record.examDate);
        const dateStr = examDate.toLocaleDateString('zh-CN');
        const timeDesc = this.getTimeDescription(examDate);
        
        column.innerHTML = `
            <div class="column-header">
                <div class="column-title">${record.packageName}</div>
                <div class="column-subtitle">${dateStr} (${timeDesc})</div>
                <div class="column-order-info">
                    <small class="text-light">
                        <i class="fas fa-receipt me-1"></i>订单: ${record.orderCode}
                    </small>
                </div>
            </div>
            
            <div class="column-navigation">
                <div class="nav-menu">
                    ${record.positiveIndicators.length > 0 ? `<a href="#positive-${index}" class="nav-item">阳性指标</a>` : ''}
                    <a href="#measurements-${index}" class="nav-item">体格测量</a>
                    <a href="#departments-${index}" class="nav-item">分科检查</a>
                </div>
            </div>
            
            <div class="column-content">
                ${this.renderPositiveIndicatorsSection(record, index)}
                ${this.renderMeasurementsSection(record, index)}
                ${this.renderDepartmentsSection(record, index)}
            </div>
        `;
        
        return column;
    }

    /**
     * 获取时间描述
     */
    getTimeDescription(date) {
        const now = new Date();
        const diffTime = now - date;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays <= 0) return '今天';
        if (diffDays <= 30) return `${diffDays}天前`;
        if (diffDays <= 365) return `${Math.ceil(diffDays / 30)}个月前`;
        return `${Math.ceil(diffDays / 365)}年前`;
    }


    /**
     * 渲染阳性指标部分
     */
    renderPositiveIndicatorsSection(record, index) {
        if (!record.positiveIndicators || record.positiveIndicators.length === 0) {
            return '';
        }
        
        const indicatorsHtml = record.positiveIndicators.map(indicator => `
            <div class="indicator-item">
                <div class="indicator-name">
                    ${indicator.name}: ${indicator.value} ${indicator.unit}
                    <small class="text-muted">(参考范围: ${indicator.referenceRange})</small>
                </div>
                <div class="indicator-interpretation">${indicator.interpretation}</div>
            </div>
        `).join('');
        
        return `
            <div class="section" id="positive-${index}">
                <div class="section-header">
                    <i class="fas fa-exclamation-triangle text-warning"></i>
                    <span>阳性指标 (${record.positiveIndicators.length})</span>
                </div>
                <div class="section-content">
                    <div class="positive-indicators">
                        ${indicatorsHtml}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染体格测量部分
     */
    renderMeasurementsSection(record, index) {
        const measurements = record.measurements;
        
        return `
            <div class="section" id="measurements-${index}">
                <div class="section-header">
                    <i class="fas fa-ruler"></i>
                    <span>体格测量</span>
                </div>
                <div class="section-content">
                    <div class="measurements-grid">
                        <div class="measurement-item">
                            <div class="measurement-label">身高</div>
                            <div class="measurement-value">${measurements.height}<span class="unit">cm</span></div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">体重</div>
                            <div class="measurement-value">${measurements.weight}<span class="unit">kg</span></div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">BMI</div>
                            <div class="measurement-value">${measurements.bmi}</div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">收缩压</div>
                            <div class="measurement-value">${measurements.systolicPressure}<span class="unit">mmHg</span></div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">舒张压</div>
                            <div class="measurement-value">${measurements.diastolicPressure}<span class="unit">mmHg</span></div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">腰围</div>
                            <div class="measurement-value">${measurements.waist}<span class="unit">cm</span></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染分科检查部分
     */
    renderDepartmentsSection(record, index) {
        const examItems = record.examItems;
        
        const departmentsHtml = Object.values(examItems).map(department => `
            <div class="department-section">
                <div class="department-header">${department.name}</div>
                <div class="department-items">
                    ${department.items.map(item => `
                        <div class="department-item">
                            <div class="item-name">${item.name}</div>
                            <div class="item-value">${item.value} ${item.unit}</div>
                            <div class="item-status ${item.status === 'normal' ? 'status-normal' : 'status-abnormal'}">
                                ${item.status === 'normal' ? '正常' : '异常'}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
        
        return `
            <div class="section" id="departments-${index}">
                <div class="section-header">
                    <i class="fas fa-microscope"></i>
                    <span>分科检查</span>
                </div>
                <div class="section-content">
                    <div class="department-sections">
                        ${departmentsHtml}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 初始化导航功能
     */
    initNavigation() {
        // 为所有导航项添加点击事件
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = item.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    // 平滑滚动到目标元素
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    
                    // 高亮显示目标元素
                    this.highlightElement(targetElement);
                }
            });
        });
    }

    /**
     * 高亮显示元素
     */
    highlightElement(element) {
        // 移除所有已有的高亮
        document.querySelectorAll('.section').forEach(section => {
            section.style.boxShadow = '';
        });
        
        // 高亮当前元素
        element.style.boxShadow = '0 0 0 3px rgba(0, 123, 255, 0.3)';
        
        // 2秒后移除高亮
        setTimeout(() => {
            element.style.boxShadow = '';
        }, 2000);
    }

    /**
     * 显示错误信息
     */
    showError(message) {
        this.container.innerHTML = `
            <div class="no-data">
                <i class="fas fa-exclamation-triangle text-warning mb-3" style="font-size: 3rem;"></i>
                <h4>加载失败</h4>
                <p>${message}</p>
                <button class="btn btn-primary" onclick="location.reload()">
                    <i class="fas fa-refresh me-2"></i>重新加载
                </button>
            </div>
        `;
    }

    /**
     * 显示无数据状态
     */
    showNoData() {
        this.container.innerHTML = `
            <div class="no-data">
                <i class="fas fa-clipboard-list text-muted mb-3" style="font-size: 3rem;"></i>
                <h4>暂无体检记录</h4>
                <p>该客户还没有体检记录数据</p>
                <a href="/customer-health?customerId=${this.customerId}" class="btn btn-primary">
                    <i class="fas fa-arrow-left me-2"></i>返回客户档案
                </a>
            </div>
        `;
    }
}

// 全局暴露类
window.ExamComparison = ExamComparison;

// 工具函数
window.openExamComparison = function(customerId) {
    const url = `/exam-comparison?customerId=${customerId}`;
    window.open(url, '_blank');
};

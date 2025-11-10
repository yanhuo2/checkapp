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
     * 将影像文本中的换行和空白规范化为可读的 HTML
     *
     * - 连续空行压缩为单个空行
     * - 保留换行（替换为 <br>）
     */
    formatImagingText(text) {
        const raw = typeof text === 'string' ? text : '';
        const normalized = raw.replace(/\r\n|\r|\n/g, '\n').replace(/\n{3,}/g, '\n\n');
        return normalized.split('\n').map(line => this.escapeHtml(line)).join('<br>');
    }

    /**
     * HTML 转义，避免注入
     */
    escapeHtml(input) {
        const value = typeof input === 'string' ? input : '';
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
        return value.replace(/[&<>"']/g, (m) => map[m]);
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

            // 合并订单和体检记录数据
            this.examRecords = this.mergeOrdersAndExamData(orders, examData, {});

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
     * 获取检查项目数据
     */
    async getExamItemsData() {
        // 调用真实的API获取检查项目数据
        try {
            const response = await fetch(`/api/exam-items/by-customer/${this.customerId}`);
            if (!response.ok) {
                console.warn('获取检查项目数据失败，返回空数据');
                return {};
            }
            return await response.json();
        } catch (error) {
            console.warn('获取检查项目数据失败:', error);
            return {};
        }
    }

    /**
     * 合并订单和体检数据
     */
    mergeOrdersAndExamData(orders, examData, examItemsData) {
        // 按时间倒序排列订单（最新的在前）
        const sortedOrders = orders.sort((a, b) => new Date(b.Order_Time) - new Date(a.Order_Time));

        return sortedOrders.slice(0, 10).map(order => {
            // 查找对应的体检记录
            const examRecord = examData.find(record => record.orderId === order.ID) || {};

            // 从订单的summaries数据生成阳性指标
            const positiveIndicators = this.generatePositiveIndicatorsFromSummaries(order.summaries || []);

            return {
                orderId: order.ID,
                orderCode: order.Order_Code,
                examDate: order.Order_Time,
                packageName: order.pkg_name || order.Check_Group_Name || '基础体检套餐',
                hospital: order.Hospital_Name || '黄冈中医院',
                // 体格测量数据
                measurements: {
                    height: examRecord.height || '-',
                    weight: examRecord.weight || '-',
                    bmi: this.calculateBMI(examRecord.height, examRecord.weight),
                    systolicPressure: examRecord.systolic_pressure || '-',
                    diastolicPressure: examRecord.diastolic_pressure || '-',
                    waist: examRecord.waist || '-',
                    hip: examRecord.hip || '-'
                },
                // 检查项目数据（不再全量预取，逐单加载）
                examItems: {},
                // 阳性指标（基于真实的summaries数据）
                positiveIndicators: positiveIndicators
            };
        });
    }

    /**
     * 从订单summaries数据生成阳性指标
     */
    generatePositiveIndicatorsFromSummaries(summaries) {
        if (!summaries || !Array.isArray(summaries)) {
            return [];
        }

        return summaries.map(summary => ({
            name: summary.diagnosisName || '未知指标',
            value: '', // 删除指标值内容
            unit: '',
            summaryId: summary.summaryId,
            note: '', // 删除异常文本
            status: 'abnormal'
        }));
    }

    /**
     * 计算BMI
     */
    calculateBMI(height, weight) {
        if (!height || !weight) return '-';

        return Math.round((weight / Math.pow(height / 100, 2)) * 10) / 10;
    }

    /**
     * 获取阳性指标
     */
    getPositiveIndicators(examItems) {
        if (!examItems || typeof examItems !== 'object') {
            return [];
        }

        const indicators = [];

        Object.values(examItems).forEach(category => {
            if (category.items && Array.isArray(category.items)) {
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
            }
        });

        return indicators;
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
            // 获取summaryId
            const summaryId = indicatorElement.getAttribute('data-summary-id');
            console.log(`获取解读: 客户ID=${this.customerId}, 指标=${indicatorName}, summaryId=${summaryId}`);

            // 构建API URL，如果有summaryId则传递
            let apiUrl = `/api/customer-health-info/interpretation/${this.customerId}?key=${encodeURIComponent(indicatorName)}`;
            if (summaryId && summaryId.trim()) {
                apiUrl += `&summaryId=${summaryId}`;
            }

            // 调用后端API获取解读
            const response = await fetch(apiUrl);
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
                <div class="interpretation-title">医学解释</div>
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
     * 切换所有解读的展开/折叠状态
     */
    async toggleAllInterpretations(columnIndex, buttonElement) {
        const column = document.getElementById(`exam-column-${columnIndex}`);
        if (!column) return;

        const positiveSection = column.querySelector(`#positive-${columnIndex}`);
        if (!positiveSection) return;

        const interpretButtons = positiveSection.querySelectorAll('.btn-interpret');
        const interpretContents = positiveSection.querySelectorAll('.interpretation-content');

        // 检查当前状态：如果有任何一个是展开的，就全部折叠；否则全部展开
        const hasExpanded = Array.from(interpretContents).some(content => content.style.display === 'block');

        if (hasExpanded) {
            // 全部折叠
            interpretContents.forEach(content => {
                content.style.display = 'none';
            });
            interpretButtons.forEach(btn => {
                btn.textContent = '查看解读';
                btn.disabled = false;
            });
            buttonElement.textContent = '全部展开';
        } else {
            // 全部展开
            buttonElement.textContent = '正在加载...';
            buttonElement.disabled = true;

            // 为每个未展开的指标加载解读
            const promises = Array.from(interpretButtons).map(async (btn, index) => {
                const interpretationContent = btn.closest('.positive-indicator').querySelector('.interpretation-content');
                if (interpretationContent.style.display !== 'block') {
                    // 调用单个解读的加载逻辑
                    await this.toggleInterpretation(btn);
                }
            });

            try {
                await Promise.all(promises);
                buttonElement.textContent = '全部折叠';
            } catch (error) {
                console.error('批量加载解读失败:', error);
                buttonElement.textContent = '全部展开';
            } finally {
                buttonElement.disabled = false;
            }
        }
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

        // 如果客户信息栏存在，先重新添加（不添加分隔线，客户档案不参与拖拽）
        if (customerColumn) {
            this.container.appendChild(customerColumn);
        }

        this.examRecords.forEach((record, index) => {
            const column = this.createExamColumn(record, index);
            this.container.appendChild(column);

            // 在每个体检列后添加分隔线（最后一个除外）
            if (index < this.examRecords.length - 1) {
                this.container.appendChild(this.createResizer());
            }

            // 异步加载检查项目数据
            this.loadExamItemsForRecord(record.orderId);
        });

        // 不再追加尾部分隔线/占位列，改为最右列边缘直接拖拽自身

        // 初始化导航功能
        this.initNavigation();

        // 初始化搜索功能
        this.initSearchFunctionality();

        // 初始化全局事件监听
        this.initGlobalEventListeners();

        // 初始化拖拽功能
        this.initResizers();

        // 初始化浮动按钮
        this.initFloatingButton();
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
                    <div class="order-info-left">
                        <small class="text-light">
                            <i class="fas fa-receipt me-1"></i>订单: ${record.orderCode}
                        </small>
                    </div>
                    <div class="order-info-right">
                        <button class="btn-download-report" onclick="window.examComparison.downloadReport(${record.orderId})" title="下载电子报告">
                            <i class="fas fa-download me-1"></i>电子报告
                        </button>
                    </div>
                </div>
            </div>
            
            <div class="column-navigation">
                <div class="nav-menu">
                    ${record.positiveIndicators.length > 0 ? `<a href="#positive-${index}" class="nav-item">阳性指标</a>` : ''}
                    <a href="#measurements-${index}" class="nav-item">体格测量</a>
                    <a href="#departments-${index}" class="nav-item">分科检查</a>
                    <div class="quick-jump-container">
                        <button class="quick-jump-btn" onclick="window.examComparison.toggleQuickJump(${index})">
                            <i class="fas fa-compass"></i>快速跳转
                        </button>
                        <div class="quick-jump-menu" id="quick-jump-${index}" style="display: none;">
                            <div class="quick-jump-header">快速定位检查项目</div>
                            <div class="quick-jump-items" id="quick-jump-items-${index}">
                                <!-- 动态加载检查项目 -->
                            </div>
                        </div>
                    </div>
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
            <div class="positive-indicator" data-summary-id="${indicator.summaryId || ''}">
                <div class="indicator-header">
                    <span class="indicator-name">${indicator.name}</span>
                    <button class="btn-interpret" onclick="window.examComparison.toggleInterpretation(this)">查看解读</button>
                </div>
                <div class="interpretation-content" style="display: none;">
                    <!-- 解读内容将通过API动态加载 -->
                </div>
            </div>
        `).join('');

        return `
            <div class="section" id="positive-${index}">
                <div class="section-header">
                    <div class="section-header-left">
                        <i class="fas fa-exclamation-triangle text-warning"></i>
                        <span>阳性指标 (${record.positiveIndicators.length})</span>
                    </div>
                    <div class="section-header-right">
                        <button class="btn-expand-all" onclick="window.examComparison.toggleAllInterpretations(${index}, this)">
                            全部展开
                        </button>
                    </div>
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
                    <div class="section-header-left">
                        <i class="fas fa-ruler"></i>
                        <span>体格测量</span>
                    </div>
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
     * 渲染检查项目情况部分
     */
    renderDepartmentsSection(record, index) {
        return `
            <div class="section" id="departments-${index}">
                <div class="section-header">
                    <div class="section-header-left">
                        <i class="fas fa-microscope"></i>
                        <span>检查项目情况</span>
                    </div>
                </div>
                <div class="section-content">
                    <div id="exam-items-${record.orderId}" class="exam-items-container">
                        <div class="text-muted text-center py-3">正在加载检查项目...</div>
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
                    // 直接跳转到目标元素，不使用平滑滚动
                    targetElement.scrollIntoView({
                        behavior: 'auto',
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

    /**
     * 下载电子报告
     */
    async downloadReport(orderId) {
        try {
            console.log('开始下载电子报告，订单ID:', orderId);

            // 构建API URL
            const reportUrl = `/api/orders/report/${orderId}`;

            // 使用fetch获取PDF数据
            const response = await fetch(reportUrl);

            if (!response.ok) {
                throw new Error(`获取报告失败: ${response.status}`);
            }

            // 获取响应的内容类型
            const contentType = response.headers.get('content-type');

            // 如果是PDF文件，直接下载
            if (contentType && contentType.includes('application/pdf')) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `体检报告_${orderId}.pdf`;
                a.style.display = 'none';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
                console.log('电子报告下载完成');
            } else {
                // 如果是JSON响应，尝试解析并处理
                const result = await response.json();
                console.log('API返回的报告数据:', result);

                // API直接返回 { reportUrl: "..." } 格式
                if (result.reportUrl) {
                    // 如果API返回了报告下载地址，创建下载链接
                    const a = document.createElement('a');
                    a.href = result.reportUrl;
                    a.download = `体检报告_${orderId}.pdf`;
                    a.target = '_blank';
                    a.style.display = 'none';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    console.log('电子报告下载完成');
                } else if (result.success && result.data && result.data.reportUrl) {
                    // 兼容可能的其他格式
                    const a = document.createElement('a');
                    a.href = result.data.reportUrl;
                    a.download = `体检报告_${orderId}.pdf`;
                    a.target = '_blank';
                    a.style.display = 'none';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    console.log('电子报告下载完成');
                } else {
                    throw new Error('未获取到有效的报告数据');
                }
            }

        } catch (error) {
            console.error('下载电子报告失败:', error);
            alert(`下载电子报告失败: ${error.message}`);
        }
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
                console.log(`🔍 订单${orderId}的检查项目数据:`, exams);
            }

            if (detailsResponse.ok) {
                details = await detailsResponse.json();
                console.log(`🔍 订单${orderId}的检查项目详情数据:`, details);
            }

            if (exams.length === 0) {
                container.innerHTML = '<div class="no-exam-data"><i class="fas fa-clipboard-list"></i><span>暂无检查项目数据</span></div>';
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
            let html = "";
            exams.forEach((exam) => {
                const examId = exam.ID;
                const examDetails = detailsByExam[examId] || [];
                html += this.renderExamCategory(exam, examDetails);
            });

            container.innerHTML = html;
        } catch (error) {
            console.error("加载检查项目失败:", error);
            const container = document.getElementById(`exam-items-${orderId}`);
            if (container) {
                container.innerHTML = '<div class="text-danger text-center py-3">检查项目加载失败</div>';
            }
        }
    }

    /**
     * 判断是否为影像类型检查
     */
    isImagingType(details) {
        // 影像类型：
        // 1. 单条明细，或多条明细但只有第一个有数据
        // 2. 第一条有 Text_Value 或 Diagnosis 字段
        // 3. 第一条的 Unit 和 Ref_Range 为空（影像检查通常没有单位和参考范围）
        // 4. 其他明细（如果有）都是空的（Item_Name、Text_Value、Diagnosis等都为空）

        if (!details || details.length === 0) {
            return false;
        }

        const firstDetail = details[0];

        // 检查第一条是否符合影像检查特征
        const firstIsImaging =
            firstDetail &&
            (firstDetail.Unit === null || firstDetail.Unit === "") &&
            (firstDetail.Ref_Range === null || firstDetail.Ref_Range === "") &&
            ((firstDetail.Text_Value && firstDetail.Text_Value.trim() !== "") ||
                (firstDetail.Diagnosis && firstDetail.Diagnosis.trim() !== ""));

        if (!firstIsImaging) {
            return false;
        }

        // 如果只有一条明细，直接返回 true
        if (details.length === 1) {
            return true;
        }

        // 如果有多条明细，检查其他明细是否都是空的
        for (let i = 1; i < details.length; i++) {
            const detail = details[i];
            if (!detail) continue;

            // 检查是否有任何有效数据
            const hasItemName = detail.Item_Name && detail.Item_Name.trim() !== "";
            const hasTextValue = detail.Text_Value && detail.Text_Value.trim() !== "";
            const hasDiagnosis = detail.Diagnosis && detail.Diagnosis.trim() !== "";
            const hasValue = detail.Value && detail.Value.trim() !== "";

            // 如果有任何有效数据，说明不是纯空记录
            if (hasItemName || hasTextValue || hasDiagnosis || hasValue) {
                return false;
            }
        }

        // 所有其他明细都是空的，认为是影像检查
        return true;
    }

    /**
     * 渲染单个检查项目分类
     */
    renderExamCategory(exam, details) {
        const reportButton = exam.ReportURL
            ? `<button class="btn-report btn-small" onclick="window.open('${exam.ReportURL}', '_blank')" style="margin-left: 10px;">
                <i class="fas fa-file-pdf me-1"></i>电子报告
            </button>`
            : "";

        let itemsHTML = "";

        if (details.length === 0) {
            itemsHTML = '<div class="no-detail-data"><i class="fas fa-info-circle"></i><span>暂无详细数据</span></div>';
        } else {
            // 使用统一的 isImagingType 方法判断
            const isImagingExam = this.isImagingType(details);

            if (isImagingExam) {
                // 影像类型显示 Text_Value 和 Diagnosis 字段（均可能存在）
                const textValue = details[0].Text_Value || "";
                const diagnosis = details[0].Diagnosis || "";

                itemsHTML = `
                  <div class="imaging-result">
                    <div class="imaging-content">
                      ${textValue ? `
                        <div class="imaging-section">
                          <div class="imaging-label">影像描述</div>
                          <div class="imaging-text">${this.formatImagingText(textValue)}</div>
                        </div>
                      ` : ''}
                      ${diagnosis ? `
                        <div class="imaging-section">
                          <div class="imaging-label">影像诊断结果</div>
                          <div class="imaging-text">${this.formatImagingText(diagnosis)}</div>
                        </div>
                      ` : ''}
                    </div>
                  </div>
                `;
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
                    const itemName = detail.Item_Name || "";
                    const textValue = detail.Text_Value || "";
                    const unit = detail.Unit || "";
                    const refRange = detail.Ref_Range || "";
                    const resultFlag = detail.Result_Flag || "";
                    const isRisk = detail.Is_Risk || false;

                    const statusClass = this.getStatusClass(resultFlag, isRisk);
                    const statusText = this.getStatusText(resultFlag);

                    // 如果是异常且有Result_Flag值，整行变红
                    const rowClass = resultFlag && isRisk === true ? "exam-item abnormal-row" : "exam-item";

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
                    ${exam.Exam_Name || "未知检查项目"}
                    ${reportButton}
                </div>
                ${itemsHTML}
            </div>
        `;
    }

    /**
     * 获取状态样式类
     */
    getStatusClass(resultFlag, isRisk) {
        if (resultFlag && isRisk === true) {
            return 'status-abnormal';
        }
        return 'status-normal';
    }

    /**
     * 获取状态文本
     */
    getStatusText(resultFlag) {
        if (resultFlag) {
            switch (resultFlag.toUpperCase()) {
                case 'H': return '偏高';
                case 'L': return '偏低';
                case 'A': return '异常';
                default: return resultFlag;
            }
        }
        return '正常';
    }

    /**
     * 初始化搜索功能
     */
    initSearchFunctionality() {
        const searchInput = document.getElementById('exam-search-input');
        const searchBtn = document.getElementById('exam-search-btn');
        const clearBtn = document.getElementById('search-clear-btn');
        const resultsInfo = document.getElementById('search-results-info');
        const clearSearchBtn = document.getElementById('clear-search-btn');

        if (!searchInput || !searchBtn) {
            console.warn('搜索元素未找到，跳过搜索功能初始化');
            return;
        }

        // 搜索按钮点击事件
        searchBtn.addEventListener('click', () => {
            this.performSearch();
        });

        // 回车键搜索
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performSearch();
            }
        });

        // 输入框变化事件 - 显示/隐藏清除按钮
        searchInput.addEventListener('input', (e) => {
            const value = e.target.value.trim();
            if (clearBtn) {
                clearBtn.classList.toggle('show', value.length > 0);
            }
        });

        // 清除搜索框内容
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                searchInput.value = '';
                clearBtn.classList.remove('show');
                searchInput.focus();
            });
        }

        // 清除搜索结果
        if (clearSearchBtn) {
            clearSearchBtn.addEventListener('click', () => {
                this.clearSearch();
            });
        }
    }

    /**
     * 执行搜索
     */
    performSearch() {
        const searchInput = document.getElementById('exam-search-input');
        const keyword = searchInput.value.trim();

        if (!keyword) {
            alert('请输入搜索关键词');
            return;
        }

        console.log('🔍 搜索关键词:', keyword);

        // 清除之前的高亮
        this.clearSearchHighlights();

        // 搜索并高亮结果
        const results = this.searchExamItems(keyword);

        // 显示搜索结果信息
        this.showSearchResults(results, keyword);

        // 滚动到第一个匹配结果
        if (results.length > 0) {
            this.scrollToFirstResult(results);
        }
    }

    /**
     * 搜索检查项目
     */
    searchExamItems(keyword) {
        const results = [];
        const lowerKeyword = keyword.toLowerCase();

        // 遍历所有体检记录列
        const examColumns = document.querySelectorAll('.exam-column');
        examColumns.forEach((column, columnIndex) => {
            // 搜索检查项目分类
            const examCategories = column.querySelectorAll('.exam-category');
            examCategories.forEach((category) => {
                const categoryTitle = category.querySelector('.category-title');
                const categoryName = categoryTitle ? categoryTitle.textContent.trim() : '';

                // 检查分类名称是否匹配
                if (categoryName.toLowerCase().includes(lowerKeyword)) {
                    results.push({
                        type: 'category',
                        element: category,
                        columnIndex: columnIndex,
                        text: categoryName,
                        matchedText: categoryName
                    });
                    return; // 如果分类匹配，不再搜索其下的项目
                }

                // 搜索具体检查项目
                const examItems = category.querySelectorAll('.exam-item');
                examItems.forEach((item) => {
                    const itemName = item.querySelector('.exam-item-name');
                    const itemText = itemName ? itemName.textContent.trim() : '';

                    if (itemText.toLowerCase().includes(lowerKeyword)) {
                        results.push({
                            type: 'item',
                            element: item,
                            columnIndex: columnIndex,
                            text: itemText,
                            matchedText: itemText,
                            category: categoryName
                        });
                    }
                });

                // 搜索影像结果
                const imagingResults = category.querySelectorAll('.imaging-result');
                imagingResults.forEach((imaging) => {
                    const imagingText = imaging.querySelector('.imaging-text');
                    const imagingContent = imagingText ? imagingText.textContent.trim() : '';

                    if (imagingContent.toLowerCase().includes(lowerKeyword)) {
                        results.push({
                            type: 'imaging',
                            element: imaging,
                            columnIndex: columnIndex,
                            text: imagingContent,
                            matchedText: imagingContent,
                            category: categoryName
                        });
                    }
                });
            });
        });

        console.log('🎯 搜索结果:', results);
        return results;
    }

    /**
     * 显示搜索结果信息
     */
    showSearchResults(results, keyword) {
        const resultsInfo = document.getElementById('search-results-info');
        const resultsCount = resultsInfo.querySelector('.results-count');

        if (results.length > 0) {
            resultsCount.textContent = `找到 ${results.length} 个包含"${keyword}"的检查项目`;
            resultsInfo.style.display = 'flex';

            // 高亮匹配的元素
            results.forEach(result => {
                result.element.classList.add('search-highlight');
            });
        } else {
            resultsCount.textContent = `未找到包含"${keyword}"的检查项目`;
            resultsInfo.style.display = 'flex';
            resultsInfo.style.background = 'rgba(220, 53, 69, 0.1)';
            resultsInfo.style.borderColor = 'rgba(220, 53, 69, 0.2)';
            resultsInfo.style.color = '#721c24';
        }
    }

    /**
     * 滚动到搜索结果
     */
    scrollToFirstResult(results) {
        if (results.length === 0) return;

        // 按列分组结果
        const resultsByColumn = {};
        results.forEach(result => {
            const columnIndex = result.columnIndex;
            if (!resultsByColumn[columnIndex]) {
                resultsByColumn[columnIndex] = [];
            }
            resultsByColumn[columnIndex].push(result);
        });

        // 为每个有结果的列进行滚动
        Object.keys(resultsByColumn).forEach((columnIndex, index) => {
            const columnResults = resultsByColumn[columnIndex];
            const firstResultInColumn = columnResults[0];

            setTimeout(() => {
                this.scrollToElementInColumn(firstResultInColumn.element);
            }, index * 200); // 延迟滚动以避免冲突
        });

        // 横向滚动到第一个结果的列
        const firstResult = results[0];
        this.scrollToColumn(firstResult.columnIndex);
    }

    /**
     * 滚动到指定列
     */
    scrollToColumn(columnIndex) {
        const column = document.getElementById(`exam-column-${columnIndex}`);
        if (!column) return;

        const columnsContainer = document.getElementById('comparison-columns');
        if (!columnsContainer) return;

        // 检查列是否在可视区域内
        const columnRect = column.getBoundingClientRect();
        const containerRect = columnsContainer.getBoundingClientRect();

        if (columnRect.left < containerRect.left || columnRect.right > containerRect.right) {
            column.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'center'
            });
        }
    }

    /**
     * 在列内滚动到指定元素
     */
    scrollToElementInColumn(targetElement) {
        const column = targetElement.closest('.exam-column');
        if (!column) return;

        const columnContent = column.querySelector('.column-content');
        if (!columnContent) return;

        // 检查元素是否在列的可视区域内
        const targetRect = targetElement.getBoundingClientRect();
        const contentRect = columnContent.getBoundingClientRect();

        if (targetRect.top < contentRect.top || targetRect.bottom > contentRect.bottom) {
            // 计算需要滚动的距离，使元素居中显示
            const scrollTop = columnContent.scrollTop +
                (targetRect.top - contentRect.top) -
                (contentRect.height - targetRect.height) / 2;

            columnContent.scrollTo({
                top: Math.max(0, scrollTop),
                behavior: 'smooth'
            });
        }
    }

    /**
     * 清除搜索高亮
     */
    clearSearchHighlights() {
        const highlightedElements = document.querySelectorAll('.search-highlight');
        highlightedElements.forEach(element => {
            element.classList.remove('search-highlight');
        });
    }

    /**
     * 清除搜索
     */
    clearSearch() {
        const searchInput = document.getElementById('exam-search-input');
        const clearBtn = document.getElementById('search-clear-btn');
        const resultsInfo = document.getElementById('search-results-info');

        // 清除输入框
        if (searchInput) {
            searchInput.value = '';
        }

        // 隐藏清除按钮
        if (clearBtn) {
            clearBtn.classList.remove('show');
        }

        // 隐藏搜索结果信息
        if (resultsInfo) {
            resultsInfo.style.display = 'none';
            // 重置样式
            resultsInfo.style.background = 'rgba(40, 167, 69, 0.1)';
            resultsInfo.style.borderColor = 'rgba(40, 167, 69, 0.2)';
            resultsInfo.style.color = '#155724';
        }

        // 清除高亮
        this.clearSearchHighlights();

        console.log('🧹 搜索已清除');
    }

    /**
     * 切换快速跳转菜单
     */
    toggleQuickJump(columnIndex) {
        const menu = document.getElementById(`quick-jump-${columnIndex}`);
        const itemsContainer = document.getElementById(`quick-jump-items-${columnIndex}`);

        if (!menu || !itemsContainer) return;

        const isVisible = menu.style.display !== 'none';

        // 隐藏所有其他快速跳转菜单
        document.querySelectorAll('.quick-jump-menu').forEach(m => {
            if (m !== menu) m.style.display = 'none';
        });

        if (isVisible) {
            menu.style.display = 'none';
        } else {
            // 加载检查项目列表
            this.loadQuickJumpItems(columnIndex);
            menu.style.display = 'block';
        }
    }

    /**
     * 加载快速跳转项目
     */
    loadQuickJumpItems(columnIndex) {
        const itemsContainer = document.getElementById(`quick-jump-items-${columnIndex}`);
        if (!itemsContainer) return;

        const column = document.getElementById(`exam-column-${columnIndex}`);
        if (!column) return;

        const items = [];

        // 收集阳性指标
        const positiveIndicators = column.querySelectorAll('.positive-indicator .indicator-name');
        positiveIndicators.forEach(indicator => {
            items.push({
                type: 'positive',
                name: indicator.textContent.trim(),
                element: indicator.closest('.positive-indicator'),
                icon: 'fas fa-exclamation-triangle',
                color: '#dc3545'
            });
        });

        // 收集检查分类
        const examCategories = column.querySelectorAll('.exam-category .category-title');
        examCategories.forEach(category => {
            const categoryText = category.textContent.replace(/电子报告/g, '').trim();
            if (categoryText) {
                items.push({
                    type: 'category',
                    name: categoryText,
                    element: category.closest('.exam-category'),
                    icon: 'fas fa-clipboard-list',
                    color: '#007bff'
                });
            }
        });

        // 收集异常检查项目
        const abnormalItems = column.querySelectorAll('.exam-item.abnormal-row .exam-item-name');
        abnormalItems.forEach(item => {
            const itemName = item.textContent.trim();
            if (itemName) {
                items.push({
                    type: 'abnormal',
                    name: itemName,
                    element: item.closest('.exam-item'),
                    icon: 'fas fa-exclamation-circle',
                    color: '#dc3545'
                });
            }
        });

        // 按类型分组并渲染
        const groupedItems = {
            positive: items.filter(item => item.type === 'positive'),
            abnormal: items.filter(item => item.type === 'abnormal'),
            category: items.filter(item => item.type === 'category')
        };

        let html = '';

        if (groupedItems.positive.length > 0) {
            html += `<div class="quick-jump-group">
                <div class="quick-jump-group-title">
                    <i class="fas fa-exclamation-triangle"></i>阳性指标
                </div>`;
            groupedItems.positive.forEach(item => {
                html += `<div class="quick-jump-item" onclick="window.examComparison.jumpToElement(event, ${columnIndex})">
                    <i class="${item.icon}" style="color: ${item.color}"></i>
                    <span>${item.name}</span>
                </div>`;
            });
            html += `</div>`;
        }

        if (groupedItems.abnormal.length > 0) {
            html += `<div class="quick-jump-group">
                <div class="quick-jump-group-title">
                    <i class="fas fa-exclamation-circle"></i>异常项目
                </div>`;
            groupedItems.abnormal.forEach(item => {
                html += `<div class="quick-jump-item" onclick="window.examComparison.jumpToElement(event, ${columnIndex})">
                    <i class="${item.icon}" style="color: ${item.color}"></i>
                    <span>${item.name}</span>
                </div>`;
            });
            html += `</div>`;
        }

        if (groupedItems.category.length > 0) {
            html += `<div class="quick-jump-group">
                <div class="quick-jump-group-title">
                    <i class="fas fa-clipboard-list"></i>检查分类
                </div>`;
            groupedItems.category.forEach(item => {
                html += `<div class="quick-jump-item" onclick="window.examComparison.jumpToElement(event, ${columnIndex})">
                    <i class="${item.icon}" style="color: ${item.color}"></i>
                    <span>${item.name}</span>
                </div>`;
            });
            html += `</div>`;
        }

        if (html === '') {
            html = '<div class="quick-jump-empty">暂无可跳转的项目</div>';
        }

        itemsContainer.innerHTML = html;

        // 存储项目数据到元素上，供跳转使用
        itemsContainer.setAttribute('data-items', JSON.stringify(items));
    }

    /**
     * 跳转到指定元素
     */
    jumpToElement(event, columnIndex) {
        event.stopPropagation();

        const clickedItem = event.currentTarget;
        const itemName = clickedItem.querySelector('span').textContent.trim();
        const itemsContainer = document.getElementById(`quick-jump-items-${columnIndex}`);
        const items = JSON.parse(itemsContainer.getAttribute('data-items') || '[]');

        const targetItem = items.find(item => item.name === itemName);
        if (!targetItem) return;

        // 重新查找元素（因为JSON序列化后丢失了DOM引用）
        const column = document.getElementById(`exam-column-${columnIndex}`);
        let targetElement = null;

        if (targetItem.type === 'positive') {
            // 查找阳性指标
            const indicators = column.querySelectorAll('.positive-indicator .indicator-name');
            for (const indicator of indicators) {
                if (indicator.textContent.trim() === itemName) {
                    targetElement = indicator.closest('.positive-indicator');
                    break;
                }
            }
        } else if (targetItem.type === 'abnormal') {
            // 查找异常项目
            const abnormalItems = column.querySelectorAll('.exam-item.abnormal-row .exam-item-name');
            for (const item of abnormalItems) {
                if (item.textContent.trim() === itemName) {
                    targetElement = item.closest('.exam-item');
                    break;
                }
            }
        } else if (targetItem.type === 'category') {
            // 查找检查分类
            const categories = column.querySelectorAll('.exam-category .category-title');
            for (const category of categories) {
                const categoryText = category.textContent.replace(/电子报告/g, '').trim();
                if (categoryText === itemName) {
                    targetElement = category.closest('.exam-category');
                    break;
                }
            }
        }

        if (targetElement) {
            // 隐藏快速跳转菜单
            const menu = document.getElementById(`quick-jump-${columnIndex}`);
            if (menu) menu.style.display = 'none';

            // 高亮目标元素
            targetElement.classList.add('quick-jump-highlight');
            setTimeout(() => {
                targetElement.classList.remove('quick-jump-highlight');
            }, 2000);

            // 滚动到目标元素
            this.scrollToElementInColumn(targetElement);
        }
    }

    /**
     * 初始化全局事件监听
     */
    initGlobalEventListeners() {
        // 点击外部关闭快速跳转菜单
        document.addEventListener('click', (e) => {
            const isQuickJumpClick = e.target.closest('.quick-jump-container');
            if (!isQuickJumpClick) {
                document.querySelectorAll('.quick-jump-menu').forEach(menu => {
                    menu.style.display = 'none';
                });
            }
        });

        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            // Ctrl+F 或 Cmd+F 聚焦搜索框
            if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
                e.preventDefault();
                const searchInput = document.getElementById('exam-search-input');
                if (searchInput) {
                    searchInput.focus();
                    searchInput.select();
                }
            }

            // Esc 键清除搜索或关闭菜单
            if (e.key === 'Escape') {
                // 先尝试关闭快速跳转菜单
                const openMenus = document.querySelectorAll('.quick-jump-menu[style*="block"]');
                if (openMenus.length > 0) {
                    openMenus.forEach(menu => menu.style.display = 'none');
                    return;
                }

                // 然后清除搜索
                const resultsInfo = document.getElementById('search-results-info');
                if (resultsInfo && resultsInfo.style.display !== 'none') {
                    this.clearSearch();
                }
            }
        });
    }

    /**
     * 创建拖拽分隔线
     */
    createResizer() {
        const resizer = document.createElement('div');
        resizer.className = 'column-resizer';
        return resizer;
    }

    /**
     * 初始化拖拽分隔线功能
     */
    initResizers() {
        const resizers = this.container.querySelectorAll('.column-resizer');

        if (!resizers || resizers.length === 0) {
            console.log('⚠️ 未找到拖拽分隔线（可能只有一条体检记录）');
            // 不要 return，继续执行边缘拖拽初始化
        } else {
            console.log('📏 初始化拖拽分隔线功能，分隔线数量:', resizers.length);
        }

        let isResizing = false;
        let currentResizer = null;
        let startX = 0;
        let leftColumn = null;
        let rightColumn = null;
        let startLeftWidth = 0;
        let startRightWidth = 0;

        const startResize = (e, resizer) => {
            isResizing = true;
            currentResizer = resizer;
            startX = e.clientX;

            // 获取分隔线左右两侧的列
            leftColumn = currentResizer.previousElementSibling;
            rightColumn = currentResizer.nextElementSibling;

            if (!leftColumn || !rightColumn) {
                console.error('未找到左右列');
                return;
            }

            // 记录初始宽度
            startLeftWidth = leftColumn.getBoundingClientRect().width;
            startRightWidth = rightColumn.getBoundingClientRect().width;

            console.log('开始拖拽，左列宽度:', startLeftWidth, '右列宽度:', startRightWidth);

            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
            currentResizer.classList.add('resizing');

            e.preventDefault();
        };

        const doResize = (e) => {
            if (!isResizing || !leftColumn) return;

            const deltaX = e.clientX - startX;
            const minWidth = 200; // 最小列宽

            // 如果没有右侧列（最后一列），只扩展左列
            if (!rightColumn) {
                let newLeftWidth = startLeftWidth + deltaX;
                if (newLeftWidth < minWidth) {
                    newLeftWidth = minWidth;
                }
                leftColumn.style.flex = `0 0 ${Math.round(newLeftWidth)}px`;
                return;
            }

            // 计算新的宽度
            let newLeftWidth = startLeftWidth + deltaX;
            let newRightWidth = startRightWidth - deltaX;

            // 应用最小宽度限制
            if (newLeftWidth < minWidth) {
                newLeftWidth = minWidth;
                newRightWidth = startLeftWidth + startRightWidth - minWidth;
            }
            if (newRightWidth < minWidth) {
                newRightWidth = minWidth;
                newLeftWidth = startLeftWidth + startRightWidth - minWidth;
            }

            // 应用新的宽度（使用固定basis，避免flex缩放干扰）
            leftColumn.style.flex = `0 0 ${Math.round(newLeftWidth)}px`;
            rightColumn.style.flex = `0 0 ${Math.round(newRightWidth)}px`;
        };

        const stopResize = () => {
            if (isResizing) {
                isResizing = false;
                document.body.style.cursor = '';
                document.body.style.userSelect = '';

                if (currentResizer) {
                    currentResizer.classList.remove('resizing');
                }

                // 保存列宽到localStorage
                this.saveColumnWidths();

                currentResizer = null;
                leftColumn = null;
                rightColumn = null;

                console.log('拖拽结束');
            }
        };

        // 为每个分隔线绑定事件（只在有分隔线时才执行）
        if (resizers && resizers.length > 0) {
            resizers.forEach(resizer => {
                resizer.addEventListener('mousedown', (e) => startResize(e, resizer));
            });
        }

        // 允许在列右侧边缘拖拽（增加热区宽度到32px，提高可用性）
        const EDGE_DRAG_GUTTER = 32;
        const enableEdgeDrag = (columnEl) => {
            if (!columnEl) return;

            console.log('为列启用边缘拖拽:', columnEl.querySelector('.column-title')?.textContent || '未知列');

            // 使用全局事件处理器，性能更好
            const handleMouseMove = (e) => {
                const rect = columnEl.getBoundingClientRect();
                const distanceFromRight = rect.right - e.clientX;
                // 允许在边缘外5px内也能触发（解决最右侧边缘难以点击的问题）
                const nearRightEdge = distanceFromRight <= EDGE_DRAG_GUTTER && distanceFromRight >= -5;

                // 检查鼠标是否在列的范围内或边缘外5px（考虑Y轴）
                const inColumn = e.clientX >= rect.left && e.clientX <= rect.right + 5 &&
                    e.clientY >= rect.top && e.clientY <= rect.bottom;

                if (inColumn && nearRightEdge) {
                    // 设置光标为调整大小
                    document.body.style.cursor = 'col-resize';
                    columnEl.style.cursor = 'col-resize';
                } else if (inColumn) {
                    // 在列内但不在边缘
                    if (document.body.style.cursor === 'col-resize') {
                        document.body.style.cursor = '';
                    }
                    columnEl.style.cursor = '';
                }
            };

            const handleMouseDown = (e) => {
                const rect = columnEl.getBoundingClientRect();
                const distanceFromRight = rect.right - e.clientX;
                // 允许在边缘外5px内也能触发
                const nearRightEdge = distanceFromRight <= EDGE_DRAG_GUTTER && distanceFromRight >= -5;

                console.log('🖱️ mousedown 事件:', {
                    nearRightEdge,
                    rectRight: rect.right,
                    clientX: e.clientX,
                    distanceFromRight,
                    target: e.target.tagName
                });

                if (!nearRightEdge) return;

                // 找到该列右侧的分隔线
                let edgeResizer = columnEl.nextElementSibling;

                console.log('右侧元素:', edgeResizer?.className || 'null');

                // 如果没有分隔线（最后一列或唯一一列），手动触发拖拽开始
                if (!(edgeResizer && edgeResizer.classList.contains('column-resizer'))) {
                    console.log('✅ 检测到最后一列/唯一一列，启用边缘拖拽');

                    // 最后一列的特殊处理
                    isResizing = true;
                    currentResizer = null; // 最后一列没有实际分隔线
                    leftColumn = columnEl;
                    rightColumn = null; // 最后一列没有右侧列
                    startX = e.clientX;
                    startLeftWidth = columnEl.getBoundingClientRect().width;
                    startRightWidth = 0;

                    document.body.style.cursor = 'col-resize';
                    document.body.style.userSelect = 'none';

                    console.log('🎯 开始拖拽最后一列，初始宽度:', startLeftWidth);
                    e.preventDefault();
                    e.stopPropagation();
                    return false;
                } else {
                    console.log('使用标准分隔线拖拽');
                    // 非最后一列，使用标准拖拽
                    startResize(e, edgeResizer);
                }
            };

            // 将事件处理器存储到列元素上，便于后续移除
            columnEl._handleMouseMove = handleMouseMove;
            columnEl._handleMouseDown = handleMouseDown;

            // 绑定到document，使用捕获阶段
            document.addEventListener('mousemove', handleMouseMove, false);
            document.addEventListener('mousedown', handleMouseDown, false);
        };

        // 启用所有体检列边缘拖拽
        const examColumns = this.container.querySelectorAll('.exam-column');
        console.log('📊 找到体检列数量:', examColumns.length);
        examColumns.forEach(enableEdgeDrag);

        // 绑定全局事件
        document.addEventListener('mousemove', doResize);
        document.addEventListener('mouseup', stopResize);

        // 防止选择文本
        document.addEventListener('selectstart', (e) => {
            if (isResizing) e.preventDefault();
        });

        // 加载保存的列宽
        this.loadColumnWidths();
    }

    /**
     * 保存列宽到localStorage（使用节流优化性能）
     */
    saveColumnWidths() {
        // 使用节流避免频繁写入
        if (this.saveColumnWidthsTimer) {
            clearTimeout(this.saveColumnWidthsTimer);
        }

        this.saveColumnWidthsTimer = setTimeout(() => {
            // 只保存体检列的宽度，不包括客户档案列
            const examColumns = this.container.querySelectorAll('.exam-column');
            const widths = Array.from(examColumns).map(col => {
                const width = col.getBoundingClientRect().width;
                return Math.round(width);
            });

            localStorage.setItem('examComparisonColumnWidths', JSON.stringify(widths));
            console.log('保存体检列宽:', widths);
        }, 300); // 300ms延迟，避免频繁保存
    }

    /**
     * 从localStorage加载列宽
     */
    loadColumnWidths() {
        try {
            const savedWidths = localStorage.getItem('examComparisonColumnWidths');
            if (!savedWidths) return;

            const widths = JSON.parse(savedWidths);
            // 只加载体检列的宽度
            const examColumns = this.container.querySelectorAll('.exam-column');

            if (widths.length !== examColumns.length) {
                console.log('保存的列宽数量与当前体检列数不匹配，跳过加载');
                return;
            }

            examColumns.forEach((col, index) => {
                if (widths[index]) {
                    col.style.flex = `0 0 ${widths[index]}px`;
                }
            });

            console.log('加载体检列宽:', widths);
        } catch (error) {
            console.error('加载列宽失败:', error);
        }
    }

    /**
     * 还原默认列宽
     */
    resetColumnWidths() {
        // 清除localStorage中保存的列宽
        localStorage.removeItem('examComparisonColumnWidths');

        // 清除所有体检列的内联样式，恢复CSS默认值
        const examColumns = this.container.querySelectorAll('.exam-column');
        examColumns.forEach(col => {
            col.style.flex = ''; // 清除内联样式，恢复CSS默认值 flex: 0 0 380px
        });

        // 关闭浮动菜单
        const floatingMenu = document.getElementById('floating-menu');
        if (floatingMenu) {
            floatingMenu.classList.remove('show');
        }

        console.log('已还原默认列宽');
    }

    /**
     * 初始化浮动按钮
     */
    initFloatingButton() {
        const floatingBtn = document.getElementById('floating-action-btn');
        const floatingMenu = document.getElementById('floating-menu');

        if (!floatingBtn || !floatingMenu) {
            console.warn('浮动按钮元素未找到');
            return;
        }

        // 点击浮动按钮切换菜单显示
        floatingBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            floatingMenu.classList.toggle('show');
        });

        // 点击页面其他地方关闭菜单
        document.addEventListener('click', (e) => {
            if (!floatingMenu.contains(e.target) && e.target !== floatingBtn) {
                floatingMenu.classList.remove('show');
            }
        });

        console.log('浮动按钮初始化成功');
    }
}

// 全局暴露类
window.ExamComparison = ExamComparison;

// 工具函数
window.openExamComparison = function (customerId) {
    const url = `/exam-comparison?customerId=${customerId}`;
    window.open(url, '_blank');
};

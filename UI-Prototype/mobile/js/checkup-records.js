// 体检记录页面脚本

class CheckupRecordsPage {
    constructor() {
        this.currentUser = null;
        this.checkupRecords = [];
        this.init();
    }

    init() {
        this.loadUserData();
        this.renderCheckupData();
        this.addStylesForCheckupRecords();
        this.setupEventListeners();
    }

    // 加载用户数据
    loadUserData() {
        try {
            // 从原系统数据中获取用户信息
            if (window.sampleData && window.sampleData.customers && window.sampleData.customers.length > 0) {
                this.currentUser = window.sampleData.customers[0];
                this.checkupRecords = this.generateCheckupRecords();
            } else {
                // 默认数据
                this.currentUser = { name: '刘先生', gender: '男', age: 55 };
                this.checkupRecords = this.getDefaultCheckupRecords();
            }
        } catch (error) {
            console.error('加载用户数据失败:', error);
            this.checkupRecords = this.getDefaultCheckupRecords();
        }
    }

    // 生成体检记录数据
    generateCheckupRecords() {
        // 基于用户性别生成合适的体检记录
        const userGender = this.currentUser?.gender || '男';
        
        if (userGender === '男') {
            return [
                {
                    date: '2024-03-15',
                    hospital: '黄冈中医院',
                    package: '高端全身体检套餐',
                    doctor: '王主任',
                    totalItems: 35,
                    normalItems: 30,
                    abnormalItems: 5,
                    criticalItems: 0,
                    status: 'warning',
                    abnormalDetails: [
                        {
                            category: '血脂四项',
                            level: '轻度异常',
                            items: [
                                { name: '总胆固醇', value: '6.8 mmol/L', reference: '<5.2', abnormal: true },
                                { name: '低密度脂蛋白', value: '4.2 mmol/L', reference: '<3.4', abnormal: true }
                            ],
                            suggestion: '建议：控制饮食，减少脂肪摄入，加强运动，定期复查。'
                        },
                        {
                            category: '血压检查',
                            level: '轻度偏高',
                            description: '收缩压158mmHg，舒张压95mmHg，超过正常范围。',
                            suggestion: '建议：减少钠盐摄入，戒烟限酒，规律运动，必要时药物治疗。'
                        },
                        {
                            category: '前列腺B超',
                            level: '需关注',
                            description: '前列腺体积稍增大，约45ml，内部回声欠均匀，可见多个囊性回声。',
                            suggestion: '建议：定期复查，避免久坐，适量运动。'
                        }
                    ]
            },
            {
                date: '2023-09-20',
                hospital: '黄冈中医院',
                package: '全身健康体检',
                doctor: '李医生',
                totalItems: 32,
                normalItems: 29,
                abnormalItems: 3,
                criticalItems: 0,
                status: 'warning',
                abnormalDetails: [
                    {
                        category: '肝功能',
                        level: '轻度异常',
                        items: [
                            { name: 'ALT', value: '65 U/L', reference: '<40', abnormal: true },
                            { name: 'AST', value: '52 U/L', reference: '<40', abnormal: true }
                        ],
                        suggestion: '建议：戒酒，清淡饮食，规律作息，一个月后复查。'
                    }
                ]
            },
            {
                date: '2023-03-10',
                hospital: '黄冈中医院',
                package: '心血管专项检查',
                doctor: '赵医生',
                totalItems: 15,
                normalItems: 13,
                abnormalItems: 2,
                criticalItems: 0,
                status: 'warning',
                abnormalDetails: [
                    {
                        category: '心电图',
                        level: '需关注',
                        description: '窦性心律，PR间期稍长，T波倒置。',
                        suggestion: '建议：定期复查，避免过度劳累，必要时心脏彩超检查。'
                    }
                ]
            },
            {
                date: '2022-11-15',
                hospital: '黄冈中医院',
                package: '全身健康体检',
                doctor: '王医生',
                totalItems: 30,
                normalItems: 28,
                abnormalItems: 2,
                criticalItems: 0,
                status: 'warning'
            },
            {
                date: '2022-05-08',
                hospital: '黄冈中医院',
                package: '入职体检',
                doctor: '张医生',
                totalItems: 20,
                normalItems: 20,
                abnormalItems: 0,
                criticalItems: 0,
                status: 'normal'
            }
        ];
        } else {
            // 女性体检记录
            return [
                {
                    date: '2024-03-15',
                    hospital: '黄冈中医院',
                    package: '女性专享套餐',
                    doctor: '王主任',
                    totalItems: 28,
                    normalItems: 26,
                    abnormalItems: 2,
                    criticalItems: 0,
                    status: 'warning',
                    abnormalDetails: [
                        {
                            category: '血脂四项',
                            level: '轻度异常',
                            items: [
                                { name: '总胆固醇', value: '6.8 mmol/L', reference: '<5.2', abnormal: true },
                                { name: '低密度脂蛋白', value: '4.2 mmol/L', reference: '<3.4', abnormal: true }
                            ],
                            suggestion: '建议：控制饮食，减少脂肪摄入，定期复查。'
                        },
                        {
                            category: '乳腺彩超',
                            level: '需关注',
                            description: '双侧乳腺腺体回声不均匀，可见多个低回声结节，最大约0.8cm，边界清楚，形态规则，血流信号不丰富。',
                            suggestion: '建议：定期复查，保持良好心态，必要时进一步检查。'
                        }
                    ]
                },
                {
                    date: '2023-09-20',
                    hospital: '黄冈中医院',
                    package: '全身健康体检',
                    doctor: '李医生',
                    totalItems: 32,
                    normalItems: 29,
                    abnormalItems: 3,
                    criticalItems: 0,
                    status: 'warning',
                    abnormalDetails: [
                        {
                            category: '妇科检查',
                            level: '轻度异常',
                            description: '宫颈轻度糜烂，白带常规显示白细胞稍多。',
                            suggestion: '建议：注意个人卫生，定期妇科检查，必要时抗炎治疗。'
                        }
                    ]
                },
                {
                    date: '2023-03-10',
                    hospital: '黄冈中医院',
                    package: '妇科专项检查',
                    doctor: '陈医生',
                    totalItems: 12,
                    normalItems: 12,
                    abnormalItems: 0,
                    criticalItems: 0,
                    status: 'normal'
                },
                {
                    date: '2022-11-15',
                    hospital: '黄冈中医院',
                    package: '全身健康体检',
                    doctor: '王医生',
                    totalItems: 30,
                    normalItems: 28,
                    abnormalItems: 2,
                    criticalItems: 0,
                    status: 'warning'
                },
                {
                    date: '2022-05-08',
                    hospital: '黄冈中医院',
                    package: '入职体检',
                    doctor: '张医生',
                    totalItems: 20,
                    normalItems: 20,
                    abnormalItems: 0,
                    criticalItems: 0,
                    status: 'normal'
                }
            ];
        }
    }

    // 获取默认体检记录
    getDefaultCheckupRecords() {
        return this.generateCheckupRecords();
    }

    // 渲染体检数据到页面
    renderCheckupData() {
        console.log('渲染体检数据:', this.checkupRecords);
        if (!this.checkupRecords || this.checkupRecords.length === 0) {
            console.error('没有体检记录数据');
            return;
        }

        const latestRecord = this.checkupRecords[0];
        console.log('最新记录:', latestRecord);
        
        // 更新最新体检套餐名称
        const packageElement = document.getElementById('latest-package');
        if (packageElement) {
            packageElement.textContent = latestRecord.package;
        }

        // 渲染异常项目
        this.renderAbnormalItems(latestRecord);
        
        // 渲染历史时间线
        this.renderHistoryTimeline();
    }

    // 渲染异常项目
    renderAbnormalItems(record) {
        const container = document.getElementById('abnormal-items-container');
        console.log('异常项目容器:', container);
        console.log('异常项目数据:', record.abnormalDetails);
        if (!container) {
            console.error('找不到异常项目容器');
            return;
        }
        if (!record.abnormalDetails) {
            console.log('没有异常项目数据');
            return;
        }

        let html = '';
        record.abnormalDetails.forEach(detail => {
            html += `
                <div class="abnormal-item">
                    <div class="item-header">
                        <div class="item-name">${detail.category}</div>
                        <div class="item-level warning">${detail.level}</div>
                    </div>
            `;
            
            if (detail.items) {
                html += '<div class="item-details">';
                detail.items.forEach(item => {
                    html += `
                        <div class="detail-row">
                            <span class="detail-name">${item.name}</span>
                            <span class="detail-value ${item.abnormal ? 'abnormal' : ''}">${item.value}</span>
                            <span class="detail-reference">参考: ${item.reference}</span>
                        </div>
                    `;
                });
                html += '</div>';
            }
            
            if (detail.description) {
                html += `
                    <div class="item-details">
                        <div class="detail-text">${detail.description}</div>
                    </div>
                `;
            }
            
            html += `
                    <div class="item-suggestion">
                        ${detail.suggestion}
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }

    // 渲染历史时间线
    renderHistoryTimeline() {
        const container = document.getElementById('timeline-container');
        console.log('时间线容器:', container);
        console.log('时间线数据:', this.checkupRecords);
        if (!container) {
            console.error('找不到时间线容器');
            return;
        }

        let html = '';
        this.checkupRecords.forEach((record, index) => {
            const isCurrentFirst = index === 0;
            const statusText = this.getStatusText(record);
            const statusClass = record.status === 'normal' ? 'normal' : 'warning';
            
            html += `
                <div class="timeline-item" data-index="${index}">
                    <div class="timeline-dot ${isCurrentFirst ? 'current' : ''}"></div>
                    <div class="timeline-content">
                        <div class="timeline-header">
                            <div class="timeline-title">${record.package}</div>
                            <div class="timeline-date">${record.date}</div>
                        </div>
                        <div class="timeline-hospital">${record.hospital}</div>
                        <div class="timeline-status ${statusClass}">${statusText}</div>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }

    // 获取状态文本
    getStatusText(record) {
        if (record.status === 'normal') {
            return '完全正常';
        } else if (record.abnormalItems > 0) {
            return `${record.abnormalItems}项异常`;
        } else {
            return '基本正常';
        }
    }

    // 设置事件监听器
    setupEventListeners() {
        // 时间线项目点击事件 - 使用事件委托
        const timelineContainer = document.getElementById('timeline-container');
        if (timelineContainer) {
            timelineContainer.addEventListener('click', (e) => {
                const timelineItem = e.target.closest('.timeline-item');
                if (timelineItem) {
                    const index = parseInt(timelineItem.dataset.index);
                    this.showCheckupDetail(index);
                }
            });
        }
    }

    // 显示体检详情
    showCheckupDetail(index) {
        const record = this.checkupRecords[index];
        if (!record) return;

        let content = `
            <div class="checkup-detail">
                <div class="detail-header">
                    <h6>${record.package}</h6>
                    <p class="text-muted">${record.date} · ${record.hospital}</p>
                </div>
        `;

        if (record.abnormalDetails) {
            content += `
                <div class="detail-body">
                    <h6>异常项目详情</h6>
            `;
            
            record.abnormalDetails.forEach(detail => {
                content += `
                    <div class="abnormal-detail">
                        <h6>${detail.category} - ${detail.level}</h6>
                `;
                
                if (detail.items) {
                    detail.items.forEach(item => {
                        content += `
                            <div class="detail-item">
                                <span>${item.name}: </span>
                                <span class="${item.abnormal ? 'text-danger' : ''}">${item.value}</span>
                                <small class="text-muted">(参考: ${item.reference})</small>
                            </div>
                        `;
                    });
                }
                
                if (detail.description) {
                    content += `<p class="text-muted">${detail.description}</p>`;
                }
                
                content += `<p class="suggestion"><strong>建议：</strong>${detail.suggestion}</p>`;
                content += `</div>`;
            });
            
            content += `</div>`;
        } else {
            content += `<p class="text-center text-muted">本次体检各项指标正常</p>`;
        }

        content += `</div>`;

        if (window.mobileApp) {
            window.mobileApp.showModal(`体检详情 - ${record.date}`, content);
        }
    }

    // 添加体检记录页面特定样式
    addStylesForCheckupRecords() {
        const style = document.createElement('style');
        style.textContent = `
            /* 统计概览样式 */
            .stats-overview {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 12px;
            }
            
            .stat-box {
                display: flex;
                flex-direction: column;
                align-items: center;
                padding: 16px 8px;
                background: var(--gray-50);
                border-radius: var(--radius-lg);
                border: 1px solid var(--gray-200);
            }
            
            .stat-box .stat-icon {
                width: 40px;
                height: 40px;
                border-radius: var(--radius-md);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--white);
                font-size: 16px;
                margin-bottom: 8px;
            }
            
            .stat-icon.total {
                background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%);
            }
            
            .stat-icon.abnormal {
                background: linear-gradient(135deg, var(--warning-color) 0%, #FBBF24 100%);
            }
            
            .stat-icon.last {
                background: linear-gradient(135deg, var(--info-color) 0%, #22D3EE 100%);
            }
            
            .stat-content {
                text-align: center;
            }
            
            .stat-box .stat-number {
                font-size: 20px;
                font-weight: 700;
                color: var(--gray-900);
                margin-bottom: 2px;
            }
            
            .stat-box .stat-label {
                font-size: 11px;
                color: var(--gray-500);
            }
            
            /* 体检信息样式 */
            .exam-info {
                margin-bottom: 20px;
            }
            
            .info-row {
                display: flex;
                justify-content: space-between;
                margin-bottom: 8px;
                font-size: 13px;
            }
            
            .info-row .label {
                color: var(--gray-500);
            }
            
            .info-row .value {
                color: var(--gray-900);
                font-weight: 500;
            }
            
            /* 异常项目样式 */
            .abnormal-item {
                background: var(--white);
                border: 1px solid var(--gray-200);
                border-radius: var(--radius-lg);
                padding: 16px;
                margin-bottom: 12px;
            }
            
            .item-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 12px;
            }
            
            .item-name {
                font-size: 14px;
                font-weight: 600;
                color: var(--gray-900);
            }
            
            .item-level {
                font-size: 11px;
                font-weight: 500;
                padding: 2px 8px;
                border-radius: 12px;
            }
            
            .item-level.warning {
                background: rgba(245, 158, 11, 0.1);
                color: var(--warning-color);
            }
            
            .item-details {
                margin-bottom: 12px;
            }
            
            .detail-row {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 6px;
                font-size: 12px;
            }
            
            .detail-name {
                color: var(--gray-600);
                flex: 1;
            }
            
            .detail-value {
                font-weight: 500;
                margin: 0 8px;
            }
            
            .detail-value.abnormal {
                color: var(--danger-color);
            }
            
            .detail-reference {
                color: var(--gray-500);
                font-size: 11px;
            }
            
            .detail-text {
                font-size: 12px;
                color: var(--gray-700);
                line-height: 1.5;
                margin-bottom: 12px;
            }
            
            .item-suggestion {
                font-size: 12px;
                color: var(--gray-600);
                background: var(--gray-50);
                padding: 8px;
                border-radius: var(--radius-md);
                border-left: 3px solid var(--warning-color);
            }
            
            /* 操作按钮样式 */
            .exam-actions {
                display: flex;
                gap: 8px;
                margin-top: 20px;
            }
            
            .action-btn {
                flex: 1;
                padding: 10px 12px;
                border: none;
                border-radius: var(--radius-md);
                font-size: 12px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
            }
            
            .action-btn.primary {
                background: var(--primary-color);
                color: var(--white);
            }
            
            .action-btn.primary:hover {
                background: var(--primary-dark);
            }
            
            .action-btn.secondary {
                background: var(--gray-100);
                color: var(--gray-700);
                border: 1px solid var(--gray-300);
            }
            
            .action-btn.secondary:hover {
                background: var(--gray-200);
            }
            
            /* 历史时间线样式 */
            .history-timeline {
                position: relative;
                padding-left: 20px;
            }
            
            .history-timeline::before {
                content: '';
                position: absolute;
                left: 8px;
                top: 0;
                bottom: 0;
                width: 2px;
                background: var(--gray-200);
            }
            
            .timeline-item {
                position: relative;
                margin-bottom: 20px;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .timeline-item:hover {
                transform: translateX(2px);
            }
            
            .timeline-dot {
                position: absolute;
                left: -24px;
                top: 8px;
                width: 16px;
                height: 16px;
                border-radius: 50%;
                background: var(--gray-300);
                border: 3px solid var(--white);
                box-shadow: 0 0 0 2px var(--gray-200);
            }
            
            .timeline-dot.current {
                background: var(--primary-color);
                box-shadow: 0 0 0 2px var(--primary-color);
            }
            
            .timeline-content {
                background: var(--white);
                padding: 12px;
                border-radius: var(--radius-md);
                border: 1px solid var(--gray-200);
                box-shadow: var(--shadow-sm);
            }
            
            .timeline-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 4px;
            }
            
            .timeline-title {
                font-size: 13px;
                font-weight: 600;
                color: var(--gray-900);
            }
            
            .timeline-date {
                font-size: 11px;
                color: var(--gray-500);
            }
            
            .timeline-hospital {
                font-size: 12px;
                color: var(--gray-600);
                margin-bottom: 6px;
            }
            
            .timeline-status {
                font-size: 11px;
                font-weight: 500;
                padding: 2px 8px;
                border-radius: 12px;
                display: inline-block;
            }
            
            .timeline-status.normal {
                background: rgba(16, 185, 129, 0.1);
                color: var(--secondary-color);
            }
            
            .timeline-status.warning {
                background: rgba(245, 158, 11, 0.1);
                color: var(--warning-color);
            }
            
            /* 趋势分析样式 */
            .trend-analysis {
                display: flex;
                flex-direction: column;
                gap: 20px;
            }
            
            .trend-item {
                background: var(--gray-50);
                border-radius: var(--radius-lg);
                padding: 16px;
                border: 1px solid var(--gray-200);
            }
            
            .trend-header {
                display: flex;
                align-items: center;
                gap: 12px;
                margin-bottom: 16px;
            }
            
            .trend-icon {
                width: 36px;
                height: 36px;
                border-radius: var(--radius-md);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--white);
                font-size: 14px;
            }
            
            .trend-icon.cholesterol {
                background: linear-gradient(135deg, var(--danger-color) 0%, #F87171 100%);
            }
            
            .trend-icon.bmi {
                background: linear-gradient(135deg, var(--secondary-color) 0%, #34D399 100%);
            }
            
            .trend-info {
                flex: 1;
            }
            
            .trend-title {
                font-size: 14px;
                font-weight: 600;
                color: var(--gray-900);
                margin-bottom: 2px;
            }
            
            .trend-subtitle {
                font-size: 11px;
                color: var(--gray-500);
            }
            
            .trend-status {
                width: 24px;
                height: 24px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                color: var(--white);
            }
            
            .trend-status.up {
                background: var(--danger-color);
            }
            
            .trend-status.stable {
                background: var(--secondary-color);
            }
            
            .trend-status.down {
                background: var(--primary-color);
            }
            
            .trend-chart {
                position: relative;
                height: 60px;
                background: var(--white);
                border-radius: var(--radius-md);
                margin-bottom: 12px;
                overflow: hidden;
            }
            
            .reference-line {
                position: absolute;
                bottom: 50%;
                left: 0;
                right: 0;
                height: 1px;
                background: var(--gray-300);
                z-index: 1;
            }
            
            .chart-point {
                position: absolute;
                transform: translateX(-50%);
                z-index: 2;
            }
            
            .point {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                margin: 0 auto 4px;
            }
            
            .point.normal {
                background: var(--secondary-color);
            }
            
            .point.warning {
                background: var(--warning-color);
            }
            
            .point.abnormal {
                background: var(--danger-color);
            }
            
            .point-label {
                font-size: 10px;
                color: var(--gray-600);
                text-align: center;
                font-weight: 500;
            }
            
            .trend-description {
                font-size: 12px;
                color: var(--gray-600);
                line-height: 1.4;
            }
            
            /* 提醒卡片样式 */
            .reminder-card {
                background: linear-gradient(135deg, var(--secondary-color) 0%, #34D399 100%);
                border-radius: var(--radius-xl);
                padding: 20px;
                margin-top: 24px;
                box-shadow: var(--shadow-lg);
            }
            
            .reminder-content {
                display: flex;
                align-items: center;
                gap: 16px;
            }
            
            .reminder-icon {
                width: 48px;
                height: 48px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.2);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--white);
                font-size: 20px;
                flex-shrink: 0;
            }
            
            .reminder-text {
                flex: 1;
            }
            
            .reminder-title {
                font-size: 16px;
                font-weight: 600;
                color: var(--white);
                margin-bottom: 2px;
            }
            
            .reminder-subtitle {
                font-size: 13px;
                color: rgba(255, 255, 255, 0.8);
            }
            
            .reminder-btn {
                background: var(--white);
                color: var(--secondary-color);
                border: none;
                border-radius: var(--radius-lg);
                padding: 12px 24px;
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
                flex-shrink: 0;
            }
            
            .reminder-btn:hover {
                background: rgba(255, 255, 255, 0.9);
                transform: translateY(-1px);
            }
            
            .reminder-btn:active {
                transform: translateY(0);
            }
        `;
        document.head.appendChild(style);
    }
}

// 查看完整报告
function viewFullReport() {
    if (window.mobileApp) {
        window.mobileApp.showToast('正在加载完整报告...', 'info');
        // 这里可以跳转到完整报告页面或显示PDF
    }
}

// 下载报告
function downloadReport() {
    if (window.mobileApp) {
        window.mobileApp.showToast('正在准备下载文件...', 'info');
    }
}

// 分享报告
function shareReport() {
    if (navigator.share) {
        navigator.share({
            title: '体检报告',
            text: '我的最新体检报告',
            url: window.location.href
        }).catch(err => console.log('分享失败', err));
    } else {
        if (window.mobileApp) {
            window.mobileApp.showToast('正在准备分享内容...', 'info');
        }
    }
}

// 预约体检
function scheduleCheckup() {
    if (window.mobileApp) {
        // 调用主应用的预约功能
        window.mobileApp.handleAppointment();
    }
}

// 全局变量
let checkupRecordsPage;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    checkupRecordsPage = new CheckupRecordsPage();
});

// 导出供其他模块使用
window.checkupRecordsPage = checkupRecordsPage;

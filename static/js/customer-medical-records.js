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
        this.isInitialized = true;
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        // 监听体检记录选项卡激活事件
        const examTab = document.querySelector('a[href="#exam-records-tab"]');
        if (examTab) {
            examTab.addEventListener('shown.bs.tab', () => {
                this.loadExamRecordsData();
            });
        }

        // 如果当前选项卡已经是活跃状态，直接加载数据
        const examTabPane = document.getElementById('exam-records-tab');
        if (examTabPane && examTabPane.classList.contains('active')) {
            this.loadExamRecordsData();
        }
    }

    /**
     * 加载体检记录数据
     */
    loadExamRecordsData() {
        console.log('开始加载体检记录数据');
        
        // 获取当前客户数据
        let customer = this.getCurrentCustomer();
        
        if (!customer) {
            console.warn('未找到客户数据，使用模拟数据');
            customer = this.createMockCustomer();
        }
        
        console.log('加载客户体检记录:', customer.name, customer.id);
        
        // 调用体检记录加载函数
        if (typeof loadMedicalExamsWithCollapse === 'function') {
            loadMedicalExamsWithCollapse(customer);
        } else {
            console.error('loadMedicalExamsWithCollapse 函数未定义');
            // 降级使用简单的加载函数
            if (typeof loadMedicalExams === 'function') {
                loadMedicalExams(customer);
            } else {
                this.renderFallbackExamData();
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
                        ${this.renderPhysicalMeasurements()}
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
     * 渲染体格测量部分
     */
    renderPhysicalMeasurements() {
        return `
            <div class="detail-section">
                <div class="detail-section-title">
                    <i class="fas fa-ruler"></i>
                    体格测量
                </div>
                <div class="measurements-grid">
                    <div class="measurement-item">
                        <div class="measurement-label">身高</div>
                        <div class="measurement-value">175 cm</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">体重</div>
                        <div class="measurement-value">70 kg</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">BMI</div>
                        <div class="measurement-value">22.9 kg/m²</div>
                        <div class="measurement-reference">参考: 18.5-23.9</div>
                    </div>
                    <div class="measurement-item abnormal">
                        <div class="measurement-label">血压</div>
                        <div class="measurement-value">145/92 mmHg</div>
                        <div class="measurement-reference">参考: <140/90</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">腰围</div>
                        <div class="measurement-value">85 cm</div>
                        <div class="measurement-reference">参考: <90</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">臀围</div>
                        <div class="measurement-value">95 cm</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">胸围</div>
                        <div class="measurement-value">98 cm</div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 渲染检查项目分类
     */
    renderExamCategories(exam) {
        return `
            <div class="detail-section">
                <div class="detail-section-title">
                    <i class="fas fa-stethoscope"></i>
                    检查项目情况
                </div>
                ${this.renderBloodRoutine(exam.examId)}
                ${this.renderLiverFunction(exam.examId)}
                ${this.renderBloodLipids(exam.examId)}
                ${this.renderSurgicalExam(exam.examId)}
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
     * 阳性指标解读功能
     */
    toggleInterpretation(buttonElement) {
        const interpretationContent = buttonElement.closest('.positive-indicator').querySelector('.interpretation-content');
        if (interpretationContent.style.display === 'none' || !interpretationContent.style.display) {
            interpretationContent.style.display = 'block';
            buttonElement.textContent = '收起解读';
        } else {
            interpretationContent.style.display = 'none';
            buttonElement.textContent = '查看解读';
        }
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

window.toggleInterpretation = function(buttonElement) {
    return window.customerMedicalRecords.toggleInterpretation(buttonElement);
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


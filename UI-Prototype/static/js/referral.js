/**
 * 一键转诊功能模块
 * 集成到客户健康管理页面中的转诊功能
 */

// 转诊管理器类
class ReferralManager {
    constructor(customerId) {
        this.customerId = customerId;
        this.currentReferralData = null;
        this.departments = this.initializeDepartments();
        this.referralRules = this.initializeReferralRules();
    }

    // 初始化科室配置
    initializeDepartments() {
        return {
            '心内科': {
                id: 'CARD',
                name: '心内科',
                icon: 'fas fa-heart',
                color: 'danger',
                keywords: ['血压', '心电图', '心律', '胸痛', '心功能', '冠心病'],
                priority: 5,
                description: '心血管疾病诊治',
                supportUrgent: true
            },
            '肾内科': {
                id: 'NEPH',
                name: '肾内科',
                icon: 'fas fa-kidney',
                color: 'info',
                keywords: ['肾功能', '蛋白尿', '血尿', '水肿', '高血压'],
                priority: 4,
                description: '肾脏疾病诊治',
                supportUrgent: true
            },
            '内分泌科': {
                id: 'ENDO',
                name: '内分泌科',
                icon: 'fas fa-prescription-bottle-alt',
                color: 'success',
                keywords: ['血糖', '甲状腺', '血脂', '糖尿病', '肥胖'],
                priority: 4,
                description: '内分泌代谢疾病诊治',
                supportUrgent: false
            },
            '消化内科': {
                id: 'GAST',
                name: '消化内科',
                icon: 'fas fa-stomach',
                color: 'warning',
                keywords: ['肝功能', '胃肠', '腹痛', '黄疸', '脂肪肝'],
                priority: 3,
                description: '消化系统疾病诊治',
                supportUrgent: false
            },
            '肿瘤科': {
                id: 'ONCO',
                name: '肿瘤科',
                icon: 'fas fa-ribbon',
                color: 'dark',
                keywords: ['肿瘤标志物', '结节', '肿块', '癌症筛查'],
                priority: 5,
                description: '肿瘤疾病诊治',
                supportUrgent: true
            },
            '妇科': {
                id: 'GYNE',
                name: '妇科',
                icon: 'fas fa-female',
                color: 'pink',
                keywords: ['乳腺', '子宫', '卵巢', '宫颈', '妇科'],
                priority: 3,
                description: '妇科疾病诊治',
                supportUrgent: false
            }
        };
    }

    // 初始化转诊规则
    initializeReferralRules() {
        return {
            severity: {
                'severe': 'urgent',
                'moderate': 'suggested',
                'mild': 'optional'
            },
            itemMapping: {
                '血压': ['心内科', '肾内科'],
                '心电图': ['心内科'],
                '血糖': ['内分泌科'],
                '甲状腺': ['内分泌科'],
                '肝功能': ['消化内科'],
                '肾功能': ['肾内科'],
                '血脂': ['心内科', '内分泌科'],
                '肿瘤标志物': ['肿瘤科'],
                '乳腺': ['妇科'],
                '子宫': ['妇科'],
                '前列腺': ['泌尿外科'],
                '骨密度': ['骨科']
            }
        };
    }

    // 初始化转诊模块
    initialize() {
        this.analyzeCustomerReferralNeed();
        this.renderReferralModule();
        this.bindEvents();
        this.loadReferralHistory();
    }

    // 分析客户转诊需求
    analyzeCustomerReferralNeed() {
        const customer = this.getCurrentCustomer();
        if (!customer) return;

        const analysis = {
            needsReferral: false,
            urgency: 'normal',
            recommendedDepartments: [],
            reasons: [],
            riskFactors: []
        };

        // 分析体检异常结果
        if (customer.medicalExaminations) {
            customer.medicalExaminations.forEach(exam => {
                if (exam.abnormalResults) {
                    exam.abnormalResults.forEach(result => {
                        if (result.severity === 'moderate' || result.severity === 'severe') {
                            analysis.needsReferral = true;
                            analysis.reasons.push({
                                item: result.item,
                                severity: result.severity,
                                value: result.value,
                                reference: result.referenceRange
                            });

                            // 设置紧急程度
                            if (result.severity === 'severe' && analysis.urgency !== 'urgent') {
                                analysis.urgency = 'urgent';
                            } else if (result.severity === 'moderate' && analysis.urgency === 'normal') {
                                analysis.urgency = 'suggested';
                            }

                            // 推荐科室
                            const departments = this.getDepartmentsByItem(result.item);
                            departments.forEach(dept => {
                                if (!analysis.recommendedDepartments.find(d => d.name === dept)) {
                                    analysis.recommendedDepartments.push(this.departments[dept]);
                                }
                            });
                        }
                    });
                }
            });
        }

        // 排序推荐科室（按优先级）
        analysis.recommendedDepartments.sort((a, b) => (b.priority || 0) - (a.priority || 0));

        this.currentReferralData = analysis;
        return analysis;
    }

    // 根据检查项目获取推荐科室
    getDepartmentsByItem(item) {
        for (const [key, departments] of Object.entries(this.referralRules.itemMapping)) {
            if (item.includes(key)) {
                return departments;
            }
        }
        return ['内科']; // 默认科室
    }

    // 获取当前客户信息
    getCurrentCustomer() {
        // 在实际应用中，这里会从全局变量或API获取客户信息
        // 目前使用模拟数据
        return {
            id: this.customerId,
            name: '王建华',
            gender: '男',
            age: 52,
            phone: '13800138002',
            medicalExaminations: [
                {
                    date: '2024-12-20',
                    hospital: '黄冈中医院',
                    abnormalResults: [
                        {
                            item: '血压',
                            value: '180/110mmHg',
                            referenceRange: '<140/90mmHg',
                            severity: 'severe'
                        },
                        {
                            item: '总胆固醇',
                            value: '6.8mmol/L',
                            referenceRange: '<5.2mmol/L',
                            severity: 'moderate'
                        },
                        {
                            item: '肝脏B超',
                            value: '轻度脂肪肝',
                            referenceRange: '正常',
                            severity: 'mild'
                        }
                    ]
                }
            ]
        };
    }

    // 渲染转诊模块
    renderReferralModule() {
        const analysis = this.currentReferralData;
        if (!analysis) return;

        // 渲染转诊建议
        this.renderReferralSuggestion(analysis);
        
        // 渲染异常项目概览
        this.renderAbnormalItemsOverview(analysis);
        
        // 更新转诊指示器
        this.updateReferralIndicator(analysis);
    }

    // 渲染转诊建议
    renderReferralSuggestion(analysis) {
        const suggestionElement = document.getElementById('referral-suggestion');
        const reasonElement = document.getElementById('referral-reason');
        
        if (!suggestionElement || !reasonElement) return;

        if (analysis.needsReferral) {
            const urgencyClass = analysis.urgency === 'urgent' ? 'urgent' : '';
            const urgencyText = analysis.urgency === 'urgent' ? '紧急转诊' : '建议转诊';
            
            suggestionElement.className = `alert referral-suggestion ${urgencyClass}`;
            suggestionElement.style.display = 'block';
            
            const mainReasons = analysis.reasons.filter(r => r.severity === 'severe');
            const reasonText = mainReasons.length > 0 
                ? `发现${mainReasons[0].severity === 'severe' ? '重度' : '中度'}异常：${mainReasons[0].item} ${mainReasons[0].value}`
                : '发现多项异常指标';
            
            const recommendedDept = analysis.recommendedDepartments[0];
            const deptText = recommendedDept ? `，建议转${recommendedDept.name}` : '';
            
            reasonElement.textContent = reasonText + deptText;
        } else {
            suggestionElement.style.display = 'none';
        }
    }

    // 渲染异常项目概览
    renderAbnormalItemsOverview(analysis) {
        const overviewElement = document.getElementById('abnormal-items-overview');
        const countBadge = document.getElementById('abnormal-count-badge');
        
        if (!overviewElement) return;

        if (!analysis.reasons || analysis.reasons.length === 0) {
            overviewElement.innerHTML = `
                <div class="empty-state-mini">
                    <i class="fas fa-check-circle text-success"></i>
                    <span>暂无异常项目</span>
                </div>
            `;
            if (countBadge) {
                countBadge.textContent = '0';
                countBadge.className = 'header-badge success';
            }
            return;
        }

        let html = '';
        analysis.reasons.forEach(reason => {
            const severityClass = reason.severity === 'severe' ? 'severe' : 
                                 reason.severity === 'moderate' ? 'moderate' : 'mild';
            const severityText = reason.severity === 'severe' ? '重度异常' : 
                                reason.severity === 'moderate' ? '中度异常' : '轻度异常';
            
            html += `
                <div class="abnormal-item ${severityClass}">
                    <div class="abnormal-item-header">
                        <div class="abnormal-item-title">${reason.item}</div>
                        <span class="severity-badge severity-${severityClass}">${severityText}</span>
                    </div>
                    <div class="abnormal-item-value">检查结果：${reason.value}</div>
                    <div class="abnormal-item-reference">参考范围：${reason.reference}</div>
                </div>
            `;
        });
        
        overviewElement.innerHTML = html;
        
        // 更新计数徽章
        if (countBadge) {
            countBadge.textContent = analysis.reasons.length;
            const hasUrgent = analysis.reasons.some(r => r.severity === 'severe');
            countBadge.className = hasUrgent ? 'header-badge warning' : 'header-badge';
        }
    }

    // 更新转诊指示器
    updateReferralIndicator(analysis) {
        const indicator = document.getElementById('referral-indicator');
        if (!indicator) return;

        if (analysis.needsReferral) {
            indicator.className = `referral-indicator ${analysis.urgency}`;
            indicator.textContent = analysis.urgency === 'urgent' ? '紧急' : '建议';
            indicator.style.display = 'inline-block';
        } else {
            indicator.style.display = 'none';
        }
    }

    // 绑定事件
    bindEvents() {
        // 一键转诊按钮
        const quickReferralBtn = document.getElementById('quick-referral-btn');
        if (quickReferralBtn) {
            quickReferralBtn.addEventListener('click', () => this.openReferralModal());
        }

        // 科室选择事件
        document.addEventListener('click', (e) => {
            if (e.target.closest('.dept-card')) {
                const deptCard = e.target.closest('.dept-card');
                const deptName = deptCard.dataset.department;
                this.selectDepartment(deptCard, deptName);
            }
        });
    }

    // 打开转诊模态框
    openReferralModal() {
        this.populateReferralModal();
        const modal = new bootstrap.Modal(document.getElementById('referralModal'));
        modal.show();
    }

    // 填充转诊模态框内容
    populateReferralModal() {
        const analysis = this.currentReferralData;
        if (!analysis) return;

        // 填充转诊原因分析
        this.populateReferralAnalysis(analysis);
        
        // 填充科室选择
        this.populateDepartmentSelection(analysis);
        
        // 填充转诊表单
        this.populateReferralForm(analysis);
    }

    // 填充转诊原因分析
    populateReferralAnalysis(analysis) {
        const analysisContainer = document.getElementById('referral-analysis');
        if (!analysisContainer) return;

        let html = '';
        analysis.reasons.forEach(reason => {
            const severityClass = reason.severity === 'severe' ? 'severe' : 'moderate';
            const severityText = reason.severity === 'severe' ? '重度异常' : '中度异常';
            const iconClass = reason.severity === 'severe' ? 'fa-exclamation-triangle text-danger' : 'fa-info-circle text-warning';
            
            html += `
                <div class="clinical-finding-item ${severityClass}">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <strong>${reason.item}异常</strong>
                            <div class="small text-muted">检查结果：${reason.value}</div>
                            <div class="small text-muted">参考范围：${reason.reference}</div>
                        </div>
                        <span class="badge severity-${reason.severity === 'severe' ? 'severe' : 'moderate'}">${severityText}</span>
                    </div>
                    <div class="mt-2 small">
                        <i class="fas ${iconClass}"></i>
                        ${this.getRecommendationText(reason.item, reason.severity)}
                    </div>
                </div>
            `;
        });

        if (analysis.recommendedDepartments.length > 0) {
            const primaryDept = analysis.recommendedDepartments[0];
            html += `
                <div class="alert alert-info small mb-0">
                    <i class="fas fa-robot"></i>
                    <strong>AI建议：</strong>根据检查结果分析，建议优先转诊${primaryDept.name}进行专业评估和治疗
                </div>
            `;
        }

        analysisContainer.innerHTML = html;
    }

    // 获取建议文本
    getRecommendationText(item, severity) {
        const recommendations = {
            '血压': {
                'severe': '血压显著升高，存在心血管事件风险，建议立即专科评估',
                'moderate': '血压升高，需要专科指导用药和生活方式干预'
            },
            '总胆固醇': {
                'moderate': '血脂水平偏高，需要专科指导用药和生活方式干预'
            },
            '肝脏B超': {
                'mild': '肝脏异常，建议专科进一步评估和指导'
            }
        };

        return recommendations[item]?.[severity] || '建议专科进一步评估';
    }

    // 填充科室选择
    populateDepartmentSelection(analysis) {
        const selectionContainer = document.getElementById('department-selection');
        if (!selectionContainer) return;

        let html = '';
        
        // 推荐科室
        if (analysis.recommendedDepartments && analysis.recommendedDepartments.length > 0) {
            analysis.recommendedDepartments.slice(0, 4).forEach((dept, index) => {
                // 确保dept存在且有name属性
                if (!dept || !dept.name) return;
                
                const isSelected = index === 0 ? 'selected' : '';
                const badge = index === 0 ? '<span class="badge bg-danger">首选</span>' : 
                             index === 1 ? '<span class="badge bg-info">备选</span>' : 
                             '<span class="badge bg-secondary">可选</span>';
                
                html += `
                    <div class="col-md-6">
                        <div class="dept-card card ${isSelected}" onclick="window.referralManager.selectDepartment(this, '${dept.name}')" data-department="${dept.name}">
                            <div class="card-body text-center py-3">
                                <i class="${dept.icon || 'fas fa-clinic-medical'} text-${dept.color || 'primary'} fa-2x mb-2"></i>
                                <h6 class="mb-1">${dept.name}</h6>
                                <small class="text-muted">${dept.description || '专科诊治'}</small>
                                <div class="mt-2">
                                    ${badge}
                                    ${analysis.urgency === 'urgent' && dept.supportUrgent ? '<span class="badge bg-warning">紧急</span>' : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
        }

        selectionContainer.innerHTML = html;
    }

    // 选择科室
    selectDepartment(element, deptName) {
        // 移除其他选中状态
        document.querySelectorAll('.dept-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        // 设置当前选中
        element.classList.add('selected');
        
        // 更新表单
        const selectedDeptInput = document.getElementById('selected-department');
        if (selectedDeptInput) {
            selectedDeptInput.value = deptName;
        }
    }

    // 填充转诊表单
    populateReferralForm(analysis) {
        const customer = this.getCurrentCustomer();
        
        // 设置默认科室
        const selectedDeptInput = document.getElementById('selected-department');
        if (selectedDeptInput && analysis.recommendedDepartments.length > 0) {
            selectedDeptInput.value = analysis.recommendedDepartments[0].name;
        }

        // 设置默认优先级
        const prioritySelect = document.getElementById('referral-priority');
        if (prioritySelect) {
            prioritySelect.value = analysis.urgency === 'urgent' ? 'urgent' : 
                                  analysis.urgency === 'suggested' ? 'high' : 'normal';
        }

        // 设置期望就诊时间（明天）
        const dateInput = document.getElementById('referral-date');
        if (dateInput) {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            dateInput.value = tomorrow.toISOString().split('T')[0];
        }

        // 自动生成转诊描述
        const descriptionTextarea = document.getElementById('referral-description');
        if (descriptionTextarea) {
            descriptionTextarea.value = this.generateReferralDescription(customer, analysis);
        }
    }

    // 生成转诊描述
    generateReferralDescription(customer, analysis) {
        let description = `患者${customer.name}，${customer.gender}性，${customer.age}岁，体检发现：\n`;
        
        analysis.reasons.forEach((reason, index) => {
            const severityText = reason.severity === 'severe' ? '重度异常' : 
                               reason.severity === 'moderate' ? '中度异常' : '轻度异常';
            description += `${index + 1}. ${reason.item} ${reason.value}（${severityText}）\n`;
        });

        if (analysis.recommendedDepartments.length > 0) {
            const primaryDept = analysis.recommendedDepartments[0];
            description += `\n建议进行${primaryDept.description}，制定相应治疗方案。`;
        }

        return description;
    }

    // 提交转诊
    async submitReferral() {
        const formData = this.collectFormData();
        const customer = this.getCurrentCustomer();
        const analysis = this.currentReferralData;

        // 显示加载状态
        const submitBtn = document.querySelector('#referralModal .btn-danger');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 提交中...';
        submitBtn.disabled = true;

        try {
            // 生成转诊单
            const referralDoc = this.generateReferralDocument(customer, analysis, formData);
            
            // 保存转诊记录
            await this.saveReferralRecord(referralDoc);
            
            // 发送通知
            if (formData.patientNotification) {
                await this.sendPatientNotification(referralDoc);
            }
            
            // 尝试自动预约
            if (formData.autoAppointment) {
                await this.attemptAutoAppointment(referralDoc);
            }
            
            // 设置随访提醒
            if (formData.followupReminder) {
                this.scheduleFollowupReminder(referralDoc);
            }

            // 关闭模态框并显示成功信息
            setTimeout(() => {
                this.closeReferralModal();
                
                setTimeout(() => {
                    this.showSuccessModal(referralDoc);
                    this.updatePageAfterReferral();
                    this.refreshReferralHistory();
                }, 300);
            }, 2000);

        } catch (error) {
            console.error('转诊提交失败:', error);
            this.showErrorMessage('转诊提交失败，请重试');
        } finally {
            // 恢复按钮状态
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    // 收集表单数据
    collectFormData() {
        return {
            selectedDepartment: document.getElementById('selected-department')?.value,
            priority: document.getElementById('referral-priority')?.value,
            expectedDate: document.getElementById('referral-date')?.value,
            description: document.getElementById('referral-description')?.value,
            notes: document.getElementById('referral-notes')?.value,
            autoAppointment: document.getElementById('auto-appointment')?.checked,
            patientNotification: document.getElementById('patient-notification')?.checked,
            wechatNotification: document.getElementById('wechat-notification')?.checked,
            followupReminder: document.getElementById('followup-reminder')?.checked
        };
    }

    // 生成转诊单
    generateReferralDocument(customer, analysis, formData) {
        return {
            id: `REF${Date.now()}`,
            customerId: customer.id,
            customerName: customer.name,
            referralInfo: {
                fromDepartment: '健康管理中心',
                toDepartment: formData.selectedDepartment,
                priority: formData.priority,
                referralDate: new Date().toISOString().split('T')[0],
                expectedDate: formData.expectedDate,
                operator: '李医生',
                status: 'pending'
            },
            clinicalFindings: analysis.reasons,
            description: formData.description,
            notes: formData.notes,
            options: {
                autoAppointment: formData.autoAppointment,
                patientNotification: formData.patientNotification,
                wechatNotification: formData.wechatNotification,
                followupReminder: formData.followupReminder
            }
        };
    }

    // 保存转诊记录
    async saveReferralRecord(referralDoc) {
        // 模拟API调用
        return new Promise(resolve => {
            setTimeout(() => {
                const referrals = JSON.parse(localStorage.getItem('healthSystem_referrals') || '[]');
                referrals.push(referralDoc);
                localStorage.setItem('healthSystem_referrals', JSON.stringify(referrals));
                resolve();
            }, 1000);
        });
    }

    // 发送患者通知
    async sendPatientNotification(referralDoc) {
        // 模拟发送短信
        return new Promise(resolve => {
            setTimeout(() => {
                console.log('短信通知已发送:', referralDoc.customerName);
                resolve();
            }, 500);
        });
    }

    // 尝试自动预约
    async attemptAutoAppointment(referralDoc) {
        // 模拟自动预约
        return new Promise(resolve => {
            setTimeout(() => {
                referralDoc.appointmentInfo = {
                    appointmentId: `APT${Date.now()}`,
                    appointmentDate: referralDoc.referralInfo.expectedDate,
                    appointmentTime: '09:00',
                    status: 'scheduled'
                };
                console.log('自动预约成功:', referralDoc.appointmentInfo);
                resolve();
            }, 800);
        });
    }

    // 设置随访提醒
    scheduleFollowupReminder(referralDoc) {
        // 设置1周后的随访提醒
        const followupDate = new Date(referralDoc.referralInfo.expectedDate);
        followupDate.setDate(followupDate.getDate() + 7);
        
        console.log('随访提醒已设置:', followupDate.toISOString().split('T')[0]);
    }

    // 显示成功模态框
    showSuccessModal(referralDoc) {
        const successModal = new bootstrap.Modal(document.getElementById('successModal'));
        
        // 更新成功信息
        const referralIdElement = document.getElementById('success-referral-id');
        if (referralIdElement) {
            referralIdElement.textContent = referralDoc.id;
        }
        
        successModal.show();
    }

    // 提交后更新页面状态
    updatePageAfterReferral() {
        // 更新转诊建议
        const suggestion = document.getElementById('referral-suggestion');
        if (suggestion) {
            suggestion.className = 'alert referral-suggestion completed';
            suggestion.innerHTML = `
                <div class="d-flex align-items-center">
                    <i class="fas fa-check-circle me-2"></i>
                    <div>
                        <strong>转诊已完成</strong>
                        <div class="small text-muted mt-1">已成功转诊，患者预约时间：明日上午9:00</div>
                    </div>
                </div>
            `;
        }
        
        // 更新指示器
        const indicator = document.getElementById('referral-indicator');
        if (indicator) {
            indicator.className = 'referral-indicator completed';
            indicator.textContent = '已转诊';
        }
    }

    // 加载转诊历史
    loadReferralHistory() {
        const referrals = JSON.parse(localStorage.getItem('healthSystem_referrals') || '[]');
        const customerReferrals = referrals.filter(r => r.customerId === this.customerId);
        
        this.renderReferralHistory(customerReferrals);
    }

    // 渲染转诊历史
    renderReferralHistory(referrals) {
        const historyContainer = document.getElementById('referral-history-brief');
        if (!historyContainer) return;

        if (referrals.length === 0) {
            historyContainer.innerHTML = `
                <div class="empty-state-mini">
                    <i class="fas fa-clock text-muted"></i>
                    <span>暂无转诊记录</span>
                </div>
            `;
            return;
        }

        let html = '';
        
        // 显示最近的3条记录
        referrals.slice(-3).reverse().forEach(referral => {
            const statusClass = this.getStatusClass(referral.referralInfo.status);
            const statusText = this.getStatusText(referral.referralInfo.status);
            const date = new Date(referral.referralInfo.referralDate);
            const dateText = this.formatDate(date);
            const priority = referral.referralInfo.priority || 'normal';
            const priorityText = priority === 'urgent' ? '紧急' : priority === 'high' ? '高' : '正常';
            const doctor = referral.referralInfo.toDoctor || '待分配';
            
            html += `
                <div class="referral-history-item-new ${statusClass}">
                    <div class="history-item-header">
                        <div class="history-item-dept">${referral.referralInfo.toDepartment}</div>
                        <span class="history-item-status status-${referral.referralInfo.status}">${statusText}</span>
                    </div>
                    <div class="history-item-date">
                        <i class="fas fa-calendar-alt me-1"></i>${dateText}
                        ${priority !== 'normal' ? `<span class="badge bg-${priority === 'urgent' ? 'danger' : 'warning'} ms-2">${priorityText}</span>` : ''}
                    </div>
                    <div class="history-item-doctor">
                        <i class="fas fa-user-md me-1"></i>医生：${doctor}
                    </div>
                </div>
            `;
        });
        
        historyContainer.innerHTML = html;
    }

    // 获取状态样式类
    getStatusClass(status) {
        const statusMap = {
            'pending': 'pending',
            'scheduled': 'pending',
            'completed': 'completed',
            'cancelled': 'cancelled'
        };
        return statusMap[status] || 'pending';
    }

    // 获取状态文本
    getStatusText(status) {
        const statusMap = {
            'pending': '待处理',
            'scheduled': '待就诊',
            'completed': '已完成',
            'cancelled': '已取消'
        };
        return statusMap[status] || '未知';
    }

    // 格式化日期
    formatDate(date) {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (date.toDateString() === today.toDateString()) {
            return '今天';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return '昨天';
        } else {
            return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
        }
    }

    // 刷新转诊历史
    refreshReferralHistory() {
        this.loadReferralHistory();
    }

    // 显示错误信息
    showErrorMessage(message) {
        // 可以使用现有的消息提示系统
        if (window.showMessage) {
            window.showMessage(message, 'error');
        } else {
            alert(message);
        }
    }

    // 安全关闭转诊模态框
    closeReferralModal() {
        const modalElement = document.getElementById('referralModal');
        if (modalElement) {
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                modal.hide();
                
                // 监听模态框完全隐藏事件，确保backdrop被移除
                modalElement.addEventListener('hidden.bs.modal', function handleModalHidden() {
                    // 移除事件监听器，避免重复执行
                    modalElement.removeEventListener('hidden.bs.modal', handleModalHidden);
                    
                    // 强制清理所有backdrop
                    const backdrops = document.querySelectorAll('.modal-backdrop');
                    backdrops.forEach(backdrop => {
                        backdrop.remove();
                    });
                    
                    // 确保body类被清理
                    document.body.classList.remove('modal-open');
                    document.body.style.removeProperty('overflow');
                    document.body.style.removeProperty('padding-right');
                    
                    console.log('转诊模态框已完全关闭，backdrop已清理');
                }, { once: true });
            } else {
                // 如果没有Bootstrap Modal实例，直接清理
                modalElement.style.display = 'none';
                const backdrops = document.querySelectorAll('.modal-backdrop');
                backdrops.forEach(backdrop => backdrop.remove());
                document.body.classList.remove('modal-open');
                document.body.style.removeProperty('overflow');
                document.body.style.removeProperty('padding-right');
            }
        }
    }


}

// 全局函数，供HTML调用
window.openReferralModal = function() {
    if (window.referralManager) {
        window.referralManager.openReferralModal();
    }
};

window.submitReferral = function() {
    if (window.referralManager) {
        window.referralManager.submitReferral();
    }
};

window.previewReferral = function() {
    alert('转诊单预览功能 - 实际实现中将打开预览窗口');
};

window.printReferral = function() {
    const referralId = document.getElementById('success-referral-id')?.textContent;
    if (referralId) {
        window.open(`referral-print.html?id=${referralId}`, '_blank');
    }
};

window.showReferralHistory = function() {
    alert('转诊历史页面 - 实际实现中将显示完整的转诊历史记录和统计信息');
};




window.refreshReferralHistory = function() {
    if (window.referralManager) {
        window.referralManager.refreshReferralHistory();
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 检查是否在客户健康页面
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = urlParams.get('customerId');
    
    if (customerId && window.location.pathname.includes('customer-health.html')) {
        // 等待其他模块加载完成后初始化转诊管理器
        setTimeout(() => {
            window.referralManager = new ReferralManager(customerId);
            window.referralManager.initialize();
        }, 1000);
    }
});

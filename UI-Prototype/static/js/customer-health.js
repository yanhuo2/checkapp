
        // 客户健康管理页面独立功能
        
        let currentCustomerId = null;
        let fromPage = 'customers';
        let currentEditingRelationIndex = -1;
        let currentEditingHealthCategory = '';
        let currentEditingHealthIndex = -1;
        let selectedRelationCustomer = null;
        let searchTimeout = null;

        // 立即定义全局导航函数，确保按钮点击时可用
        window.goToPage = function(pageName) {
            console.log('导航到页面:', pageName);
            try {
                switch(pageName) {
                    case 'tasks':
                        window.location.href = 'index.html';
                        break;
                    case 'customers':
                        window.location.href = 'index.html#customers';
                        break;
                    case 'statistics':
                        window.location.href = 'index.html#statistics';
                        break;
                    default:
                        console.log('未知页面:', pageName);
                        window.location.href = 'index.html';
                }
            } catch (error) {
                console.error('导航错误:', error);
                // 降级处理，直接跳转到首页
                window.location.href = 'index.html';
            }
        };

        // 全局初始化任务视图函数
        window.initializeTaskViews = function() {
            console.log('手动初始化任务视图...');
            
            // 确保相关函数已定义
            if (typeof debugDOMElements === 'function') {
                debugDOMElements();
            }
            
            if (typeof renderIntegratedTasksAndRecords === 'function') {
                renderIntegratedTasksAndRecords();
            }
            
            if (typeof window.switchTaskView === 'function') {
                window.switchTaskView('recent');
            } else {
                console.warn('switchTaskView函数未定义，稍后重试...');
                // 延迟重试
                setTimeout(() => {
                    if (typeof window.switchTaskView === 'function') {
                        window.switchTaskView('recent');
                    }
                }, 1000);
            }
        };

        // 页面加载时初始化
        document.addEventListener('DOMContentLoaded', function() {
            initializeCustomerHealth();
            
            // 检查Bootstrap是否正确加载
            if (typeof bootstrap === 'undefined') {
                console.error('Bootstrap未正确加载');
                alert('页面加载不完整，请刷新页面重试');
                return;
            }
            
            console.log('Bootstrap已正确加载:', bootstrap);
            
            // 测试模态框是否可用
            setTimeout(() => {
                const testModal = document.getElementById('basicInfoModal');
                if (testModal) {
                    console.log('基本信息模态框元素已找到');
                } else {
                    console.error('基本信息模态框元素未找到');
                }
                
                // 初始化打卡管理（延迟初始化确保页面加载完成）
                initializeCheckinManagement();
            }, 1000);
        });

        // 初始化客户健康管理页面
        function initializeCustomerHealth() {
            // 从URL参数获取客户ID和来源页面
            const urlParams = new URLSearchParams(window.location.search);
            currentCustomerId = parseInt(urlParams.get('customerId'));
            fromPage = urlParams.get('from') || 'customers';
            const mockDataParam = urlParams.get('mockData');
            
            if (!currentCustomerId) {
                alert('缺少客户ID参数');
                goBack();
                return;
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
            
            if (!customer) {
                alert('客户信息未找到');
                goBack();
                return;
            }
            
            // 模拟加载
            setTimeout(() => {
                document.getElementById('loading').style.display = 'none';
                document.getElementById('main-content').style.display = 'block';
                
                // 设置页面标题
                const titleElement = document.querySelector('.subtitle');
                if (titleElement) {
                    titleElement.textContent = `${customer.name} • 健康档案管理`;
                }
                
                // 填充客户基本信息
                fillCustomerBasicInfo(customer);
                
                // 填充健康信息
                fillHealthInfo(customer);
                
                // 加载体检记录
                loadMedicalExamsWithCollapse(customer);
                
                // 加载健康问卷
                loadHealthQuestionnairesWithCollapse(customer);
                
                // 初始化健康管理方案
                initializeHealthPlans();
                
                // 设置默认的下次随访日期为一周后
                const nextWeek = new Date();
                nextWeek.setDate(nextWeek.getDate() + 7);
                const dateElement = document.getElementById('next-follow-up-date');
                if (dateElement) {
                    dateElement.value = nextWeek.toISOString().split('T')[0];
                }
                
                // 初始化拖拽功能
                initializeResizers();
                
                // 延迟初始化随访面板，确保数据文件已加载
                setTimeout(() => {
                    initializeFollowupPanel();
                    // 初始化归属管理显示
                    updateAssignmentDisplay();
                }, 300);
            }, 500);
        }

        // 安全设置元素内容
        function safeSetText(elementId, text) {
            const element = document.getElementById(elementId);
            if (element) {
                element.textContent = text;
            } else {
                console.warn(`元素未找到: ${elementId}`);
            }
        }
        
        // 设置info-item内容，并根据长度调整布局
        function setInfoItemContent(elementId, text) {
            const element = document.getElementById(elementId);
            if (element) {
                element.textContent = text;
                
                // 获取父级info-item元素
                const infoItem = element.closest('.info-item');
                if (infoItem) {
                    // 检查内容长度，超过20个字符则独立一行
                    if (text && text.length > 20) {
                        infoItem.classList.add('long-content');
                    } else {
                        infoItem.classList.remove('long-content');
                    }
                }
            }
        }

        // 填充客户基本信息
        function fillCustomerBasicInfo(customer) {
            setInfoItemContent('customer-name', customer.name || '-');
            setInfoItemContent('customer-gender', customer.gender || '-');
            setInfoItemContent('customer-age', customer.age ? `${customer.age}岁` : '-');
            setInfoItemContent('customer-birthday', customer.birthday || '-');
            setInfoItemContent('customer-idcard', customer.idCard || '-');
            setInfoItemContent('customer-phone', customer.phone || '-');
            setInfoItemContent('customer-height', customer.height ? `${customer.height}cm` : '-');
            setInfoItemContent('customer-weight', customer.weight ? `${customer.weight}kg` : '-');
            setInfoItemContent('customer-marital', customer.maritalStatus || '-');
            setInfoItemContent('customer-email', customer.email || '-');
            setInfoItemContent('customer-address', customer.address || '-');
            
            // 填充客户关系信息
            fillCustomerRelations(customer.familyMembers || []);
        }

        // 填充客户关系信息
        function fillCustomerRelations(relations) {
            const container = document.getElementById('customer-relations-list');
            
            if (!relations || relations.length === 0) {
                container.innerHTML = '<div style="color: #999; font-size: 14px; padding: 15px; text-align: center;">暂无客户关系信息</div>';
                return;
            }
            
            container.innerHTML = relations.map((relation, index) => `
                <div class="relation-item" style="background: white; padding: 12px; border-radius: 4px; margin-bottom: 8px; border-left: 3px solid #28a745;">
                    <div style="display: flex; justify-content: between; align-items: center;">
                        <div style="flex: 1;">
                            <div style="font-weight: 500; color: #333; margin-bottom: 5px;">
                                <a href="#" onclick="openCustomerHealthPage('${relation.idCard}')" style="color: #007bff; text-decoration: none; cursor: pointer;" title="点击查看${relation.name}的健康管理页面">
                                    ${relation.name}
                                </a>
                                (${relation.relationship})
                            </div>
                            <div style="font-size: 13px; color: #666;">
                                身份证：${relation.idCard}<br>
                                电话：${relation.phone || '未填写'}
                            </div>
                        </div>
                        <div class="relation-actions" style="display: flex; gap: 5px;">
                            <button class="btn-icon-only btn-xs" onclick="openCustomerHealthPage('${relation.idCard}')" title="查看${relation.name}的健康管理页面">
                                <i class="fas fa-external-link-alt text-success"></i>
                            </button>
                            <button class="btn-icon-only btn-xs" onclick="editRelation(${index})" title="编辑关系">
                                <i class="fas fa-edit text-primary"></i>
                            </button>
                            <button class="btn-icon-only btn-xs" onclick="deleteRelation(${index})" title="删除关系">
                                <i class="fas fa-trash text-danger"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
        }

        // 填充健康信息
        function fillHealthInfo(customer) {
            // 既往病史
            if (customer.medicalHistory) {
                fillMedicalList('surgical-history', customer.medicalHistory.surgicalHistory);
                fillMedicalList('allergy-history', customer.medicalHistory.allergyHistory);
                fillMedicalList('chronic-diseases', customer.medicalHistory.chronicDiseases);
                fillMedicalList('hereditary-diseases', customer.medicalHistory.hereditaryDiseases);
            }
            
            // 用药信息
            if (customer.medicationInfo) {
                fillMedicalList('long-term-medication', customer.medicationInfo.longTermMedication);
                fillMedicalList('vaccination-records', customer.medicationInfo.vaccinationRecords);
            }
            
            // 生活质量
            if (customer.lifestyleInfo) {
                setInfoItemContent('exercise-info', customer.lifestyleInfo.exercise || '-');
                setInfoItemContent('diet-info', customer.lifestyleInfo.diet || '-');
                setInfoItemContent('sleep-info', customer.lifestyleInfo.sleep || '-');
                setInfoItemContent('mental-info', customer.lifestyleInfo.mentalState || '-');
                setInfoItemContent('smoking-info', customer.lifestyleInfo.smoking || '-');
                setInfoItemContent('drinking-info', customer.lifestyleInfo.drinking || '-');
            }
        }

        // 填充医疗信息列表
        function fillMedicalList(elementId, data) {
            const container = document.getElementById(elementId);
            
            if (!data || data.length === 0) {
                container.innerHTML = '<li style="color: #999; background: white; justify-content: center;">无记录</li>';
                return;
            }
            
            container.innerHTML = data.map((item, index) => `
                <li>
                    <span>${item}</span>
                    <div class="actions">
                        <button class="btn-edit" onclick="editHealthListItem('${elementId}', ${index})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete" onclick="deleteHealthListItem('${elementId}', ${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </li>
            `).join('');
        }

        // 切换健康信息标签
        function switchHealthTab(tabName) {
            // 移除所有活跃状态
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.health-tab-content').forEach(content => content.classList.remove('active'));
            
            // 添加当前标签的活跃状态
            event.target.classList.add('active');
            document.getElementById(tabName).classList.add('active');
        }

        // 加载健康问卷
        function loadHealthQuestionnaires(customer) {
            const container = document.getElementById('questionnaires-list');
            const questionnaires = customer.healthQuestionnaires || [];
            
            if (questionnaires.length === 0) {
                container.innerHTML = '<div style="color: #999; font-size: 14px; padding: 10px;">暂无健康问卷记录</div>';
                return;
            }
            
            container.innerHTML = questionnaires.map(questionnaire => `
                <div style="background: white; padding: 15px; border-radius: 6px; margin-bottom: 12px; border-left: 3px solid #6f42c1;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                        <strong style="color: #333; font-size: 15px;">${questionnaire.title}</strong>
                        <small style="color: #666; font-size: 13px;">${questionnaire.date}</small>
                    </div>
                    <div style="margin-bottom: 10px;">
                        <div style="margin-bottom: 6px; font-size: 13px;"><strong>类型：</strong>${questionnaire.type}</div>
                        <div style="margin-bottom: 6px; font-size: 13px;"><strong>状态：</strong><span style="color: #28a745;">${questionnaire.status}</span></div>
                        <div style="font-size: 13px;"><strong>总分：</strong>${questionnaire.totalScore || '未评分'}</div>
                    </div>
                    <div style="margin-bottom: 12px; font-size: 13px;">
                        <strong>风险评估：</strong>
                        <span style="color: ${questionnaire.riskLevel === '高风险' ? '#dc3545' : questionnaire.riskLevel === '中风险' ? '#ffc107' : '#28a745'};">
                            ${questionnaire.riskLevel || '无风险'}
                        </span>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn-icon-only" onclick="viewQuestionnaire('${questionnaire.id}')" title="查看详情">
                            <i class="fas fa-eye text-primary"></i>
                        </button>
                        <button class="btn-icon-only" onclick="editQuestionnaire('${questionnaire.id}')" title="编辑问卷">
                            <i class="fas fa-edit text-primary"></i>
                        </button>
                        <button class="btn-icon-only" onclick="downloadQuestionnaire('${questionnaire.id}')" title="下载报告">
                            <i class="fas fa-download text-secondary"></i>
                        </button>
                    </div>
                </div>
            `).join('');
        }

        // 加载体检记录
        function loadMedicalExams(customer) {
            const container = document.getElementById('exam-records-list');
            const exams = customer.medicalExams || [];
            
            if (exams.length === 0) {
                container.innerHTML = '<div style="color: #999; font-size: 14px; padding: 10px;">暂无体检记录</div>';
                return;
            }
            
            container.innerHTML = exams.map(exam => `
                <div style="background: white; padding: 15px; border-radius: 6px; margin-bottom: 12px; border-left: 3px solid #17a2b8;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                        <strong style="color: #333; font-size: 15px;">${exam.packageName}</strong>
                        <small style="color: #666; font-size: 13px;">${exam.examDate}</small>
                    </div>
                    <div style="margin-bottom: 10px;">
                        <div style="margin-bottom: 6px; font-size: 13px;"><strong>医院：</strong>${exam.hospital}</div>
                        <div style="margin-bottom: 6px; font-size: 13px;"><strong>订单号：</strong>${exam.orderNo}</div>
                        <div style="font-size: 13px;"><strong>状态：</strong><span style="color: #28a745;">${exam.status}</span></div>
                    </div>
                    <div style="margin-bottom: 12px; font-size: 13px;">
                        <strong>异常项目：</strong>
                        <span style="color: ${exam.examItems.filter(item => item.abnormal).length > 0 ? '#dc3545' : '#28a745'};">
                            ${exam.examItems.filter(item => item.abnormal).map(item => item.name).join('、') || '无异常'}
                        </span>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn btn-sm btn-outline-primary" onclick="viewExamDetail('${exam.examId}')" style="font-size: 12px; padding: 4px 8px;">
                            <i class="fas fa-eye me-1"></i>详情
                        </button>
                        <button class="btn btn-sm btn-outline-secondary" onclick="downloadReport('${exam.reportUrl}')" style="font-size: 12px; padding: 4px 8px;">
                            <i class="fas fa-download me-1"></i>报告
                        </button>
                    </div>
                </div>
            `).join('');
        }

        // 查看体检详情
        function viewExamDetail(examId) {
            const exam = sampleData.medicalExams?.find(e => e.examId === examId);
            if (!exam) return;
            
            safeSetText('exam-detail-title', `${exam.packageName} - 详细报告`);
            
            const detailContent = `
                <div class="exam-detail-grid">
                    <div class="exam-info-item">
                        <strong>体检医院：</strong>
                        <span>${exam.hospital}</span>
                    </div>
                    <div class="exam-info-item">
                        <strong>体检日期：</strong>
                        <span>${exam.examDate}</span>
                    </div>
                    <div class="exam-info-item">
                        <strong>订单号：</strong>
                        <span>${exam.orderNo}</span>
                    </div>
                    <div class="exam-info-item">
                        <strong>状态：</strong>
                        <span class="badge bg-success">${exam.status}</span>
                    </div>
                </div>
                
                <table class="exam-items-table">
                    <thead>
                        <tr>
                            <th>检查项目</th>
                            <th>检查结果</th>
                            <th>参考值/描述</th>
                            <th>状态</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${exam.examItems.map(item => `
                            <tr class="${item.abnormal ? 'abnormal' : 'normal'}">
                                <td>${item.name}</td>
                                <td>${item.result}</td>
                                <td>${item.reference}</td>
                                <td>
                                    <span class="badge ${item.abnormal ? 'bg-warning' : 'bg-success'}">
                                        ${item.abnormal ? '异常' : '正常'}
                                    </span>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
            
            document.getElementById('exam-detail-content').innerHTML = detailContent;
            document.getElementById('exam-detail-modal').style.display = 'block';
        }

        // 下载体检报告
        function downloadReport(reportUrl) {
            showMessage('正在准备下载体检报告...', 'info');
            // 实际应用中这里会触发文件下载
            setTimeout(() => {
                showMessage('体检报告下载完成', 'success');
            }, 1000);
        }

        // 加载健康问卷
        function loadHealthQuestionnaires(customer) {
            const container = document.getElementById('questionnaires-list');
            const questionnaires = customer.healthQuestionnaires || [];
            
            if (questionnaires.length === 0) {
                container.innerHTML = '<div style="color: #999; font-size: 14px; padding: 10px;">暂无健康问卷记录</div>';
                return;
            }
            
            container.innerHTML = questionnaires.map(questionnaire => `
                <div style="background: white; padding: 15px; border-radius: 6px; margin-bottom: 12px; border-left: 3px solid #6f42c1;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                        <strong style="color: #333; font-size: 15px;">${questionnaire.title}</strong>
                        <small style="color: #666; font-size: 13px;">${questionnaire.date}</small>
                    </div>
                    <div style="margin-bottom: 10px;">
                        <div style="margin-bottom: 6px; font-size: 13px;"><strong>类型：</strong>${questionnaire.type}</div>
                        <div style="margin-bottom: 6px; font-size: 13px;"><strong>状态：</strong><span style="color: #28a745;">${questionnaire.status}</span></div>
                        <div style="font-size: 13px;"><strong>总分：</strong>${questionnaire.totalScore || '未评分'}</div>
                    </div>
                    <div style="margin-bottom: 12px; font-size: 13px;">
                        <strong>风险评估：</strong>
                        <span style="color: ${questionnaire.riskLevel === '高风险' ? '#dc3545' : questionnaire.riskLevel === '中风险' ? '#ffc107' : '#28a745'};">
                            ${questionnaire.riskLevel || '无风险'}
                        </span>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn-icon-only" onclick="viewQuestionnaire('${questionnaire.id}')" title="查看详情">
                            <i class="fas fa-eye text-primary"></i>
                        </button>
                        <button class="btn-icon-only" onclick="editQuestionnaire('${questionnaire.id}')" title="编辑问卷">
                            <i class="fas fa-edit text-primary"></i>
                        </button>
                        <button class="btn-icon-only" onclick="downloadQuestionnaire('${questionnaire.id}')" title="下载报告">
                            <i class="fas fa-download text-secondary"></i>
                        </button>
                    </div>
                </div>
            `).join('');
        }

        // 健康问卷相关操作
        function viewQuestionnaire(questionnaireId) {
            const questionnaire = findQuestionnaireById(questionnaireId);
            if (!questionnaire) {
                showMessage('问卷不存在', 'error');
                return;
            }
            
            showQuestionnaireDetailModal(questionnaire);
        }

        function editQuestionnaire(questionnaireId) {
            const questionnaire = findQuestionnaireById(questionnaireId);
            if (!questionnaire) {
                showMessage('问卷不存在', 'error');
                return;
            }
            
            showQuestionnaireEditModal(questionnaire);
        }

        function downloadQuestionnaire(questionnaireId) {
            const questionnaire = findQuestionnaireById(questionnaireId);
            if (!questionnaire) {
                showMessage('问卷不存在', 'error');
                return;
            }
            
            generateQuestionnaireReport(questionnaire);
        }
        
        // 查找问卷数据
        function findQuestionnaireById(questionnaireId) {
            const currentCustomer = getCustomerData(currentCustomerId);
            if (!currentCustomer || !currentCustomer.healthQuestionnaires) return null;
            
            // 首先在客户的简化问卷数据中查找
            const customerQuestionnaire = currentCustomer.healthQuestionnaires.find(q => q.id === questionnaireId);
            if (customerQuestionnaire) {
                return customerQuestionnaire;
            }
            
            // 如果没找到，尝试在详细问卷数据中查找
            if (typeof dataManager !== 'undefined') {
                const detailedQuestionnaires = dataManager.getCustomerQuestionnaires(currentCustomerId);
                const detailedQuestionnaire = detailedQuestionnaires.find(q => q.questionnaireId === questionnaireId);
                if (detailedQuestionnaire) {
                    // 转换为统一格式
                    return {
                        id: detailedQuestionnaire.questionnaireId,
                        title: detailedQuestionnaire.title,
                        type: detailedQuestionnaire.type,
                        date: detailedQuestionnaire.submitDate,
                        status: detailedQuestionnaire.status,
                        totalScore: detailedQuestionnaire.score,
                        riskLevel: detailedQuestionnaire.riskLevel,
                        questions: detailedQuestionnaire.questions || []
                    };
                }
            }
            
            return null;
        }
        
        // 显示问卷详情模态框
        function showQuestionnaireDetailModal(questionnaire) {
            const modalHtml = `
                <div class="modal fade" id="questionnaireDetailModal" tabindex="-1">
                    <div class="modal-dialog modal-lg">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-file-alt me-2"></i>问卷详情
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <div class="questionnaire-info mb-4">
                                    <div class="row">
                                        <div class="col-md-6">
                                            <h6 class="text-muted">问卷标题</h6>
                                            <p class="fw-bold">${questionnaire.title}</p>
                                        </div>
                                        <div class="col-md-6">
                                            <h6 class="text-muted">填写日期</h6>
                                            <p>${questionnaire.date || questionnaire.submitDate || '未知'}</p>
                                        </div>
                                        <div class="col-md-6">
                                            <h6 class="text-muted">问卷类型</h6>
                                            <p>${questionnaire.type}</p>
                                        </div>
                                        <div class="col-md-6">
                                            <h6 class="text-muted">完成状态</h6>
                                            <span class="badge ${questionnaire.status === '已完成' ? 'bg-success' : 'bg-warning'}">${questionnaire.status}</span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="questionnaire-results">
                                    <h6 class="mb-3">问卷结果</h6>
                                    <div class="results-content">
                                        ${generateQuestionnaireResults(questionnaire)}
                                    </div>
                                </div>
                                
                                <div class="questionnaire-recommendations mt-4">
                                    <h6 class="mb-3">健康建议</h6>
                                    <div class="alert alert-info">
                                        ${generateHealthRecommendations(questionnaire)}
                                    </div>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                                <button type="button" class="btn btn-primary" onclick="editQuestionnaire('${questionnaire.id}')">
                                    <i class="fas fa-edit me-1"></i>编辑问卷
                                </button>
                                <button type="button" class="btn btn-success" onclick="downloadQuestionnaire('${questionnaire.id}')">
                                    <i class="fas fa-download me-1"></i>下载报告
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 移除已存在的模态框
            const existingModal = document.getElementById('questionnaireDetailModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const modal = new bootstrap.Modal(document.getElementById('questionnaireDetailModal'));
            modal.show();
        }
        
        // 显示问卷编辑模态框
        function showQuestionnaireEditModal(questionnaire) {
            const modalHtml = `
                <div class="modal fade" id="questionnaireEditModal" tabindex="-1">
                    <div class="modal-dialog modal-xl">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-edit me-2"></i>编辑问卷
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <form id="questionnaireEditForm">
                                    <div class="row mb-3">
                                        <div class="col-md-6">
                                            <label class="form-label">问卷标题</label>
                                            <input type="text" class="form-control" name="title" value="${questionnaire.title}">
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label">问卷类型</label>
                                            <select class="form-control" name="type">
                                                <option value="生活质量评估" ${questionnaire.type === '生活质量评估' ? 'selected' : ''}>生活质量评估</option>
                                                <option value="健康状况调查" ${questionnaire.type === '健康状况调查' ? 'selected' : ''}>健康状况调查</option>
                                                <option value="症状评估" ${questionnaire.type === '症状评估' ? 'selected' : ''}>症状评估</option>
                                                <option value="风险评估" ${questionnaire.type === '风险评估' ? 'selected' : ''}>风险评估</option>
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div class="mb-3">
                                        <label class="form-label">问卷内容</label>
                                        <div class="questionnaire-editor">
                                            ${generateQuestionnaireEditor(questionnaire)}
                                        </div>
                                    </div>
                                    
                                    <div class="row mb-3">
                                        <div class="col-md-6">
                                            <label class="form-label">填写日期</label>
                                            <input type="date" class="form-control" name="date" value="${questionnaire.date || questionnaire.submitDate || ''}">
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label">状态</label>
                                            <select class="form-control" name="status">
                                                <option value="已完成" ${questionnaire.status === '已完成' ? 'selected' : ''}>已完成</option>
                                                <option value="进行中" ${questionnaire.status === '进行中' ? 'selected' : ''}>进行中</option>
                                                <option value="待审核" ${questionnaire.status === '待审核' ? 'selected' : ''}>待审核</option>
                                            </select>
                                        </div>
                                    </div>
                                </form>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                                <button type="button" class="btn btn-primary" onclick="saveQuestionnaireChanges('${questionnaire.id}')">
                                    <i class="fas fa-save me-1"></i>保存更改
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 移除已存在的模态框
            const existingModal = document.getElementById('questionnaireEditModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const modal = new bootstrap.Modal(document.getElementById('questionnaireEditModal'));
            modal.show();
        }
        
        // 生成问卷结果内容
        function generateQuestionnaireResults(questionnaire) {
            const sampleResults = {
                '生活质量评估': {
                    '整体健康评分': '85/100',
                    '身体功能': '良好',
                    '心理状态': '稳定',
                    '社会功能': '正常'
                },
                '健康状况调查': {
                    '睡眠质量': '7/10',
                    '饮食习惯': '良好',
                    '运动频率': '每周3-4次',
                    '压力水平': '中等'
                },
                '症状评估': {
                    '疼痛程度': '轻微',
                    '疲劳程度': '中等',
                    '情绪状况': '稳定',
                    '认知功能': '正常'
                }
            };
            
            const results = sampleResults[questionnaire.type] || sampleResults['生活质量评估'];
            
            return Object.entries(results).map(([key, value]) => `
                <div class="row mb-2">
                    <div class="col-md-4">
                        <strong>${key}:</strong>
                    </div>
                    <div class="col-md-8">
                        <span class="text-primary">${value}</span>
                    </div>
                </div>
            `).join('');
        }
        
        // 生成健康建议
        function generateHealthRecommendations(questionnaire) {
            const recommendations = {
                '生活质量评估': '建议保持目前的健康习惯，定期进行体检，适当增加户外活动时间。',
                '健康状况调查': '睡眠质量需要改善，建议规律作息，减少睡前电子设备使用。适当减压，增加放松活动。',
                '症状评估': '症状轻微，建议继续观察。如有加重请及时就医。保持规律运动和均衡饮食。',
                '风险评估': '整体风险较低，建议继续保持健康的生活方式，定期复查相关指标。'
            };
            
            return recommendations[questionnaire.type] || recommendations['生活质量评估'];
        }
        
        // 生成问卷编辑器
        function generateQuestionnaireEditor(questionnaire) {
            return `
                <div class="question-list">
                    <div class="question-item mb-3">
                        <label class="form-label">问题1：您对自己目前的健康状况满意吗？</label>
                        <select class="form-control">
                            <option>非常满意</option>
                            <option>满意</option>
                            <option>一般</option>
                            <option>不满意</option>
                        </select>
                    </div>
                    <div class="question-item mb-3">
                        <label class="form-label">问题2：您每天的睡眠时间是多少？</label>
                        <input type="number" class="form-control" placeholder="小时" min="0" max="24">
                    </div>
                    <div class="question-item mb-3">
                        <label class="form-label">问题3：您每周运动几次？</label>
                        <select class="form-control">
                            <option>从不运动</option>
                            <option>1-2次</option>
                            <option>3-4次</option>
                            <option>5次以上</option>
                        </select>
                    </div>
                    <div class="question-item mb-3">
                        <label class="form-label">问题4：您是否有慢性疾病？</label>
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="chronic" value="yes">
                            <label class="form-check-label">是</label>
                        </div>
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="chronic" value="no">
                            <label class="form-check-label">否</label>
                        </div>
                    </div>
                    <div class="question-item mb-3">
                        <label class="form-label">问题5：其他健康相关说明</label>
                        <textarea class="form-control" rows="3" placeholder="请输入其他需要说明的健康问题..."></textarea>
                    </div>
                </div>
                <div class="text-end">
                    <button type="button" class="btn btn-outline-primary btn-sm">
                        <i class="fas fa-plus me-1"></i>添加问题
                    </button>
                </div>
            `;
        }
        
        // 保存问卷更改
        function saveQuestionnaireChanges(questionnaireId) {
            const form = document.getElementById('questionnaireEditForm');
            const formData = new FormData(form);
            
            const questionnaire = findQuestionnaireById(questionnaireId);
            if (!questionnaire) {
                showMessage('问卷不存在', 'error');
                return;
            }
            
            // 更新问卷数据
            questionnaire.title = formData.get('title');
            questionnaire.type = formData.get('type');
            questionnaire.date = formData.get('date');
            questionnaire.submitDate = formData.get('date'); // 兼容性字段
            questionnaire.status = formData.get('status');
            questionnaire.lastModified = new Date().toISOString().split('T')[0];
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('questionnaireEditModal'));
            modal.hide();
            
            // 刷新显示
            if (typeof renderHealthQuestionnaires === 'function') {
                renderHealthQuestionnaires();
            }
            
            showMessage('问卷保存成功！', 'success');
        }
        
        // 生成问卷报告
        function generateQuestionnaireReport(questionnaire) {
            showMessage('正在生成报告...', 'info');
            
            setTimeout(() => {
                const reportContent = `
                    健康问卷报告
                    
                    问卷信息：
                    - 标题：${questionnaire.title}
                    - 类型：${questionnaire.type}
                    - 填写日期：${questionnaire.date}
                    - 状态：${questionnaire.status}
                    
                    问卷结果：
                    ${generateQuestionnaireResults(questionnaire).replace(/<[^>]*>/g, '')}
                    
                    健康建议：
                    ${generateHealthRecommendations(questionnaire)}
                    
                    报告生成时间：${new Date().toLocaleString()}
                `;
                
                // 创建下载链接
                const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `${questionnaire.title}_${questionnaire.date}.txt`;
                link.click();
                URL.revokeObjectURL(url);
                
                showMessage('报告下载成功！', 'success');
            }, 1500);
        }

        // 打开分科检查电子报告
        function openElectronicReport(examId, category) {
            const reportUrl = `https://example.com/reports/${examId}/${encodeURIComponent(category)}.pdf`;
            window.open(reportUrl, '_blank');
            showMessage(`正在打开${category}电子报告...`, 'info');
        }

        // =============== 随访操作功能 ===============
        
        // 辅助函数
        function getCustomerData(customerId) {
            if (!sampleData || !sampleData.customers) {
                console.error('sampleData 或 sampleData.customers 未定义');
                return null;
            }
            return sampleData.customers.find(c => c.id === customerId) || null;
        }
        
        function getMethodName(methodId) {
            const method = followupMethods.find(m => m.id === methodId);
            return method ? method.name : '未知方式';
        }
        
        function getNextWeekDate() {
            const nextWeek = new Date();
            nextWeek.setDate(nextWeek.getDate() + 7);
            return nextWeek.toISOString().split('T')[0];
        }
        
        function formatPhone(phone) {
            if (!phone) return '未知';
            // 简单的电话号码格式化，如 138****1234
            if (phone.length === 11) {
                return phone.substring(0, 3) + '****' + phone.substring(7);
            }
            return phone;
        }
        
        // 随访方式定义
        const followupMethods = [
            { id: 'phone', name: '电话随访', description: '电话沟通', icon: 'fas fa-phone', color: '#28a745' },
            { id: 'sms', name: '短信随访', description: '短信提醒', icon: 'fas fa-sms', color: '#17a2b8' },
            { id: 'wechat', name: '微信随访', description: '微信联系', icon: 'fab fa-weixin', color: '#28a745' },
            { id: 'email', name: '邮件随访', description: '邮件通知', icon: 'fas fa-envelope', color: '#6f42c1' },
            { id: 'visit', name: '面访随访', description: '现场面谈', icon: 'fas fa-user-md', color: '#fd7e14' },
            { id: 'video', name: '视频随访', description: '视频通话', icon: 'fas fa-video', color: '#dc3545' }
        ];
        
                    // 模拟随访记录数据
        const callRecordsData = [
            {
                id: 1,
                customerId: 1,
                callTime: '2024-03-22 14:30:00',
                duration: 8, // 分钟
                callType: 'outbound',
                method: 'phone', // 随访方式
                status: 'completed',
                content: '与客户沟通血脂异常问题，客户表示愿意配合治疗，已安排下次复查时间。客户询问了饮食注意事项，给予详细指导。',
                transcription: '医生：张女士您好，这边是康宁医院的健康管理师...\n客户：您好，我是张丽...\n医生：您的血脂检查结果显示有些异常...\n客户：我需要怎么注意饮食呢？...',
                complianceRating: {
                    communication: 5,
                    attitude: 4,
                    cooperation: 5
                },
                operatorName: '李医生',
                followupCreated: true,
                relatedPlanId: 4, // 关联的随访计划ID
                planExecuted: true // 是否是计划执行
            },
            {
                id: 2,
                customerId: 1,
                callTime: '2024-03-20 10:15:00',
                duration: 5,
                callType: 'outbound',
                method: 'phone',
                status: 'completed',
                content: '提醒客户体检结果已出，需要到院查看详细报告。客户表示下周一有时间。',
                transcription: '医生：张女士您好...\n客户：好的，我下周一过来...',
                complianceRating: {
                    communication: 4,
                    attitude: 5,
                    cooperation: 4
                },
                operatorName: '客服小王',
                followupCreated: false,
                relatedPlanId: 3,
                planExecuted: true
            },
            {
                id: 3,
                customerId: 1,
                callTime: '2024-03-18 16:45:00',
                duration: 0,
                callType: 'outbound',
                method: 'phone',
                status: 'no_answer',
                content: '未接听，已留言提醒客户主动联系。',
                transcription: '',
                complianceRating: null,
                operatorName: '客服小王',
                followupCreated: false,
                relatedPlanId: null,
                planExecuted: false,
                relatedTaskId: 'T001',
                taskTitle: '血压监测随访',
                taskDescription: '提醒患者每日测量血压并记录数据'
            },
            {
                id: 4,
                customerId: 1,
                callTime: '2024-03-15 09:30:00',
                duration: 12,
                callType: 'outbound',
                method: 'phone',
                status: 'completed',
                content: '详细解释血脂异常的健康风险，指导客户调整饮食和运动习惯。客户很配合，记录详细。',
                transcription: '医生：根据您的检查结果...\n客户：我平时需要注意什么？...\n医生：建议您少吃油腻食物...',
                complianceRating: {
                    communication: 5,
                    attitude: 5,
                    cooperation: 5
                },
                operatorName: '李医生',
                followupCreated: true,
                relatedPlanId: null,
                planExecuted: false,
                relatedTaskId: 'T002',
                taskTitle: '糖尿病饮食指导',
                taskDescription: '向患者详细说明糖尿病饮食注意事项，制定个性化饮食方案'
            },
            // 增加其他随访方式的示例记录
            {
                id: 5,
                customerId: 1,
                callTime: '2024-03-21 11:20:00',
                duration: 0, // 短信无随访时长
                callType: 'outbound',
                method: 'sms',
                status: 'completed',
                content: '发送复查提醒短信：您好张女士，您的血脂复查时间为3月25日14:00，请提前30分钟到院，空腹检查。如有疑问请致电：400-123-4567',
                transcription: '',
                complianceRating: {
                    communication: 4,
                    attitude: 4,
                    cooperation: 4
                },
                operatorName: '系统自动',
                followupCreated: false,
                relatedPlanId: 1,
                planExecuted: true
            },
            {
                id: 6,
                customerId: 1,
                callTime: '2024-03-19 15:30:00',
                duration: 15, // 微信沟通时长
                callType: 'outbound',
                method: 'wechat',
                status: 'completed',
                content: '通过微信与客户沟通血脂管理知识，分享了健康食谱和运动建议。客户积极互动，询问了很多问题。',
                transcription: '医生发送：张女士，为您推荐几个降血脂的食谱...\n客户回复：谢谢医生，这些我都可以做...\n医生发送：另外建议您每天快走30分钟...',
                complianceRating: {
                    communication: 5,
                    attitude: 5,
                    cooperation: 5
                },
                operatorName: '营养师李莉',
                followupCreated: true,
                relatedPlanId: 2,
                planExecuted: true,
                relatedTaskId: 'T003',
                taskTitle: '营养餐单制定',
                taskDescription: '根据患者身体状况和检查结果，制定个性化营养餐单和运动计划'
            }
        ];

        // 模拟随访计划数据
        const followupPlansData = [
            {
                id: 1,
                customerId: 1,
                title: '血脂复查提醒',
                description: '提醒客户进行血脂四项复查，查看治疗效果',
                scheduledDate: '2024-03-25',
                scheduledTime: '14:00',
                type: '重大阳性复查提醒',
                method: 'sms', // 计划使用的随访方式
                status: 'pending',
                priority: 'high',
                createdBy: '李医生',
                createdTime: '2024-03-20 10:30:00',
                notes: '客户血脂异常，需要密切关注复查结果',
                executed: false, // 是否已执行
                executedRecordId: null // 执行后的记录ID
            },
            {
                id: 2,
                customerId: 1,
                title: '饮食指导随访',
                description: '了解客户饮食调整执行情况，给予进一步指导',
                scheduledDate: '2024-03-28',
                scheduledTime: '10:30',
                type: '生活方式指导',
                method: 'wechat',
                status: 'pending',
                priority: 'medium',
                createdBy: '营养师李莉',
                createdTime: '2024-03-22 15:00:00',
                notes: '关注客户饮食习惯改变情况',
                executed: true,
                executedRecordId: 6
            },
            {
                id: 3,
                customerId: 1,
                title: '健康教育随访',
                description: '普及血脂管理相关知识，提高客户依从性',
                scheduledDate: '2024-03-20',
                scheduledTime: '16:00',
                type: '健康教育',
                method: 'phone',
                status: 'completed',
                priority: 'low',
                createdBy: '客服小王',
                createdTime: '2024-03-18 09:00:00',
                notes: '已完成健康知识普及',
                executed: true,
                executedRecordId: 2
            },
            {
                id: 4,
                customerId: 1,
                title: '血脂异常详细沟通',
                description: '详细沟通血脂异常情况和管理建议',
                scheduledDate: '2024-03-15',
                scheduledTime: '09:00',
                type: '重大阳性检后随访',
                method: 'phone',
                status: 'completed',
                priority: 'high',
                createdBy: '李医生',
                createdTime: '2024-03-12 14:00:00',
                notes: '已完成详细沟通',
                executed: true,
                executedRecordId: 1
            },
            {
                id: 5,
                customerId: 1,
                title: '复查结果解读',
                description: '解读血脂复查结果并调整健康管理方案',
                scheduledDate: '2024-04-01',
                scheduledTime: '15:30',
                type: '复查结果跟进',
                method: 'video',
                status: 'pending',
                priority: 'high',
                createdBy: '李医生',
                createdTime: '2024-03-22 16:00:00',
                notes: '等待复查结果',
                executed: false,
                executedRecordId: null
            },
            // 添加2025年7月份的测试数据
            {
                id: 6,
                customerId: 1,
                title: '夏季血压监测',
                description: '夏季高温期间血压变化监测和用药调整',
                scheduledDate: '2025-07-03',
                scheduledTime: '09:00',
                type: '血压管理',
                method: 'phone',
                status: 'completed',
                priority: 'high',
                createdBy: '李医生',
                createdTime: '2025-07-01 10:00:00',
                notes: '夏季血压管理',
                executed: true,
                executedRecordId: null
            },
            {
                id: 7,
                customerId: 1,
                title: '营养膳食指导',
                description: '夏季营养搭配指导，预防血脂波动',
                scheduledDate: '2025-07-08',
                scheduledTime: '14:30',
                type: '营养指导',
                method: 'wechat',
                status: 'pending',
                priority: 'medium',
                createdBy: '营养师李莉',
                createdTime: '2025-07-05 14:00:00',
                notes: '夏季营养管理',
                executed: false,
                executedRecordId: null
            },
            {
                id: 8,
                customerId: 1,
                title: '运动康复评估',
                description: '评估夏季运动康复计划执行效果',
                scheduledDate: '2025-07-15',
                scheduledTime: '10:00',
                type: '运动指导',
                method: 'video',
                status: 'pending',
                priority: 'medium',
                createdBy: '康复师王老师',
                createdTime: '2025-07-10 16:00:00',
                notes: '运动康复进展评估',
                executed: false,
                executedRecordId: null
            },
            {
                id: 9,
                customerId: 1,
                title: '血脂复查提醒',
                description: '定期血脂检查，监测治疗效果',
                scheduledDate: '2025-07-22',
                scheduledTime: '16:00',
                type: '复查提醒',
                method: 'sms',
                status: 'pending',
                priority: 'high',
                createdBy: '李医生',
                createdTime: '2025-07-20 09:00:00',
                notes: '血脂监测复查',
                executed: false,
                executedRecordId: null
            },
            {
                id: 10,
                customerId: 1,
                title: '心理健康咨询',
                description: '夏季情绪管理和心理健康指导',
                scheduledDate: '2025-07-28',
                scheduledTime: '11:00',
                type: '心理咨询',
                method: 'visit',
                status: 'pending',
                priority: 'low',
                createdBy: '心理咨询师张老师',
                createdTime: '2025-07-25 11:00:00',
                notes: '心理健康管理',
                executed: false,
                executedRecordId: null
            }
        ];

        // 联系客户功能
        function makeOutboundCall() {
            showMessage('正在连接外呼系统...', 'info');
            
            // 模拟外呼过程
            setTimeout(() => {
                showMessage('外呼系统连接成功，正在拨打客户电话...', 'info');
                
                setTimeout(() => {
                    if (Math.random() > 0.3) { // 70% 概率接通
                        showMessage('通话已接通，正在记录通话内容...', 'success');
                        startCallRecording();
                    } else {
                        showMessage('客户未接听，已自动记录未接随访记录', 'warning');
                        addCallRecord('no_answer', 0, '客户未接听电话');
                    }
                }, 2000);
            }, 1000);
        }

        function startCallRecording() {
            // 更新外呼系统状态
            const statusIndicator = document.getElementById('outbound-system-status');
            if (statusIndicator) {
                statusIndicator.innerHTML = `
                    <span class="status-indicator recording"></span>
                        <span class="status-text">随访中</span>
                `;
            }

            // 模拟随访过程
            const callDuration = Math.floor(Math.random() * 20) + 8; // 8-28分钟，更符合实际随访时长
            let currentDuration = 0;
            
            const callTimer = setInterval(() => {
                currentDuration++;
                if (statusIndicator) {
                    statusIndicator.innerHTML = `
                        <span class="status-indicator recording"></span>
                        <span class="status-text">随访中 ${Math.floor(currentDuration/60)}:${(currentDuration%60).toString().padStart(2, '0')}</span>
                    `;
                }
                
                if (currentDuration >= callDuration) {
                    clearInterval(callTimer);
                    endCall(callDuration);
                }
            }, 1000);
        }

        function endCall(duration) {
            // 恢复外呼系统状态
            const statusIndicator = document.getElementById('outbound-system-status');
            if (statusIndicator) {
                statusIndicator.innerHTML = `
                    <span class="status-indicator online"></span>
                    <span class="status-text">系统在线</span>
                `;
            }

            // 添加随访记录
            const callRecord = addCallRecord('completed', duration, '随访记录已自动生成，包含录音转文字内容');
            
            // 刷新随访记录显示
            refreshCallRecords();
            
            // 关键改动：如果有正在执行的任务，弹出任务完成处理模态框
            if (window.currentExecutingTask) {
                showTaskCompletionModal(callRecord, window.currentExecutingTask);
            } else {
                // 原有逻辑保持不变
                showMessage(`随访结束，时长：${duration}分钟`, 'success');
                
                // 提示创建随访记录
                setTimeout(() => {
                    if (confirm('随访已结束，是否基于此次随访创建随访记录？')) {
                        createFollowupFromCall();
                    }
                }, 1500);
            }
        }

        function addCallRecord(status, duration, content) {
            const newRecord = {
                id: Date.now(),
                customerId: currentCustomerId,
                callTime: new Date().toLocaleString('zh-CN'),
                duration: duration,
                callType: 'outbound',
                status: status,
                content: content,
                transcription: status === 'completed' ? generateMockTranscription() : '',
                complianceRating: status === 'completed' ? generateRandomRating() : null,
                operatorName: '李医生',
                followupCreated: false,
                hasRecording: status === 'completed',
                recordingId: status === 'completed' ? `REC_${Date.now()}` : null
            };
            
            callRecordsData.unshift(newRecord);
            return newRecord; // 返回创建的记录
        }

        function generateMockTranscription() {
            const transcriptions = [
                '医生：张女士您好，这边是康宁医院的健康管理师李医生。\n客户：您好李医生。\n医生：我这边看到您的体检报告，血脂方面有些异常，想和您详细沟通一下。\n客户：好的，请您详细说一下情况。\n医生：您的低密度脂蛋白胆固醇偏高，这个指标如果长期偏高的话，容易引起动脉硬化...',
                '医生：您好张女士，我是您的健康管理师。\n客户：您好。\n医生：想了解一下您最近的身体状况怎么样？\n客户：还可以，就是有时候感觉有点累。\n医生：嗯，这可能和您的血脂异常有关系，我们建议您注意饮食调理...',
                '医生：张女士，您的复查时间到了，需要安排一下检查。\n客户：好的，我什么时候过来比较合适？\n医生：建议您下周二上午空腹来检查，记得前一天晚上8点后不要进食。\n客户：明白了，我会按时过来的。'
            ];
            return transcriptions[Math.floor(Math.random() * transcriptions.length)];
        }

        function generateRandomRating() {
            return {
                communication: Math.floor(Math.random() * 2) + 4, // 4-5分
                attitude: Math.floor(Math.random() * 2) + 4,
                cooperation: Math.floor(Math.random() * 2) + 4
            };
        }

        function showFullPhone() {
            const phoneDisplay = document.getElementById('customer-phone-display');
            const currentCustomer = getCustomerData(currentCustomerId);
            
            if (phoneDisplay && currentCustomer) {
                if (phoneDisplay.textContent.includes('*')) {
                    phoneDisplay.textContent = currentCustomer.phone;
                    showMessage('已显示完整手机号码', 'info');
                } else {
                    phoneDisplay.textContent = formatPhone(currentCustomer.phone);
                }
            }
        }

        // formatPhone 函数已在上面定义，此处移除重复定义

        function copyPhoneNumber() {
            const currentCustomer = getCustomerData(currentCustomerId);
            if (currentCustomer && currentCustomer.phone) {
                navigator.clipboard.writeText(currentCustomer.phone).then(() => {
                    showMessage('手机号码已复制到剪贴板', 'success');
                }).catch(() => {
                    showMessage('复制失败，请手动复制', 'error');
                });
            }
        }

        function generatePhoneQR() {
            const currentCustomer = getCustomerData(currentCustomerId);
            if (!currentCustomer || !currentCustomer.phone) {
                showMessage('客户手机号码信息不完整', 'error');
                return;
            }

            const qrContainer = document.getElementById('phone-qr-code');
            const qrDownloadBtn = document.querySelector('.btn-qr-download');
            
            // 清空容器
            qrContainer.innerHTML = '';
            
            // 创建拨号链接
            const dialUrl = `tel:${currentCustomer.phone}`;
            
            try {
                // 使用本地QRCode库
                if (typeof QRCode !== 'undefined') {
                    new QRCode(qrContainer, {
                        text: dialUrl,
                        width: 120,
                        height: 120,
                        colorDark: '#000000',
                        colorLight: '#ffffff',
                        correctLevel: QRCode.CorrectLevel ? QRCode.CorrectLevel.M : 0
                    });
                    
                    if (qrDownloadBtn) {
                        qrDownloadBtn.style.display = 'inline-block';
                    }
                } else {
                    throw new Error('QRCode库未加载');
                }
            } catch (error) {
                qrContainer.innerHTML = `
                    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 120px; color: #6c757d;">
                        <i class="fas fa-exclamation-triangle fa-2x mb-2"></i>
                        <div style="font-size: 12px; text-align: center;">二维码生成失败<br/>请检查网络连接</div>
                    </div>
                `;
                showMessage('二维码生成失败: ' + error.message, 'error');
            }
        }

        function downloadQRCode() {
            const canvas = document.querySelector('#phone-qr-code canvas');
            if (canvas) {
                const link = document.createElement('a');
                link.download = `客户电话二维码_${new Date().getTime()}.png`;
                link.href = canvas.toDataURL();
                link.click();
                showMessage('二维码已下载', 'success');
            } else {
                showMessage('没有找到二维码，请先生成二维码', 'error');
            }
        }

        // 查看随访记录详情
        function viewRecordDetail(recordId) {
            console.log('查看随访记录详情:', recordId);
            
            // 获取记录数据
            const record = getRecordById(recordId);
            if (!record) {
                showMessage('未找到对应的随访记录', 'error');
                return;
            }
            
            // 填充模态框数据
            populateRecordDetailModal(record);
            
            // 显示模态框
            const modal = new bootstrap.Modal(document.getElementById('recordDetailModal'));
            modal.show();
        }
        
        // 根据ID获取记录数据
        function getRecordById(recordId) {
            // 先在callRecordsData中查找
            if (callRecordsData && Array.isArray(callRecordsData)) {
                const callRecord = callRecordsData.find(record => record.id == recordId);
                if (callRecord) {
                    return callRecord;
                }
            }
            
            // 再在enhancedFollowupData中查找
            if (typeof enhancedFollowupData !== 'undefined' && enhancedFollowupData.followUpRecords) {
                const followupRecord = enhancedFollowupData.followUpRecords.find(record => record.id == recordId);
                if (followupRecord) {
                    return followupRecord;
                }
            }
            
            // 最后在sampleData中查找
            if (typeof sampleData !== 'undefined' && sampleData.followUpRecords) {
                const sampleRecord = sampleData.followUpRecords.find(record => record.id == recordId);
                if (sampleRecord) {
                    return sampleRecord;
                }
            }
            
            return null;
        }
        
        // 填充模态框数据
        function populateRecordDetailModal(record) {
            console.log('填充记录详情:', record);
            
            // 任务计划信息
            document.getElementById('detail-followup-type').value = record.followUpType || record.type || '';
            document.getElementById('detail-planned-time').value = formatDateTimeForInput(record.followUpDate || record.plannedTime || '');
            document.getElementById('detail-priority').value = record.priority || 'medium';
            document.getElementById('detail-task-weight').value = record.taskWeight || record.weight || 5;
            document.getElementById('detail-expected-duration').value = record.expectedDuration || 20;
            document.getElementById('detail-task-requirements').value = record.taskRequirements || record.requirements || '';
            
            // 随访记录内容
            document.getElementById('detail-contact-time').value = formatDateTimeForInput(record.callTime || record.contactTime || record.followUpDate || '');
            document.getElementById('detail-contact-method').value = record.method || record.contactMethod || 'phone';
            document.getElementById('detail-contact-result').value = record.status || record.contactResult || 'success';
            document.getElementById('detail-actual-duration').value = record.duration || record.actualDuration || 0;
            document.getElementById('detail-operator').value = record.operatorName || record.operator || '';
            document.getElementById('detail-assignee').value = record.assignee || record.taskAssignee || '';
            
            // 随访内容详情
            document.getElementById('detail-main-content').value = record.content || record.mainContent || '';
            document.getElementById('detail-customer-feedback').value = record.customerFeedback || '';
            document.getElementById('detail-health-status').value = record.healthStatus || '';
            document.getElementById('detail-compliance').value = record.compliance || 'good';
            document.getElementById('detail-concerns').value = record.concerns || '';
            
            // 建议和后续计划
            document.getElementById('detail-lifestyle-advice').value = record.lifestyleAdvice || '';
            document.getElementById('detail-medication-advice').value = record.medicationAdvice || '';
            document.getElementById('detail-examination-advice').value = record.examinationAdvice || '';
            document.getElementById('detail-next-contact').value = formatDateTimeForInput(record.nextFollowUpDate || record.nextContact || '');
            
            // 附加信息
            document.getElementById('detail-quality-rating').value = record.qualityRating || record.quality || 4;
            document.getElementById('detail-has-recording').checked = record.hasRecording || false;
            document.getElementById('detail-has-transcription').checked = !!record.transcription;
            document.getElementById('detail-notes').value = record.notes || '';
            
            // 存储当前记录ID供保存时使用
            window.currentRecordId = record.id;
        }
        
        // 格式化日期时间为input可用格式
        function formatDateTimeForInput(dateString) {
            if (!dateString) return '';
            
            try {
                const date = new Date(dateString);
                if (isNaN(date.getTime())) return '';
                
                // 转换为本地时间的ISO字符串 (去掉末尾的Z)
                const localISOTime = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
                return localISOTime;
            } catch (e) {
                console.error('日期格式化错误:', e);
                return '';
            }
        }
        
        // 保存记录详情修改
        function saveRecordDetail() {
            if (!window.currentRecordId) {
                showMessage('未找到要保存的记录ID', 'error');
                return;
            }
            
            // 收集表单数据
            const updatedRecord = {
                id: window.currentRecordId,
                // 任务计划信息
                followUpType: document.getElementById('detail-followup-type').value,
                plannedTime: document.getElementById('detail-planned-time').value,
                priority: document.getElementById('detail-priority').value,
                taskWeight: parseInt(document.getElementById('detail-task-weight').value) || 5,
                expectedDuration: parseInt(document.getElementById('detail-expected-duration').value) || 20,
                taskRequirements: document.getElementById('detail-task-requirements').value,
                
                // 随访记录内容
                contactTime: document.getElementById('detail-contact-time').value,
                contactMethod: document.getElementById('detail-contact-method').value,
                contactResult: document.getElementById('detail-contact-result').value,
                actualDuration: parseInt(document.getElementById('detail-actual-duration').value) || 0,
                operator: document.getElementById('detail-operator').value,
                assignee: document.getElementById('detail-assignee').value,
                
                // 随访内容详情
                mainContent: document.getElementById('detail-main-content').value,
                customerFeedback: document.getElementById('detail-customer-feedback').value,
                healthStatus: document.getElementById('detail-health-status').value,
                compliance: document.getElementById('detail-compliance').value,
                concerns: document.getElementById('detail-concerns').value,
                
                // 建议和后续计划
                lifestyleAdvice: document.getElementById('detail-lifestyle-advice').value,
                medicationAdvice: document.getElementById('detail-medication-advice').value,
                examinationAdvice: document.getElementById('detail-examination-advice').value,
                nextContact: document.getElementById('detail-next-contact').value,
                
                // 附加信息
                qualityRating: parseInt(document.getElementById('detail-quality-rating').value) || 4,
                hasRecording: document.getElementById('detail-has-recording').checked,
                hasTranscription: document.getElementById('detail-has-transcription').checked,
                notes: document.getElementById('detail-notes').value,
                
                // 更新时间
                lastUpdated: new Date().toISOString()
            };
            
            console.log('保存记录详情:', updatedRecord);
            
            // 这里应该调用API保存数据，现在只是模拟
            // 在实际环境中，这里会发送到后端API
            
            // 模拟保存成功
            setTimeout(() => {
                showMessage('随访记录详情保存成功！', 'success');
                
                // 关闭模态框
                const modal = bootstrap.Modal.getInstance(document.getElementById('recordDetailModal'));
                if (modal) {
                    modal.hide();
                }
                
                // 刷新记录列表
                renderCallRecords();
                
                // 清除当前记录ID
                window.currentRecordId = null;
            }, 500);
        }
        
        // 导出记录详情
        function exportRecordDetail() {
            if (!window.currentRecordId) {
                showMessage('未找到要导出的记录ID', 'error');
                return;
            }
            
            const record = getRecordById(window.currentRecordId);
            if (!record) {
                showMessage('未找到记录数据', 'error');
                return;
            }
            
            // 生成导出内容
            const exportContent = generateRecordExportContent(record);
            
            // 创建下载
            const blob = new Blob([exportContent], { type: 'text/plain;charset=utf-8' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `随访记录详情_${record.followUpType || '记录'}_${formatDate(new Date())}.txt`;
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
            
            showMessage('记录详情导出成功！', 'success');
        }
        
        // 生成记录导出内容
        function generateRecordExportContent(record) {
            const content = `随访记录详情导出
====================

【任务计划信息】
随访类型：${record.followUpType || record.type || ''}
计划时间：${record.plannedTime || record.followUpDate || ''}
优先级：${record.priority || ''}
任务权重：${record.taskWeight || record.weight || ''}
预期时长：${record.expectedDuration || ''}分钟
任务要求：${record.taskRequirements || record.requirements || ''}

【随访记录内容】
联系时间：${record.contactTime || record.callTime || record.followUpDate || ''}
联系方式：${record.contactMethod || record.method || ''}
联系结果：${record.contactResult || record.status || ''}
实际时长：${record.actualDuration || record.duration || ''}分钟
操作人员：${record.operator || record.operatorName || ''}

【随访内容详情】
随访主要内容：
${record.mainContent || record.content || ''}

客户反馈：
${record.customerFeedback || ''}

健康状况：
${record.healthStatus || ''}

配合程度：${record.compliance || ''}
关注问题：${record.concerns || ''}

【建议和后续计划】
生活方式建议：
${record.lifestyleAdvice || ''}

用药建议：
${record.medicationAdvice || ''}

检查建议：
${record.examinationAdvice || ''}

下次联系计划：${record.nextContact || record.nextFollowUpDate || ''}

【附加信息】
质量评分：${record.qualityRating || record.quality || ''}分
录音状态：${record.hasRecording ? '有录音文件' : '无录音文件'}
转文字状态：${record.transcription ? '有转文字内容' : '无转文字内容'}
备注信息：${record.notes || ''}

导出时间：${new Date().toLocaleString('zh-CN')}
`;
            return content;
        }

        function createFollowupRecord() {
            showCreateFollowupModal();
        }

        function scheduleFollowup() {
            showScheduleFollowupModal();
        }

        // 通话记录功能
        function refreshCallRecords() {
            renderCallRecords();
            updateCallStats();
        }

        function renderCallRecords() {
            const container = document.getElementById('call-records-list');
            if (!container) return;

            // 检查数据是否存在
            if (!callRecordsData || !Array.isArray(callRecordsData)) {
                console.error('callRecordsData 未定义或不是数组');
                container.innerHTML = `
                    <div class="empty-state" style="text-align: center; padding: 40px; color: #dc3545;">
                        <i class="fas fa-exclamation-triangle fa-3x mb-3"></i>
                        <h6>数据加载失败</h6>
                        <p>请刷新页面重试</p>
                    </div>
                `;
                
                // 隐藏分页控件
                const paginationContainer = document.getElementById('completed-records-pagination');
                if (paginationContainer) {
                    paginationContainer.style.display = 'none';
                }
                return;
            }

            const records = callRecordsData.filter(record => record.customerId === currentCustomerId);
            
            if (records.length === 0) {
                container.innerHTML = `
                    <div class="empty-state" style="text-align: center; padding: 40px; color: #6c757d;">
                        <i class="fas fa-phone-slash fa-3x mb-3"></i>
                        <h6>暂无通话记录</h6>
                        <p>点击"发起外呼"开始第一次通话</p>
                    </div>
                `;
                
                // 隐藏分页控件
                const paginationContainer = document.getElementById('completed-records-pagination');
                if (paginationContainer) {
                    paginationContainer.style.display = 'none';
                }
                return;
            }

            // 获取分页配置
            const config = paginationConfig.completed || { currentPage: 1, pageSize: 5 };
            const { currentPage, pageSize } = config;
            
            // 计算分页
            const totalItems = records.length;
            const totalPages = Math.ceil(totalItems / pageSize);
            const startIndex = (currentPage - 1) * pageSize;
            const endIndex = startIndex + pageSize;
            const currentPageRecords = records.slice(startIndex, endIndex);
            
            // 调试信息
            console.log('已完成记录分页信息:', {
                totalItems,
                pageSize,
                totalPages,
                currentPage,
                startIndex,
                endIndex,
                currentPageRecordsCount: currentPageRecords.length
            });

            container.innerHTML = currentPageRecords.map(record => {
                const methodInfo = followupMethods.find(m => m.id === record.method) || { name: '电话随访', icon: 'fas fa-phone', color: '#28a745' };
                const relatedPlan = record.relatedPlanId ? followupPlansData.find(p => p.id === record.relatedPlanId) : null;
                
                return `
                <div class="call-record-item">
                    <div class="record-header">
                        <div class="record-info">
                            <div class="record-title">
                                <i class="${methodInfo.icon} me-2" style="color: ${methodInfo.color}"></i>
                                ${methodInfo.name} - ${getCallStatusText(record.status)}
                                ${record.duration > 0 ? ` (${record.duration}分钟)` : ''}
                            </div>
                            <div class="record-meta">
                                <span><i class="fas fa-clock me-1"></i>${record.callTime}</span>
                                <span><i class="fas fa-user me-1"></i>${record.operatorName}</span>
                                ${record.complianceRating ? `<span><i class="fas fa-star me-1"></i>配合度 ${getAverageRating(record.complianceRating)}/5</span>` : ''}
                            </div>
                            ${relatedPlan ? `
                                <div class="related-plan-info" style="margin-top: 4px; font-size: 12px; color: #666;">
                                    <i class="fas fa-link me-1"></i>
                                    <span class="plan-link" onclick="viewPlanDetails(${relatedPlan.id})" style="color: #007bff; cursor: pointer; text-decoration: underline;">
                                        ${record.planExecuted ? '执行计划' : '关联计划'}：${relatedPlan.title}
                                    </span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    <div class="record-content" style="margin-top: 8px; font-size: 14px; color: #495057;">
                        ${record.content}
                    </div>
                    <div class="record-actions">
                        <button class="btn-record-action btn-record-detail" onclick="viewRecordDetail(${record.id})" title="查看详情">
                            <i class="fas fa-eye"></i>
                            <span>详情</span>
                        </button>
                        ${record.hasRecording ? `
                            <button class="btn-record-action" onclick="playRecording(${record.id})" title="播放录音">
                                <i class="fas fa-play-circle"></i>
                                <span>播放</span>
                            </button>
                        ` : ''}
                        ${record.transcription ? `
                            <button class="btn-record-action" onclick="viewTranscription(${record.id})" title="查看录音转文字">
                                <i class="fas fa-file-alt"></i>
                                <span>转文字</span>
                            </button>
                        ` : ''}
                        ${!record.relatedPlanId ? `
                            <button class="btn-record-action" onclick="associateWithPlan(${record.id})" title="关联随访计划">
                                <i class="fas fa-link"></i>
                                <span>关联计划</span>
                            </button>
                        ` : ''}
                    </div>
                </div>
                `;
            }).join('');
            
            // 渲染分页控件
            renderPagination('completed', currentPage, totalPages, totalItems);
        }

        function getCallStatusText(status) {
            const statusMap = {
                'completed': '通话完成',
                'no_answer': '未接听',
                'busy': '占线',
                'failed': '呼叫失败'
            };
            return statusMap[status] || '未知状态';
        }

        function getAverageRating(rating) {
            if (!rating) return 0;
            const sum = rating.communication + rating.attitude + rating.cooperation;
            return (sum / 3).toFixed(1);
        }

        function updateCallStats() {
            if (!callRecordsData || !Array.isArray(callRecordsData)) {
                console.error('callRecordsData 未定义或不是数组');
                return;
            }
            
            const records = callRecordsData.filter(record => record.customerId === currentCustomerId);
            const totalCalls = records.length;
            const completedCalls = records.filter(r => r.status === 'completed').length;
            const totalDuration = records.reduce((sum, r) => sum + r.duration, 0);
            const successRate = totalCalls > 0 ? Math.round((completedCalls / totalCalls) * 100) : 0;

            // 更新统计数据
            const totalCallsEl = document.getElementById('total-calls');
            const totalDurationEl = document.getElementById('total-duration');
            const successRateEl = document.getElementById('success-rate');

            if (totalCallsEl) totalCallsEl.textContent = totalCalls;
            if (totalDurationEl) {
                const hours = Math.floor(totalDuration / 60);
                const minutes = totalDuration % 60;
                totalDurationEl.textContent = hours > 0 ? `${hours}h${minutes}m` : `${minutes}m`;
            }
            if (successRateEl) successRateEl.textContent = `${successRate}%`;
        }

        // viewCallDetails函数已删除

        function viewTranscription(callId) {
            const record = callRecordsData.find(r => r.id === callId);
            if (!record) return;

            showTranscriptionModal(record);
        }

        function createFollowupFromCall() {
            const latestCall = callRecordsData
                .filter(r => r.customerId === currentCustomerId && r.status === 'completed')
                .sort((a, b) => new Date(b.callTime) - new Date(a.callTime))[0];

            if (latestCall) {
                createFollowupFromCallRecord(latestCall.id);
            } else {
                showMessage('没有找到可用的通话记录', 'warning');
            }
        }

        function createFollowupFromCallRecord(callId) {
            const record = callRecordsData.find(r => r.id === callId);
            if (!record) return;

            // 标记通话记录已创建随访
            record.followupCreated = true;
            
            showMessage('正在基于通话记录创建随访...', 'info');
            
            setTimeout(() => {
                showMessage('随访记录创建成功', 'success');
                refreshCallRecords();
                
                // 切换到随访管理选项卡
                const followupTab = document.querySelector('a[href="#followup-plans-tab"]');
                if (followupTab) {
                    followupTab.click();
                }
            }, 1000);
        }

        // 关联随访计划功能
        function associateWithPlan(recordId) {
            const record = callRecordsData.find(r => r.id === recordId);
            if (!record) return;
            
            const availablePlans = followupPlansData.filter(plan => 
                plan.customerId === currentCustomerId && 
                plan.status === 'pending' && 
                !plan.executed
            );
            
            if (availablePlans.length === 0) {
                if (confirm('当前没有可关联的未执行随访计划，是否创建新的随访计划？')) {
                    createPlanFromRecord(recordId);
                }
                return;
            }
            
            showAssociatePlanModal(recordId, availablePlans);
        }

        // 从记录创建新计划
        function createPlanFromRecord(recordId) {
            const record = callRecordsData.find(r => r.id === recordId);
            if (!record) return;
            
            const newPlan = {
                id: Date.now(),
                customerId: currentCustomerId,
                title: `基于${getMethodName(record.method)}记录的随访计划`,
                description: `根据${record.callTime}的${getMethodName(record.method)}内容制定的随访计划`,
                scheduledDate: getNextWeekDate(),
                scheduledTime: '14:00',
                type: '随访跟进',
                method: record.method,
                status: 'pending',
                priority: 'medium',
                createdBy: '系统自动',
                createdTime: new Date().toLocaleString(),
                notes: `来源：${record.callTime}的${getMethodName(record.method)}记录`,
                executed: false,
                executedRecordId: null
            };
            
            followupPlansData.push(newPlan);
            
            // 关联记录到新计划
            record.relatedPlanId = newPlan.id;
            record.planExecuted = false;
            
            renderFollowupPlans();
            refreshCallRecords();
            updateFollowupOverview();
            
            showMessage('已创建新的随访计划并关联记录', 'success');
        }

        // getMethodName 和 getNextWeekDate 函数已在上面定义，此处移除重复定义

        function filterCallRecords() {
            showAdvancedFilterModal();
        }
        
        // 高级筛选功能
        function showAdvancedFilterModal() {
            const modalHtml = `
                <div class="modal fade" id="advancedFilterModal" tabindex="-1">
                    <div class="modal-dialog modal-lg">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-filter me-2"></i>高级筛选
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <form id="advancedFilterForm">
                                    <div class="row">
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">随访记录筛选</label>
                                            <div class="filter-group">
                                                <div class="form-check">
                                                    <input class="form-check-input" type="checkbox" name="hasFollowup" id="hasFollowup">
                                                    <label class="form-check-label" for="hasFollowup">有随访记录</label>
                                                </div>
                                                <div class="form-check">
                                                    <input class="form-check-input" type="checkbox" name="hasCompliance" id="hasCompliance">
                                                    <label class="form-check-label" for="hasCompliance">有依从性评分</label>
                                                </div>
                                                <div class="form-check">
                                                    <input class="form-check-input" type="checkbox" name="hasTranscription" id="hasTranscription">
                                                    <label class="form-check-label" for="hasTranscription">有通话记录</label>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">时间范围筛选</label>
                                            <div class="row">
                                                <div class="col-6">
                                                    <label class="form-label text-muted small">开始日期</label>
                                                    <input type="date" class="form-control form-control-sm" name="startDate">
                                                </div>
                                                <div class="col-6">
                                                    <label class="form-label text-muted small">结束日期</label>
                                                    <input type="date" class="form-control form-control-sm" name="endDate">
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="row">
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">随访方式</label>
                                            <select class="form-control" name="contactMethod" multiple>
                                                <option value="电话随访">电话随访</option>
                                                <option value="短信提醒">短信提醒</option>
                                                <option value="邮件通知">邮件通知</option>
                                                <option value="面访">面访</option>
                                                <option value="微信沟通">微信沟通</option>
                                            </select>
                                            <small class="text-muted">按住Ctrl可多选</small>
                                        </div>
                                        
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">通话时长范围（分钟）</label>
                                            <div class="row">
                                                <div class="col-6">
                                                    <input type="number" class="form-control" name="minDuration" placeholder="最短时长" min="0">
                                                </div>
                                                <div class="col-6">
                                                    <input type="number" class="form-control" name="maxDuration" placeholder="最长时长" min="0">
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="row">
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">依从性评分</label>
                                            <div class="filter-group">
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input" type="radio" name="complianceLevel" value="" id="complianceAll" checked>
                                                    <label class="form-check-label" for="complianceAll">全部</label>
                                                </div>
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input" type="radio" name="complianceLevel" value="high" id="complianceHigh">
                                                    <label class="form-check-label" for="complianceHigh">高（4-5分）</label>
                                                </div>
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input" type="radio" name="complianceLevel" value="medium" id="complianceMedium">
                                                    <label class="form-check-label" for="complianceMedium">中（2-3分）</label>
                                                </div>
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input" type="radio" name="complianceLevel" value="low" id="complianceLow">
                                                    <label class="form-check-label" for="complianceLow">低（1分）</label>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">操作员筛选</label>
                                            <select class="form-control" name="operator">
                                                <option value="">全部操作员</option>
                                                <option value="李医生">李医生</option>
                                                <option value="张护士">张护士</option>
                                                <option value="王健管师">王健管师</option>
                                                <option value="系统自动">系统自动</option>
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div class="row">
                                        <div class="col-12 mb-3">
                                            <label class="form-label">关键词搜索</label>
                                            <input type="text" class="form-control" name="keyword" placeholder="搜索随访内容、客户反馈、操作员备注...">
                                        </div>
                                    </div>
                                </form>
                                
                                <div class="filter-summary mt-3">
                                    <h6 class="text-muted">当前筛选条件：</h6>
                                    <div id="filterSummary" class="text-info">未设置任何筛选条件</div>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" onclick="resetAdvancedFilter()">重置</button>
                                <button type="button" class="btn btn-outline-primary" onclick="previewFilterResults()">预览结果</button>
                                <button type="button" class="btn btn-primary" onclick="applyAdvancedFilter()">应用筛选</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 移除已存在的模态框
            const existingModal = document.getElementById('advancedFilterModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const modal = new bootstrap.Modal(document.getElementById('advancedFilterModal'));
            modal.show();
            
            // 添加事件监听器
            addAdvancedFilterEventListeners();
        }
        
        // 添加筛选事件监听器
        function addAdvancedFilterEventListeners() {
            const form = document.getElementById('advancedFilterForm');
            if (!form) return;
            
            // 监听所有输入变化
            form.addEventListener('change', updateFilterSummary);
            form.addEventListener('input', updateFilterSummary);
            
            // 初始化日期选择器默认值
            const today = new Date();
            const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
            
            form.querySelector('input[name="startDate"]').value = monthAgo.toISOString().split('T')[0];
            form.querySelector('input[name="endDate"]').value = today.toISOString().split('T')[0];
            
            updateFilterSummary();
        }
        
        // 更新筛选条件摘要
        function updateFilterSummary() {
            const form = document.getElementById('advancedFilterForm');
            const summaryDiv = document.getElementById('filterSummary');
            if (!form || !summaryDiv) return;
            
            const formData = new FormData(form);
            const conditions = [];
            
            // 检查各种筛选条件
            if (formData.get('hasFollowup')) conditions.push('有随访记录');
            if (formData.get('hasCompliance')) conditions.push('有依从性评分');
            if (formData.get('hasTranscription')) conditions.push('有通话记录');
            
            const startDate = formData.get('startDate');
            const endDate = formData.get('endDate');
            if (startDate && endDate) {
                conditions.push(`时间范围：${startDate} 至 ${endDate}`);
            }
            
            const contactMethod = formData.getAll('contactMethod');
            if (contactMethod.length > 0) {
                conditions.push(`随访方式：${contactMethod.join('、')}`);
            }
            
            const minDuration = formData.get('minDuration');
            const maxDuration = formData.get('maxDuration');
            if (minDuration || maxDuration) {
                const durationRange = `${minDuration || '0'}-${maxDuration || '∞'}分钟`;
                conditions.push(`通话时长：${durationRange}`);
            }
            
            const complianceLevel = formData.get('complianceLevel');
            if (complianceLevel) {
                const levelMap = {
                    'high': '高（4-5分）',
                    'medium': '中（2-3分）',
                    'low': '低（1分）'
                };
                conditions.push(`依从性：${levelMap[complianceLevel]}`);
            }
            
            const operator = formData.get('operator');
            if (operator) {
                conditions.push(`操作员：${operator}`);
            }
            
            const keyword = formData.get('keyword');
            if (keyword) {
                conditions.push(`关键词：${keyword}`);
            }
            
            if (conditions.length === 0) {
                summaryDiv.textContent = '未设置任何筛选条件';
                summaryDiv.className = 'text-muted';
            } else {
                summaryDiv.textContent = conditions.join('；');
                summaryDiv.className = 'text-info';
            }
        }
        
        // 重置筛选条件
        function resetAdvancedFilter() {
            const form = document.getElementById('advancedFilterForm');
            if (form) {
                form.reset();
                // 重新设置默认日期
                const today = new Date();
                const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
                
                form.querySelector('input[name="startDate"]').value = monthAgo.toISOString().split('T')[0];
                form.querySelector('input[name="endDate"]').value = today.toISOString().split('T')[0];
                
                updateFilterSummary();
            }
        }
        
        // 预览筛选结果
        function previewFilterResults() {
            const filterConditions = getFilterConditions();
            const results = applyFilterToFollowupData(filterConditions);
            
            showMessage(`筛选结果预览：找到 ${results.length} 条符合条件的随访记录`, 'info');
            
            // 更新模态框中的结果预览
            const summaryDiv = document.getElementById('filterSummary');
            if (summaryDiv) {
                const originalText = summaryDiv.textContent;
                summaryDiv.innerHTML = `${originalText}<br><span class="badge bg-primary mt-1">预览结果：${results.length} 条记录</span>`;
            }
        }
        
        // 应用高级筛选
        function applyAdvancedFilter() {
            const filterConditions = getFilterConditions();
            const results = applyFilterToFollowupData(filterConditions);
            
            // 保存筛选条件到全局变量
            window.currentAdvancedFilter = filterConditions;
            window.filteredFollowupData = results;
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('advancedFilterModal'));
            modal.hide();
            
            // 应用筛选结果并更新显示
            refreshCallRecords(results);
            
            showMessage(`筛选完成：找到 ${results.length} 条符合条件的随访记录`, 'success');
            
            // 更新页面显示筛选状态
            updateFilterStatusDisplay(filterConditions, results.length);
        }
        
        // 获取筛选条件
        function getFilterConditions() {
            const form = document.getElementById('advancedFilterForm');
            if (!form) return {};
            
            const formData = new FormData(form);
            
            return {
                hasFollowup: formData.get('hasFollowup') === 'on',
                hasCompliance: formData.get('hasCompliance') === 'on',
                hasTranscription: formData.get('hasTranscription') === 'on',
                startDate: formData.get('startDate'),
                endDate: formData.get('endDate'),
                contactMethod: formData.getAll('contactMethod'),
                minDuration: parseInt(formData.get('minDuration')) || null,
                maxDuration: parseInt(formData.get('maxDuration')) || null,
                complianceLevel: formData.get('complianceLevel'),
                operator: formData.get('operator'),
                keyword: formData.get('keyword')
            };
        }
        
        // 应用筛选条件到随访数据
        function applyFilterToFollowupData(conditions) {
            // 获取当前客户的随访数据
            let data = callRecordsData || [];
            
            return data.filter(record => {
                // 检查是否有随访记录
                if (conditions.hasFollowup && !record.callTime) return false;
                
                // 检查是否有依从性评分
                if (conditions.hasCompliance && !record.complianceRating) return false;
                
                // 检查是否有通话记录
                if (conditions.hasTranscription && !record.transcription) return false;
                
                // 时间范围筛选
                if (conditions.startDate && conditions.endDate) {
                    const recordDate = new Date(record.callTime);
                    const startDate = new Date(conditions.startDate);
                    const endDate = new Date(conditions.endDate);
                    if (recordDate < startDate || recordDate > endDate) return false;
                }
                
                // 随访方式筛选
                if (conditions.contactMethod.length > 0) {
                    const hasMatchingMethod = conditions.contactMethod.some(method => 
                        record.method === method || record.content.includes(method)
                    );
                    if (!hasMatchingMethod) return false;
                }
                
                // 通话时长筛选
                if (conditions.minDuration !== null && record.duration < conditions.minDuration) return false;
                if (conditions.maxDuration !== null && record.duration > conditions.maxDuration) return false;
                
                // 依从性评分筛选
                if (conditions.complianceLevel) {
                    if (!record.complianceRating) return false;
                    const avgCompliance = (record.complianceRating.communication + 
                                         record.complianceRating.attitude + 
                                         record.complianceRating.cooperation) / 3;
                    
                    switch (conditions.complianceLevel) {
                        case 'high':
                            if (avgCompliance < 4) return false;
                            break;
                        case 'medium':
                            if (avgCompliance < 2 || avgCompliance >= 4) return false;
                            break;
                        case 'low':
                            if (avgCompliance >= 2) return false;
                            break;
                    }
                }
                
                // 操作员筛选
                if (conditions.operator && record.operatorName !== conditions.operator) return false;
                
                // 关键词搜索
                if (conditions.keyword) {
                    const keyword = conditions.keyword.toLowerCase();
                    const searchText = `${record.content} ${record.transcription} ${record.operatorName}`.toLowerCase();
                    if (!searchText.includes(keyword)) return false;
                }
                
                return true;
            });
        }
        
        // 更新筛选状态显示
        function updateFilterStatusDisplay(conditions, resultCount) {
            // 在随访记录区域显示筛选状态
            const recordsContainer = document.getElementById('followup-records-container');
            if (recordsContainer) {
                const statusHtml = `
                    <div class="alert alert-info alert-dismissible fade show" role="alert" id="filter-status-alert">
                        <i class="fas fa-filter me-2"></i>
                        当前应用了高级筛选条件，共找到 ${resultCount} 条随访记录
                        <button type="button" class="btn btn-sm btn-outline-primary ms-2" onclick="clearAdvancedFilter()">
                            清除筛选
                        </button>
                        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                    </div>
                `;
                
                // 移除已存在的状态显示
                const existingAlert = document.getElementById('filter-status-alert');
                if (existingAlert) {
                    existingAlert.remove();
                }
                
                recordsContainer.insertAdjacentHTML('afterbegin', statusHtml);
            }
        }
        
        // 清除高级筛选
        function clearAdvancedFilter() {
            window.currentAdvancedFilter = null;
            window.filteredFollowupData = null;
            
            // 刷新显示所有数据
            refreshCallRecords();
            
            // 移除筛选状态显示
            const statusAlert = document.getElementById('filter-status-alert');
            if (statusAlert) {
                statusAlert.remove();
            }
            
            showMessage('已清除高级筛选条件', 'info');
        }

        // 当前筛选状态
        let currentPlanFilter = 'all';

        function filterPlansByStatus(status) {
            currentPlanFilter = status;
            renderFollowupPlans();
            
            // 更新筛选按钮状态
            updateFilterButtonStates(status);
            
            const statusNames = {
                'pending': '待执行',
                'completed': '已完成', 
                'overdue': '已逾期',
                'all': '全部'
            };
            
            showMessage(`已筛选显示${statusNames[status]}计划`, 'info');
        }

        function updateFilterButtonStates(activeStatus) {
            // 重置所有概览卡片的样式
            const cards = ['pending-plans', 'completed-plans', 'overdue-plans'];
            cards.forEach(cardId => {
                const el = document.getElementById(cardId);
                if (el) {
                    const parent = el.closest('.overview-card') || el.closest('[class*="overview"]') || el.parentElement;
                    if (parent) {
                        parent.style.backgroundColor = '';
                        parent.style.border = '';
                        parent.style.transform = '';
                    }
                }
            });
            
            // 高亮选中的卡片
            if (activeStatus !== 'all') {
                const targetId = activeStatus + '-plans';
                const el = document.getElementById(targetId);
                if (el) {
                    const parent = el.closest('.overview-card') || el.closest('[class*="overview"]') || el.parentElement;
                    if (parent) {
                        parent.style.backgroundColor = '#e3f2fd';
                        parent.style.border = '2px solid #2196f3';
                        parent.style.transform = 'scale(1.02)';
                    }
                }
            }
        }

        function clearPlanFilter() {
            currentPlanFilter = 'all';
            renderFollowupPlans();
            updateFilterButtonStates('all');
            showMessage('已显示全部计划', 'info');
        }

        // =============== 待办任务管理功能 ===============
        
        // 获取当前客户的待办任务
        function getCurrentCustomerPendingTasks(customerId) {
            if (!sampleData || !sampleData.tasks) {
                console.log('sampleData.tasks 不存在:', sampleData);
                return [];
            }
            
            console.log('查找客户ID:', customerId, '的待办任务');
            console.log('所有任务:', sampleData.tasks);
            
            const pendingTasks = sampleData.tasks.filter(task => 
                task.customerId === customerId && 
                task.status === 'pending'
            );
            
            console.log('找到的待办任务:', pendingTasks);
            return pendingTasks;
        }

        // 当前显示的任务视图类型
        let currentTaskView = 'recent';

        // 调试函数：检查所有必要的DOM元素
        function debugDOMElements() {
            const elements = [
                'recent-nav-btn', 'future-nav-btn', 'completed-nav-btn',
                'recent-tasks-panel', 'future-tasks-panel', 'completed-records-panel',
                'recent-tasks-list', 'future-tasks-list', 'call-records-list',
                'recent-nav-count', 'future-nav-count', 'completed-nav-count'
            ];
            
            console.log('=== DOM元素检查 ===');
            elements.forEach(id => {
                const element = document.getElementById(id);
                console.log(`${id}: ${element ? '✓存在' : '✗缺失'}`);
            });
            console.log('==================');
        }

        // 渲染整合的任务和记录列表
        function renderIntegratedTasksAndRecords() {
            try {
                renderTasksByTimeCategory();
                renderCallRecords();
                updateNavigationCounts();
            } catch (error) {
                console.error('渲染整合任务和记录时出错:', error);
            }
        }

        // 按时间分类渲染任务
        function renderTasksByTimeCategory() {
            try {
                console.log('开始渲染分类任务...');
                const pendingTasks = getCurrentCustomerPendingTasks(currentCustomerId);
                console.log('获取到待办任务数量:', pendingTasks.length);
                
                // 按时间分类任务
                const today = new Date();
                const threeDaysLater = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);
                
                const recentTasks = [];
                const futureTasks = [];
                
                pendingTasks.forEach(task => {
                    try {
                        const taskDate = new Date(task.date);
                        if (taskDate <= threeDaysLater) {
                            recentTasks.push(task);
                        } else {
                            futureTasks.push(task);
                        }
                    } catch (err) {
                        console.error('处理任务日期时出错:', err, task);
                    }
                });
                
                console.log('分类结果 - 最近任务:', recentTasks.length, '未来任务:', futureTasks.length);
                
                // 渲染最近需随访任务
                const recentContainer = document.getElementById('recent-tasks-list');
                if (recentContainer) {
                    renderTaskGroup('recent-tasks-list', recentTasks, 'recent');
                } else {
                    console.error('找不到最近任务容器元素: recent-tasks-list');
                }
                
                // 渲染未来随访任务
                const futureContainer = document.getElementById('future-tasks-list');
                if (futureContainer) {
                    renderTaskGroup('future-tasks-list', futureTasks, 'future');
                } else {
                    console.error('找不到未来任务容器元素: future-tasks-list');
                }
    
                // 存储任务数量供导航使用
                const completedRecords = (typeof callRecordsData !== 'undefined' && callRecordsData) ? 
                    callRecordsData.filter(record => record.customerId === currentCustomerId) : [];
                
                window.taskCounts = {
                    recent: recentTasks.length,
                    future: futureTasks.length,
                    completed: completedRecords.length
                };
                
                console.log('任务分类渲染完成');
            } catch (error) {
                console.error('按时间分类渲染任务时出错:', error);
            }
        }

        // 更新导航按钮数量显示
        function updateNavigationCounts() {
            try {
                if (window.taskCounts) {
                    const recentCount = document.getElementById('recent-nav-count');
                    const futureCount = document.getElementById('future-nav-count');
                    const completedCount = document.getElementById('completed-nav-count');
                    
                    if (recentCount) recentCount.textContent = window.taskCounts.recent || 0;
                    if (futureCount) futureCount.textContent = window.taskCounts.future || 0;
                    if (completedCount) completedCount.textContent = window.taskCounts.completed || 0;
                    
                    console.log('导航计数更新:', window.taskCounts);
                }
            } catch (error) {
                console.error('更新导航计数时出错:', error);
            }
        }

        // 切换任务视图（全局函数）
        window.switchTaskView = function(viewType) {
            try {
                console.log('切换任务视图到:', viewType);
                currentTaskView = viewType;
                
                // 更新导航按钮状态
                document.querySelectorAll('.task-nav-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                
                const navBtn = document.getElementById(`${viewType}-nav-btn`);
                if (navBtn) {
                    navBtn.classList.add('active');
                } else {
                    console.warn(`导航按钮 ${viewType}-nav-btn 未找到`);
                }
                
                // 更新内容面板显示
                document.querySelectorAll('.task-content-panel').forEach(panel => {
                    panel.classList.remove('active');
                });
                
                let targetPanel = null;
                if (viewType === 'recent') {
                    targetPanel = document.getElementById('recent-tasks-panel');
                } else if (viewType === 'future') {
                    targetPanel = document.getElementById('future-tasks-panel');
                } else if (viewType === 'completed') {
                    targetPanel = document.getElementById('completed-records-panel');
                }
                
                if (targetPanel) {
                    targetPanel.classList.add('active');
                    console.log(`已激活面板: ${targetPanel.id}`);
                } else {
                    console.warn(`目标面板未找到: ${viewType}`);
                }
            } catch (error) {
                console.error('切换任务视图时出错:', error);
            }
        };

        // 分页配置
        const paginationConfig = {
            recent: { currentPage: 1, pageSize: 5 },
            future: { currentPage: 1, pageSize: 5 },
            completed: { currentPage: 1, pageSize: 5 }
        };

        // 渲染任务组（带分页功能）
        function renderTaskGroup(containerId, tasks, type) {
            try {
                console.log(`开始渲染${type}任务组...`);
                const container = document.getElementById(containerId);
                
                if (!container) {
                    console.error(`找不到容器元素: ${containerId}`);
                    return;
                }
                
                if (!tasks || tasks.length === 0) {
                    console.log(`${type}任务为空，显示空状态`);
                    const emptyMessage = {
                        'recent': {
                            icon: 'fas fa-clock',
                            title: '暂无最近随访任务',
                            desc: '当前没有需要紧急处理的随访任务'
                        },
                        'future': {
                            icon: 'fas fa-calendar-plus',
                            title: '暂无未来随访任务',
                            desc: '当前没有计划中的未来随访任务'
                        }
                    };
                    
                    const msg = emptyMessage[type] || {
                        icon: 'fas fa-info-circle',
                        title: '暂无数据',
                        desc: '没有可显示的内容'
                    };
                    
                    container.innerHTML = `
                        <div class="empty-tasks-state">
                            <i class="${msg.icon}"></i>
                            <p>${msg.title}</p>
                            <small>${msg.desc}</small>
                        </div>
                    `;
                    
                    // 隐藏分页控件
                    const paginationContainer = document.getElementById(`${type}-tasks-pagination`);
                    if (paginationContainer) {
                        paginationContainer.style.display = 'none';
                    }
                    return;
                }
                
                console.log(`渲染${tasks.length}个${type}任务`);
                
                // 获取分页配置
                const config = paginationConfig[type] || { currentPage: 1, pageSize: 5 };
                const { currentPage, pageSize } = config;
                
                // 计算分页
                const totalItems = tasks.length;
                const totalPages = Math.ceil(totalItems / pageSize);
                const startIndex = (currentPage - 1) * pageSize;
                const endIndex = startIndex + pageSize;
                const currentPageTasks = tasks.slice(startIndex, endIndex);
                
                try {
                    const html = currentPageTasks.map(task => renderTaskAsRecord(task, type)).join('');
                    container.innerHTML = html;
                    console.log(`${type}任务组渲染完成`);
                    
                    // 渲染分页控件
                    renderPagination(type, currentPage, totalPages, totalItems);
                    
                } catch (error) {
                    console.error(`渲染${type}任务组HTML时出错:`, error);
                    container.innerHTML = `
                        <div class="empty-tasks-state">
                            <i class="fas fa-exclamation-triangle text-danger"></i>
                            <p>渲染任务时出错</p>
                            <small>请查看控制台获取详细信息</small>
                        </div>
                    `;
                }
            } catch (error) {
                console.error(`渲染${type}任务组时出错:`, error);
            }
        }
        
        // 渲染分页控件
        function renderPagination(type, currentPage, totalPages, totalItems) {
            // 根据类型确定正确的分页容器ID
            let containerId;
            if (type === 'completed') {
                containerId = 'completed-records-pagination';
            } else {
                containerId = `${type}-tasks-pagination`;
            }
            
            const paginationContainer = document.getElementById(containerId);
            if (!paginationContainer) {
                console.log(`分页容器不存在: ${containerId}`);
                return;
            }
            
            // 如果只有一页或没有数据，隐藏分页控件
            if (totalPages <= 1) {
                console.log(`隐藏分页控件: ${type}, totalPages: ${totalPages}`);
                paginationContainer.style.display = 'none';
                return;
            }
            
            console.log(`显示分页控件: ${type}, totalPages: ${totalPages}, currentPage: ${currentPage}`);
            
            paginationContainer.style.display = 'flex';
            
            const startItem = (currentPage - 1) * paginationConfig[type].pageSize + 1;
            const endItem = Math.min(currentPage * paginationConfig[type].pageSize, totalItems);
            
            let paginationHtml = `
                <div class="pagination-info">
                    <span class="pagination-text">显示 ${startItem}-${endItem} 项，共 ${totalItems} 项</span>
                </div>
                <div class="pagination-controls">
            `;
            
            // 上一页按钮
            if (currentPage > 1) {
                paginationHtml += `
                    <button class="pagination-btn" onclick="changePage('${type}', ${currentPage - 1})">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                `;
            } else {
                paginationHtml += `
                    <button class="pagination-btn" disabled>
                        <i class="fas fa-chevron-left"></i>
                    </button>
                `;
            }
            
            // 页码按钮
            const maxVisiblePages = 5;
            let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
            let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
            
            if (endPage - startPage + 1 < maxVisiblePages) {
                startPage = Math.max(1, endPage - maxVisiblePages + 1);
            }
            
            if (startPage > 1) {
                paginationHtml += `
                    <button class="pagination-btn" onclick="changePage('${type}', 1)">1</button>
                `;
                if (startPage > 2) {
                    paginationHtml += `<span class="pagination-ellipsis">...</span>`;
                }
            }
            
            for (let i = startPage; i <= endPage; i++) {
                const isActive = i === currentPage;
                paginationHtml += `
                    <button class="pagination-btn ${isActive ? 'active' : ''}" 
                            onclick="changePage('${type}', ${i})">
                        ${i}
                    </button>
                `;
            }
            
            if (endPage < totalPages) {
                if (endPage < totalPages - 1) {
                    paginationHtml += `<span class="pagination-ellipsis">...</span>`;
                }
                paginationHtml += `
                    <button class="pagination-btn" onclick="changePage('${type}', ${totalPages})">${totalPages}</button>
                `;
            }
            
            // 下一页按钮
            if (currentPage < totalPages) {
                paginationHtml += `
                    <button class="pagination-btn" onclick="changePage('${type}', ${currentPage + 1})">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                `;
            } else {
                paginationHtml += `
                    <button class="pagination-btn" disabled>
                        <i class="fas fa-chevron-right"></i>
                    </button>
                `;
            }
            
            paginationHtml += `
                </div>
            `;
            
            paginationContainer.innerHTML = paginationHtml;
        }
        
        // 切换页码
        window.changePage = function(type, page) {
            if (paginationConfig[type]) {
                paginationConfig[type].currentPage = page;
                
                // 重新渲染对应的任务组
                if (type === 'recent' || type === 'future') {
                    renderTasksByTimeCategory();
                } else if (type === 'completed') {
                    refreshCallRecords();
                }
            }
        }

        // 将任务渲染为记录样式
        function renderTaskAsRecord(task, type) {
            try {
                if (!task) {
                    console.error('任务对象为空');
                    return '';
                }
                
                if (!task.id) {
                    console.error('任务缺少ID:', task);
                    task.id = 'task-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
                }
                
                // 安全获取任务类型配置
                const typeConfig = (task.type && taskTypeConfig && taskTypeConfig[task.type]) ? 
                    taskTypeConfig[task.type] : { icon: 'fas fa-tasks', color: '#6c757d' };
                
                // 安全处理日期
                let taskDate;
                try {
                    taskDate = task.date ? new Date(task.date + ' ' + (task.dueTime || '09:00')) : new Date();
                } catch (e) {
                    console.error('解析任务日期出错:', e);
                    taskDate = new Date();
                }
                
                const now = new Date();
                const isOverdue = taskDate < now;
                const isToday = taskDate.toDateString() === now.toDateString();
                
                // 计算时间差
                const timeDiff = Math.abs(taskDate - now);
                const diffDays = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
                const diffHours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const diffMinutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
                
                let taskClass = 'task-record-item';
                if (type === 'future') {
                    taskClass += ' future-task';
                }
                if (isOverdue) {
                    taskClass += ' overdue-task';
                }
                
                let statusText = '待随访';
                let statusClass = 'status-pending';
                let timeStatusText = '';
                
                if (isOverdue) {
                    statusText = '已逾期';
                    statusClass = 'status-urgent';
                    
                    if (diffDays > 0) {
                        timeStatusText = `逾期 ${diffDays}天${diffHours > 0 ? diffHours + '小时' : ''}`;
                    } else if (diffHours > 0) {
                        timeStatusText = `逾期 ${diffHours}小时${diffMinutes > 0 ? diffMinutes + '分钟' : ''}`;
                    } else {
                        timeStatusText = `逾期 ${diffMinutes}分钟`;
                    }
                } else if (isToday) {
                    statusText = '今日任务';
                    statusClass = 'status-urgent';
                    
                    if (diffHours > 0) {
                        timeStatusText = `${diffHours}小时${diffMinutes > 0 ? diffMinutes + '分钟' : ''}后执行`;
                    } else {
                        timeStatusText = `${diffMinutes}分钟后执行`;
                    }
                } else {
                    if (diffDays > 0) {
                        timeStatusText = `还有 ${diffDays}天${diffHours > 0 ? diffHours + '小时' : ''}`;
                    } else if (diffHours > 0) {
                        timeStatusText = `还有 ${diffHours}小时${diffMinutes > 0 ? diffMinutes + '分钟' : ''}`;
                    } else {
                        timeStatusText = `还有 ${diffMinutes}分钟`;
                    }
                }
                
                // 安全获取任务描述
                const taskDescription = (task.taskDetails && task.taskDetails.description) ? 
                    task.taskDetails.description : '请联系客户进行随访';
                
                // 安全获取优先级
                const priorityText = task.priority === 'high' ? '高优先级' : 
                                    task.priority === 'medium' ? '中优先级' : '低优先级';
                
                return `
                    <div class="${taskClass}" data-task-id="${task.id}">
                        <div class="record-header">
                            <div class="record-info">
                                <div class="record-title">
                                    <i class="${typeConfig.icon || 'fas fa-tasks'}" style="color: ${typeConfig.color || '#6c757d'}"></i>
                                    ${task.type || '未分类任务'}
                                </div>
                                <div class="record-meta">
                                    <span><i class="fas fa-clock me-1"></i>${task.date || '未设置日期'} ${task.dueTime || ''}</span>
                                    <span class="time-status-text ${isOverdue ? 'text-danger' : (isToday ? 'text-warning' : 'text-success')}">
                                        <i class="fas fa-hourglass-${isOverdue ? 'end' : 'half'} me-1"></i>${timeStatusText}
                                    </span>
                                    <span><i class="fas fa-user me-1"></i>${task.assignee || '未分配'}</span>
                                    ${task.priority ? `<span><i class="fas fa-flag me-1"></i>${priorityText}</span>` : ''}
                                </div>
                            </div>
                            <div class="task-status ${statusClass}">
                                ${statusText}
                            </div>
                        </div>
                        <div class="record-content">
                            <p class="mb-2">${taskDescription}</p>
                        </div>
                        <div class="record-actions">
                            <button class="btn btn-primary btn-sm" onclick="window.executeTaskInPlace('${task.id}')">
                                <i class="fas fa-play me-1"></i>执行任务
                            </button>
                            <button class="btn btn-outline-secondary btn-sm" onclick="window.viewTaskDetails('${task.id}')">
                                <i class="fas fa-eye me-1"></i>查看详情
                            </button>
                        </div>
                    </div>
                `;
            } catch (error) {
                console.error('渲染任务记录时出错:', error, task);
                return `
                    <div class="task-record-item error-task">
                        <div class="record-header">
                            <div class="record-info">
                                <div class="record-title">
                                    <i class="fas fa-exclamation-triangle text-danger"></i>
                                    任务渲染错误
                                </div>
                            </div>
                        </div>
                        <div class="record-content">
                            <p class="mb-2 text-danger">此任务数据格式有误，无法正确显示</p>
                        </div>
                    </div>
                `;
            }
        }

        // 保留原有的待办任务列表渲染（兼容旧代码）
        function renderPendingTasks() {
            const container = document.getElementById('pending-tasks-list');
            const countBadge = document.getElementById('pending-task-count');
            
            if (!container) {
                // 如果旧容器不存在，跳过旧的渲染逻辑
                console.log('旧的pending-tasks-list容器不存在，使用新的整合渲染');
                return;
            }
            
            const pendingTasks = getCurrentCustomerPendingTasks(currentCustomerId);
            if (countBadge) {
                countBadge.textContent = pendingTasks.length;
            }
            
            if (pendingTasks.length === 0) {
                container.innerHTML = `
                    <div class="empty-task-state">
                        <i class="fas fa-check-circle text-success fa-2x mb-2"></i>
                        <p class="text-muted">暂无待办随访任务</p>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = pendingTasks.map(task => {
                const typeConfig = taskTypeConfig[task.type] || {};
                const priorityText = task.priority === 'high' ? '高优先级' : 
                                   task.priority === 'medium' ? '中优先级' : '低优先级';
                
                // 计算时间状态
                let taskDate;
                try {
                    taskDate = task.date ? new Date(task.date + ' ' + (task.dueTime || '09:00')) : new Date();
                } catch (e) {
                    taskDate = new Date();
                }
                
                const now = new Date();
                const isOverdue = taskDate < now;
                const isToday = taskDate.toDateString() === now.toDateString();
                
                const timeDiff = Math.abs(taskDate - now);
                const diffDays = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
                const diffHours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const diffMinutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
                
                let timeStatusText = '';
                let timeStatusClass = '';
                
                if (isOverdue) {
                    timeStatusClass = 'text-danger fw-bold';
                    if (diffDays > 0) {
                        timeStatusText = `已逾期 ${diffDays}天${diffHours > 0 ? diffHours + '小时' : ''}`;
                    } else if (diffHours > 0) {
                        timeStatusText = `已逾期 ${diffHours}小时${diffMinutes > 0 ? diffMinutes + '分钟' : ''}`;
                    } else {
                        timeStatusText = `已逾期 ${diffMinutes}分钟`;
                    }
                } else if (isToday) {
                    timeStatusClass = 'text-warning fw-bold';
                    if (diffHours > 0) {
                        timeStatusText = `${diffHours}小时${diffMinutes > 0 ? diffMinutes + '分钟' : ''}后执行`;
                    } else {
                        timeStatusText = `${diffMinutes}分钟后执行`;
                    }
                } else {
                    timeStatusClass = 'text-success';
                    if (diffDays > 0) {
                        timeStatusText = `还有 ${diffDays}天${diffHours > 0 ? diffHours + '小时' : ''}`;
                    } else if (diffHours > 0) {
                        timeStatusText = `还有 ${diffHours}小时${diffMinutes > 0 ? diffMinutes + '分钟' : ''}`;
                    } else {
                        timeStatusText = `还有 ${diffMinutes}分钟`;
                    }
                }
                
                return `
                    <div class="pending-task-item" data-task-id="${task.id}">
                        <div class="task-header">
                            <div class="task-type">
                                <i class="${typeConfig.icon || 'fas fa-tasks'}" style="color: ${typeConfig.color || '#6c757d'}"></i>
                                <span class="task-type-text">${task.type}</span>
                            </div>
                            <div class="task-priority priority-${task.priority || 'medium'}">
                                ${priorityText}
                            </div>
                        </div>
                        <div class="task-details">
                            <div class="task-info">
                                <span class="task-date">计划时间：${task.date} ${task.dueTime || ''}</span>
                                <span class="task-time-status ${timeStatusClass}">
                                    <i class="fas fa-hourglass-${isOverdue ? 'end' : 'half'} me-1"></i>${timeStatusText}
                                </span>
                                <span class="task-assignee">负责人：${task.assignee}</span>
                            </div>
                            <div class="task-content">
                                <p class="task-description">${task.taskDetails?.description || '请联系客户进行随访'}</p>
                            </div>
                        </div>
                        <div class="task-actions">
                            <button class="btn btn-primary btn-sm" onclick="executeTask('${task.id}')">
                                <i class="fas fa-play me-1"></i>执行任务
                            </button>
                            <button class="btn btn-outline-secondary btn-sm" onclick="viewTaskDetails('${task.id}')">
                                <i class="fas fa-eye me-1"></i>查看详情
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // 在当前页面内执行任务（新方式）
        window.executeTaskInPlace = function(taskId) {
            const task = sampleData.tasks.find(t => t.id === taskId);
            if (!task) {
                showMessage('任务不存在', 'error');
                return;
            }
            
            // 显示随访方式选择模态框
            showFollowupMethodSelection(task);
        }

        // 显示随访方式选择模态框
        function showFollowupMethodSelection(task) {
            const modalHtml = `
                <div class="modal fade" id="followupMethodModal" tabindex="-1">
                    <div class="modal-dialog">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-play-circle me-2"></i>
                                    执行随访任务
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <div class="task-info-summary mb-3">
                                    <h6><i class="fas fa-tasks me-2"></i>${task.type}</h6>
                                    <p class="text-muted mb-1">${task.taskDetails?.description || '请联系客户进行随访'}</p>
                                    <small class="text-info">
                                        <i class="fas fa-clock me-1"></i>计划时间：${task.date} ${task.dueTime || ''}
                                    </small>
                                </div>
                                
                                <div class="method-selection">
                                    <h6 class="mb-3">请选择随访方式：</h6>
                                    <div class="method-options">
                                        <div class="method-option" onclick="executeTaskWithMethod('${task.id}', 'phone')">
                                            <div class="method-icon">
                                                <i class="fas fa-phone text-success"></i>
                                            </div>
                                            <div class="method-info">
                                                <div class="method-name">电话随访</div>
                                                <div class="method-desc">通过电话进行随访</div>
                                            </div>
                                            <i class="fas fa-chevron-right"></i>
                                        </div>
                                        
                                        <div class="method-option" onclick="executeTaskWithMethod('${task.id}', 'video')">
                                            <div class="method-icon">
                                                <i class="fas fa-video text-primary"></i>
                                            </div>
                                            <div class="method-info">
                                                <div class="method-name">视频随访</div>
                                                <div class="method-desc">通过视频通话进行随访</div>
                                            </div>
                                            <i class="fas fa-chevron-right"></i>
                                        </div>
                                        
                                        <div class="method-option" onclick="executeTaskWithMethod('${task.id}', 'message')">
                                            <div class="method-icon">
                                                <i class="fas fa-comment text-info"></i>
                                            </div>
                                            <div class="method-info">
                                                <div class="method-name">短信随访</div>
                                                <div class="method-desc">通过短信进行随访</div>
                                            </div>
                                            <i class="fas fa-chevron-right"></i>
                                        </div>
                                        
                                        <div class="method-option" onclick="executeTaskWithMethod('${task.id}', 'visit')">
                                            <div class="method-icon">
                                                <i class="fas fa-user-md text-warning"></i>
                                            </div>
                                            <div class="method-info">
                                                <div class="method-name">面访随访</div>
                                                <div class="method-desc">面对面进行随访</div>
                                            </div>
                                            <i class="fas fa-chevron-right"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 移除旧模态框
            const oldModal = document.getElementById('followupMethodModal');
            if (oldModal) {
                oldModal.remove();
            }
            
            // 添加新模态框
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            
            // 显示模态框
            const modal = new bootstrap.Modal(document.getElementById('followupMethodModal'));
            modal.show();
        }

        // 使用指定方式执行任务
        function executeTaskWithMethod(taskId, method) {
            const task = sampleData.tasks.find(t => t.id === taskId);
            if (!task) {
                showMessage('任务不存在', 'error');
                return;
            }

            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('followupMethodModal'));
            if (modal) {
                modal.hide();
            }

            // 标记任务为执行中
            task.status = 'in_progress';
            task.startExecutionTime = new Date().toLocaleString();
            task.selectedMethod = method;

            // 显示执行提示
            const methodNames = {
                'phone': '电话随访',
                'video': '视频随访', 
                'message': '短信随访',
                'visit': '面访随访'
            };
            
            showMessage(`正在执行${methodNames[method]}：${task.type}`, 'info');

            // 根据选择的方式执行不同逻辑
            switch(method) {
                case 'phone':
                    executePhoneFollowup(task);
                    break;
                case 'video':
                    executeVideoFollowup(task);
                    break;
                case 'message':
                    executeMessageFollowup(task);
                    break;
                case 'visit':
                    executeVisitFollowup(task);
                    break;
            }

            // 更新任务显示
            renderIntegratedTasksAndRecords();
        }

        // 执行电话随访
        function executePhoneFollowup(task) {
            showMessage('正在拨打电话...', 'info');
            
            setTimeout(() => {
                const duration = Math.floor(Math.random() * 15) + 5; // 5-20分钟
                const newRecord = {
                    id: Date.now(),
                    customerId: currentCustomerId,
                    callTime: new Date().toLocaleString(),
                    duration: duration,
                    callType: 'followup',
                    method: 'phone',
                    status: 'completed',
                    content: `执行任务：${task.type}\n${task.taskDetails?.description || '随访内容'}，客户理解并配合。`,
                    transcription: '通话记录：详细说明了相关事项，客户表示理解。',
                    complianceRating: {
                        communication: Math.floor(Math.random() * 2) + 4, // 4-5
                        attitude: Math.floor(Math.random() * 2) + 4,
                        cooperation: Math.floor(Math.random() * 2) + 4
                    },
                    operatorName: '当前操作员',
                    followupCreated: true,
                    relatedTaskId: task.id
                };
                
                callRecordsData.push(newRecord);
                
                // 标记任务为已完成
                task.status = 'completed';
                task.completedTime = new Date().toLocaleString();
                task.executedRecordId = newRecord.id;
                
                renderIntegratedTasksAndRecords();
                
                showMessage('电话随访完成，记录已保存', 'success');
            }, 2000);
        }

        // 执行短信随访
        function executeMessageFollowup(task) {
            showMessage('正在发送短信...', 'info');
            
            setTimeout(() => {
                const newRecord = {
                    id: Date.now(),
                    customerId: currentCustomerId,
                    callTime: new Date().toLocaleString(),
                    duration: 0,
                    callType: 'message',
                    method: 'message',
                    status: 'completed',
                    content: `执行任务：${task.type}\n发送短信内容：${task.taskDetails?.description || '健康随访提醒短信已发送'}`,
                    transcription: '短信已成功发送，客户已读。',
                    operatorName: '当前操作员',
                    followupCreated: true,
                    relatedTaskId: task.id
                };
                
                callRecordsData.push(newRecord);
                
                task.status = 'completed';
                task.completedTime = new Date().toLocaleString();
                task.executedRecordId = newRecord.id;
                
                renderIntegratedTasksAndRecords();
                
                showMessage('短信随访完成，记录已保存', 'success');
            }, 1000);
        }

        // 执行待办任务（保留原有方式）
        function executeTask(taskId) {
            const task = sampleData.tasks.find(t => t.id === taskId);
            if (!task) {
                showMessage('任务不存在', 'error');
                return;
            }
            
            // 标记任务为执行中
            task.status = 'in_progress';
            task.startExecutionTime = new Date().toLocaleString();
            
            // 切换到联系客户选项卡
            const contactTab = document.querySelector('a[href="#contact-tab"]');
            if (contactTab) {
                contactTab.click();
            }
            
            // 显示执行任务提示
            showMessage(`开始执行任务：${task.type}`, 'info');
            
            // 更新待办任务显示
            renderPendingTasks();
            
            // 保存当前执行的任务
            window.currentExecutingTask = task;
            
            // 显示任务执行引导
            showTaskExecutionGuide(task);
        }

        // 随访记录视图切换功能
        function switchToRecordsListView() {
            const listView = document.getElementById('followup-records-list-view');
            const calendarView = document.getElementById('followup-records-calendar-view');
            const listBtn = document.getElementById('records-list-view-btn');
            const calendarBtn = document.getElementById('records-calendar-view-btn');
            
            if (listView && calendarView && listBtn && calendarBtn) {
                listView.style.display = 'block';
                calendarView.style.display = 'none';
                listBtn.classList.add('active');
                calendarBtn.classList.remove('active');
                
                // 重新渲染列表视图
                renderIntegratedTasksAndRecords();
            }
        }

        // 删除了旧的switchToRecordsCalendarView函数，使用新的FullCalendar版本

        // 日历月份切换
        function changeRecordsCalendarMonth(delta) {
            if (calendar) {
                const currentDate = calendar.getDate();
                const newDate = new Date(currentDate);
                newDate.setMonth(newDate.getMonth() + delta);
                calendar.gotoDate(newDate);
            }
        }

        // 注：原有的renderRecordsCalendar和generateRecordsCalendarHTML函数已被FullCalendar替代

        // 显示日期详情模态框
        function showDayRecordsModal(dateStr, tasks, records) {
            // 实现显示某一天的任务和记录详情
            console.log('显示日期详情:', dateStr, tasks, records);
        }

        // 显示任务执行引导
        function showTaskExecutionGuide(task) {
            const guideHtml = `
                <div class="task-execution-guide">
                    <div class="guide-header">
                        <span>
                            <i class="fas fa-play-circle text-success me-2"></i>
                            正在执行：${task.type}
                        </span>
                        <button class="btn-close-guide" onclick="closeTaskGuide()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="guide-content">
                        <p>请选择联系方式开始执行任务：</p>
                        <div class="execution-options">
                            <button class="btn btn-primary me-2" onclick="startOutboundCallForTask()">
                                <i class="fas fa-phone me-1"></i>发起外呼
                            </button>
                            <button class="btn btn-outline-primary" onclick="generatePhoneQRForTask()">
                                <i class="fas fa-qrcode me-1"></i>扫码拨打
                            </button>
                        </div>
                    </div>
                </div>
            `;
            
            // 在联系客户选项卡顶部显示执行引导
            const contactTabContent = document.getElementById('contact-tab');
            const existingGuide = contactTabContent.querySelector('.task-execution-guide');
            if (existingGuide) {
                existingGuide.remove();
            }
            contactTabContent.insertAdjacentHTML('afterbegin', guideHtml);
        }

        // 关闭任务执行引导
        function closeTaskGuide() {
            const guide = document.querySelector('.task-execution-guide');
            if (guide) {
                guide.remove();
            }
            
            // 如果有正在执行的任务，恢复其状态为待处理
            if (window.currentExecutingTask) {
                window.currentExecutingTask.status = 'pending';
                delete window.currentExecutingTask.startExecutionTime;
                window.currentExecutingTask = null;
                renderPendingTasks();
                showMessage('已取消任务执行', 'info');
            }
        }

        // 为任务执行启动外呼
        function startOutboundCallForTask() {
            if (!window.currentExecutingTask) {
                showMessage('没有正在执行的任务', 'error');
                return;
            }
            startOutboundCall();
        }

        // 为任务执行生成二维码
        function generatePhoneQRForTask() {
            if (!window.currentExecutingTask) {
                showMessage('没有正在执行的任务', 'error');
                return;
            }
            generatePhoneQR();
        }

        // 查看任务详情
        window.viewTaskDetails = function(taskId) {
            const task = sampleData.tasks.find(t => t.id === taskId);
            if (!task) {
                showMessage('任务不存在', 'error');
                return;
            }
            
            showTaskDetailsModal(task);
        }

        // 显示任务完成处理模态框
        function showTaskCompletionModal(callRecord, task) {
            const modalHtml = `
                <div class="modal fade" id="taskCompletionModal" tabindex="-1" data-bs-backdrop="static" data-bs-keyboard="false">
                    <div class="modal-dialog modal-xl">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-tasks me-2"></i>任务执行完成 - ${task.type}
                                </h5>
                            </div>
                            <div class="modal-body">
                                <div class="row">
                                    <!-- 左侧：录音播放和转文字 -->
                                    <div class="col-md-7">
                                        <div class="recording-section">
                                            <h6><i class="fas fa-volume-up me-2"></i>通话录音</h6>
                                            ${renderSimpleRecordingPlayer(callRecord)}
                                        </div>
                                        <div class="transcription-section mt-3">
                                            <h6><i class="fas fa-file-alt me-2"></i>录音转文字</h6>
                                            ${renderSimpleTranscription(callRecord)}
                                        </div>
                                    </div>
                                    
                                    <!-- 右侧：任务完成选项 -->
                                    <div class="col-md-5">
                                        <div class="task-completion-options">
                                            <h6><i class="fas fa-clipboard-check me-2"></i>任务处理</h6>
                                            <div class="completion-choice">
                                                <div class="choice-option">
                                                    <button class="btn btn-success btn-lg w-100 mb-3" onclick="completeTask('${task.id}')">
                                                        <i class="fas fa-check-circle me-2"></i>
                                                        <div>
                                                            <div class="fw-bold">完成任务</div>
                                                            <small>本次随访已处理完成</small>
                                                        </div>
                                                    </button>
                                                </div>
                                                
                                                <div class="choice-divider">
                                                    <span>或者</span>
                                                </div>
                                                
                                                <div class="choice-option">
                                                    <button class="btn btn-warning btn-lg w-100" onclick="scheduleNextContactForTask('${task.id}')">
                                                        <i class="fas fa-calendar-plus me-2"></i>
                                                        <div>
                                                            <div class="fw-bold">预约下次沟通</div>
                                                            <small>需要安排后续联系</small>
                                                        </div>
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            <div class="task-info mt-4">
                                                <div class="info-item">
                                                    <span class="label">任务类型：</span>
                                                    <span class="value">${task.type}</span>
                                                </div>
                                                <div class="info-item">
                                                    <span class="label">通话时长：</span>
                                                    <span class="value">${callRecord.duration}分钟</span>
                                                </div>
                                                <div class="info-item">
                                                    <span class="label">联系时间：</span>
                                                    <span class="value">${callRecord.callTime}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 显示模态框
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const modal = new bootstrap.Modal(document.getElementById('taskCompletionModal'));
            modal.show();
        }

        // 渲染简单录音播放器
        function renderSimpleRecordingPlayer(callRecord) {
            if (!callRecord.hasRecording) {
                return '<p class="text-muted">无录音文件</p>';
            }
            
            return `
                <div class="recording-player">
                    <div class="recording-info">
                        <span class="recording-duration">时长：${callRecord.duration}:00</span>
                        <span class="recording-quality">质量：优秀</span>
                    </div>
                    <div class="audio-controls">
                        <button class="btn btn-primary btn-sm" onclick="playRecording('${callRecord.recordingId}')">
                            <i class="fas fa-play me-1"></i>播放录音
                        </button>
                        <button class="btn btn-outline-secondary btn-sm" onclick="downloadRecording('${callRecord.recordingId}')">
                            <i class="fas fa-download me-1"></i>下载
                        </button>
                    </div>
                </div>
            `;
        }

        // 渲染简单转文字内容
        function renderSimpleTranscription(callRecord) {
            if (!callRecord.transcription) {
                return '<p class="text-muted">暂无转文字内容</p>';
            }
            
            return `
                <div class="transcription-preview">
                    <div class="transcription-content" style="max-height: 200px; overflow-y: auto; background: #f8f9fa; padding: 15px; border-radius: 5px;">
                        ${callRecord.transcription.replace(/\n/g, '<br>')}
                    </div>
                    <div class="transcription-actions mt-2">
                        <button class="btn btn-outline-primary btn-sm" onclick="viewFullTranscription('${callRecord.id}')">
                            <i class="fas fa-expand me-1"></i>查看完整内容
                        </button>
                        <button class="btn btn-outline-secondary btn-sm" onclick="exportTranscription('${callRecord.id}')">
                            <i class="fas fa-file-export me-1"></i>导出文字
                        </button>
                    </div>
                </div>
            `;
        }

        // 完成任务
        function completeTask(taskId) {
            const task = sampleData.tasks.find(t => t.id === taskId);
            if (!task) {
                showMessage('任务不存在', 'error');
                return;
            }
            
            // 更新任务状态
            task.status = 'completed';
            task.completedTime = new Date().toLocaleString();
            if (!task.executionRecord) {
                task.executionRecord = {};
            }
            task.executionRecord.endTime = new Date().toLocaleString();
            task.executionRecord.result = 'completed';
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('taskCompletionModal'));
            if (modal) {
                modal.hide();
                // 移除模态框DOM
                setTimeout(() => {
                    const modalElement = document.getElementById('taskCompletionModal');
                    if (modalElement) {
                        modalElement.remove();
                    }
                }, 300);
            }
            
            // 清除当前执行任务
            window.currentExecutingTask = null;
            
            // 关闭任务执行引导
            closeTaskGuide();
            
            // 更新显示
            renderPendingTasks();
            refreshCallRecords();
            
            showMessage('任务已完成！', 'success');
        }

        // 预约下次沟通
        function scheduleNextContactForTask(taskId) {
            // 关闭当前模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('taskCompletionModal'));
            if (modal) {
                modal.hide();
            }
            
            // 显示预约表单
            setTimeout(() => {
                showScheduleNextContactModal(taskId);
            }, 300);
        }

        // 显示预约下次沟通模态框
        function showScheduleNextContactModal(taskId) {
            const task = sampleData.tasks.find(t => t.id === taskId);
            if (!task) return;
            
            const modalHtml = `
                <div class="modal fade" id="scheduleNextContactModal" tabindex="-1">
                    <div class="modal-dialog">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-calendar-plus me-2"></i>预约下次沟通
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <form id="scheduleNextContactForm">
                                    <div class="mb-3">
                                        <label class="form-label">预约时间 <span class="text-danger">*</span></label>
                                        <input type="datetime-local" class="form-control" id="nextContactTime" required>
                                    </div>
                                    <div class="mb-3">
                                        <label class="form-label">联系方式</label>
                                        <select class="form-select" id="nextContactMethod">
                                            <option value="phone">电话联系</option>
                                            <option value="wechat">微信联系</option>
                                            <option value="visit">面访</option>
                                        </select>
                                    </div>
                                    <div class="mb-3">
                                        <label class="form-label">备注说明</label>
                                        <textarea class="form-control" id="nextContactNotes" rows="3" 
                                            placeholder="请描述下次沟通的重点内容..."></textarea>
                                    </div>
                                </form>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                                <button type="button" class="btn btn-primary" onclick="confirmScheduleNextContact('${taskId}')">
                                    <i class="fas fa-check me-1"></i>确认预约
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const modal = new bootstrap.Modal(document.getElementById('scheduleNextContactModal'));
            modal.show();
            
            // 设置默认时间为明天同一时间
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            document.getElementById('nextContactTime').value = tomorrow.toISOString().slice(0, 16);
        }

        // 确认预约下次沟通
        function confirmScheduleNextContact(taskId) {
            const form = document.getElementById('scheduleNextContactForm');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            
            const task = sampleData.tasks.find(t => t.id === taskId);
            if (!task) return;
            
            const nextTime = document.getElementById('nextContactTime').value;
            const method = document.getElementById('nextContactMethod').value;
            const notes = document.getElementById('nextContactNotes').value;
            
            // 更新当前任务状态
            task.status = 'scheduled';
            task.nextScheduledTime = nextTime;
            task.nextContactMethod = method;
            task.nextContactNotes = notes;
            
            // 创建新的随访任务
            const newTask = {
                id: `T_${Date.now()}`,
                customerId: task.customerId,
                customerName: task.customerName,
                type: task.type,
                priority: task.priority,
                status: 'pending',
                date: nextTime.split('T')[0],
                dueTime: nextTime.split('T')[1],
                assignee: task.assignee,
                taskDetails: {
                    description: `继续跟进：${task.type}`,
                    requirements: notes || '按预约时间联系客户',
                    parentTaskId: task.id
                }
            };
            
            sampleData.tasks.push(newTask);
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('scheduleNextContactModal'));
            if (modal) {
                modal.hide();
                setTimeout(() => {
                    const modalElement = document.getElementById('scheduleNextContactModal');
                    if (modalElement) {
                        modalElement.remove();
                    }
                    // 同时移除任务完成模态框
                    const taskModalElement = document.getElementById('taskCompletionModal');
                    if (taskModalElement) {
                        taskModalElement.remove();
                    }
                }, 300);
            }
            
            // 清除当前执行任务
            window.currentExecutingTask = null;
            
            // 关闭任务执行引导
            closeTaskGuide();
            
            // 更新显示
            renderPendingTasks();
            refreshCallRecords();
            
            showMessage(`已预约下次沟通时间：${nextTime}`, 'success');
        }

        // =============== 随访管理功能 ===============
        
        function renderFollowupPlans() {
            const container = document.getElementById('followup-plans-list');
            if (!container) return;

            // 检查数据是否存在
            if (!followupPlansData || !Array.isArray(followupPlansData)) {
                console.error('followupPlansData 未定义或不是数组');
                container.innerHTML = `
                    <div class="empty-state" style="text-align: center; padding: 40px; color: #dc3545;">
                        <i class="fas fa-exclamation-triangle fa-3x mb-3"></i>
                        <h6>数据加载失败</h6>
                        <p>请刷新页面重试</p>
                    </div>
                `;
                return;
            }

            let plans = followupPlansData.filter(plan => plan.customerId === currentCustomerId);
            
            // 应用状态筛选
            if (currentPlanFilter !== 'all') {
                const today = new Date();
                plans = plans.filter(plan => {
                    if (currentPlanFilter === 'pending') {
                        const planDate = new Date(plan.scheduledDate);
                        return plan.status === 'pending' && planDate >= today;
                    } else if (currentPlanFilter === 'completed') {
                        return plan.status === 'completed';
                    } else if (currentPlanFilter === 'overdue') {
                        const planDate = new Date(plan.scheduledDate);
                        return plan.status === 'pending' && planDate < today;
                    }
                    return true;
                });
            }
            
            if (plans.length === 0) {
                const filterNames = {
                    'pending': '待执行',
                    'completed': '已完成',
                    'overdue': '已逾期',
                    'all': ''
                };
                
                const filterMsg = currentPlanFilter === 'all' ? '暂无随访计划' : `暂无${filterNames[currentPlanFilter]}计划`;
                const actionMsg = currentPlanFilter === 'all' ? '点击"新增计划"创建第一个随访计划' : '<button onclick="clearPlanFilter()" class="btn btn-link p-0" style="color: #007bff; text-decoration: underline;">显示全部计划</button>';
                
                container.innerHTML = `
                    <div class="empty-state" style="text-align: center; padding: 40px; color: #6c757d;">
                        <i class="fas fa-calendar-times fa-3x mb-3"></i>
                        <h6>${filterMsg}</h6>
                        <p>${actionMsg}</p>
                    </div>
                `;
                return;
            }

            // 按时间排序
            plans.sort((a, b) => {
                const dateA = new Date(a.scheduledDate + ' ' + a.scheduledTime);
                const dateB = new Date(b.scheduledDate + ' ' + b.scheduledTime);
                return dateA - dateB;
            });

            container.innerHTML = plans.map(plan => {
                const methodInfo = followupMethods.find(m => m.id === plan.method) || { name: '电话随访', icon: 'fas fa-phone', color: '#28a745' };
                const executedRecord = plan.executedRecordId ? callRecordsData.find(r => r.id === plan.executedRecordId) : null;
                
                return `
                <div class="plan-item">
                    <div class="plan-header">
                        <div class="plan-title">
                            <i class="${methodInfo.icon} me-2" style="color: ${methodInfo.color}"></i>
                            ${plan.title}
                        </div>
                        <span class="plan-status ${plan.status}">${getStatusText(plan.status)}</span>
                    </div>
                    <div class="plan-meta">
                        <span><i class="fas fa-calendar me-1"></i>${plan.scheduledDate} ${plan.scheduledTime}</span>
                        <span><i class="fas fa-user me-1"></i>${plan.createdBy}</span>
                        <span><i class="fas fa-tag me-1"></i>${plan.type}</span>
                        <span class="method-badge" style="background: ${methodInfo.color}20; color: ${methodInfo.color}; border: 1px solid ${methodInfo.color}40;">
                            <i class="${methodInfo.icon} me-1"></i>${methodInfo.name}
                        </span>
                        <span class="priority-badge ${plan.priority}"><i class="fas fa-flag me-1"></i>${getPriorityText(plan.priority)}</span>
                    </div>
                    <div class="plan-description">${plan.description}</div>
                    ${executedRecord ? `
                        <div class="executed-record-info" style="margin-top: 8px; padding: 8px; background: #f8f9fa; border-radius: 4px; font-size: 12px; color: #666;">
                            <i class="fas fa-check-circle me-1 text-success"></i>
                            已于 ${executedRecord.callTime} 执行，操作人：${executedRecord.operatorName}
                            <!-- 查看记录链接已删除 -->
                        </div>
                    ` : ''}
                    <div class="plan-actions">
                        <button class="btn-plan-action" onclick="viewPlanDetails(${plan.id})" title="查看详情">
                            <i class="fas fa-eye me-1"></i>详情
                        </button>
                        ${plan.status === 'pending' ? `
                            <button class="btn-plan-action execute-btn" onclick="executePlan(${plan.id})" title="执行${methodInfo.name}">
                                <i class="${methodInfo.icon} me-1"></i>执行
                            </button>
                            <button class="btn-plan-action" onclick="editPlan(${plan.id})" title="编辑计划">
                                <i class="fas fa-edit me-1"></i>编辑
                            </button>
                        ` : ''}
                        <button class="btn-plan-action" onclick="deletePlan(${plan.id})" title="删除计划">
                            <i class="fas fa-trash me-1"></i>删除
                        </button>
                    </div>
                </div>
                `;
            }).join('');
        }

        function getStatusText(status) {
            const statusMap = {
                'pending': '待执行',
                'completed': '已完成',
                'overdue': '已逾期',
                'cancelled': '已取消'
            };
            return statusMap[status] || '未知状态';
        }

        function getPriorityText(priority) {
            const priorityMap = {
                'high': '高优先级',
                'medium': '中优先级',
                'low': '低优先级'
            };
            return priorityMap[priority] || '普通';
        }

        function updateFollowupOverview() {
            if (!followupPlansData || !Array.isArray(followupPlansData)) {
                console.error('followupPlansData 未定义或不是数组');
                return;
            }
            
            const plans = followupPlansData.filter(plan => plan.customerId === currentCustomerId);
            const today = new Date();
            
            const pendingPlans = plans.filter(plan => {
                const planDate = new Date(plan.scheduledDate);
                return plan.status === 'pending' && planDate >= today;
            }).length;
            
            const completedPlans = plans.filter(plan => plan.status === 'completed').length;
            
            const overduePlans = plans.filter(plan => {
                const planDate = new Date(plan.scheduledDate);
                return plan.status === 'pending' && planDate < today;
            }).length;

            // 更新概览数据
            const pendingEl = document.getElementById('pending-plans');
            const completedEl = document.getElementById('completed-plans');
            const overdueEl = document.getElementById('overdue-plans');

            if (pendingEl) {
                pendingEl.textContent = pendingPlans;
                pendingEl.style.cursor = 'pointer';
                pendingEl.onclick = () => filterPlansByStatus('pending');
            }
            if (completedEl) {
                completedEl.textContent = completedPlans;
                completedEl.style.cursor = 'pointer';
                completedEl.onclick = () => filterPlansByStatus('completed');
            }
            if (overdueEl) {
                overdueEl.textContent = overduePlans;
                overdueEl.style.cursor = 'pointer';
                overdueEl.onclick = () => filterPlansByStatus('overdue');
            }
        }

        function switchToListView() {
            const listView = document.getElementById('followup-list-view');
            const calendarView = document.getElementById('followup-calendar-view');
            const listBtn = document.getElementById('list-view-btn');
            const calendarBtn = document.getElementById('calendar-view-btn');

            if (listView) listView.style.display = 'block';
            if (calendarView) calendarView.style.display = 'none';
            if (listBtn) listBtn.classList.add('active');
            if (calendarBtn) calendarBtn.classList.remove('active');

            renderFollowupPlans();
        }

        function switchToCalendarView() {
            const listView = document.getElementById('followup-list-view');
            const calendarView = document.getElementById('followup-calendar-view');
            const listBtn = document.getElementById('list-view-btn');
            const calendarBtn = document.getElementById('calendar-view-btn');

            if (listView) listView.style.display = 'none';
            if (calendarView) calendarView.style.display = 'block';
            if (listBtn) listBtn.classList.remove('active');
            if (calendarBtn) calendarBtn.classList.add('active');

            // 强制重新渲染日历以显示最新数据
            setTimeout(() => {
                renderCalendar();
            }, 100);
        }

        function renderCalendar() {
            console.log('=== 开始渲染新版日历 ===');
            
            const container = document.getElementById('calendar-container');
            if (!container) {
                console.log('错误：未找到calendar-container元素');
                return;
            }

            // 检查必要的数据
            console.log('当前客户ID:', currentCustomerId);
            console.log('followupPlansData 总数:', followupPlansData ? followupPlansData.length : '未定义');
            
            if (!followupPlansData || !Array.isArray(followupPlansData)) {
                console.error('错误：followupPlansData 未定义或格式错误');
                return;
            }

            // 使用全局的calendarCurrentDate变量
            if (typeof calendarCurrentDate === 'undefined') {
                calendarCurrentDate = new Date(2025, 6, 1); // 2025年7月1日
            }
            const currentYear = calendarCurrentDate.getFullYear();
            const currentMonth = calendarCurrentDate.getMonth();
            
            console.log('当前日期:', currentYear, currentMonth + 1);
            
            // 获取当前客户的随访计划
            console.log('当前客户ID:', currentCustomerId);
            console.log('所有计划数据:', followupPlansData);
            
            const customerPlans = followupPlansData.filter(plan => plan.customerId === currentCustomerId);
            console.log('当前客户的计划数量:', customerPlans.length);
            console.log('当前客户的计划详情:', customerPlans.map(p => ({
                id: p.id,
                title: p.title,
                date: p.scheduledDate,
                time: p.scheduledTime,
                status: p.status
            })));
            
            container.innerHTML = `
                <div class="new-calendar-wrapper">
                    <div class="new-calendar-header">
                        <button class="nav-btn" onclick="changeCalendarMonth(-1)">
                            <i class="fas fa-chevron-left"></i>
                        </button>
                        <h5 class="month-title">${currentYear}年${currentMonth + 1}月</h5>
                        <button class="nav-btn" onclick="changeCalendarMonth(1)">
                            <i class="fas fa-chevron-right"></i>
                        </button>
                    </div>
                    
                    <table class="new-calendar-table">
                        <thead>
                            <tr class="weekdays-row">
                                <th class="weekday-header">日</th>
                                <th class="weekday-header">一</th>
                                <th class="weekday-header">二</th>
                                <th class="weekday-header">三</th>
                                <th class="weekday-header">四</th>
                                <th class="weekday-header">五</th>
                                <th class="weekday-header">六</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${generateCalendarTableRows(currentYear, currentMonth, customerPlans)}
                        </tbody>
                    </table>
                    
                    <div class="new-calendar-legend">
                        <div class="legend-items">
                            <div class="legend-item">
                                <span class="legend-dot completed"></span>
                                <span class="legend-text">已完成</span>
                            </div>
                            <div class="legend-item">
                                <span class="legend-dot pending"></span>
                                <span class="legend-text">待执行</span>
                            </div>
                            <div class="legend-item">
                                <span class="legend-dot overdue"></span>
                                <span class="legend-text">已逾期</span>
                            </div>
                            <div class="legend-item">
                                <span class="legend-dot cancelled"></span>
                                <span class="legend-text">已取消</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <style>
                .new-calendar-wrapper {
                    background: white;
                    border-radius: 8px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                    overflow: hidden;
                }
                
                .new-calendar-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 16px 20px;
                    background: #f8f9fa;
                    border-bottom: 1px solid #dee2e6;
                }
                
                .new-calendar-header .nav-btn {
                    background: none;
                    border: 1px solid #dee2e6;
                    color: #6c757d;
                    border-radius: 6px;
                    padding: 8px 12px;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                
                .new-calendar-header .nav-btn:hover {
                    background: #007bff;
                    color: white;
                    border-color: #007bff;
                }
                
                .month-title {
                    margin: 0;
                    color: #495057;
                    font-weight: 600;
                    font-size: 18px;
                }
                
                .new-calendar-table {
                    width: 100%;
                    border-collapse: collapse;
                    table-layout: fixed;
                    font-size: 14px;
                }
                
                .weekday-header {
                    background: #f8f9fa;
                    padding: 12px 8px;
                    text-align: center;
                    font-weight: 600;
                    color: #495057;
                    border: 1px solid #dee2e6;
                    font-size: 14px;
                }
                
                .calendar-day-cell {
                    height: 160px;
                    width: 14.28%;
                    padding: 8px 6px;
                    vertical-align: top;
                    border: 1px solid #dee2e6;
                    background: white;
                    cursor: pointer;
                    transition: background-color 0.2s;
                    position: relative;
                }
                
                .calendar-day-cell:hover {
                    background: #f8f9fa;
                }
                
                .calendar-day-cell.other-month {
                    background: #f8f9fa;
                    color: #adb5bd;
                }
                
                .calendar-day-cell.today {
                    background: #e3f2fd;
                    border: 2px solid #007bff;
                }
                
                .day-number {
                    font-weight: 600;
                    margin-bottom: 2px;
                    font-size: 13px;
                    color: #495057;
                }
                
                .calendar-day-cell.today .day-number {
                    color: #007bff;
                }
                
                .calendar-day-cell.other-month .day-number {
                    color: #adb5bd;
                }
                
                .day-events {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    max-height: 130px;
                    overflow: hidden;
                }
                
                .event-item {
                    padding: 2px 4px;
                    border-radius: 3px;
                    font-size: 10px;
                    line-height: 1.2;
                    color: white;
                    cursor: pointer;
                    overflow: hidden;
                    transition: transform 0.1s;
                    margin-bottom: 1px;
                    display: block;
                    width: 100%;
                    box-sizing: border-box;
                    min-height: 32px;
                }
                
                .event-item:hover {
                    transform: scale(1.02);
                    z-index: 10;
                    position: relative;
                }
                
                .event-time {
                    font-weight: 600;
                    margin-right: 3px;
                }
                
                .event-completed { 
                    background: #28a745; 
                }
                .event-pending { 
                    background: #ffc107; 
                    color: #212529;
                }
                .event-overdue { 
                    background: #dc3545; 
                }
                .event-cancelled { 
                    background: #6c757d; 
                }
                .more-events {
                    background: #e9ecef !important;
                    color: #495057 !important;
                    font-style: italic;
                }
                
                .new-calendar-legend {
                    padding: 16px 20px;
                    background: #f8f9fa;
                    border-top: 1px solid #dee2e6;
                }
                
                .legend-items {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 16px;
                }
                
                .legend-item {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }
                
                .legend-dot {
                    width: 12px;
                    height: 12px;
                    border-radius: 50%;
                }
                
                .legend-dot.completed { background: #28a745; }
                .legend-dot.pending { background: #ffc107; }
                .legend-dot.overdue { background: #dc3545; }
                .legend-dot.cancelled { background: #6c757d; }
                
                .legend-text {
                    font-size: 13px;
                    color: #495057;
                }
                </style>
            `;
            
            console.log('新版日历渲染完成');
        }

        let calendarCurrentDate = new Date(2025, 6, 1); // 2025年7月1日

        function changeCalendarMonth(delta) {
            calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() + delta);
            console.log('切换月份到:', calendarCurrentDate.getFullYear(), calendarCurrentDate.getMonth() + 1);
            renderCalendar();
        }

        function generateCalendarTableRows(year, month, plans) {
            console.log('生成日历表格，参数:', year, month, '计划数量:', plans.length);
            console.log('计划详情:', plans);
            
            const firstDay = new Date(year, month, 1);
            const lastDay = new Date(year, month + 1, 0);
            const startDate = new Date(firstDay);
            startDate.setDate(startDate.getDate() - firstDay.getDay());
            
            let html = '';
            const today = new Date();
            const current = new Date(startDate);
            
            // 生成6周的日历表格
            for (let week = 0; week < 6; week++) {
                html += '<tr>';
                
                for (let day = 0; day < 7; day++) {
                    const dateStr = current.toISOString().split('T')[0];
                    const dayPlans = plans.filter(plan => plan.scheduledDate === dateStr);
                    
                    console.log(`检查日期 ${dateStr}:`, dayPlans.length, '个计划');
                    if (dayPlans.length > 0) {
                        console.log('  计划详情:', dayPlans.map(p => ({title: p.title, time: p.scheduledTime, status: p.status})));
                    }
                    
                    let cellClass = 'calendar-day-cell';
                    if (current.getMonth() !== month) {
                        cellClass += ' other-month';
                    }
                    if (current.toDateString() === today.toDateString()) {
                        cellClass += ' today';
                    }
                    
                    html += `<td class="${cellClass}" data-date="${dateStr}">`;
                    html += `<div class="day-number">${current.getDate()}</div>`;
                    html += '<div class="day-events">';
                    
                    // 添加计划事件（限制显示数量避免溢出）
                    const displayPlans = dayPlans.slice(0, 3); // 恢复显示3个计划
                    displayPlans.forEach(plan => {
                        const statusClass = getEventStatusClass(plan);
                        const shortTitle = plan.title.length > 12 ? plan.title.substring(0, 12) + '...' : plan.title;
                        html += `<div class="event-item ${statusClass} clickable-plan" 
                                      data-plan-id="${plan.id}" 
                                      title="${plan.title} - ${plan.scheduledTime}"
                                      onclick="event.stopPropagation(); console.log('点击计划事件:', ${plan.id}); handlePlanClick(${plan.id});">`;
                        html += `<div style="font-size: 9px; opacity: 0.9;">${plan.scheduledTime}</div>`;
                        html += `<div style="font-weight: 500;">${shortTitle}</div>`;
                        html += '</div>';
                    });
                    
                    // 如果有更多计划，显示省略指示
                    if (dayPlans.length > 3) {
                        html += `<div class="event-item more-events" data-show-more="${dateStr}" title="点击查看全部${dayPlans.length}个计划">`;
                        html += `+${dayPlans.length - 3}更多`;
                        html += '</div>';
                    }
                    
                    html += '</div></td>';
                    current.setDate(current.getDate() + 1);
                }
                
                html += '</tr>';
            }
            
            console.log('日历表格HTML生成完成');
            
            // 在DOM更新后添加事件监听
            setTimeout(() => {
                addCalendarEventListeners();
            }, 100);
            
            return html;
        }

        function generateCalendarGrid(year, month, plans) {
            console.log('生成日历网格，参数:', year, month, '计划数量:', plans.length);
            console.log('计划详情:', plans);
            
            const firstDay = new Date(year, month, 1);
            const lastDay = new Date(year, month + 1, 0);
            const startDate = new Date(firstDay);
            startDate.setDate(startDate.getDate() - firstDay.getDay());
            
            let html = '';
            
            // 生成星期表头
            const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
            weekdays.forEach(day => {
                html += `<div class="weekday">${day}</div>`;
            });
            
            const today = new Date();
            const current = new Date(startDate);
            
            // 生成6周的日历网格（确保月份完整显示）
            for (let week = 0; week < 6; week++) {
                for (let day = 0; day < 7; day++) {
                    const dateStr = current.toISOString().split('T')[0];
                    const dayPlans = plans.filter(plan => plan.scheduledDate === dateStr);
                    
                    console.log(`检查日期 ${dateStr}:`, dayPlans.length, '个计划');
                    if (dayPlans.length > 0) {
                        console.log('  计划详情:', dayPlans.map(p => ({title: p.title, time: p.scheduledTime, status: p.status})));
                    }
                    
                    let dayClass = 'calendar-day';
                    if (current.getMonth() !== month) {
                        dayClass += ' other-month';
                    }
                    if (current.toDateString() === today.toDateString()) {
                        dayClass += ' today';
                    }
                    
                    html += `<div class="${dayClass}" onclick="selectCalendarDay('${dateStr}')">`;
                    html += `<div class="day-number">${current.getDate()}</div>`;
                    html += '<div class="day-events">';
                    
                    // 添加计划事件（限制显示数量避免溢出）
                    const displayPlans = dayPlans.slice(0, 3); // 最多显示3个计划
                    displayPlans.forEach(plan => {
                        const statusClass = getEventStatusClass(plan);
                        const shortTitle = plan.title.length > 8 ? plan.title.substring(0, 8) + '...' : plan.title;
                        html += `<div class="event-item ${statusClass}" onclick="event.stopPropagation(); viewPlanDetails(${plan.id})" title="${plan.title} - ${plan.scheduledTime}">`;
                        html += `<span class="event-time">${plan.scheduledTime}</span> ${shortTitle}`;
                        html += '</div>';
                    });
                    
                    // 如果有更多计划，显示省略指示
                    if (dayPlans.length > 3) {
                        html += `<div class="event-item more-events" onclick="event.stopPropagation(); selectCalendarDay('${dateStr}')" title="点击查看全部${dayPlans.length}个计划">`;
                        html += `+${dayPlans.length - 3}更多...`;
                        html += '</div>';
                    }
                    
                    html += '</div></div>';
                    current.setDate(current.getDate() + 1);
                }
            }
            
            console.log('日历网格HTML生成完成');
            return html;
        }

        function getEventStatusClass(plan) {
            if (plan.status === 'completed') return 'event-completed';
            if (plan.status === 'cancelled') return 'event-cancelled';
            
            const today = new Date();
            const planDate = new Date(plan.scheduledDate);
            
            if (planDate < today && plan.status === 'pending') {
                return 'event-overdue';
            }
            return 'event-pending';
        }

        // 添加日历事件监听器
        function addCalendarEventListeners() {
            const calendarContainer = document.getElementById('calendar-container');
            if (!calendarContainer) return;
            
            // 移除之前的事件监听器
            calendarContainer.removeEventListener('click', handleCalendarClick);
            
            // 添加事件监听器
            calendarContainer.addEventListener('click', handleCalendarClick);
        }
        
        // 注：原有的addRecordsCalendarEventListeners和handleRecordsCalendarClick函数已被FullCalendar的事件处理替代
        
        // FullCalendar实例
        let calendar = null;

        // 初始化FullCalendar
        function initFullCalendar() {
            const calendarEl = document.getElementById('fullcalendar-container');
            if (!calendarEl) {
                console.error('FullCalendar容器未找到');
                return;
            }

            // 销毁之前的日历实例
            if (calendar) {
                calendar.destroy();
            }

            calendar = new FullCalendar.Calendar(calendarEl, {
                initialView: 'dayGridMonth',
                locale: 'zh-cn',
                headerToolbar: {
                    left: 'prev title next',
                    center: '',
                    right: 'today'
                },
                buttonText: {
                    today: '今天',
                    prev: '‹',
                    next: '›'
                },
                height: 'auto',
                eventDisplay: 'block',
                dayMaxEvents: 3,
                moreLinkClick: 'day',
                dateClick: function(info) {
                    selectCalendarDay(info.dateStr);
                },
                eventClick: function(info) {
                    info.jsEvent.preventDefault();
                    const eventId = info.event.id;
                    const eventType = info.event.extendedProps.type;
                    
                    if (eventType === 'plan') {
                        viewPlanDetails(parseInt(eventId));
                    } else if (eventType === 'record') {
                        // 记录详情查看已删除
                    }
                },
                eventDidMount: function(info) {
                    // 为不同类型的事件添加样式
                    const eventType = info.event.extendedProps.type;
                    const status = info.event.extendedProps.status;
                    
                    // 设置data属性用于CSS选择器
                    info.el.setAttribute('data-event-type', eventType);
                    info.el.setAttribute('data-status', status);
                    
                    // 添加工具提示
                    const startDate = info.event.start;
                    const dateStr = startDate ? startDate.toLocaleDateString('zh-CN') : '';
                    const timeStr = info.event.extendedProps.time || '';
                    
                    let tooltipText = info.event.extendedProps.originalTitle || info.event.title;
                    if (dateStr) tooltipText += `\n日期: ${dateStr}`;
                    if (timeStr) tooltipText += `\n时间: ${timeStr}`;
                    if (status) tooltipText += `\n状态: ${getStatusText(status)}`;
                    
                    info.el.title = tooltipText;
                    info.el.style.cursor = 'pointer';
                    
                    // 自定义事件内容显示
                    const titleElement = info.el.querySelector('.fc-event-title');
                    if (titleElement) {
                        // 清空原内容
                        titleElement.innerHTML = '';
                        
                        // 添加状态图标
                        const iconElement = document.createElement('i');
                        if (eventType === 'plan') {
                            iconElement.className = 'fas fa-tasks me-1';
                        } else if (eventType === 'record') {
                            iconElement.className = 'fas fa-phone me-1';
                        }
                        titleElement.appendChild(iconElement);
                        
                        // 添加任务名称
                        const nameSpan = document.createElement('span');
                        nameSpan.className = 'event-name';
                        nameSpan.textContent = info.event.extendedProps.originalTitle || info.event.title.split('\n')[0];
                        titleElement.appendChild(nameSpan);
                        
                        // 添加时间信息（如果有）
                        if (timeStr) {
                            const timeSpan = document.createElement('span');
                            timeSpan.className = 'event-time';
                            timeSpan.textContent = timeStr;
                            titleElement.appendChild(timeSpan);
                        }
                    }
                }
            });

            calendar.render();
            loadCalendarEvents();
        }
        
        // 状态文本转换函数
        function getStatusText(status) {
            const statusMap = {
                'completed': '已完成',
                'pending': '待处理',
                'overdue': '已逾期',
                'today': '今日任务',
                'in_progress': '进行中'
            };
            return statusMap[status] || status;
        }

        // 加载日历事件
        function loadCalendarEvents() {
            if (!calendar) return;
            
            const events = [];
            
            // 添加随访计划事件
            if (followupPlansData && followupPlansData.length > 0) {
                followupPlansData.forEach(plan => {
                    // 判断任务状态
                    let status = plan.status || 'pending';
                    const today = new Date().toISOString().split('T')[0];
                    const planDate = plan.scheduledDate;
                    
                    if (planDate === today && status === 'pending') {
                        status = 'today';
                    } else if (planDate < today && status === 'pending') {
                        status = 'overdue';
                    }
                    
                    // 设置任务标题
                    let eventTitle = plan.title || '随访任务';
                    
                    const event = {
                        id: plan.id.toString(),
                        title: eventTitle,
                        start: plan.scheduledDate,
                        extendedProps: {
                            type: 'plan',
                            status: status,
                            time: plan.scheduledTime || '',
                            description: plan.description || '',
                            originalTitle: plan.title || '随访任务'
                        }
                    };
                    events.push(event);
                });
            }
            
            // 添加随访记录事件
            if (callRecordsData && callRecordsData.length > 0) {
                callRecordsData.forEach(record => {
                    const recordDate = record.callTime.split('T')[0];
                    const recordTime = record.callTime.split('T')[1]?.substring(0, 5) || '';
                    
                    // 生成简洁的记录标题
                    let recordTitle = '随访记录';
                    if (record.duration && record.duration > 0) {
                        recordTitle += ` (${record.duration}分)`;
                    }
                    
                    const event = {
                        id: record.id.toString(),
                        title: recordTitle,
                        start: recordDate,
                        extendedProps: {
                            type: 'record',
                            status: 'completed',
                            time: recordTime,
                            method: record.method || 'phone',
                            duration: record.duration || 0
                        }
                    };
                    events.push(event);
                });
            }
            
            calendar.removeAllEvents();
            calendar.addEventSource(events);
            
            console.log('日历事件加载完成，共', events.length, '个事件');
        }

        // 切换到日历视图时初始化FullCalendar
        function switchToRecordsCalendarView() {
            // 隐藏列表视图
            document.getElementById('followup-records-list-view').style.display = 'none';
            document.getElementById('followup-records-calendar-view').style.display = 'block';
            
            // 更新按钮状态
            document.getElementById('records-list-view-btn').classList.remove('active');
            document.getElementById('records-calendar-view-btn').classList.add('active');
            
            // 延迟初始化日历，确保容器已显示
            setTimeout(() => {
                initFullCalendar();
            }, 100);
        }

        // 简化的计划点击处理函数
        function handlePlanClick(planId) {
            console.log('执行计划点击处理，planId:', planId);
            try {
                // 直接调用viewPlanDetails函数
                viewPlanDetails(planId);
            } catch (error) {
                console.error('处理计划点击时出错:', error);
                // 如果viewPlanDetails函数出错，显示简单的信息
                showMessage(`查看计划详情：ID ${planId}`, 'info');
            }
        }

        // 处理日历点击事件
        function handleCalendarClick(event) {
            const target = event.target;
            const dayCell = target.closest('.calendar-day-cell');
            
            if (!dayCell) return;
            
            // 检查是否点击的是具体的计划事件
            const eventItem = target.closest('.event-item');
            if (eventItem) {
                if (eventItem.dataset.planId) {
                    // 点击的是具体计划
                    event.stopPropagation();
                    viewPlanDetails(parseInt(eventItem.dataset.planId));
                    return;
                } else if (eventItem.dataset.showMore) {
                    // 点击的是"更多"按钮
                    event.stopPropagation();
                    selectCalendarDay(eventItem.dataset.showMore);
                    return;
                }
            }
            
            // 点击的是日期区域
            const dateStr = dayCell.dataset.date;
            if (dateStr) {
                selectCalendarDay(dateStr);
            }
        }

        function selectCalendarDay(dateStr) {
            const customerPlans = followupPlansData.filter(plan => 
                plan.customerId === currentCustomerId && plan.scheduledDate === dateStr
            );
            
            if (customerPlans.length === 0) {
                if (confirm(`${dateStr} 当天没有安排的随访计划，是否要创建新计划？`)) {
                    showCreatePlanModal();
                    // 设置创建表单的默认日期
                    setTimeout(() => {
                        const dateInput = document.getElementById('planDate');
                        if (dateInput) {
                            dateInput.value = dateStr;
                        }
                    }, 100);
                }
            } else {
                showDayPlansModal(dateStr, customerPlans);
            }
        }

        function showDayPlansModal(dateStr, plans) {
            const modalHtml = `
                <div class="modal fade" id="dayPlansModal" tabindex="-1" aria-hidden="true">
                    <div class="modal-dialog modal-lg">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-calendar-day me-2 text-primary"></i>
                                    ${dateStr} 的随访计划
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                ${plans.map(plan => {
                                    const methodInfo = followupMethods.find(m => m.id === plan.method) || { name: '电话随访', icon: 'fas fa-phone', color: '#28a745' };
                                    
                                    // 添加默认值避免undefined
                                    const safeTitle = plan.title || '未命名计划';
                                    const safeDescription = plan.description || '暂无描述';
                                    const safeScheduledTime = plan.scheduledTime || '未设置';
                                    const safeCreatedBy = plan.createdBy || '系统';
                                    const safeType = plan.type || '一般随访';
                                    
                                    return `
                                        <div class="plan-card mb-3 p-3 border rounded">
                                            <div class="d-flex justify-content-between align-items-start">
                                                <div class="flex-grow-1">
                                                    <h6 class="mb-2">
                                                        <i class="${methodInfo.icon} me-2" style="color: ${methodInfo.color}"></i>
                                                        ${safeTitle}
                                                        <span class="badge bg-${getStatusBadgeClass(plan.status)} ms-2">${getStatusText(plan.status)}</span>
                                                    </h6>
                                                    <p class="text-muted mb-2">${safeDescription}</p>
                                                    <div class="small text-muted">
                                                        <i class="fas fa-clock me-1"></i>${safeScheduledTime}
                                                        <i class="fas fa-user ms-3 me-1"></i>${safeCreatedBy}
                                                        <i class="fas fa-tag ms-3 me-1"></i>${safeType}
                                                    </div>
                                                </div>
                                                <div class="plan-actions">
                                                    <button class="btn btn-sm btn-outline-primary me-1" onclick="viewPlanDetails(${plan.id})">详情</button>
                                                    ${plan.status === 'pending' ? `
                                                        <button class="btn btn-sm btn-success" onclick="executePlan(${plan.id})">执行</button>
                                                    ` : ''}
                                                </div>
                                            </div>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                                <button type="button" class="btn btn-primary" onclick="createPlanForDate('${dateStr}')">
                                    <i class="fas fa-plus me-1"></i>新增计划
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 移除现有模态框
            const existingModal = document.getElementById('dayPlansModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            // 添加新模态框
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            
            // 显示模态框
            const modal = new bootstrap.Modal(document.getElementById('dayPlansModal'));
            modal.show();
        }

        function getStatusBadgeClass(status) {
            const classMap = {
                'pending': 'warning',
                'completed': 'success',
                'overdue': 'danger',
                'cancelled': 'secondary'
            };
            return classMap[status] || 'secondary';
        }

        function createPlanForDate(dateStr) {
            // 关闭当天计划模态框
            const dayModal = bootstrap.Modal.getInstance(document.getElementById('dayPlansModal'));
            if (dayModal) {
                dayModal.hide();
            }
            
            // 打开创建计划模态框
            showCreatePlanModal();
            
            // 设置默认日期
            setTimeout(() => {
                const dateInput = document.getElementById('planDate');
                if (dateInput) {
                    dateInput.value = dateStr;
                }
            }, 100);
        }



        function createNewFollowupPlan() {
            showCreatePlanModal();
        }

        function showCreatePlanModal() {
            const modalHtml = `
                <div class="modal fade" id="createPlanModal" tabindex="-1" aria-hidden="true">
                    <div class="modal-dialog modal-lg">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-calendar-plus me-2 text-primary"></i>
                                    新增随访计划
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <form id="createPlanForm">
                                    <div class="row">
                                        <div class="col-md-8">
                                            <div class="mb-3">
                                                <label class="form-label">计划标题 <span class="text-danger">*</span></label>
                                                <input type="text" class="form-control" id="planTitle" placeholder="例如：血脂复查提醒" required>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="mb-3">
                                                <label class="form-label">优先级</label>
                                                <select class="form-select" id="planPriority">
                                                    <option value="low">低优先级</option>
                                                    <option value="medium" selected>中优先级</option>
                                                    <option value="high">高优先级</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label">计划日期 <span class="text-danger">*</span></label>
                                                <input type="date" class="form-control" id="planDate" required>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label">计划时间 <span class="text-danger">*</span></label>
                                                <input type="time" class="form-control" id="planTime" value="14:00" required>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label">随访方式 <span class="text-danger">*</span></label>
                                                <select class="form-select" id="planMethod" required>
                                                    ${followupMethods.map(method => `
                                                        <option value="${method.id}">
                                                            ${method.name} - ${method.description}
                                                        </option>
                                                    `).join('')}
                                                </select>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label">计划类型</label>
                                                <select class="form-select" id="planType">
                                                    <option value="重大阳性检后随访">重大阳性检后随访</option>
                                                    <option value="重大阳性复查提醒">重大阳性复查提醒</option>
                                                    <option value="健康教育随访">健康教育随访</option>
                                                    <option value="营养指导随访">营养指导随访</option>
                                                    <option value="用药指导随访">用药指导随访</option>
                                                    <option value="定期随访">定期随访</option>
                                                    <option value="其他">其他</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="mb-3">
                                        <label class="form-label">计划描述</label>
                                        <textarea class="form-control" id="planDescription" rows="3" placeholder="请详细描述随访计划的内容和目标"></textarea>
                                    </div>
                                    
                                    <div class="mb-3">
                                        <label class="form-label">备注</label>
                                        <textarea class="form-control" id="planNotes" rows="2" placeholder="其他需要注意的事项"></textarea>
                                    </div>
                                </form>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                                <button type="button" class="btn btn-primary" onclick="submitCreatePlan()">
                                    <i class="fas fa-save me-1"></i>创建计划
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 移除现有模态框
            const existingModal = document.getElementById('createPlanModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            // 添加新模态框
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            
            // 设置默认日期为明天
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            document.getElementById('planDate').value = tomorrow.toISOString().split('T')[0];
            
            // 显示模态框
            const modal = new bootstrap.Modal(document.getElementById('createPlanModal'));
            modal.show();
        }

        function submitCreatePlan() {
            const form = document.getElementById('createPlanForm');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            
            const title = document.getElementById('planTitle').value;
            const date = document.getElementById('planDate').value;
            const time = document.getElementById('planTime').value;
            const method = document.getElementById('planMethod').value;
            const type = document.getElementById('planType').value;
            const priority = document.getElementById('planPriority').value;
            const description = document.getElementById('planDescription').value;
            const notes = document.getElementById('planNotes').value;
            
            const newPlan = {
                id: Date.now(),
                customerId: currentCustomerId,
                title: title,
                description: description || `${type}计划`,
                scheduledDate: date,
                scheduledTime: time,
                type: type,
                method: method,
                status: 'pending',
                priority: priority,
                createdBy: '当前用户', // 这里可以替换为实际登录用户
                createdTime: new Date().toLocaleString(),
                notes: notes,
                executed: false,
                executedRecordId: null
            };
            
            followupPlansData.push(newPlan);
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('createPlanModal'));
            modal.hide();
            
            // 刷新显示
            renderFollowupPlans();
            updateFollowupOverview();
            
            showMessage(`随访计划"${title}"创建成功`, 'success');
        }

        function viewPlanDetails(planId) {
            console.log('点击查看计划详情，planId:', planId, typeof planId);
            console.log('followupPlansData:', followupPlansData);
            
            // 确保planId类型转换正确
            const numericPlanId = typeof planId === 'string' ? parseInt(planId) : planId;
            console.log('转换后的planId:', numericPlanId);
            
            const plan = followupPlansData.find(p => p.id === numericPlanId || p.id === planId);
            console.log('找到的计划:', plan);
            
            if (plan) {
                showEditablePlanDetailsModal(plan);
            } else {
                console.error('未找到计划，planId:', planId, '可用的计划IDs:', followupPlansData.map(p => p.id));
                showMessage('计划不存在', 'error');
            }
        }
        
        // 显示可编辑的随访计划详情模态框
        function showEditablePlanDetailsModal(plan) {
            const methodInfo = followupMethods.find(m => m.id === plan.method) || followupMethods[0];
            const priorityOptions = [
                { value: 'low', text: '低', color: '#6c757d' },
                { value: 'medium', text: '中', color: '#ffc107' },
                { value: 'high', text: '高', color: '#dc3545' }
            ];
            
            const statusOptions = [
                { value: 'pending', text: '待处理', color: '#ffc107' },
                { value: 'in_progress', text: '进行中', color: '#007bff' },
                { value: 'completed', text: '已完成', color: '#28a745' },
                { value: 'cancelled', text: '已取消', color: '#6c757d' }
            ];
            
            // 计算时间状态
            const now = new Date();
            const planDateTime = new Date(plan.scheduledDate + ' ' + plan.scheduledTime);
            const isOverdue = planDateTime < now && plan.status !== 'completed';
            const isPast = planDateTime < now;
            const timeDiff = Math.abs(planDateTime - now);
            const diffDays = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
            const diffHours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            
            let timeStatusText = '';
            let timeStatusClass = '';
            if (isOverdue) {
                timeStatusText = `已逾期 ${diffDays}天${diffHours > 0 ? diffHours + '小时' : ''}`;
                timeStatusClass = 'text-danger fw-bold';
            } else if (isPast && plan.status === 'completed') {
                timeStatusText = `已于 ${diffDays}天${diffHours > 0 ? diffHours + '小时' : ''}前完成`;
                timeStatusClass = 'text-success';
            } else if (!isPast) {
                timeStatusText = `还有 ${diffDays}天${diffHours > 0 ? diffHours + '小时' : ''}`;
                timeStatusClass = 'text-info';
            }
            
            const modalHtml = `
                <div class="modal fade" id="editablePlanDetailsModal" tabindex="-1" data-bs-backdrop="static" data-bs-keyboard="false">
                    <div class="modal-dialog modal-lg">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-calendar-edit me-2"></i>编辑随访计划
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <form id="planEditForm">
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="form-group mb-3">
                                                <label class="form-label">随访方式</label>
                                                <select class="form-select" id="planMethod" name="method" required>
                                                    ${followupMethods.map(method => 
                                                        `<option value="${method.id}" ${plan.method === method.id ? 'selected' : ''}>
                                                            ${method.name}
                                                        </option>`
                                                    ).join('')}
                                                </select>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="form-group mb-3">
                                                <label class="form-label">优先级</label>
                                                <select class="form-select" id="planPriority" name="priority">
                                                    ${priorityOptions.map(option => 
                                                        `<option value="${option.value}" ${plan.priority === option.value ? 'selected' : ''}>
                                                            ${option.text}优先级
                                                        </option>`
                                                    ).join('')}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="form-group mb-3">
                                                <label class="form-label">计划日期</label>
                                                <input type="date" class="form-control" id="planDate" name="scheduledDate" 
                                                       value="${plan.scheduledDate}" required>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="form-group mb-3">
                                                <label class="form-label">计划时间</label>
                                                <input type="time" class="form-control" id="planTime" name="scheduledTime" 
                                                       value="${plan.scheduledTime}" required>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="form-group mb-3">
                                        <label class="form-label">计划状态</label>
                                        <select class="form-select" id="planStatus" name="status">
                                            ${statusOptions.map(option => 
                                                `<option value="${option.value}" ${plan.status === option.value ? 'selected' : ''}>
                                                    ${option.text}
                                                </option>`
                                            ).join('')}
                                        </select>
                                    </div>
                                    
                                    <div class="form-group mb-3">
                                        <label class="form-label">计划标题</label>
                                        <input type="text" class="form-control" id="planTitle" name="title" 
                                               value="${plan.title || ''}" placeholder="请输入计划标题" required>
                                    </div>
                                    
                                    <div class="form-group mb-3">
                                        <label class="form-label">随访类型</label>
                                        <input type="text" class="form-control" id="planType" name="type" 
                                               value="${plan.type || ''}" placeholder="请输入随访类型">
                                    </div>
                                    
                                    <div class="form-group mb-3">
                                        <label class="form-label">计划描述</label>
                                        <textarea class="form-control" id="planDescription" name="description" 
                                                  rows="4" placeholder="请详细描述随访计划内容和要求">${plan.description || ''}</textarea>
                                    </div>
                                    
                                    <div class="form-group mb-3">
                                        <label class="form-label">备注信息</label>
                                        <textarea class="form-control" id="planNotes" name="notes" 
                                                  rows="2" placeholder="其他备注信息">${plan.notes || ''}</textarea>
                                    </div>
                                </form>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-danger me-2" onclick="deletePlan('${plan.id}')">
                                    <i class="fas fa-trash me-1"></i>删除计划
                                </button>
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                    <i class="fas fa-times me-1"></i>关闭
                                </button>
                                <button type="button" class="btn btn-primary" onclick="savePlanDetails('${plan.id}')">
                                    <i class="fas fa-save me-1"></i>保存修改
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 移除已存在的模态框
            const existingModal = document.getElementById('editablePlanDetailsModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            // 添加新模态框到页面
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            
            // 显示模态框
            const modal = new bootstrap.Modal(document.getElementById('editablePlanDetailsModal'));
            modal.show();
        }
        
        // 保存计划详情修改
        window.savePlanDetails = function(planId) {
            const plan = followupPlansData.find(p => p.id === planId);
            if (!plan) {
                showMessage('计划不存在', 'error');
                return;
            }
            
            const form = document.getElementById('planEditForm');
            const formData = new FormData(form);
            
            // 更新计划数据
            plan.title = formData.get('title');
            plan.description = formData.get('description');
            plan.scheduledDate = formData.get('scheduledDate');
            plan.scheduledTime = formData.get('scheduledTime');
            plan.method = formData.get('method');
            plan.priority = formData.get('priority');
            plan.status = formData.get('status');
            plan.type = formData.get('type');
            plan.notes = formData.get('notes');
            plan.lastModified = new Date().toLocaleString();
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('editablePlanDetailsModal'));
            modal.hide();
            
            // 刷新显示
            renderCalendar();
            renderFollowupPlans();
            updateFollowupOverview();
            
            showMessage('计划详情已保存', 'success');
        }
        
        // 从模态框执行计划
        window.executePlanFromModal = function(planId) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('editablePlanDetailsModal'));
            modal.hide();
            executePlan(planId);
        }
        
        // 复制计划
        window.duplicatePlan = function(planId) {
            const originalPlan = followupPlansData.find(p => p.id === planId);
            if (!originalPlan) {
                showMessage('计划不存在', 'error');
                return;
            }
            
            // 创建新计划
            const newPlan = {
                ...originalPlan,
                id: Date.now(),
                title: originalPlan.title + ' (副本)',
                status: 'pending',
                createdTime: new Date().toLocaleString(),
                lastModified: new Date().toLocaleString()
            };
            
            followupPlansData.push(newPlan);
            
            // 刷新显示
            renderCalendar();
            renderFollowupPlans();
            updateFollowupOverview();
            
            showMessage('计划已复制', 'success');
        }
        
        // 删除计划
        window.deletePlan = function(planId) {
            if (!confirm('确定要删除这个随访计划吗？')) {
                return;
            }
            
            const planIndex = followupPlansData.findIndex(p => p.id === planId);
            if (planIndex === -1) {
                showMessage('计划不存在', 'error');
                return;
            }
            
            followupPlansData.splice(planIndex, 1);
            
            const modal = bootstrap.Modal.getInstance(document.getElementById('editablePlanDetailsModal'));
            if (modal) {
                modal.hide();
            }
            
            // 刷新显示
            renderCalendar();
            renderFollowupPlans();
            updateFollowupOverview();
            
            showMessage('计划已删除', 'warning');
        }

        function executePlan(planId) {
            const plan = followupPlansData.find(p => p.id === planId);
            if (!plan) return;
            
            const methodInfo = followupMethods.find(m => m.id === plan.method);
            const methodName = methodInfo ? methodInfo.name : '随访';
            
            if (confirm(`确定要执行随访计划"${plan.title}"吗？\n\n将通过${methodName}方式联系客户。`)) {
                executeFollowupByMethod(plan);
            }
        }

        function executeFollowupByMethod(plan) {
            const methodInfo = followupMethods.find(m => m.id === plan.method);
            
            switch (plan.method) {
                case 'phone':
                    executePhoneFollowup(plan);
                    break;
                case 'sms':
                    executeSMSFollowup(plan);
                    break;
                case 'wechat':
                    executeWechatFollowup(plan);
                    break;
                case 'email':
                    executeEmailFollowup(plan);
                    break;
                case 'visit':
                    executeVisitFollowup(plan);
                    break;
                case 'video':
                    executeVideoFollowup(plan);
                    break;
                default:
                    executePhoneFollowup(plan);
            }
        }

        function executePhoneFollowup(plan) {
            showMessage('正在启动外呼系统...', 'info');
            
            // 直接启动外呼，不跳转选项卡
                setTimeout(() => {
                    makeOutboundCallForPlan(plan);
                }, 500);
        }

        function executeSMSFollowup(plan) {
            showMessage('正在发送短信...', 'info');
            
            setTimeout(() => {
                // 创建短信随访记录
                const newRecord = {
                    id: Date.now(),
                    customerId: currentCustomerId,
                    callTime: new Date().toLocaleString(),
                    duration: 0,
                    callType: 'outbound',
                    method: 'sms',
                    status: 'completed',
                    content: `执行计划：${plan.title}\n发送内容：${plan.description}`,
                    transcription: '',
                    complianceRating: {
                        communication: 4,
                        attitude: 4,
                        cooperation: 4
                    },
                    operatorName: '系统自动',
                    followupCreated: true,
                    relatedPlanId: plan.id,
                    planExecuted: true
                };
                
                callRecordsData.push(newRecord);
                
                // 更新计划状态
                plan.status = 'completed';
                plan.executed = true;
                plan.executedRecordId = newRecord.id;
                
                renderFollowupPlans();
                refreshCallRecords();
                updateFollowupOverview();
                
                showMessage('短信发送成功，随访记录已创建', 'success');
            }, 1500);
        }

        function executeWechatFollowup(plan) {
            showMessage('正在通过微信联系客户...', 'info');
            
            setTimeout(() => {
                const duration = Math.floor(Math.random() * 20) + 5; // 5-25分钟
                const newRecord = {
                    id: Date.now(),
                    customerId: currentCustomerId,
                    callTime: new Date().toLocaleString(),
                    duration: duration,
                    callType: 'outbound',
                    method: 'wechat',
                    status: 'completed',
                    content: `执行计划：${plan.title}\n微信沟通内容：${plan.description}，客户响应积极。`,
                    transcription: '微信对话记录：\n医生发送：[计划内容]\n客户回复：好的，我会按照建议执行。\n医生发送：有问题随时联系我们。',
                    complianceRating: {
                        communication: 5,
                        attitude: 5,
                        cooperation: 4
                    },
                    operatorName: '当前操作员',
                    followupCreated: true,
                    relatedPlanId: plan.id,
                    planExecuted: true
                };
                
                callRecordsData.push(newRecord);
                
                plan.status = 'completed';
                plan.executed = true;
                plan.executedRecordId = newRecord.id;
                
                renderFollowupPlans();
                refreshCallRecords();
                updateFollowupOverview();
                
                showMessage('微信随访完成，记录已保存', 'success');
            }, 2000);
        }

        function executeEmailFollowup(plan) {
            showMessage('正在发送邮件...', 'info');
            
            setTimeout(() => {
                const newRecord = {
                    id: Date.now(),
                    customerId: currentCustomerId,
                    callTime: new Date().toLocaleString(),
                    duration: 0,
                    callType: 'outbound',
                    method: 'email',
                    status: 'completed',
                    content: `执行计划：${plan.title}\n邮件主题：健康管理随访提醒\n邮件内容：${plan.description}`,
                    transcription: '',
                    complianceRating: {
                        communication: 3,
                        attitude: 4,
                        cooperation: 3
                    },
                    operatorName: '系统自动',
                    followupCreated: true,
                    relatedPlanId: plan.id,
                    planExecuted: true
                };
                
                callRecordsData.push(newRecord);
                
                plan.status = 'completed';
                plan.executed = true;
                plan.executedRecordId = newRecord.id;
                
                renderFollowupPlans();
                refreshCallRecords();
                updateFollowupOverview();
                
                showMessage('邮件发送成功，随访记录已创建', 'success');
            }, 1000);
        }

        function executeVisitFollowup(plan) {
            showMessage('正在安排面访...', 'info');
            
            setTimeout(() => {
                const duration = Math.floor(Math.random() * 30) + 15; // 15-45分钟
                const newRecord = {
                    id: Date.now(),
                    customerId: currentCustomerId,
                    callTime: new Date().toLocaleString(),
                    duration: duration,
                    callType: 'visit',
                    method: 'visit',
                    status: 'completed',
                    content: `执行计划：${plan.title}\n面访地点：医院门诊部\n面访内容：${plan.description}，客户理解并配合。`,
                    transcription: '面访记录：详细沟通了健康管理方案，客户表示理解并愿意配合执行。现场解答了客户的疑问。',
                    complianceRating: {
                        communication: 5,
                        attitude: 5,
                        cooperation: 5
                    },
                    operatorName: '当前操作员',
                    followupCreated: true,
                    relatedPlanId: plan.id,
                    planExecuted: true
                };
                
                callRecordsData.push(newRecord);
                
                plan.status = 'completed';
                plan.executed = true;
                plan.executedRecordId = newRecord.id;
                
                renderFollowupPlans();
                refreshCallRecords();
                updateFollowupOverview();
                
                showMessage('面访随访完成，记录已保存', 'success');
            }, 2500);
        }

        function executeVideoFollowup(plan) {
            showMessage('正在启动视频通话...', 'info');
            
            setTimeout(() => {
                const duration = Math.floor(Math.random() * 25) + 10; // 10-35分钟
                const newRecord = {
                    id: Date.now(),
                    customerId: currentCustomerId,
                    callTime: new Date().toLocaleString(),
                    duration: duration,
                    callType: 'outbound',
                    method: 'video',
                    status: 'completed',
                    content: `执行计划：${plan.title}\n视频通话内容：${plan.description}，通过视频详细展示了注意事项。`,
                    transcription: '视频通话记录：医生通过视频演示了健康管理要点，客户能清楚理解并提出了相关问题。',
                    complianceRating: {
                        communication: 5,
                        attitude: 4,
                        cooperation: 5
                    },
                    operatorName: '当前操作员',
                    followupCreated: true,
                    relatedPlanId: plan.id,
                    planExecuted: true
                };
                
                callRecordsData.push(newRecord);
                
                plan.status = 'completed';
                plan.executed = true;
                plan.executedRecordId = newRecord.id;
                
                renderFollowupPlans();
                refreshCallRecords();
                updateFollowupOverview();
                
                showMessage('视频随访完成，记录已保存', 'success');
            }, 3000);
        }

        function makeOutboundCallForPlan(plan) {
            // 为特定计划执行电话外呼
            showMessage(`正在为计划"${plan.title}"拨打电话...`, 'info');
            
            setTimeout(() => {
                if (Math.random() > 0.3) { // 70% 概率接通
                    showMessage('通话已接通，正在记录通话内容...', 'success');
                    startCallRecordingForPlan(plan);
                } else {
                    showMessage('客户未接听，已自动记录未接通话记录', 'warning');
                    addCallRecordForPlan(plan, 'no_answer', 0, '客户未接听电话，计划执行未完成');
                }
            }, 2000);
        }

        function startCallRecordingForPlan(plan) {
            // 模拟通话过程
            const callDuration = Math.floor(Math.random() * 15) + 5; // 5-20分钟
            
            setTimeout(() => {
                addCallRecordForPlan(plan, 'completed', callDuration, `执行计划：${plan.title}\n${plan.description}\n客户配合度良好，详细沟通了相关事项。`);
                
                // 更新计划状态
                plan.status = 'completed';
                plan.executed = true;
                plan.executedRecordId = callRecordsData[callRecordsData.length - 1].id;
                
                renderFollowupPlans();
                updateFollowupOverview();
            }, callDuration * 100); // 模拟通话时间（加速）
        }

        function addCallRecordForPlan(plan, status, duration, content) {
            const newRecord = {
                id: Date.now(),
                customerId: currentCustomerId,
                callTime: new Date().toLocaleString(),
                duration: duration,
                callType: 'outbound',
                method: 'phone',
                status: status,
                content: content,
                transcription: status === 'completed' ? '医生：详细沟通了计划内容...\n客户：我明白了，会按照建议执行。' : '',
                complianceRating: status === 'completed' ? {
                    communication: 4 + Math.floor(Math.random() * 2),
                    attitude: 4 + Math.floor(Math.random() * 2),
                    cooperation: 4 + Math.floor(Math.random() * 2)
                } : null,
                operatorName: '当前操作员',
                followupCreated: true,
                relatedPlanId: plan.id,
                planExecuted: true
            };
            
            callRecordsData.push(newRecord);
            refreshCallRecords();
            
            if (status === 'completed') {
                showMessage('通话完成，随访记录已保存', 'success');
            }
        }

        function editPlan(planId) {
            const plan = followupPlansData.find(p => p.id === planId);
            if (plan) {
                showEditPlanModal(plan);
            }
        }

        function deletePlan(planId) {
            const plan = followupPlansData.find(p => p.id === planId);
            if (plan && confirm(`确定要删除随访计划"${plan.title}"吗？`)) {
                const index = followupPlansData.findIndex(p => p.id === planId);
                if (index > -1) {
                    followupPlansData.splice(index, 1);
                    renderFollowupPlans();
                    updateFollowupOverview();
                    showMessage('随访计划已删除', 'success');
                }
            }
        }

        function viewAllFollowupRecords() {
            showMessage('查看全部随访记录功能开发中...', 'info');
        }

        // =============== 模态框功能 ===============
        
        // showCallDetailsModal函数已删除
        
        // 星级评价点击事件
        function addStarRatingEvents() {
            document.querySelectorAll('.star-rating').forEach(rating => {
                const stars = rating.querySelectorAll('i');
                stars.forEach((star, index) => {
                    star.addEventListener('click', () => {
                        const value = index + 1;
                        rating.setAttribute('data-rating', value);
                        
                        // 更新星星显示
                        stars.forEach((s, i) => {
                            if (i < value) {
                                s.classList.remove('text-muted');
                                s.classList.add('text-warning');
                            } else {
                                s.classList.remove('text-warning');
                                s.classList.add('text-muted');
                            }
                        });
                    });
                    
                    star.addEventListener('mouseenter', () => {
                        const value = index + 1;
                        stars.forEach((s, i) => {
                            if (i < value) {
                                s.classList.add('text-warning');
                                s.classList.remove('text-muted');
                            } else {
                                s.classList.add('text-muted');
                                s.classList.remove('text-warning');
                            }
                        });
                    });
                });
                
                rating.addEventListener('mouseleave', () => {
                    const currentRating = parseInt(rating.getAttribute('data-rating'));
                    stars.forEach((s, i) => {
                        if (i < currentRating) {
                            s.classList.add('text-warning');
                            s.classList.remove('text-muted');
                        } else {
                            s.classList.add('text-muted');
                            s.classList.remove('text-warning');
                        }
                    });
                });
            });
        }
        
        // saveAllChanges函数已删除
        
        // 辅助函数：计算时间差
        function getTimeAgo(date) {
            const now = new Date();
            const diffMs = now - date;
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            
            if (diffDays > 0) {
                return `${diffDays}天前`;
            } else if (diffHours > 0) {
                return `${diffHours}小时前`;
            } else {
                return '刚刚';
            }
        }
        
        // 保存通话记录修改
        function saveCallRecordChanges(recordId) {
            const form = document.getElementById('callRecordEditForm');
            const formData = new FormData(form);
            
            // 这里可以添加保存逻辑
            showMessage('通话记录修改已保存', 'success');
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('callDetailsModal'));
            modal.hide();
        }

        // 统一的录音与转文字综合模态框
        function showRecordingAndTranscriptionModal(record) {
            const modalHtml = `
                <div class="modal fade" id="recordingAndTranscriptionModal" tabindex="-1">
                    <div class="modal-dialog modal-xl">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-headphones me-2"></i>录音播放与转文字
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <!-- 基本信息 -->
                                <div class="recording-info mb-4">
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="d-flex justify-content-between align-items-center">
                                                <strong>通话时间：</strong>
                                                <span>${record.callTime}</span>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="d-flex justify-content-between align-items-center">
                                                <strong>随访时长：</strong>
                                                <span>${record.duration}分钟</span>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="d-flex justify-content-between align-items-center">
                                                <strong>操作人员：</strong>
                                                <span>${record.operatorName || record.operator || '未知'}</span>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="d-flex justify-content-between align-items-center">
                                                <strong>通话状态：</strong>
                                                <span class="badge bg-${record.status === 'completed' ? 'success' : 'warning'}">
                                                    ${record.status === 'completed' ? '通话完成' : '异常结束'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- 选项卡导航 -->
                                <ul class="nav nav-tabs mb-3" id="recordingTabs" role="tablist">
                                    <li class="nav-item" role="presentation">
                                        <button class="nav-link active" id="recording-player-tab" data-bs-toggle="tab" 
                                                data-bs-target="#recording-player" type="button" role="tab">
                                            <i class="fas fa-play-circle me-1"></i>录音播放
                                        </button>
                                    </li>
                                    <li class="nav-item" role="presentation">
                                        <button class="nav-link" id="transcription-view-tab" data-bs-toggle="tab" 
                                                data-bs-target="#transcription-view" type="button" role="tab">
                                            <i class="fas fa-file-alt me-1"></i>转文字内容
                                        </button>
                                    </li>
                                    <li class="nav-item" role="presentation">
                                        <button class="nav-link" id="analysis-view-tab" data-bs-toggle="tab" 
                                                data-bs-target="#analysis-view" type="button" role="tab">
                                            <i class="fas fa-chart-line me-1"></i>质量分析
                                        </button>
                                    </li>
                                </ul>
                                
                                <!-- 选项卡内容 -->
                                <div class="tab-content" id="recordingTabContent">
                                    <!-- 录音播放选项卡 -->
                                    <div class="tab-pane fade show active" id="recording-player" role="tabpanel">
                                        <div class="audio-player-container">
                                            <audio id="recording-audio-${record.id}" controls style="width: 100%; margin-bottom: 16px;">
                                                <source src="data:audio/mpeg;base64,${record.recordingData || ''}" type="audio/mpeg">
                                                您的浏览器不支持音频播放。
                                            </audio>
                                            
                                            <div class="player-controls">
                                                <div class="speed-controls mb-3">
                                                    <label class="form-label">播放速度：</label>
                                                    <div class="btn-group" role="group">
                                                        <input type="radio" class="btn-check" name="playback-speed-${record.id}" id="speed-05-${record.id}" value="0.5">
                                                        <label class="btn btn-outline-secondary btn-sm" for="speed-05-${record.id}">0.5x</label>
                                                        
                                                        <input type="radio" class="btn-check" name="playback-speed-${record.id}" id="speed-1-${record.id}" value="1" checked>
                                                        <label class="btn btn-outline-secondary btn-sm" for="speed-1-${record.id}">1x</label>
                                                        
                                                        <input type="radio" class="btn-check" name="playback-speed-${record.id}" id="speed-15-${record.id}" value="1.5">
                                                        <label class="btn btn-outline-secondary btn-sm" for="speed-15-${record.id}">1.5x</label>
                                                        
                                                        <input type="radio" class="btn-check" name="playback-speed-${record.id}" id="speed-2-${record.id}" value="2">
                                                        <label class="btn btn-outline-secondary btn-sm" for="speed-2-${record.id}">2x</label>
                                                    </div>
                                                </div>
                                                
                                                <div class="recording-actions d-flex gap-2">
                                                    <button class="btn btn-outline-primary btn-sm" onclick="downloadRecording('${record.id}')">
                                                        <i class="fas fa-download me-1"></i>下载录音
                                                    </button>
                                                    <button class="btn btn-outline-success btn-sm" onclick="exportRecording('${record.id}')">
                                                        <i class="fas fa-file-export me-1"></i>导出
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <!-- 转文字内容选项卡 -->
                                    <div class="tab-pane fade" id="transcription-view" role="tabpanel">
                                        ${record.transcription ? `
                                        <div class="transcription-content">
                                            <div class="d-flex justify-content-between align-items-center mb-3">
                                                <div>
                                                    <strong>录音转文字内容</strong>
                                                    <small class="text-muted ms-2">（字符数：${record.transcription.length}）</small>
                                                </div>
                                                <div class="btn-group btn-group-sm">
                                                    <button class="btn btn-outline-primary" onclick="copyTranscription('${record.id}')">
                                                        <i class="fas fa-copy me-1"></i>复制文字
                                                    </button>
                                                    <button class="btn btn-outline-success" onclick="exportTranscription('${record.id}')">
                                                        <i class="fas fa-download me-1"></i>导出文档
                                                    </button>
                                                    <button class="btn btn-outline-info" onclick="editTranscription('${record.id}')">
                                                        <i class="fas fa-edit me-1"></i>编辑文字
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            <!-- 搜索功能 -->
                                            <div class="search-controls mb-3">
                                                <div class="input-group">
                                                    <input type="text" class="form-control" id="transcription-search-${record.id}" 
                                                           placeholder="搜索关键词..." onkeyup="searchInTranscription('${record.id}', this.value)">
                                                    <button class="btn btn-outline-secondary" type="button" onclick="clearTranscriptionSearch('${record.id}')">
                                                        <i class="fas fa-times"></i>
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            <div class="transcription-text border rounded p-3 bg-light" 
                                                 id="transcription-content-${record.id}"
                                                 style="max-height: 500px; overflow-y: auto; white-space: pre-wrap; font-family: monospace; line-height: 1.8;">
                                                ${record.transcription}
                                            </div>
                                        </div>
                                        ` : `
                                        <div class="text-center text-muted py-5">
                                            <i class="fas fa-file-alt fa-3x mb-3"></i>
                                            <h5>暂无转文字内容</h5>
                                            <p>录音转文字功能正在处理中，请稍后查看。</p>
                                            <button class="btn btn-primary" onclick="processTranscription('${record.id}')">
                                                <i class="fas fa-cogs me-1"></i>开始转文字
                                            </button>
                                        </div>
                                        `}
                                    </div>
                                    
                                    <!-- 质量分析选项卡 -->
                                    <div class="tab-pane fade" id="analysis-view" role="tabpanel">
                                        <div class="quality-analysis">
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <div class="card">
                                                        <div class="card-header">
                                                            <h6 class="mb-0"><i class="fas fa-microphone me-2"></i>录音质量</h6>
                                                        </div>
                                                        <div class="card-body">
                                                            <div class="mb-3">
                                                                <div class="d-flex justify-content-between">
                                                                    <span>音频清晰度</span>
                                                                    <span class="badge bg-success">优秀</span>
                                                                </div>
                                                                <div class="progress mt-1">
                                                                    <div class="progress-bar bg-success" style="width: 92%"></div>
                                                                </div>
                                                            </div>
                                                            <div class="mb-3">
                                                                <div class="d-flex justify-content-between">
                                                                    <span>噪音水平</span>
                                                                    <span class="badge bg-info">良好</span>
                                                                </div>
                                                                <div class="progress mt-1">
                                                                    <div class="progress-bar bg-info" style="width: 78%"></div>
                                                                </div>
                                                            </div>
                                                            <div class="mb-3">
                                                                <div class="d-flex justify-content-between">
                                                                    <span>语音识别准确率</span>
                                                                    <span class="badge bg-primary">89%</span>
                                                                </div>
                                                                <div class="progress mt-1">
                                                                    <div class="progress-bar bg-primary" style="width: 89%"></div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div class="col-md-6">
                                                    <div class="card">
                                                        <div class="card-header">
                                                            <h6 class="mb-0"><i class="fas fa-comments me-2"></i>通话分析</h6>
                                                        </div>
                                                        <div class="card-body">
                                                            <div class="mb-3">
                                                                <strong>关键词频率：</strong>
                                                                <div class="mt-2">
                                                                    <span class="badge bg-primary me-1">治疗 (8次)</span>
                                                                    <span class="badge bg-info me-1">健康 (6次)</span>
                                                                    <span class="badge bg-success me-1">复查 (4次)</span>
                                                                    <span class="badge bg-warning me-1">配合 (3次)</span>
                                                                </div>
                                                            </div>
                                                            <div class="mb-3">
                                                                <strong>情感倾向：</strong>
                                                                <div class="mt-2">
                                                                    <span class="badge bg-success">积极 (75%)</span>
                                                                    <span class="badge bg-warning">中性 (20%)</span>
                                                                    <span class="badge bg-danger">消极 (5%)</span>
                                                                </div>
                                                            </div>
                                                            <div class="mb-3">
                                                                <strong>客户配合度评分：</strong>
                                                                <div class="mt-2">
                                                                    ${'★'.repeat(record.complianceRating?.overall || 4)}${'☆'.repeat(5-(record.complianceRating?.overall || 4))} 
                                                                    (${record.complianceRating?.overall || 4}/5)
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                                <button type="button" class="btn btn-primary" onclick="copyTranscription('${record.id}')">
                                    <i class="fas fa-copy me-1"></i>复制转文字
                                </button>
                                <button type="button" class="btn btn-success" onclick="downloadRecording('${record.id}')">
                                    <i class="fas fa-download me-1"></i>下载录音
                                </button>
                                <button type="button" class="btn btn-info" onclick="exportBothContent('${record.id}')">
                                    <i class="fas fa-file-export me-1"></i>导出全部内容
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            // 移除已存在的模态框
            const existingModal = document.getElementById('recordingAndTranscriptionModal');
            if (existingModal) {
                existingModal.remove();
            }

            document.body.insertAdjacentHTML('beforeend', modalHtml);
            
            // 显示模态框
            const modal = new bootstrap.Modal(document.getElementById('recordingAndTranscriptionModal'));
            modal.show();
            
            // 设置播放速度控制
            setTimeout(() => {
                setupPlaybackSpeedControls(record.id);
            }, 100);
        }
        
        // 保持向后兼容的简化函数
        function showTranscriptionModal(record) {
            showRecordingAndTranscriptionModal(record);
        }

        function copyTranscription(callId) {
            const record = callRecordsData.find(r => r.id == callId);
            if (record && record.transcription) {
                navigator.clipboard.writeText(record.transcription).then(() => {
                    showMessage('录音转文字内容已复制到剪贴板', 'success');
                }).catch(() => {
                    showMessage('复制失败，请手动复制', 'error');
                });
            }
        }

        function exportTranscription(callId) {
            const record = callRecordsData.find(r => r.id == callId);
            if (record && record.transcription) {
                const content = `随访记录转文字\n\n随访时间：${record.callTime}\n随访时长：${record.duration}分钟\n操作人员：${record.operatorName}\n\n录音转文字内容：\n${record.transcription}`;
                
                const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `随访记录_${record.callTime.replace(/[:\s]/g, '_')}.txt`;
                link.click();
                
                showMessage('录音转文字已导出为文档', 'success');
            }
        }
        
        // === 新增的录音与转文字统一模态框辅助函数 ===
        
        // 设置播放速度控制
        function setupPlaybackSpeedControls(recordId) {
            const audio = document.getElementById(`recording-audio-${recordId}`);
            const speedButtons = document.querySelectorAll(`input[name="playback-speed-${recordId}"]`);
            
            if (audio && speedButtons.length > 0) {
                speedButtons.forEach(button => {
                    button.addEventListener('change', function() {
                        if (this.checked) {
                            audio.playbackRate = parseFloat(this.value);
                        }
                    });
                });
            }
        }
        
        // 在转文字内容中搜索
        function searchInTranscription(recordId, searchTerm) {
            const contentElement = document.getElementById(`transcription-content-${recordId}`);
            const record = callRecordsData.find(r => r.id == recordId);
            
            if (!contentElement || !record || !record.transcription) return;
            
            if (!searchTerm.trim()) {
                contentElement.innerHTML = record.transcription;
                return;
            }
            
            // 高亮搜索结果
            const highlightedText = record.transcription.replace(
                new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'),
                '<mark class="bg-warning">$1</mark>'
            );
            
            contentElement.innerHTML = highlightedText;
        }
        
        // 清除转文字搜索
        function clearTranscriptionSearch(recordId) {
            const searchInput = document.getElementById(`transcription-search-${recordId}`);
            const contentElement = document.getElementById(`transcription-content-${recordId}`);
            const record = callRecordsData.find(r => r.id == recordId);
            
            if (searchInput) searchInput.value = '';
            if (contentElement && record && record.transcription) {
                contentElement.innerHTML = record.transcription;
            }
        }
        
        // 编辑转文字内容
        function editTranscription(recordId) {
            const record = callRecordsData.find(r => r.id == recordId);
            if (!record || !record.transcription) return;
            
            const contentElement = document.getElementById(`transcription-content-${recordId}`);
            if (!contentElement) return;
            
            // 创建编辑区域
            const textarea = document.createElement('textarea');
            textarea.className = 'form-control';
            textarea.style.minHeight = '500px';
            textarea.style.fontFamily = 'monospace';
            textarea.style.lineHeight = '1.8';
            textarea.value = record.transcription;
            
            // 替换显示元素
            const parent = contentElement.parentNode;
            parent.replaceChild(textarea, contentElement);
            
            // 添加保存和取消按钮
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'mt-3 d-flex gap-2';
            buttonContainer.innerHTML = `
                <button class="btn btn-success" onclick="saveTranscriptionEdit('${recordId}')">
                    <i class="fas fa-save me-1"></i>保存修改
                </button>
                <button class="btn btn-secondary" onclick="cancelTranscriptionEdit('${recordId}')">
                    <i class="fas fa-times me-1"></i>取消编辑
                </button>
            `;
            parent.appendChild(buttonContainer);
        }
        
        // 保存转文字编辑
        function saveTranscriptionEdit(recordId) {
            const record = callRecordsData.find(r => r.id == recordId);
            if (!record) return;
            
            const textarea = document.querySelector(`#recordingAndTranscriptionModal textarea`);
            if (textarea) {
                record.transcription = textarea.value;
                showMessage('转文字内容已保存', 'success');
                // 重新显示模态框
                showRecordingAndTranscriptionModal(record);
            }
        }
        
        // 取消转文字编辑
        function cancelTranscriptionEdit(recordId) {
            const record = callRecordsData.find(r => r.id == recordId);
            if (record) {
                // 重新显示模态框
                showRecordingAndTranscriptionModal(record);
            }
        }
        
        // 开始转文字处理
        function processTranscription(recordId) {
            showMessage('正在处理录音转文字，请稍候...', 'info');
            
            // 模拟转文字处理
            setTimeout(() => {
                const record = callRecordsData.find(r => r.id == recordId);
                if (record) {
                    record.transcription = '模拟转文字内容：医生：您好，这次随访主要了解您的恢复情况。\n客户：感觉比之前好多了，按时吃药了。\n医生：很好，请继续保持，下次复查记得提前预约。';
                    showMessage('录音转文字处理完成', 'success');
                    showRecordingAndTranscriptionModal(record);
                }
            }, 2000);
        }
        
        // 导出所有内容（录音信息+转文字）
        function exportBothContent(recordId) {
            const record = callRecordsData.find(r => r.id == recordId);
            if (!record) return;
            
            const content = `
通话录音报告
================

基本信息:
- 通话时间: ${record.callTime}
- 随访时长: ${record.duration}分钟
- 操作人员: ${record.operatorName || record.operator || '未知'}
- 通话状态: ${record.status === 'completed' ? '通话完成' : '异常结束'}

${record.transcription ? `
录音转文字内容:
================
${record.transcription}
` : '暂无转文字内容'}

质量分析:
================
- 音频清晰度: 优秀 (92%)
- 噪音水平: 良好 (78%)  
- 语音识别准确率: 89%
- 客户配合度评分: ${record.complianceRating?.overall || 4}/5

生成时间: ${new Date().toLocaleString('zh-CN')}
            `.trim();
            
            const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `通话录音报告_${record.callTime.replace(/[:\s]/g, '_')}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            showMessage('通话录音报告已导出', 'success');
        }

        function showCreateFollowupModal() {
            const modalHtml = `
                <div class="modal fade" id="createFollowupModal" tabindex="-1">
                    <div class="modal-dialog modal-lg">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-plus me-2"></i>手动创建随访记录
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <form id="createFollowupForm">
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label">联系方式 <span class="text-danger">*</span></label>
                                                <select class="form-select" id="contactMethod" required>
                                                    <option value="">请选择联系方式</option>
                                                    <option value="phone">电话联系</option>
                                                    <option value="wechat">微信联系</option>
                                                    <option value="sms">短信联系</option>
                                                    <option value="visit">面访</option>
                                                    <option value="other">其他方式</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label">联系结果 <span class="text-danger">*</span></label>
                                                <select class="form-select" id="contactResult" required>
                                                    <option value="">请选择联系结果</option>
                                                    <option value="completed">成功联系</option>
                                                    <option value="failed">联系失败</option>
                                                    <option value="no_answer">无人接听</option>
                                                    <option value="busy">用户忙碌</option>
                                                    <option value="refused">拒绝接听</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label">联系时间 <span class="text-danger">*</span></label>
                                                <input type="datetime-local" class="form-control" id="contactTime" required>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label">通话时长（分钟）</label>
                                                <input type="number" class="form-control" id="callDuration" min="0" max="120" placeholder="如适用">
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="mb-3">
                                        <label class="form-label">随访内容 <span class="text-danger">*</span></label>
                                        <textarea class="form-control" id="followupContent" rows="4" 
                                            placeholder="请详细记录本次随访的内容、客户反馈、健康状况等信息..." required></textarea>
                                    </div>
                                    
                                    <div class="mb-3">
                                        <label class="form-label">关联随访计划</label>
                                        <select class="form-select" id="relatedPlan">
                                            <option value="">选择相关的随访计划（可选）</option>
                                        </select>
                                    </div>
                                    
                                    <div id="planDetailsPreview" class="mb-3" style="display: none;">
                                        <div class="card bg-light">
                                            <div class="card-header py-2">
                                                <h6 class="mb-0"><i class="fas fa-info-circle me-2"></i>计划详情预览</h6>
                                            </div>
                                            <div class="card-body py-2">
                                                <div class="row">
                                                    <div class="col-md-6">
                                                        <small class="text-muted">计划标题：</small>
                                                        <div id="previewTitle" class="fw-bold mb-1"></div>
                                                        <small class="text-muted">计划类型：</small>
                                                        <div id="previewType" class="mb-1"></div>
                                                        <small class="text-muted">随访方式：</small>
                                                        <div id="previewMethod" class="mb-1"></div>
                                                    </div>
                                                    <div class="col-md-6">
                                                        <small class="text-muted">计划时间：</small>
                                                        <div id="previewDateTime" class="mb-1"></div>
                                                        <small class="text-muted">优先级：</small>
                                                        <div id="previewPriority" class="mb-1"></div>
                                                        <small class="text-muted">创建人：</small>
                                                        <div id="previewCreator" class="mb-1"></div>
                                                    </div>
                                                </div>
                                                <div id="previewDescription" class="mt-2" style="display: none;">
                                                    <small class="text-muted">计划描述：</small>
                                                    <div class="text-dark"></div>
                                                </div>
                                                <div id="previewNotes" class="mt-1" style="display: none;">
                                                    <small class="text-muted">备注：</small>
                                                    <div class="text-dark"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="mb-3" id="complianceSection" style="display: none;">
                                        <label class="form-label">客户配合度评价</label>
                                        <div class="row">
                                            <div class="col-md-4">
                                                <label class="form-label small">沟通配合度</label>
                                                <select class="form-select form-select-sm" id="communicationRating">
                                                    <option value="5">★★★★★ 非常配合</option>
                                                    <option value="4">★★★★☆ 比较配合</option>
                                                    <option value="3" selected>★★★☆☆ 一般配合</option>
                                                    <option value="2">★★☆☆☆ 不太配合</option>
                                                    <option value="1">★☆☆☆☆ 很不配合</option>
                                                </select>
                                            </div>
                                            <div class="col-md-4">
                                                <label class="form-label small">态度配合度</label>
                                                <select class="form-select form-select-sm" id="attitudeRating">
                                                    <option value="5">★★★★★ 非常配合</option>
                                                    <option value="4">★★★★☆ 比较配合</option>
                                                    <option value="3" selected>★★★☆☆ 一般配合</option>
                                                    <option value="2">★★☆☆☆ 不太配合</option>
                                                    <option value="1">★☆☆☆☆ 很不配合</option>
                                                </select>
                                            </div>
                                            <div class="col-md-4">
                                                <label class="form-label small">执行配合度</label>
                                                <select class="form-select form-select-sm" id="cooperationRating">
                                                    <option value="5">★★★★★ 非常配合</option>
                                                    <option value="4">★★★★☆ 比较配合</option>
                                                    <option value="3" selected>★★★☆☆ 一般配合</option>
                                                    <option value="2">★★☆☆☆ 不太配合</option>
                                                    <option value="1">★☆☆☆☆ 很不配合</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </form>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                                <button type="button" class="btn btn-primary" onclick="submitManualFollowupRecord()">
                                    <i class="fas fa-save me-1"></i>保存记录
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const modal = new bootstrap.Modal(document.getElementById('createFollowupModal'));
            modal.show();
            
            // 初始化表单
            initializeManualFollowupForm();
        }

        function initializeManualFollowupForm() {
            // 设置当前时间为默认联系时间
            const now = new Date();
            const datetime = now.toISOString().slice(0, 16);
            document.getElementById('contactTime').value = datetime;
            
            // 加载相关的随访计划选项
            loadRelatedPlansForManualRecord();
            
            // 监听联系结果变化，显示/隐藏配合度评价
            document.getElementById('contactResult').addEventListener('change', function() {
                const complianceSection = document.getElementById('complianceSection');
                if (this.value === 'completed') {
                    complianceSection.style.display = 'block';
                } else {
                    complianceSection.style.display = 'none';
                }
            });
        }

        function loadRelatedPlansForManualRecord() {
            const select = document.getElementById('relatedPlan');
            if (!select) return;
            
            // 清空现有选项（保留默认选项）
            while (select.children.length > 1) {
                select.removeChild(select.lastChild);
            }
            
            // 获取当前客户的待执行计划
            const plans = followupPlansData.filter(plan => 
                plan.customerId === currentCustomerId && 
                plan.status === 'pending'
            );
            
            plans.forEach(plan => {
                const methodInfo = followupMethods.find(m => m.id === plan.method) || { name: '电话随访' };
                const priorityText = {
                    'high': '高',
                    'medium': '中', 
                    'low': '低'
                }[plan.priority] || '中';
                
                const option = document.createElement('option');
                option.value = plan.id;
                option.textContent = `${plan.title} | ${plan.scheduledDate} ${plan.scheduledTime} | ${plan.type} | ${methodInfo.name} | 优先级:${priorityText} | 创建人:${plan.createdBy}`;
                option.setAttribute('data-plan-id', plan.id);
                option.setAttribute('data-plan-title', plan.title);
                option.setAttribute('data-plan-type', plan.type);
                option.setAttribute('data-plan-method', methodInfo.name);
                option.setAttribute('data-plan-priority', plan.priority);
                option.setAttribute('data-plan-description', plan.description || '');
                option.setAttribute('data-plan-notes', plan.notes || '');
                select.appendChild(option);
            });
            
            // 添加事件监听器，当选择计划时显示详细信息
            select.addEventListener('change', function() {
                showPlanDetailsPreview(this.value);
            });
        }

        function showPlanDetailsPreview(planId) {
            const previewContainer = document.getElementById('planDetailsPreview');
            if (!previewContainer) return;
            
            if (!planId) {
                previewContainer.style.display = 'none';
                return;
            }
            
            const plan = followupPlansData.find(p => p.id == planId);
            if (!plan) {
                previewContainer.style.display = 'none';
                return;
            }
            
            const methodInfo = followupMethods.find(m => m.id === plan.method) || { name: '电话随访' };
            const priorityText = {
                'high': '高',
                'medium': '中', 
                'low': '低'
            }[plan.priority] || '中';
            
            const priorityClass = {
                'high': 'text-danger',
                'medium': 'text-warning',
                'low': 'text-success'
            }[plan.priority] || 'text-warning';
            
            // 填充预览信息
            document.getElementById('previewTitle').textContent = plan.title;
            document.getElementById('previewType').textContent = plan.type;
            document.getElementById('previewMethod').textContent = methodInfo.name;
            document.getElementById('previewDateTime').textContent = `${plan.scheduledDate} ${plan.scheduledTime}`;
            document.getElementById('previewPriority').innerHTML = `<span class="${priorityClass}">${priorityText}</span>`;
            document.getElementById('previewCreator').textContent = plan.createdBy;
            
            // 处理描述和备注
            const descriptionContainer = document.getElementById('previewDescription');
            const notesContainer = document.getElementById('previewNotes');
            
            if (plan.description && plan.description.trim()) {
                descriptionContainer.querySelector('.text-dark').textContent = plan.description;
                descriptionContainer.style.display = 'block';
            } else {
                descriptionContainer.style.display = 'none';
            }
            
            if (plan.notes && plan.notes.trim()) {
                notesContainer.querySelector('.text-dark').textContent = plan.notes;
                notesContainer.style.display = 'block';
            } else {
                notesContainer.style.display = 'none';
            }
            
            // 显示预览容器
            previewContainer.style.display = 'block';
        }

        function submitManualFollowupRecord() {
            const form = document.getElementById('createFollowupForm');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            
            const method = document.getElementById('contactMethod').value;
            const result = document.getElementById('contactResult').value;
            const time = document.getElementById('contactTime').value;
            const duration = document.getElementById('callDuration').value || 0;
            const content = document.getElementById('followupContent').value;
            const relatedPlanId = document.getElementById('relatedPlan').value;
            
            // 创建随访记录
            const newRecord = {
                id: Date.now(),
                customerId: currentCustomerId,
                callTime: new Date(time).toLocaleString('zh-CN'),
                duration: parseInt(duration),
                callType: 'manual',
                method: method,
                status: result,
                content: content,
                transcription: '',
                complianceRating: result === 'completed' ? {
                    communication: parseInt(document.getElementById('communicationRating').value),
                    attitude: parseInt(document.getElementById('attitudeRating').value),
                    cooperation: parseInt(document.getElementById('cooperationRating').value)
                } : null,
                operatorName: '当前操作员',
                followupCreated: true,
                hasRecording: false,
                recordingId: null,
                relatedPlanId: relatedPlanId || null,
                manualCreated: true
            };
            
            callRecordsData.unshift(newRecord);
            
            // 如果关联了计划，更新计划状态
            if (relatedPlanId && result === 'completed') {
                const plan = followupPlansData.find(p => p.id === relatedPlanId);
                if (plan) {
                    plan.status = 'completed';
                    plan.executed = true;
                    plan.executedRecordId = newRecord.id;
                }
            }
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('createFollowupModal'));
            if (modal) {
                modal.hide();
                setTimeout(() => {
                    const modalElement = document.getElementById('createFollowupModal');
                    if (modalElement) {
                        modalElement.remove();
                    }
                }, 300);
            }
            
            // 更新显示
            refreshCallRecords();
            renderFollowupPlans();
            updateFollowupOverview();
            
            showMessage('随访记录创建成功', 'success');
        }

        function showScheduleFollowupModal() {
            showMessage('安排随访计划功能开发中...', 'info');
        }



        function showPlanDetailsModal(plan) {
            const methodInfo = followupMethods.find(m => m.id === plan.method) || { name: '电话随访', icon: 'fas fa-phone', color: '#28a745' };
            
            // 添加默认值避免undefined
            const safeTitle = plan.title || '未命名计划';
            const safeDescription = plan.description || '暂无描述';
            const safeScheduledDate = plan.scheduledDate || '未设置';
            const safeScheduledTime = plan.scheduledTime || '未设置';
            const safePriority = plan.priority || 'medium';
            const safeCreatedBy = plan.createdBy || '系统';
            const safeCreatedTime = plan.createdTime || '未记录';
            const safeType = plan.type || '一般随访';
            const safeNotes = plan.notes || '';
            
            const modalHtml = `
                <div class="modal fade" id="planDetailsModal" tabindex="-1">
                    <div class="modal-dialog modal-lg">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="${methodInfo.icon} me-2" style="color: ${methodInfo.color}"></i>随访计划详情
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <div class="row mb-3">
                                    <div class="col-md-8">
                                        <h6>${safeTitle}</h6>
                                        <p class="text-muted">${safeDescription}</p>
                                    </div>
                                    <div class="col-md-4 text-end">
                                        <span class="badge bg-${plan.status === 'completed' ? 'success' : plan.status === 'pending' ? 'warning' : 'secondary'} fs-6">
                                            ${getStatusText(plan.status)}
                                        </span>
                                    </div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-md-6">
                                        <strong>计划时间：</strong>${safeScheduledDate} ${safeScheduledTime}
                                    </div>
                                    <div class="col-md-6">
                                        <strong>随访方式：</strong>
                                        <span style="color: ${methodInfo.color}">
                                            <i class="${methodInfo.icon} me-1"></i>${methodInfo.name}
                                        </span>
                                    </div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-md-6">
                                        <strong>优先级：</strong>${getPriorityText(safePriority)}
                                    </div>
                                    <div class="col-md-6">
                                        <strong>创建人：</strong>${safeCreatedBy}
                                    </div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-md-6">
                                        <strong>创建时间：</strong>${safeCreatedTime}
                                    </div>
                                    <div class="col-md-6">
                                        <strong>随访类型：</strong>${safeType}
                                    </div>
                                </div>
                                ${safeNotes ? `
                                    <div class="mb-3">
                                        <strong>备注：</strong>
                                        <div class="mt-1 p-2 bg-light rounded">${safeNotes}</div>
                                    </div>
                                ` : ''}
                                ${plan.executed && plan.executedRecordId ? `
                                    <div class="mb-3">
                                        <strong>执行状态：</strong>
                                        <div class="mt-1 p-2 bg-success bg-opacity-10 border border-success rounded">
                                            <i class="fas fa-check-circle text-success me-1"></i>
                                            已执行完成 
                                            <!-- 查看执行记录按钮已删除 -->
                                        </div>
                                    </div>
                                ` : ''}
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                                ${plan.status === 'pending' ? `
                                    <button type="button" class="btn btn-primary" onclick="executePlan(${plan.id}); closeModal()">
                                        <i class="${methodInfo.icon} me-1"></i>执行计划
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 移除已存在的模态框
            const existingModal = document.getElementById('planDetailsModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const modal = new bootstrap.Modal(document.getElementById('planDetailsModal'));
            modal.show();
        }

        function showEditPlanModal(plan) {
            showMessage(`编辑计划："${plan.title}"功能开发中`, 'info');
        }

        function showAssociatePlanModal(recordId, availablePlans) {
            const modalHtml = `
                <div class="modal fade" id="associatePlanModal" tabindex="-1">
                    <div class="modal-dialog">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-link me-2"></i>关联随访计划
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <p class="text-muted mb-3">请选择要关联的随访计划：</p>
                                <div class="plan-list">
                                    ${availablePlans.map(plan => {
                                        const methodInfo = followupMethods.find(m => m.id === plan.method) || { name: '电话随访', icon: 'fas fa-phone', color: '#28a745' };
                                        return `
                                            <div class="plan-option border rounded p-3 mb-2" style="cursor: pointer;" onclick="selectPlan(${plan.id})">
                                                <div class="d-flex align-items-center">
                                                    <input type="radio" name="selectedPlan" value="${plan.id}" class="me-3">
                                                    <div class="flex-grow-1">
                                                        <div class="d-flex align-items-center mb-1">
                                                            <i class="${methodInfo.icon} me-2" style="color: ${methodInfo.color}"></i>
                                                            <strong>${plan.title}</strong>
                                                        </div>
                                                        <div class="text-muted small mb-1">${plan.description}</div>
                                                        <div class="small">
                                                            <span class="me-3"><i class="fas fa-calendar me-1"></i>${plan.scheduledDate} ${plan.scheduledTime}</span>
                                                            <span><i class="fas fa-flag me-1"></i>${getPriorityText(plan.priority)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        `;
                                    }).join('')}
                                </div>
                                <hr>
                                <div class="text-center">
                                    <button class="btn btn-outline-primary" onclick="createPlanFromRecord(${recordId}); closeModal()">
                                        <i class="fas fa-plus me-1"></i>创建新计划并关联
                                    </button>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                                <button type="button" class="btn btn-primary" onclick="confirmAssociation(${recordId})" disabled id="confirmAssociateBtn">
                                    <i class="fas fa-link me-1"></i>确认关联
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 移除已存在的模态框
            const existingModal = document.getElementById('associatePlanModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const modal = new bootstrap.Modal(document.getElementById('associatePlanModal'));
            modal.show();
        }

        function selectPlan(planId) {
            // 选中计划选项
            const radio = document.querySelector(`input[value="${planId}"]`);
            if (radio) {
                radio.checked = true;
                document.getElementById('confirmAssociateBtn').disabled = false;
            }
        }

        function confirmAssociation(recordId) {
            const selectedPlan = document.querySelector('input[name="selectedPlan"]:checked');
            if (!selectedPlan) {
                showMessage('请选择要关联的计划', 'warning');
                return;
            }
            
            const planId = parseInt(selectedPlan.value);
            const record = callRecordsData.find(r => r.id === recordId);
            const plan = followupPlansData.find(p => p.id === planId);
            
            if (record && plan) {
                // 关联记录到计划
                record.relatedPlanId = planId;
                record.planExecuted = false; // 标记为关联但未通过计划执行
                
                refreshCallRecords();
                closeModal();
                showMessage(`已将记录关联到计划"${plan.title}"`, 'success');
            }
        }

        function closeModal() {
            const modals = document.querySelectorAll('.modal.show');
            modals.forEach(modal => {
                const bsModal = bootstrap.Modal.getInstance(modal);
                if (bsModal) {
                    bsModal.hide();
                }
            });
        }

        // =============== 初始化和更新函数 ===============
        
        function initializeFollowupPanel() {
            console.log('初始化随访操作面板...');
            
            // 检查数据加载状态
            if (typeof followupMethods === 'undefined') {
                console.error('followupMethods 未定义，请检查 enhanced-followup-data.js 是否正确加载');
                return;
            }
            
            if (typeof callRecordsData === 'undefined') {
                console.error('callRecordsData 未定义，请检查 enhanced-followup-data.js 是否正确加载');
                return;
            }
            
            if (typeof followupPlansData === 'undefined') {
                console.error('followupPlansData 未定义，请检查 enhanced-followup-data.js 是否正确加载');
                return;
            }
            
            console.log('随访方式配置:', followupMethods);
            console.log('通话记录数据:', callRecordsData ? callRecordsData.length : 0, '条');
            console.log('随访计划数据:', followupPlansData ? followupPlansData.length : 0, '条');
            
            // 初始化录音数据关联
            initializeRecordingData();
            
            // 更新客户信息
            updateCustomerContactInfo();
            
            // 自动生成二维码
            generatePhoneQR();
            
            // 初始化通话记录
            refreshCallRecords();
            
            // 初始化随访管理（包含待办任务）
            renderPendingTasks();
            renderIntegratedTasksAndRecords();
            renderFollowupPlans();
            updateFollowupOverview();
            
            // 确保默认显示最近任务视图
            setTimeout(() => {
                debugDOMElements();
                
                if (typeof window.switchTaskView === 'function') {
                    window.switchTaskView('recent');
                } else {
                    console.error('switchTaskView函数未定义！');
                }
            }, 300);
            

            
            // 渲染历史随访记录预览
            renderFollowupRecordsPreview();
            
            // 初始化日历渲染（确保数据可见）
            setTimeout(() => {
                // 强制设置为2025年7月
                calendarCurrentDate = new Date(2025, 6, 1);
                console.log('强制设置日历日期为:', calendarCurrentDate);
                renderCalendar();
            }, 100);
            
            console.log('随访操作面板初始化完成');
        }

        // 初始化录音数据关联
        function initializeRecordingData() {
            console.log('初始化录音数据关联...');
            
            // 确保录音数据存在
            if (typeof callRecordingData === 'undefined') {
                console.error('callRecordingData 未定义');
                return;
            }
            
            // 为通话记录添加录音信息
            if (callRecordsData && callRecordsData.length > 0) {
                callRecordsData.forEach((record, index) => {
                    if (index < 3) {
                        const recordingId = `REC00${index + 1}`;
                        record.recordingId = recordingId;
                        record.hasRecording = true;
                        record.recordingData = callRecordingData[recordingId];
                        console.log(`为记录 ${record.id} 添加录音 ${recordingId}`);
                    } else {
                        record.hasRecording = false;
                    }
                });
                console.log('录音数据关联完成');
            }
        }

        function updateCustomerContactInfo() {
            const customer = getCustomerData(currentCustomerId);
            if (!customer) return;

            // 更新客户基本信息
            const nameEl = document.getElementById('contact-customer-name');
            const phoneEl = document.getElementById('contact-customer-phone');
            const phoneDisplayEl = document.getElementById('customer-phone-display');

            if (nameEl) nameEl.textContent = customer.name;
            if (phoneEl) phoneEl.textContent = formatPhone(customer.phone);
            if (phoneDisplayEl) phoneDisplayEl.textContent = formatPhone(customer.phone);

            // 更新上次联系信息（模拟）
            const lastContactEl = document.getElementById('last-contact-info');
            if (lastContactEl && callRecordsData.length > 0) {
                const latestCall = callRecordsData
                    .filter(r => r.customerId === currentCustomerId)
                    .sort((a, b) => new Date(b.callTime) - new Date(a.callTime))[0];
                
                if (latestCall) {
                    lastContactEl.innerHTML = `<i class="fas fa-clock me-1"></i>上次联系：${latestCall.callTime}`;
                }
            }

            // 更新配合度评分（基于历史通话记录）
            updateComplianceScore();
        }

        function updateComplianceScore() {
            const records = callRecordsData.filter(r => 
                r.customerId === currentCustomerId && 
                r.complianceRating
            );

            if (records.length === 0) return;

            // 计算平均配合度
            const totalRatings = records.reduce((sum, record) => {
                const rating = record.complianceRating;
                return sum + rating.communication + rating.attitude + rating.cooperation;
            }, 0);

            const averageScore = (totalRatings / (records.length * 3)).toFixed(1);
            const fullStars = Math.floor(averageScore);
            const hasHalfStar = averageScore % 1 >= 0.5;

            const scoreValueEl = document.querySelector('.score-value');
            const scoreStarsEl = document.querySelector('.score-stars');

            if (scoreValueEl) scoreValueEl.textContent = averageScore;
            if (scoreStarsEl) {
                let starsHtml = '';
                for (let i = 0; i < 5; i++) {
                    if (i < fullStars) {
                        starsHtml += '<i class="fas fa-star"></i>';
                    } else if (i === fullStars && hasHalfStar) {
                        starsHtml += '<i class="fas fa-star-half-alt"></i>';
                    } else {
                        starsHtml += '<i class="far fa-star"></i>';
                    }
                }
                scoreStarsEl.innerHTML = starsHtml;
            }
        }

        function renderFollowupRecordsPreview() {
            const container = document.getElementById('followup-records-preview');
            if (!container) return;

            // 获取最近3条随访记录（模拟数据）
            const recentRecords = [
                {
                    date: '2024-03-22',
                    type: '血脂异常随访',
                    operator: '李医生',
                    status: 'completed'
                },
                {
                    date: '2024-03-20',
                    type: '体检结果告知',
                    operator: '客服小王',
                    status: 'completed'
                },
                {
                    date: '2024-03-15',
                    type: '健康教育',
                    operator: '李医生',
                    status: 'completed'
                }
            ];

            if (recentRecords.length === 0) {
                container.innerHTML = `
                    <div style="text-align: center; padding: 20px; color: #6c757d;">
                        <i class="fas fa-file-medical fa-2x mb-2"></i>
                        <p>暂无随访记录</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = recentRecords.map(record => `
                <div style="border-bottom: 1px solid #f1f3f4; padding: 12px 0; last-child:border-bottom: none;">
                    <div style="display: flex; justify-content: between; align-items: center; margin-bottom: 4px;">
                        <div style="font-weight: 600; color: #212529;">${record.type}</div>
                        <span style="background: #d4edda; color: #155724; padding: 2px 8px; border-radius: 10px; font-size: 11px;">已完成</span>
                    </div>
                    <div style="font-size: 12px; color: #6c757d;">
                        <span><i class="fas fa-calendar me-1"></i>${record.date}</span>
                        <span style="margin-left: 16px;"><i class="fas fa-user me-1"></i>${record.operator}</span>
                    </div>
                </div>
            `).join('');
        }

        // 新功能函数
        
                 // 健康管理方案全局变量
         let tinymceEditors = {}; // 存储多个编辑器实例
         let healthPlans = {
             // 存储多个方案数据
         };
         
         // 方案类型配置 - 对应实际的模板文件
         const planTypes = {
             'cardiovascular': {
                 name: '心脑血管健康管理方案',
                 icon: 'fas fa-heart-pulse',
                 description: '心脑血管疾病的综合预防、诊疗与康复管理',
                 template: '健康管理方案模板/心脑血管健康管理方案模板.html'
             },
             'cancer': {
                 name: '肿瘤健康管理方案',
                 icon: 'fas fa-shield-virus',
                 description: '肿瘤的早期筛查、预防与康复管理',
                 template: '健康管理方案模板/肿瘤健康管理方案模板.html'
             },
             'metabolism': {
                 name: '代谢健康管理方案',
                 icon: 'fas fa-dna',
                 description: '糖尿病、肥胖、血脂异常等代谢性疾病管理',
                 template: '健康管理方案模板/代谢健康管理方案模板.html'
             },
             'musculoskeletal': {
                 name: '骨肌健康管理方案',
                 icon: 'fas fa-person-walking',
                 description: '骨质疏松、关节炎、运动损伤的预防与康复',
                 template: '健康管理方案模板/老年健康管理方案模板.html'
             },
             'menopause': {
                 name: '妇女健康管理方案',
                 icon: 'fas fa-venus',
                 description: '妇女健康管理与相关疾病预防',
                 template: '健康管理方案模板/妇女健康管理方案模板.html'
             }
         };
        
                 // 加载示例HTML内容
         let samplePlanContent = '';
         
         // 动态加载健康管理方案示例数据
         async function loadSamplePlanContent() {
             try {
                 // 加载心脑血管健康管理方案模板
                 const response = await fetch('健康管理方案模板/心脑血管健康管理方案模板.html');
                 if (response.ok) {
                     const fullContent = await response.text();
                     // 提取body内容（去掉html头部）
                     const bodyMatch = fullContent.match(/<body[^>]*>([\s\S]*)<\/body>/);
                     if (bodyMatch) {
                         samplePlanContent = bodyMatch[1];
                     } else {
                         samplePlanContent = fullContent;
                     }
                     console.log('成功加载心脑血管健康管理方案模板');
                 } else {
                     throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                 }
             } catch (error) {
                 console.warn('加载方案示例失败，使用备用内容:', error);
                 samplePlanContent = getSamplePlanFallback();
             }
         }
         
         // 备用方案内容
         function getSamplePlanFallback() {
             return `<div class="health-management-plan-container">
                 <div class="text-center mb-4">
                     <h1 style="color: #495057; font-weight: bold; margin-bottom: 10px;">健康管理方案</h1>
                     <p style="color: #6c757d; font-size: 1.1rem;">客户：<span>示例客户</span> | 方案日期：${new Date().toLocaleDateString()}</p>
                 </div>
                 <div class="section-card">
                     <div class="section-header"><i class="fas fa-info-circle me-2"></i>方案说明</div>
                     <div class="section-content">
                         <p>这是一个健康管理方案示例。您可以根据客户的具体情况进行编辑和调整。</p>
                         <p>请使用编辑功能来创建个性化的健康管理方案。</p>
                     </div>
                 </div>
             </div>`;
         }
         
         // 页面加载时初始化
         document.addEventListener('DOMContentLoaded', function() {
             loadSamplePlanContent();
         });
        
                 // 健康管理方案相关函数
         function addNewPlan() {
             // 显示方案类型选择模态框
             showPlanTypeSelectionModal();
         }
         
         function showPlanTypeSelectionModal() {
             const modalHtml = `
                 <div id="plan-type-modal" class="custom-modal">
                     <div class="custom-modal-content" style="max-width: 900px;">
                         <div class="custom-modal-header">
                             <h3><i class="fas fa-plus me-2"></i>选择健康管理方案类型</h3>
                             <span class="close" onclick="closeModal('plan-type-modal')">&times;</span>
                         </div>
                         <div class="custom-modal-body">
                             <div class="plan-category-section">
                                 <h4 class="plan-category-title">
                                     <i class="fas fa-heart-pulse me-2"></i>健康管理方案类型
                                 </h4>
                                 <div class="plan-type-grid">
                                     ${Object.keys(planTypes).map(type => `
                                         <div class="plan-type-option" onclick="createNewPlan('${type}')">
                                             <div class="plan-type-icon ${type}">
                                                 <i class="${planTypes[type].icon}"></i>
                                             </div>
                                             <div class="plan-type-info">
                                                 <h5>${planTypes[type].name}</h5>
                                                 <p>${planTypes[type].description}</p>
                                             </div>
                                         </div>
                                     `).join('')}
                                 </div>
                             </div>
                         </div>
                     </div>
                 </div>
             `;
             
             // 添加到页面
             document.body.insertAdjacentHTML('beforeend', modalHtml);
             document.getElementById('plan-type-modal').style.display = 'block';
         }
         
         function createNewPlan(planType) {
             const planId = `plan_${Date.now()}`;
             const plan = {
                 id: planId,
                 type: planType,
                 title: planTypes[planType].name,
                 content: '',
                 status: 'draft',
                 createTime: new Date().toISOString(),
                 lastUpdate: new Date().toISOString(),
                 history: []
             };
             
             // 保存到healthPlans
             healthPlans[planId] = plan;
             
             // 关闭选择模态框
             closeModal('plan-type-modal');
             document.getElementById('plan-type-modal').remove();
             
             // 重新渲染方案列表
             renderHealthPlans();
             
             // 自动展开新创建的方案并进入编辑模式
             setTimeout(() => {
                 togglePlanCard(planId);
                 editPlan(planId);
             }, 100);
         }
         
         function renderHealthPlans() {
             const container = document.getElementById('health-plans-container');
             
             if (Object.keys(healthPlans).length === 0) {
                 container.innerHTML = `
                     <div class="empty-plans">
                         <div class="text-center p-4">
                             <i class="fas fa-file-medical-alt fa-3x text-muted mb-3"></i>
                             <h5 class="text-muted">暂无健康管理方案</h5>
                             <p class="text-muted">点击"新增方案"开始创建客户的健康管理方案</p>
                         </div>
                     </div>
                 `;
                 return;
             }
             
             const plansHtml = Object.values(healthPlans).map(plan => createPlanCardHtml(plan)).join('');
             container.innerHTML = plansHtml;
         }
         
         // 获取状态样式类
         function getStatusClass(status) {
             const statusMap = {
                 'draft': 'status-draft',
                 'pending': 'status-pending', 
                 'approved': 'status-approved',
                 'rejected': 'status-rejected'
             };
             return statusMap[status] || 'status-draft';
         }
         
         // 获取状态文本
         function getStatusText(status) {
             const statusMap = {
                 'draft': '草稿',
                 'pending': '待审核',
                 'approved': '已审核',
                 'rejected': '被驳回'
             };
             return statusMap[status] || '草稿';
         }
         
         function createPlanCardHtml(plan) {
             const planType = planTypes[plan.type] || { 
                 icon: 'fas fa-file-medical-alt', 
                 name: '健康管理方案'
             };
             const statusClass = getStatusClass(plan.status);
             const statusText = getStatusText(plan.status);
             const updateTime = new Date(plan.lastUpdate).toLocaleString('zh-CN');
             
             return `
                 <div class="plan-card" id="plan-card-${plan.id}">
                     <div class="plan-card-header" onclick="togglePlanCard('${plan.id}')">
                         <div class="plan-header-content">
                             <div class="plan-header-left">
                                 <div class="plan-type-icon ${plan.type || 'default'}">
                                     <i class="${planType.icon}"></i>
                                 </div>
                                 <div class="plan-info">
                                     <h5 class="plan-title">${plan.title}</h5>
                                     <div class="plan-meta">
                                         <span><i class="fas fa-clock me-1"></i>更新时间：${updateTime}</span>
                                         <span><i class="fas fa-user me-1"></i>创建者：李医生</span>
                                     </div>
                                 </div>
                             </div>
                             <div class="plan-header-right">
                                 <span class="plan-status-badge ${statusClass}">${statusText}</span>
                                 <i class="fas fa-chevron-down collapse-icon" id="collapse-icon-${plan.id}"></i>
                             </div>
                         </div>
                     </div>
                     <div class="plan-card-body" id="plan-body-${plan.id}">
                         <div class="editor-container">
                             <div class="editor-toolbar">
                                 <div class="editor-toolbar-left">
                                     <span class="editor-status saved" id="editor-status-${plan.id}">已保存</span>
                                 </div>
                                 <div class="editor-toolbar-right">
                                     <button class="btn btn-sm btn-outline-secondary me-1" onclick="viewPlan('${plan.id}')">
                                         <i class="fas fa-eye me-1"></i>预览
                                     </button>
                                     <button class="btn btn-sm btn-outline-info me-1" onclick="openAIGenerateModal('${plan.id}')">
                                         <i class="fas fa-robot me-1"></i>AI生成
                                     </button>
                                     <button class="btn btn-sm btn-outline-primary me-1" onclick="viewPlanHistory('${plan.id}')">
                                         <i class="fas fa-history me-1"></i>历史
                                     </button>
                                     <button class="btn btn-sm btn-primary me-1" onclick="savePlan('${plan.id}')">
                                         <i class="fas fa-save me-1"></i>保存
                                     </button>
                                     <button class="btn btn-sm btn-success me-1" onclick="submitPlanForReview('${plan.id}')">
                                         <i class="fas fa-check me-1"></i>审核通过
                                     </button>
                                     <button class="btn btn-sm btn-danger" onclick="deletePlan('${plan.id}')">
                                         <i class="fas fa-trash me-1"></i>删除
                                     </button>
                                 </div>
                             </div>
                             <div class="editor-content">
                                 <textarea id="editor-${plan.id}" class="tinymce-editor"></textarea>
                             </div>
                         </div>
                     </div>
                 </div>
             `;
         }
         
         function togglePlanCard(planId) {
             const cardHeader = document.querySelector(`#plan-card-${planId} .plan-card-header`);
             const cardBody = document.getElementById(`plan-body-${planId}`);
             const collapseIcon = document.getElementById(`collapse-icon-${planId}`);
             
             const isExpanded = cardBody.classList.contains('show');
             
             if (isExpanded) {
                 // 收起
                 cardBody.classList.remove('show');
                 cardHeader.classList.remove('expanded');
                 collapseIcon.classList.remove('expanded');
                 
                 // 销毁编辑器
                 if (tinymceEditors[planId]) {
                     tinymce.get(`editor-${planId}`)?.destroy();
                     delete tinymceEditors[planId];
                 }
             } else {
                 // 展开
                 cardBody.classList.add('show');
                 cardHeader.classList.add('expanded');
                 collapseIcon.classList.add('expanded');
                 
                 // 初始化编辑器
                 setTimeout(() => {
                     initializeTinyMCE(planId);
                 }, 100);
             }
         }
         
         function editPlan(planId) {
             // 确保卡片展开
             const cardBody = document.getElementById(`plan-body-${planId}`);
             if (!cardBody.classList.contains('show')) {
                 togglePlanCard(planId);
             }
         }
         
         // 初始化健康管理方案
         function initializeHealthPlans() {
             // 创建示例方案（BMI管理和围绝经期管理）
             const customer = sampleData.customers.find(c => c.id === currentCustomerId);
             const customerName = customer ? customer.name : '客户';
             
         // 创建心脑血管健康管理方案示例
         const cardiovascular2PlanId = `plan_cardiovascular2_${Date.now() + 1}`;
         healthPlans[cardiovascular2PlanId] = {
             id: cardiovascular2PlanId,
             type: 'cardiovascular',
             title: '心脑血管健康管理方案',
                 content: samplePlanContent, // 使用现有的示例内容
                 status: 'approved',
                 createTime: new Date(Date.now() - 86400000 * 5).toISOString(), // 5天前创建
                 lastUpdate: new Date(Date.now() - 86400000 * 2).toISOString(), // 2天前更新
                 history: [
                     {
                         id: 1,
                         content: samplePlanContent,
                         status: 'draft',
                         timestamp: new Date(Date.now() - 86400000 * 5).toISOString(),
                         operator: '李医生',
                         action: '创建初版方案'
                     },
                     {
                         id: 2,
                         content: samplePlanContent,
                         status: 'pending',
                         timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
                         operator: '李医生',
                         action: '提交审核'
                     },
                     {
                         id: 3,
                         content: samplePlanContent,
                         status: 'approved',
                         timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
                         operator: '审核医生',
                         action: '审核通过'
                     }
                 ]
             };
             
             // 渲染方案列表
             renderHealthPlans();
         }
        
                 function savePlan(planId) {
             const editor = tinymceEditors[planId];
             if (!editor) {
                 showMessage('编辑器未初始化', 'error');
                 return;
             }
             
             // 更新保存状态
             updateSaveStatus(planId, 'saving');
             
             // 获取编辑器内容
             const content = editor.getContent();
             
             // 模拟保存
             setTimeout(() => {
                 const plan = healthPlans[planId];
                 
                 // 保存到历史记录
                 if (!plan.history) plan.history = [];
                 plan.history.push({
                     id: Date.now(),
                     content: plan.content,
                     status: plan.status,
                     timestamp: plan.lastUpdate || new Date().toISOString(),
                     operator: '李医生',
                     action: '保存草稿'
                 });
                 
                 // 更新当前数据
                 plan.content = content;
                 plan.lastUpdate = new Date().toISOString();
                 
                 updateSaveStatus(planId, 'saved');
                 updatePlanCardMeta(planId);
                 showMessage('方案已保存', 'success');
             }, 1000);
         }
        

        
        function printPlan() {
            const printWindow = window.open('', '_blank');
            const content = document.getElementById('plan-content-display').innerHTML;
            
            printWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>健康管理方案 - 打印版</title>
                    <style>
                        body { font-family: Arial, sans-serif; }
                        @media print { body { margin: 0; } }
                    </style>
                    <link rel="stylesheet" href="健康管理方案模板/健康管理方案数据示例.css">
                </head>
                <body>
                    ${content}
                </body>
                </html>
            `);
            
            printWindow.document.close();
            printWindow.print();
        }
        
                 // 初始化TinyMCE编辑器
         function initializeTinyMCE(planId) {
             // 检查TinyMCE是否已加载
             if (typeof tinymce === 'undefined') {
                 console.error('TinyMCE未加载，使用简单文本编辑器作为备用方案');
                 initializeSimpleEditor(planId);
                 return;
             }
             
             // 销毁现有编辑器（如果存在）
             const existingEditor = tinymce.get(`editor-${planId}`);
             if (existingEditor) {
                 existingEditor.destroy();
             }
             
             tinymce.init({
                 selector: `#editor-${planId}`,
                 height: 400,
                 menubar: true,
                 readonly: false, // 确保编辑器不是只读的
                 promotion: false, // 禁用推广信息
                 branding: false, // 禁用品牌信息
                 license_key: 'gpl', // 使用GPL许可证
                 language: 'zh-Hans', // 修正中文语言支持
                 language_url: 'static/vendor/tinymce/langs/zh-Hans.js', // TinyMCE中文语言包
                 plugins: [
                     'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                     'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                     'insertdatetime', 'media', 'table', 'help', 'wordcount'
                 ],
                 toolbar: 'undo redo | blocks | bold italic forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | table | link image | removeformat | code fullscreen',
                 content_style: 'body { font-family: "Microsoft YaHei", Arial, sans-serif; font-size: 14px; }',
                 setup: function(editor) {
                     // 监听内容变化
                     editor.on('input change', function() {
                         updateSaveStatus(planId, 'unsaved');
                     });
                 },
                 init_instance_callback: function(editor) {
                     // 编辑器初始化完成后加载内容
                     tinymceEditors[planId] = editor;
                     
                     // 根据方案类型加载对应的模板内容
                     const plan = healthPlans[planId];
                     let initialContent = plan.content;
                     
                     if (!initialContent) {
                         // 如果没有内容，根据方案类型加载模板
                         initialContent = getTemplateContent(plan.type);
                     }
                     
                     editor.setContent(initialContent);
                 },
                 content_css: [
                     'static/vendor/bootstrap/css/bootstrap.min.css',
                     '健康管理方案模板/健康管理方案数据示例.css'
                 ]
             });
         }
         
         // 简单编辑器作为备用方案
         function initializeSimpleEditor(planId) {
             const textareaElement = document.getElementById(`editor-${planId}`);
             if (!textareaElement) return;
             
             // 添加样式使其看起来像富文本编辑器
             textareaElement.style.width = '100%';
             textareaElement.style.height = '400px';
             textareaElement.style.border = '1px solid #ccc';
             textareaElement.style.padding = '10px';
             textareaElement.style.fontFamily = 'Arial, sans-serif';
             textareaElement.style.fontSize = '14px';
             textareaElement.style.lineHeight = '1.5';
             
             // 创建简单的编辑器对象
             const simpleEditor = {
                 getContent: function() {
                     return textareaElement.value.replace(/\n/g, '<br>');
                 },
                 setContent: function(content) {
                     textareaElement.value = content.replace(/<br>/g, '\n').replace(/<[^>]*>/g, '');
                 },
                 destroy: function() {
                     // 简单清理
                 }
             };
             
             // 保存编辑器实例
             tinymceEditors[planId] = simpleEditor;
             
             // 加载初始内容
             const plan = healthPlans[planId];
             let initialContent = plan.content;
             
             if (!initialContent) {
                 initialContent = getTemplateContent(plan.type);
             }
             
             simpleEditor.setContent(initialContent);
             
             // 监听内容变化
             textareaElement.addEventListener('input', function() {
                 updateSaveStatus(planId, 'unsaved');
             });
         }
         
         // 完整的健康管理方案模板内容
         const fullHealthPlanTemplate = `<div class="health-management-plan-container"><!-- 标题 -->
<div class="text-center mb-4">
<h1 style="color: #495057; font-weight: bold; margin-bottom: 10px;">围绝经期健康管理方案</h1>
<p style="color: #6c757d; font-size: 1.1rem;">客户：<span>吴锐</span> | 方案日期：2025年</p>
</div>
<!-- 1. 报告汇总 -->
<div class="section-card">
<div class="section-header"><i class="fas fa-chart-line me-2"></i>报告汇总</div>
<div class="section-content"><!-- 基础信息 -->
<div class="subsection-title">基础信息</div>
<div class="row">
<div class="col-lg-4 col-md-6 col-12 mb-3">
<div class="table-responsive">
<table class="table table-sm">
<tbody>
<tr>
<th style="width: 40%;">姓名</th>
<td><span>吴锐</span></td>
</tr>
<tr>
<th>出生日期</th>
<td>1976-04-10</td>
</tr>
<tr>
<th>身高</th>
<td>161 cm</td>
</tr>
<tr>
<th>体重</th>
<td>57 kg</td>
</tr>
</tbody>
</table>
</div>
</div>
<div class="col-lg-4 col-md-6 col-12 mb-3">
<div class="table-responsive">
<table class="table table-sm">
<tbody>
<tr>
<th style="width: 40%;">BMI指数</th>
<td><span class="badge status-normal">21.99</span></td>
</tr>
<tr>
<th>腰围</th>
<td><span class="badge status-high">95 cm</span></td>
</tr>
<tr>
<th>初潮年龄</th>
<td>12 岁</td>
</tr>
<tr>
<th>生产次数</th>
<td>1</td>
</tr>
</tbody>
</table>
</div>
</div>
<div class="col-lg-4 col-md-6 col-12 mb-3">
<div class="table-responsive">
<table class="table table-sm">
<tbody>
<tr>
<th style="width: 40%;">体重状况</th>
<td><span class="badge status-normal">正常体重</span></td>
</tr>
<tr>
<th>月经状况</th>
<td><span class="badge status-abnormal">绝经过渡期</span></td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
<!-- 月经状况 -->
<div class="subsection-title mt-4">月经状况</div>
<div class="table-responsive">
<table class="table">
<thead>
<tr>
<th>项目</th>
<th>内容</th>
<th>状态</th>
</tr>
</thead>
<tbody>
<tr>
<td>月经周期间隔</td>
<td>21-35天</td>
<td><span class="badge status-normal">正常</span></td>
</tr>
<tr>
<td>月经期时长</td>
<td>2-3天</td>
<td><span class="badge status-abnormal">较短</span></td>
</tr>
<tr>
<td>月经量状况</td>
<td>和以前相比没有变化</td>
<td><span class="badge status-normal">正常</span></td>
</tr>
<tr>
<td>月经状况综述</td>
<td>绝经过渡期，月经周期紊乱（10个月内出现两次及以上周期变化）</td>
<td><span class="badge status-abnormal">过渡期</span></td>
</tr>
</tbody>
</table>
</div>
<!-- 症状状况 -->
<div class="subsection-title mt-4">症状状况 - 改良Kupperman评分</div>
<div class="row">
<div class="col-lg-8 col-12 mb-3">
<div class="table-responsive">
<table class="table">
<thead>
<tr>
<th>序号</th>
<th>症状</th>
<th>程度</th>
<th>症状描述</th>
<th>得分</th>
</tr>
</thead>
<tbody>
<tr>
<td>1</td>
<td>失眠</td>
<td><span class="badge status-abnormal">轻度</span></td>
<td>偶尔</td>
<td>2</td>
</tr>
<tr>
<td>2</td>
<td>易激动</td>
<td><span class="badge status-abnormal">轻度</span></td>
<td>偶尔</td>
<td>2</td>
</tr>
<tr>
<td>3</td>
<td>疲乏</td>
<td><span class="badge status-abnormal">轻度</span></td>
<td>偶尔</td>
<td>1</td>
</tr>
<tr>
<td>4</td>
<td>心悸</td>
<td><span class="badge status-abnormal">轻度</span></td>
<td>偶尔</td>
<td>1</td>
</tr>
</tbody>
</table>
</div>
</div>
<div class="col-lg-4 col-12 mb-3">
<div class="goal-card text-center">
<h5 style="color: #495057; margin-bottom: 10px;">总评分</h5>
<h2 style="color: #28a745; margin-bottom: 5px;">6分</h2>
<span class="badge status-normal">正常范围</span></div>
</div>
</div>
<!-- 检查结果 -->
<div class="subsection-title mt-4">主要检查结果</div>
<div class="table-responsive">
<table class="table">
<thead>
<tr>
<th>检查项目</th>
<th>检查结果</th>
<th>正常值范围</th>
<th>临床意义</th>
</tr>
</thead>
<tbody>
<tr>
<td>血清总胆固醇测定</td>
<td><strong>6.35 mmol/L</strong></td>
<td>3.1-5.2</td>
<td><span class="badge status-high">高胆固醇血症</span></td>
</tr>
<tr>
<td>甲状腺球蛋白抗体</td>
<td><strong>114.28 IU/ml</strong></td>
<td>0-75</td>
<td><span class="badge status-high">甲状腺免疫异常</span></td>
</tr>
<tr>
<td>血小板压积</td>
<td><strong>0.29%</strong></td>
<td>0.108-0.282</td>
<td><span class="badge status-high">血小板聚集增高</span></td>
</tr>
<tr>
<td>嗜酸性粒细胞数目</td>
<td><strong>0.02 10^9/L</strong></td>
<td>0.05-0.3</td>
<td><span class="badge status-low">免疫抑制状态</span></td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
<!-- 2. 适应症评估 -->
<div class="section-card">
<div class="section-header"><i class="fas fa-stethoscope me-2"></i>适应症评估</div>
<div class="section-content">
<div class="table-responsive">
<table class="table">
<thead>
<tr>
<th>项目</th>
<th>描述</th>
<th>推荐度</th>
<th>推荐依据</th>
</tr>
</thead>
<tbody>
<tr>
<td>绝经相关症状</td>
<td>轻度失眠、轻度易激动、轻度疲乏</td>
<td><span class="badge" style="background-color: #e74c3c; color: white;">1类推荐</span></td>
<td>《中国绝经管理与绝经激素治疗指南2023版》</td>
</tr>
<tr>
<td>绝经相关症状</td>
<td>轻度心悸</td>
<td><span class="badge" style="background-color: #f39c12; color: white;">2A类推荐</span></td>
<td>《中国绝经管理与绝经激素治疗指南2023版》</td>
</tr>
</tbody>
</table>
</div>
<div class="recommendation-card"><strong>结论：</strong>改良Kupperman评分为6分（轻度），未达到≥15分的干预阈值。患者存在1类推荐的轻度失眠、易激动、疲乏及2A类推荐的轻度心悸，但无GSM症状且骨密度数据缺失。根据指南，当前症状程度未达到必须启动MHT的标准，建议定期随访症状变化，监测血脂异常（总胆固醇6.35mmol/L）及动脉弹性下降情况，6个月后复查改良Kupperman评分。若症状加重或出现血管舒缩症状（潮热出汗），需重新评估干预指征。</div>
</div>
</div>
<!-- 3. 慎用评估 -->
<div class="section-card">
<div class="section-header"><i class="fas fa-exclamation-triangle me-2"></i>慎用评估</div>
<div class="section-content">
<div class="table-responsive">
<table class="table">
<thead>
<tr>
<th>情况说明</th>
<th>病史问卷</th>
<th>检查项目</th>
<th>补充说明</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>MHT禁忌证</strong></td>
<td>无</td>
<td>无</td>
<td>无性激素依赖性恶性肿瘤或妊娠证据；无活动性血栓或肝肾功能异常超过2倍。</td>
</tr>
<tr>
<td><strong>MHT慎用状况</strong></td>
<td>无</td>
<td>子宫声像图异常（肌瘤可能）<br>双侧乳腺实质性结节（BI-RADS 3级）<br>甲状腺结节（TI-RADS 4a级）<br>动脉弹性中度下降</td>
<td>子宫肌瘤可能（超声提示）；乳腺结节（BI-RADS 3级需随访）；甲状腺结节（4a级恶性风险低但需监测）；动脉硬化可能增加血栓风险。</td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
<!-- 4. MHT干预建议 -->
<div class="section-card">
<div class="section-header"><i class="fas fa-pills me-2"></i>MHT干预建议</div>
<div class="section-content">
<div class="table-responsive">
<table class="table">
<thead>
<tr>
<th>治疗方案</th>
<th>药品名称</th>
<th>用法用量</th>
<th>备注</th>
</tr>
</thead>
<tbody>
<tr>
<td rowspan="2">单孕激素方案</td>
<td><strong>地屈孕酮</strong></td>
<td>10 mg/次 每日1次 口服</td>
<td>于月经周期第11-14天开始服用，连续使用10-14天</td>
</tr>
<tr>
<td><strong>微粒化黄体酮</strong></td>
<td>200 mg/次 每日1次 口服</td>
<td>于月经周期后半期（第15-25天）服用，连续使用10天。适用于绝经过渡期排卵障碍性异常子宫出血，调整月经周期并保护子宫内膜。建议每周期规范使用足量足疗程孕激素，治疗3个月后评估疗效。用药期间需监测子宫内膜情况及子宫肌瘤变化。</td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
<!-- 5. 非MHT干预建议 -->
<div class="section-card">
<div class="section-header"><i class="fas fa-leaf me-2"></i>非MHT干预建议</div>
<div class="section-content">
<div class="table-responsive">
<table class="table">
<thead>
<tr>
<th>药物名称</th>
<th>干预建议</th>
<th>备注</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>坤泰胶囊</strong></td>
<td>口服，一次4粒，一日3次，连续服用3个月</td>
<td>适用于改善围绝经期失眠、潮热、心悸等症状，建议定期评估症状改善情况。</td>
</tr>
<tr>
<td><strong>香芍颗粒</strong></td>
<td>口服，一次1袋（10g），一日3次，连续服用2-3个月</td>
<td>适用于缓解更年期情绪波动、焦虑及轻度失眠，需监测胃肠道反应。</td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
<!-- 6. 其他医疗干预 -->
<div class="section-card">
<div class="section-header"><i class="fas fa-user-md me-2"></i>其他医疗干预</div>
<div class="section-content">
<div class="table-responsive">
<table class="table">
<thead>
<tr>
<th>项目</th>
<th>干预建议</th>
<th>备注</th>
</tr>
</thead>
<tbody>
<tr>
<td>高胆固醇血症</td>
<td>调整饮食结构，减少饱和脂肪摄入；增加膳食纤维；建议心内科评估心血管风险</td>
<td>总胆固醇6.35mmol/L（正常&lt;5.2），需监测LDL-C水平及动脉硬化进展</td>
</tr>
<tr>
<td>甲状腺结节（TI-RADS 4a）</td>
<td>建议甲状腺外科或内分泌科就诊，行甲状腺细针穿刺活检或密切随访</td>
<td>双侧叶结节伴甲状腺球蛋白抗体升高（114.28IU/ml），需排除桥本甲状腺炎</td>
</tr>
<tr>
<td>动脉弹性中度下降</td>
<td>心内科评估血管功能，监测血压/血糖/血脂；建议血管内皮功能检查</td>
<td>动脉硬化检测提示血管弹性异常，需综合控制心血管危险因素</td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
<!-- 7. 心理干预 -->
<div class="section-card">
<div class="section-header"><i class="fas fa-brain me-2"></i>心理干预</div>
<div class="section-content">
<div class="table-responsive">
<table class="table">
<thead>
<tr>
<th>问卷状况</th>
<th>干预建议</th>
<th>备注</th>
</tr>
</thead>
<tbody>
<tr>
<td>失眠（轻度）、易激动（轻度）</td>
<td>1. 建议进行心理疏导及压力管理训练<br>2. 指导放松训练（如正念冥想、呼吸调节）<br>3. 推荐认知行为疗法改善睡眠质量</td>
<td></td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
<!-- 8. 运动营养建议 -->
<div class="section-card">
<div class="section-header"><i class="fas fa-dumbbell me-2"></i>运动营养建议</div>
<div class="section-content"><!-- 体重目标 -->
<div class="subsection-title">整体目标</div>
<div class="row">
<div class="col-lg-3 col-md-6 col-12 mb-3">
<div class="goal-card text-center">
<h6 style="color: #6c757d;">现阶段状况</h6>
<h4 style="color: #495057;">62.0 kg</h4>
<small>BMI: 24.8</small></div>
</div>
<div class="col-lg-3 col-md-6 col-12 mb-3">
<div class="goal-card text-center">
<h6 style="color: #6c757d;">第1个月目标</h6>
<h4 style="color: #28a745;">60.6 kg</h4>
<small>BMI: 24.2</small></div>
</div>
<div class="col-lg-3 col-md-6 col-12 mb-3">
<div class="goal-card text-center">
<h6 style="color: #6c757d;">第3个月目标</h6>
<h4 style="color: #28a745;">59.0 kg</h4>
<small>BMI: 23.6</small></div>
</div>
<div class="col-lg-3 col-md-6 col-12 mb-3">
<div class="goal-card text-center">
<h6 style="color: #6c757d;">第6个月目标</h6>
<h4 style="color: #17a2b8;">57.6 kg</h4>
<small>BMI: 23.0</small></div>
</div>
</div>
<div class="recommendation-card"><strong>判定依据</strong>：BMI 24.8（身高1.58m，体重62kg），根据《体重管理指导原则（2024年版）》，BMI≥24需进行体重干预。</div>
<!-- 运动计划 -->
<div class="subsection-title mt-4">运动干预方式</div>
<div class="table-responsive">
<table class="table">
<thead>
<tr>
<th>项目</th>
<th>运动方式示例</th>
<th>运动频率（周）</th>
<th>运动强度（心率）</th>
<th>时间/推荐量</th>
</tr>
</thead>
<tbody>
<tr>
<td><span class="badge" style="background-color: #e74c3c; color: white;">有氧运动</span></td>
<td>快走、游泳、骑自行车、椭圆机</td>
<td>5次/周</td>
<td>103-120次/分钟</td>
<td>40-60分钟/次</td>
</tr>
<tr>
<td><span class="badge" style="background-color: #f39c12; color: white;">抗阻运动</span></td>
<td>弹力带训练、哑铃深蹲、平板支撑、臀桥</td>
<td>3次/周</td>
<td>中等阻力</td>
<td>20-30分钟/次</td>
</tr>
<tr>
<td><span class="badge" style="background-color: #27ae60; color: white;">柔韧性训练</span></td>
<td>瑜伽、静态拉伸、太极、普拉提</td>
<td>5次/周</td>
<td>轻度至中度</td>
<td>15-20分钟/次</td>
</tr>
</tbody>
</table>
</div>
<div class="recommendation-card"><strong>备注</strong>：<br>• 运动强度根据中等强度公式（220-年龄）×60%~70%计算，心率范围为103-120次/分钟。<br>• 结合动脉弹性下降问题，避免高强度间歇训练（HIIT）。</div>
<!-- 营养建议 -->
<div class="subsection-title mt-4">营养干预建议</div>
<div class="table-responsive">
<table class="table">
<thead>
<tr>
<th>当前问题</th>
<th>干预目标</th>
<th>具体建议</th>
<th>备注</th>
</tr>
</thead>
<tbody>
<tr>
<td>总胆固醇偏高（6.35）</td>
<td>降低总胆固醇，控制体重</td>
<td><strong>早餐</strong>：燕麦粥+水煮蛋+西红柿；<strong>午餐</strong>：糙米饭+清蒸鱼+凉拌菠菜；<strong>晚餐</strong>：杂粮粥+鸡胸肉+西兰花</td>
<td>减少饱和脂肪，增加膳食纤维</td>
</tr>
<tr>
<td>膳食结构不均衡</td>
<td>优化营养比例，减少能量摄入</td>
<td>每日蔬菜≥500g，水果200g，全谷物占主食1/2，瘦肉/鱼虾100-150g，低脂乳制品300ml</td>
<td>控制总热量为1500-1700kcal/日</td>
</tr>
<tr>
<td>动脉弹性中度下降</td>
<td>改善血管健康，减少炎症反应</td>
<td>增加深海鱼（富含Ω-3脂肪酸）、坚果（每日10g）、橄榄油，减少油炸食品和反式脂肪</td>
<td>结合运动协同改善血管功能</td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
<!-- 9. 复查复检 -->
<div class="section-card">
<div class="section-header"><i class="fas fa-calendar-check me-2"></i>复查复检</div>
<div class="section-content">
<div class="table-responsive">
<table class="table">
<thead>
<tr>
<th>检查项目</th>
<th>3个月复查</th>
<th>6个月复查</th>
<th>检查意义</th>
</tr>
</thead>
<tbody>
<tr>
<td>动脉硬化检测</td>
<td><span class="badge status-high">✓</span></td>
<td>-</td>
<td>评估血管弹性改善情况</td>
</tr>
<tr>
<td>血脂四项（总胆固醇）</td>
<td><span class="badge status-high">✓</span></td>
<td>-</td>
<td>监测脂代谢调整效果</td>
</tr>
<tr>
<td>甲功五项（含TG-Ab）</td>
<td><span class="badge status-high">✓</span></td>
<td>-</td>
<td>追踪甲状腺自身免疫状态</td>
</tr>
<tr>
<td>乳腺超声（双侧）</td>
<td>-</td>
<td><span class="badge status-abnormal">✓</span></td>
<td>监测BI-RADS 3级结节变化</td>
</tr>
<tr>
<td>甲状腺超声（含弹性成像）</td>
<td>-</td>
<td><span class="badge status-abnormal">✓</span></td>
<td>评估TI-RADS 4a级结节特征</td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
<!-- 页脚 -->
<div class="text-center mt-4" style="color: #6c757d; font-size: 0.9rem;">
<p>方案时间：2025年 | 报告编号：PMT-2025-029</p>
</div>
</div>`;

         // 异步加载模板文件内容
         async function loadTemplateFile(templateFile) {
             try {
                 const response = await fetch(templateFile);
                 if (!response.ok) {
                     throw new Error(`无法加载模板文件: ${response.status}`);
                 }
                 const html = await response.text();
                 // 提取body内容，去掉HTML头部
                 const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
                 return bodyMatch ? bodyMatch[1] : html;
             } catch (error) {
                 console.error('加载模板文件失败:', error);
                 return null;
             }
         }
         
         // 获取模板内容
         function getTemplateContent(planType) {
             const customer = sampleData.customers.find(c => c.id === currentCustomerId);
             const customerName = customer ? customer.name : '客户';
             const currentYear = new Date().getFullYear();
             
             // 从planTypes配置中获取模板文件
             const templateFile = planTypes[planType]?.template;
             
             if (templateFile) {
                 // 返回临时的加载提示内容，同时异步加载真实模板
                 setTimeout(() => {
                     loadTemplateFile(templateFile).then(templateContent => {
                         if (templateContent) {
                             // 替换模板中的客户信息和年份
                             let customizedContent = templateContent
                                 .replace(/刘先生/g, customerName)
                                 .replace(/李女士/g, customerName)
                                 .replace(/王先生/g, customerName)
                                 .replace(/张女士/g, customerName)
                                 .replace(/刘志强/g, customerName)
                                 .replace(/吴锐/g, customerName)
                                 .replace(/示例客户/g, customerName)
                                 .replace(/客户：<span>[^<]*<\/span>/g, `客户：<span>${customerName}</span>`)
                                 .replace(/2025年/g, currentYear + '年')
                                 .replace(/2025/g, currentYear.toString());
                             
                             // 查找当前活跃的编辑器
                             const expandedCards = document.querySelectorAll('.plan-card-body.show');
                             expandedCards.forEach(cardBody => {
                                 const planId = cardBody.id.replace('plan-body-', '');
                                 const editor = tinymceEditors[planId];
                                 if (editor && editor.setContent && healthPlans[planId]?.type === planType) {
                                     editor.setContent(customizedContent);
                                     console.log(`已加载${planTypes[planType]?.name}模板内容`);
                                     
                                     // 更新方案的内容
                                     healthPlans[planId].content = customizedContent;
                                     
                                     // 显示成功提示
                                     showMessage(`已成功加载${planTypes[planType]?.name}模板内容`, 'success');
                                 }
                             });
                         }
                     }).catch(error => {
                         console.error('加载模板失败:', error);
                         showMessage(`加载${planTypes[planType]?.name}模板失败，已使用默认模板`, 'warning');
                         
                         // 如果加载失败，显示错误信息
                         const expandedCards = document.querySelectorAll('.plan-card-body.show');
                         expandedCards.forEach(cardBody => {
                             const planId = cardBody.id.replace('plan-body-', '');
                             const editor = tinymceEditors[planId];
                             if (editor && editor.setContent && healthPlans[planId]?.type === planType) {
                                 const errorContent = getDefaultTemplate(planType, customerName, currentYear);
                                 editor.setContent(errorContent);
                                 healthPlans[planId].content = errorContent;
                             }
                         });
                     });
                 }, 100);
                 
                 // 返回临时的加载提示内容
                 return `<div class="health-management-plan-container">
                     <div class="text-center mb-4">
                         <h1 style="color: #495057; font-weight: bold; margin-bottom: 10px;">${planTypes[planType]?.name || '健康管理方案'}</h1>
                         <p style="color: #6c757d; font-size: 1.1rem;">客户：<span>${customerName}</span> | 方案日期：${currentYear}年</p>
                     </div>
                     <div class="section-card">
                         <div class="section-header"><i class="fas fa-spinner fa-spin me-2"></i>正在加载模板内容...</div>
                         <div class="section-content">
                             <p>正在从${templateFile}加载专业模板内容，请稍候...</p>
                         </div>
                     </div>
                 </div>`;
             }
             
             // 返回默认模板
             return getDefaultTemplate(planType, customerName, currentYear);
         }
         
         // 获取默认模板内容
         function getDefaultTemplate(planType, customerName, currentYear) {
             return `<div class="health-management-plan-container">
                 <div class="text-center mb-4">
                     <h1 style="color: #495057; font-weight: bold; margin-bottom: 10px;">${planTypes[planType]?.name || '健康管理方案'}</h1>
                     <p style="color: #6c757d; font-size: 1.1rem;">客户：<span>${customerName}</span> | 方案日期：${currentYear}年</p>
                 </div>
                 <div class="section-card">
                     <div class="section-header"><i class="fas fa-heartbeat me-2"></i>健康管理计划</div>
                     <div class="section-content">
                         <p>请在此处添加具体的${planTypes[planType]?.name || '健康管理'}计划...</p>
                         <p>您可以编辑此内容来制定个性化的健康管理方案。</p>
                     </div>
                 </div>
             </div>`;
         }
        
                 // 更新保存状态
         function updateSaveStatus(planId, status) {
             const statusElement = document.getElementById(`editor-status-${planId}`);
             if (!statusElement) return;
             
             switch(status) {
                 case 'saving':
                     statusElement.textContent = '正在保存...';
                     statusElement.className = 'editor-status saving';
                     break;
                 case 'saved':
                     statusElement.textContent = '已保存';
                     statusElement.className = 'editor-status saved';
                     break;
                 case 'unsaved':
                     statusElement.textContent = '未保存';
                     statusElement.className = 'editor-status error';
                     break;
                 case 'error':
                     statusElement.textContent = '保存失败';
                     statusElement.className = 'editor-status error';
                     break;
             }
         }
         
         // 更新方案卡片元信息
         function updatePlanCardMeta(planId) {
             const plan = healthPlans[planId];
             if (!plan) return;
             
             const updateTime = new Date(plan.lastUpdate).toLocaleString('zh-CN');
             const metaElement = document.querySelector(`#plan-card-${planId} .plan-meta`);
             if (metaElement) {
                 metaElement.innerHTML = `
                     <span><i class="fas fa-clock me-1"></i>更新时间：${updateTime}</span>
                     <span><i class="fas fa-user me-1"></i>创建者：李医生</span>
                 `;
             }
         }
         
         // 查看方案
         function viewPlan(planId) {
             const plan = healthPlans[planId];
             if (!plan || !plan.content) {
                 showMessage('暂无方案内容可查看', 'warning');
                 return;
             }
             
             const previewWindow = window.open('', '_blank', 'width=1000,height=700');
             previewWindow.document.write(`
                 <!DOCTYPE html>
                 <html>
                 <head>
                     <title>${plan.title} - 预览</title>
                     <link rel="stylesheet" href="../static/vendor/bootstrap/css/bootstrap.min.css">
                     <link rel="stylesheet" href="健康管理方案模板/健康管理方案数据示例.css">
                 </head>
                 <body>
                     <div class="container mt-3">
                         <div class="d-flex justify-content-between align-items-center mb-3">
                             <h4>${plan.title}预览</h4>
                             <button class="btn btn-primary" onclick="window.print()">
                                 <i class="fas fa-print me-1"></i>打印
                             </button>
                         </div>
                         <hr>
                         ${plan.content}
                     </div>
                 </body>
                 </html>
             `);
             previewWindow.document.close();
         }
         
         // 删除方案
         function deletePlan(planId) {
             const plan = healthPlans[planId];
             if (!plan) return;
             
             if (confirm(`确定要删除"${plan.title}"吗？此操作不可恢复。`)) {
                 // 销毁编辑器
                 const editor = tinymceEditors[planId];
                 if (editor) {
                     editor.destroy();
                     delete tinymceEditors[planId];
                 }
                 
                 // 删除方案数据
                 delete healthPlans[planId];
                 
                 // 重新渲染方案列表
                 renderHealthPlans();
                 
                 showMessage('方案已删除', 'success');
             }
         }
         
         // 提交方案审核
         function submitPlanForReview(planId) {
             const plan = healthPlans[planId];
             const editor = tinymceEditors[planId];
             
             if (!editor || !plan) {
                 showMessage('方案不存在或编辑器未初始化', 'error');
                 return;
             }
             
             const content = editor.getContent();
             if (!content.trim()) {
                 showMessage('请先编写方案内容', 'warning');
                 return;
             }
             
             if (confirm('确定要提交方案进行审核吗？提交后将无法编辑，直到审核完成。')) {
                 // 保存到历史记录
                 if (!plan.history) plan.history = [];
                 plan.history.push({
                     id: Date.now(),
                     content: plan.content,
                     status: plan.status,
                     timestamp: plan.lastUpdate || new Date().toISOString(),
                     operator: '李医生',
                     action: '提交审核前保存'
                 });
                 
                 // 更新状态
                 plan.content = content;
                 plan.status = 'pending';
                 plan.lastUpdate = new Date().toISOString();
                 
                 // 重新渲染方案卡片
                 renderHealthPlans();
                 
                 showMessage('方案已提交审核', 'success');
             }
         }
        
        // 更新方案状态显示
        function updatePlanStatus() {
            const statusElement = document.getElementById('plan-status-indicator');
            const updateElement = document.getElementById('plan-last-update');
            
            // 更新状态标签
            switch(planData.status) {
                case 'draft':
                    statusElement.textContent = '草稿';
                    statusElement.className = 'badge status-draft';
                    break;
                case 'pending':
                    statusElement.textContent = '待审核';
                    statusElement.className = 'badge status-pending';
                    break;
                case 'approved':
                    statusElement.textContent = '已审核';
                    statusElement.className = 'badge status-approved';
                    break;
                case 'rejected':
                    statusElement.textContent = '已驳回';
                    statusElement.className = 'badge status-rejected';
                    break;
            }
            
            // 更新时间
            if (planData.lastUpdate) {
                const updateTime = new Date(planData.lastUpdate).toLocaleString('zh-CN');
                updateElement.textContent = `最后更新：${updateTime}`;
            }
        }
        
        // 更新查看状态
        function updateViewStatus() {
            const statusElement = document.getElementById('view-plan-status');
            
            switch(planData.status) {
                case 'draft':
                    statusElement.textContent = '草稿';
                    statusElement.className = 'badge status-draft';
                    break;
                case 'pending':
                    statusElement.textContent = '待审核';
                    statusElement.className = 'badge status-pending';
                    break;
                case 'approved':
                    statusElement.textContent = '已审核';
                    statusElement.className = 'badge status-approved';
                    break;
                case 'rejected':
                    statusElement.textContent = '已驳回';
                    statusElement.className = 'badge status-rejected';
                    break;
            }
                 }
         
         // AI生成方案相关功能
         function openAIGenerateModal(planId) {
            document.getElementById('ai-generate-modal').style.display = 'block';
            // 存储当前编辑的方案ID
            document.getElementById('ai-generate-modal').setAttribute('data-plan-id', planId);
         }
         
         function startAIGeneration() {
            const model = document.getElementById('ai-model-select').value;
            const prompt = document.getElementById('ai-prompt-text').value;
            const includeDiagnosis = document.getElementById('include-diagnosis').checked;
            const includeLifestyle = document.getElementById('include-lifestyle').checked;
            const includeFollowup = document.getElementById('include-followup').checked;
            const planId = document.getElementById('ai-generate-modal').getAttribute('data-plan-id');
            
            // 关闭模态框
            closeModal('ai-generate-modal');
            
            // 显示生成进度
            showMessage('AI正在生成健康管理方案，请稍候...', 'info');
            
            // 模拟AI生成过程
            setTimeout(() => {
                // 获取当前客户信息
                const customer = sampleData.customers.find(c => c.id === currentCustomerId);
                const customerName = customer ? customer.name : '客户';
                
                // 基于选项生成模拟内容
                let generatedContent = `<div class="health-management-plan-container">
                    <div class="text-center mb-4">
                        <h1 style="color: #495057; font-weight: bold; margin-bottom: 10px;">${customerName}健康管理方案</h1>
                        <p style="color: #6c757d; font-size: 1.1rem;">客户：<span>${customerName}</span> | 生成时间：${new Date().toLocaleDateString()}</p>
                    </div>`;
                
                if (includeDiagnosis) {
                    generatedContent += `
                    <div class="section-card">
                        <div class="section-header"><i class="fas fa-stethoscope me-2"></i>诊断结果分析</div>
                        <div class="section-content">
                            <p>根据体检报告分析，客户目前健康状况总体良好，但需要关注以下方面：</p>
                            <ul>
                                <li>血脂指标需要监控和管理</li>
                                <li>血压水平建议定期检测</li>
                                <li>体重控制需要持续关注</li>
                            </ul>
                        </div>
                    </div>`;
                }
                
                if (includeLifestyle) {
                    generatedContent += `
                    <div class="section-card">
                        <div class="section-header"><i class="fas fa-heart me-2"></i>生活方式建议</div>
                        <div class="section-content">
                            <h5>饮食建议</h5>
                            <p>建议采用地中海饮食模式，增加蔬菜水果摄入，减少高盐高糖食物。</p>
                            
                            <h5>运动建议</h5>
                            <p>每周至少150分钟中等强度有氧运动，配合2-3次力量训练。</p>
                            
                            <h5>睡眠管理</h5>
                            <p>保持规律作息，每晚7-8小时优质睡眠。</p>
                        </div>
                    </div>`;
                }
                
                if (includeFollowup) {
                    generatedContent += `
                    <div class="section-card">
                        <div class="section-header"><i class="fas fa-calendar-check me-2"></i>随访计划</div>
                        <div class="section-content">
                            <div class="table-responsive">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>时间</th>
                                            <th>项目</th>
                                            <th>目标</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>1个月后</td>
                                            <td>生活方式评估</td>
                                            <td>确认饮食运动计划执行情况</td>
                                        </tr>
                                        <tr>
                                            <td>3个月后</td>
                                            <td>血脂复查</td>
                                            <td>评估血脂管理效果</td>
                                        </tr>
                                        <tr>
                                            <td>6个月后</td>
                                            <td>全面评估</td>
                                            <td>调整健康管理方案</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>`;
                }
                
                generatedContent += `</div>`;
                
                if (!planId) {
                    showMessage('未找到方案ID', 'error');
                    return;
                }
                
                const plan = healthPlans[planId];
                const editor = tinymceEditors[planId];
                
                if (!plan || !editor) {
                    showMessage('方案或编辑器不存在', 'error');
                    return;
                }
                
                // 保存生成的内容到历史记录
                if (!plan.history) plan.history = [];
                plan.history.push({
                    id: Date.now(),
                    content: plan.content,
                    status: plan.status,
                    timestamp: plan.lastUpdate || new Date().toISOString(),
                    operator: '李医生',
                    action: 'AI生成前备份'
                });
                
                // 更新方案内容
                plan.content = generatedContent;
                plan.lastUpdate = new Date().toISOString();
                
                // 更新编辑器内容
                editor.setContent(generatedContent);
                updateSaveStatus(planId, 'unsaved');
                updatePlanCardMeta(planId);
                
                showMessage(`AI方案生成完成！使用模型：${model}`, 'success');
            }, 3000);
         }
         
         // 方案历史记录功能
         function viewPlanHistory(planId) {
            const plan = healthPlans[planId];
            if (!plan) {
                showMessage('方案不存在', 'error');
                return;
            }
            
            // 生成模拟历史数据（如果没有的话）
            if (!plan.history || plan.history.length === 0) {
                plan.history = [
                    {
                        id: 1,
                        content: samplePlanContent,
                        status: 'draft',
                        timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
                        operator: '李医生',
                        action: '创建初版方案'
                    },
                    {
                        id: 2,
                        content: samplePlanContent + '<p>增加了营养建议部分</p>',
                        status: 'draft',
                        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
                        operator: '李医生',
                        action: '修订方案内容'
                    },
                    {
                        id: 3,
                        content: plan.content || samplePlanContent,
                        status: 'pending',
                        timestamp: new Date(Date.now() - 86400000).toISOString(),
                        operator: '李医生',
                        action: '提交审核'
                    }
                ];
            }
            
            // 生成历史记录HTML
            const historyHtml = plan.history.map(record => {
                const date = new Date(record.timestamp).toLocaleString('zh-CN');
                const statusText = getStatusText(record.status);
                const statusClass = getStatusClass(record.status);
                
                return `
                    <div class="history-record">
                        <div class="history-header">
                            <div class="history-info">
                                <strong>${record.action}</strong>
                                <span class="badge ${statusClass}">${statusText}</span>
                            </div>
                            <div class="history-meta">
                                <small class="text-muted">${record.operator} • ${date}</small>
                            </div>
                        </div>
                        <div class="history-actions">
                            <button class="btn btn-sm btn-outline-primary" onclick="previewHistoryContent('${planId}', ${record.id})">
                                <i class="fas fa-eye me-1"></i>预览
                            </button>
                            <button class="btn btn-sm btn-outline-success" onclick="restoreHistoryContent('${planId}', ${record.id})">
                                <i class="fas fa-undo me-1"></i>恢复
                            </button>
                        </div>
                    </div>
                `;
            }).reverse().join('');
            
            document.getElementById('plan-history-content').innerHTML = historyHtml;
            document.getElementById('plan-history-modal').setAttribute('data-plan-id', planId);
            document.getElementById('plan-history-modal').style.display = 'block';
         }
         
         function previewHistoryContent(planId, recordId) {
            const plan = healthPlans[planId];
            if (!plan || !plan.history) return;
            
            const record = plan.history.find(r => r.id === recordId);
            if (!record) return;
            
            const previewWindow = window.open('', '_blank', 'width=800,height=600');
            previewWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>历史版本预览</title>
                    <link rel="stylesheet" href="../static/vendor/bootstrap/css/bootstrap.min.css">
                    <link rel="stylesheet" href="健康管理方案模板/健康管理方案数据示例.css">
                </head>
                <body>
                    <div class="container mt-3">
                        <h4>历史版本预览</h4>
                        <p class="text-muted">版本时间：${new Date(record.timestamp).toLocaleString('zh-CN')}</p>
                        <hr>
                        ${record.content}
                    </div>
                </body>
                </html>
            `);
            previewWindow.document.close();
         }
         
         function restoreHistoryContent(planId, recordId) {
            const plan = healthPlans[planId];
            if (!plan || !plan.history) return;
            
            const record = plan.history.find(r => r.id === recordId);
            if (!record) return;
            
            if (confirm('确定要恢复到这个历史版本吗？当前内容将被覆盖。')) {
                const editor = tinymceEditors[planId];
                
                // 备份当前内容
                if (plan.content) {
                    if (!plan.history) plan.history = [];
                    plan.history.push({
                        id: Date.now(),
                        content: plan.content,
                        status: plan.status,
                        timestamp: plan.lastUpdate || new Date().toISOString(),
                        operator: '李医生',
                        action: '恢复前备份'
                    });
                }
                
                // 恢复历史内容
                plan.content = record.content;
                plan.lastUpdate = new Date().toISOString();
                
                // 如果编辑器已打开，更新内容
                if (editor) {
                    editor.setContent(record.content);
                    updateSaveStatus(planId, 'unsaved');
                }
                
                updatePlanCardMeta(planId);
                closeModal('plan-history-modal');
                showMessage('已恢复到历史版本', 'success');
            }
         }
         
         function getStatusText(status) {
            switch(status) {
                case 'draft': return '草稿';
                case 'pending': return '待审核';
                case 'approved': return '已审核';
                case 'rejected': return '已驳回';
                default: return '未知';
            }
         }
         
         function getStatusClass(status) {
            switch(status) {
                case 'draft': return 'status-draft';
                case 'pending': return 'status-pending';
                case 'approved': return 'status-approved';
                case 'rejected': return 'status-rejected';
                default: return 'status-draft';
            }
         }
         
         // 随访话术相关
        let scriptGenerator = null;
        let selectedPresetScript = null;
        let currentAIScript = null;
        let selectedSmsTemplate = null;
        let currentAISms = null;

        // 初始化话术生成器
        function initializeScriptGenerator() {
            if (window.ScriptGenerator) {
                scriptGenerator = new window.ScriptGenerator();
            } else {
                console.error('ScriptGenerator 未加载');
                showMessage('话术生成器初始化失败', 'error');
            }
        }

        // AI生成话术
        function generateFollowUpScript() {
            if (!scriptGenerator) {
                initializeScriptGenerator();
            }
            
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) {
                showMessage('未找到客户信息', 'error');
                return;
            }

            // 预填客户信息
            document.getElementById('sms-recipient-name').value = customer.name || '';
            document.getElementById('sms-recipient-phone').value = customer.phone || '';
            
            // 显示AI生成话术模态框
            new bootstrap.Modal(document.getElementById('aiScriptModal')).show();
        }

        // 生成AI话术
        async function generateAIScript() {
            const btn = document.getElementById('generate-ai-script-btn');
            const originalText = btn.innerHTML;
            
            // 获取表单数据
            const followupType = document.getElementById('ai-script-followup-type').value;
            const tone = document.getElementById('ai-script-tone').value;
            const length = document.getElementById('ai-script-length').value;
            const focus = document.getElementById('ai-script-focus').value;
            const requirements = document.getElementById('ai-script-requirements').value;

            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            
            // 显示生成中状态
            btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>生成中...';
            btn.disabled = true;

            try {
                const options = { tone, length, focus, followupType, requirements };
                currentAIScript = await scriptGenerator.generateAIScript(customer, options);
                
                // 显示生成结果
                document.getElementById('ai-script-content').textContent = currentAIScript;
                document.getElementById('ai-script-preview').style.display = 'block';
                document.getElementById('use-ai-script-btn').style.display = 'inline-block';
                
                showMessage('AI话术生成成功！', 'success');
            } catch (error) {
                console.error('生成失败:', error);
                showMessage('生成失败，请重试', 'error');
            } finally {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }
        }

        // 使用AI生成的话术
        function useAIScript() {
            if (currentAIScript) {
                // 显示话术到页面上
                displayCurrentScript(currentAIScript, 'AI生成话术');
                
                // 复制到剪贴板
                navigator.clipboard.writeText(currentAIScript).then(() => {
                    showMessage('话术已显示在页面上并复制到剪贴板', 'success');
                    bootstrap.Modal.getInstance(document.getElementById('aiScriptModal')).hide();
                }).catch(() => {
                    showMessage('话术已显示在页面上', 'success');
                    bootstrap.Modal.getInstance(document.getElementById('aiScriptModal')).hide();
                });
            }
        }

        // 使用预设话术
        function usePresetScript() {
            if (!scriptGenerator) {
                initializeScriptGenerator();
            }

            // 显示预设话术模态框
            const modal = new bootstrap.Modal(document.getElementById('presetScriptModal'));
            modal.show();
            
            // 加载默认预设话术
            loadPresetScripts();
        }

        // 加载预设话术
        function loadPresetScripts() {
            const type = document.getElementById('preset-script-type').value;
            
            // 使用增强的随访数据
            let templates = [];
            if (typeof enhancedFollowupData !== 'undefined' && enhancedFollowupData.presetScripts[type]) {
                templates = enhancedFollowupData.presetScripts[type].templates || [];
            } else if (scriptGenerator) {
                const scriptData = scriptGenerator.getTemplatesForType(type);
                templates = scriptData.templates || [];
            }
            
            if (templates.length === 0) {
                document.getElementById('preset-scripts-list').innerHTML = 
                    '<div class="text-center text-muted py-3">该类型暂无预设话术</div>';
                return;
            }

            const listHtml = templates.map(template => `
                <div class="card mb-2">
                    <div class="card-body p-3">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h6 class="mb-1">${template.name}</h6>
                                <small class="text-muted">${template.category}</small>
                            </div>
                            <button class="btn btn-sm btn-outline-primary" onclick="previewPresetScript('${template.id}')">
                                <i class="fas fa-eye me-1"></i>预览
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');

            document.getElementById('preset-scripts-list').innerHTML = listHtml;
        }

        // 预览预设话术
        function previewPresetScript(templateId) {
            const type = document.getElementById('preset-script-type').value;
            let template = null;
            
            // 从增强数据中查找模板
            if (typeof enhancedFollowupData !== 'undefined' && enhancedFollowupData.presetScripts[type]) {
                template = enhancedFollowupData.presetScripts[type].templates.find(t => t.id === templateId);
            }
            
            // 如果没找到，尝试从原有的scriptGenerator中查找
            if (!template && scriptGenerator) {
                const templates = scriptGenerator.getTemplatesForType(type);
                template = templates.templates.find(t => t.id === templateId);
            }
            
            if (!template) return;

            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            
            // 准备替换数据
            const replaceData = {
                customerName: customer.name || '客户',
                hospitalName: customer.dataSource || '医院',
                doctorName: customer.healthManager || '李医生',
                examDate: customer.orderTime || '近期',
                abnormalItems: customer.diagnosisResult ? customer.diagnosisResult.join('、') : '相关异常',
                bloodPressure: '140/90mmHg',
                followupDate: '一个月后'
            };

            // 如果使用增强数据，直接使用内容；否则使用scriptGenerator的替换功能
            if (typeof enhancedFollowupData !== 'undefined' && enhancedFollowupData.presetScripts[type]) {
                selectedPresetScript = template.content;
                // 简单替换变量
                for (const [key, value] of Object.entries(replaceData)) {
                    selectedPresetScript = selectedPresetScript.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
                }
            } else {
                selectedPresetScript = scriptGenerator.replaceVariables(template, replaceData);
            }
            
            document.getElementById('preset-script-content').textContent = selectedPresetScript;
            document.getElementById('preset-script-preview').style.display = 'block';
            document.getElementById('use-preset-script-btn').disabled = false;
        }

                 // 使用选中的预设话术
         function useSelectedPresetScript() {
             if (selectedPresetScript) {
                 // 显示话术到页面上
                 displayCurrentScript(selectedPresetScript, '预设话术');
                 
                 // 复制到剪贴板
                 navigator.clipboard.writeText(selectedPresetScript).then(() => {
                     showMessage('话术已显示在页面上并复制到剪贴板', 'success');
                     bootstrap.Modal.getInstance(document.getElementById('presetScriptModal')).hide();
                 }).catch(() => {
                     showMessage('话术已显示在页面上', 'success');
                     bootstrap.Modal.getInstance(document.getElementById('presetScriptModal')).hide();
                 });
             }
         }

        // 自定义话术
        function customScript() {
            // 显示自定义话术模态框
            new bootstrap.Modal(document.getElementById('customScriptModal')).show();
            
            // 清空表单
            document.getElementById('custom-script-name').value = '';
            document.getElementById('custom-script-content').value = '';
            document.getElementById('custom-script-notes').value = '';
        }

        // 保存自定义话术
        function saveCustomScript() {
            const name = document.getElementById('custom-script-name').value.trim();
            const content = document.getElementById('custom-script-content').value.trim();
            const category = document.getElementById('custom-script-category').value;
            const notes = document.getElementById('custom-script-notes').value.trim();

            if (!name || !content) {
                showMessage('请填写话术名称和内容', 'error');
                return;
            }

            // 模拟保存到本地存储
            const customScripts = JSON.parse(localStorage.getItem('customScripts') || '{}');
            if (!customScripts[category]) {
                customScripts[category] = [];
            }

            const newScript = {
                id: Date.now().toString(),
                name,
                content,
                category,
                notes,
                createdAt: new Date().toISOString(),
                createdBy: '当前用户'
            };

            customScripts[category].push(newScript);
            localStorage.setItem('customScripts', JSON.stringify(customScripts));

            showMessage('自定义话术保存成功', 'success');
            bootstrap.Modal.getInstance(document.getElementById('customScriptModal')).hide();
        }

        // 保存并使用自定义话术
        function useCustomScript() {
            const content = document.getElementById('custom-script-content').value.trim();
            const name = document.getElementById('custom-script-name').value.trim() || '自定义话术';
            
            if (!content) {
                showMessage('请输入话术内容', 'error');
                return;
            }

            // 显示话术到页面上
            displayCurrentScript(content, name);

            // 保存话术
            saveCustomScript();
            
            // 复制内容
            navigator.clipboard.writeText(content).then(() => {
                showMessage('话术已显示在页面上并复制到剪贴板', 'success');
                bootstrap.Modal.getInstance(document.getElementById('customScriptModal')).hide();
            }).catch(() => {
                showMessage('话术已显示在页面上', 'success');
                bootstrap.Modal.getInstance(document.getElementById('customScriptModal')).hide();
            });
        }

        // 全局变量存储当前话术
        let currentScript = '';

        // 显示当前话术到页面上
        function displayCurrentScript(content, scriptType = '话术') {
            currentScript = content;
            
            // 显示话术区域
            const section = document.getElementById('current-script-section');
            section.style.display = 'block';
            
            // 更新话术内容
            const contentDiv = document.getElementById('current-script-content');
            contentDiv.textContent = content;
            
            // 更新标题显示话术类型
            const title = section.querySelector('h4');
            title.innerHTML = `<i class="fas fa-comments me-2 text-info"></i>当前话术 <small class="text-muted">(${scriptType})</small>`;
            
            // 滚动到话术区域
            section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        // 复制当前话术
        function copyCurrentScript() {
            if (currentScript) {
                navigator.clipboard.writeText(currentScript).then(() => {
                    showMessage('话术已复制到剪贴板', 'success');
                }).catch(() => {
                    // 降级处理
                    const textArea = document.createElement('textarea');
                    textArea.value = currentScript;
                    document.body.appendChild(textArea);
                    textArea.select();
                    document.execCommand('copy');
                    document.body.removeChild(textArea);
                    showMessage('话术已复制到剪贴板', 'success');
                });
            }
        }

        // 清除当前话术
        function clearCurrentScript() {
            currentScript = '';
            const section = document.getElementById('current-script-section');
            section.style.display = 'none';
            
            // 清空内容
            document.getElementById('current-script-content').textContent = '';
            
            showMessage('话术已清除', 'info');
        }

        // 短信通知相关
        function generateSMSContent() {
            if (!scriptGenerator) {
                initializeScriptGenerator();
            }
            
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) {
                showMessage('未找到客户信息', 'error');
                return;
            }

            // 显示AI生成短信模态框
            new bootstrap.Modal(document.getElementById('aiSmsModal')).show();
        }

        // 生成AI短信
        async function generateAISMS() {
            const btn = document.getElementById('generate-ai-sms-btn');
            const originalText = btn.innerHTML;
            
            // 获取表单数据
            const type = document.getElementById('ai-sms-type').value;
            const length = document.getElementById('ai-sms-length').value;
            const purpose = document.getElementById('ai-sms-purpose').value;
            const requirements = document.getElementById('ai-sms-requirements').value;

            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            
            // 显示生成中状态
            btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>生成中...';
            btn.disabled = true;

            try {
                const options = { type, length, purpose, requirements };
                currentAISms = await scriptGenerator.generateAISMS(customer, options);
                
                // 显示生成结果
                document.getElementById('ai-sms-content').textContent = currentAISms;
                document.getElementById('ai-sms-count').textContent = currentAISms.length;
                document.getElementById('ai-sms-preview').style.display = 'block';
                document.getElementById('send-ai-sms-btn').style.display = 'inline-block';
                
                showMessage('AI短信生成成功！', 'success');
            } catch (error) {
                console.error('生成失败:', error);
                showMessage('生成失败，请重试', 'error');
            } finally {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }
        }

        // 发送AI生成的短信
        function sendAISMS() {
            if (currentAISms) {
                const customer = sampleData.customers.find(c => c.id === currentCustomerId);
                
                if (confirm(`确定要发送短信给 ${customer.name}（${customer.phone}）吗？\n\n内容：${currentAISms}`)) {
                    // 模拟发送短信
                    setTimeout(() => {
                        showMessage('短信发送成功', 'success');
                        bootstrap.Modal.getInstance(document.getElementById('aiSmsModal')).hide();
                    }, 1000);
                    
                    showMessage('正在发送短信...', 'info');
                }
            }
        }

        // 使用短信模板
        function useSMSTemplate() {
            if (!scriptGenerator) {
                initializeScriptGenerator();
            }

            // 显示短信模板模态框
            const modal = new bootstrap.Modal(document.getElementById('smsTemplateModal'));
            modal.show();
            
            // 加载默认模板
            loadSmsTemplates();
        }

        // 加载短信模板
        function loadSmsTemplates() {
            const category = document.getElementById('sms-template-category').value;
            let templates = [];
            
            // 优先使用增强数据中的短信模板
            if (typeof enhancedFollowupData !== 'undefined' && enhancedFollowupData.smsTemplates[category]) {
                templates = enhancedFollowupData.smsTemplates[category];
            } else if (followupScriptData && followupScriptData.smsTemplates[category]) {
                templates = followupScriptData.smsTemplates[category];
            }
            
            if (templates.length === 0) {
                document.getElementById('sms-templates-list').innerHTML = 
                    '<div class="text-center text-muted py-3">该分类暂无模板</div>';
                return;
            }

            const listHtml = templates.map(template => `
                <div class="card mb-2">
                    <div class="card-body p-3">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h6 class="mb-1">${template.name}</h6>
                                <small class="text-muted">字数：${template.content.length}</small>
                            </div>
                            <button class="btn btn-sm btn-outline-primary" onclick="previewSmsTemplate('${category}', '${template.id}')">
                                <i class="fas fa-eye me-1"></i>预览
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');

            document.getElementById('sms-templates-list').innerHTML = listHtml;
        }

        // 预览短信模板
        function previewSmsTemplate(category, templateId) {
            const templates = followupScriptData.smsTemplates[category] || [];
            const template = templates.find(t => t.id === templateId);
            
            if (!template) return;

            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            
            // 准备替换数据
            const replaceData = {
                customerName: customer.name || '客户',
                hospitalName: customer.dataSource || '医院',
                phone: '400-123-4567',
                examTime: '9:00',
                address: '健康管理中心',
                followupTime: '3个月后',
                examItems: '血脂、血压检查'
            };

            // 替换变量
            selectedSmsTemplate = template.content;
            Object.keys(replaceData).forEach(key => {
                const regex = new RegExp(`{${key}}`, 'g');
                selectedSmsTemplate = selectedSmsTemplate.replace(regex, replaceData[key]);
            });
            
            document.getElementById('sms-template-content').textContent = selectedSmsTemplate;
            document.getElementById('sms-template-count').textContent = selectedSmsTemplate.length;
            document.getElementById('sms-template-preview').style.display = 'block';
            document.getElementById('use-sms-template-btn').disabled = false;
        }

                 // 使用选中的短信模板发送
         function useSelectedSmsTemplate() {
             if (selectedSmsTemplate) {
                 const customer = sampleData.customers.find(c => c.id === currentCustomerId);
                 
                 if (confirm(`确定要发送短信给 ${customer.name}（${customer.phone}）吗？\n\n内容：${selectedSmsTemplate}`)) {
                     // 模拟发送短信
                     setTimeout(() => {
                         showMessage('短信发送成功', 'success');
                         bootstrap.Modal.getInstance(document.getElementById('smsTemplateModal')).hide();
                     }, 1000);
                     
                     showMessage('正在发送短信...', 'info');
                 }
             }
         }

        // 发送自定义短信
        function sendCustomSMS() {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) {
                showMessage('未找到客户信息', 'error');
                return;
            }

            // 预填客户信息
            document.getElementById('sms-recipient-name').value = customer.name || '';
            document.getElementById('sms-recipient-phone').value = customer.phone || '';
            
            // 显示自定义短信模态框
            new bootstrap.Modal(document.getElementById('customSmsModal')).show();
        }

        // 更新短信字数
        function updateSmsCount() {
            const content = document.getElementById('custom-sms-content').value;
            document.getElementById('custom-sms-count').textContent = content.length;
        }

        // 预览自定义短信
        function previewCustomSms() {
            const content = document.getElementById('custom-sms-content').value.trim();
            const recipientName = document.getElementById('sms-recipient-name').value;
            const recipientPhone = document.getElementById('sms-recipient-phone').value;
            
            if (!content) {
                showMessage('请输入短信内容', 'error');
                return;
            }

            alert(`收件人：${recipientName}（${recipientPhone}）\n\n短信内容：\n${content}\n\n字数：${content.length}`);
        }

        // 发送自定义短信
        function sendCustomSms() {
            const content = document.getElementById('custom-sms-content').value.trim();
            const recipientName = document.getElementById('sms-recipient-name').value;
            const recipientPhone = document.getElementById('sms-recipient-phone').value;
            const saveTemplate = document.getElementById('sms-save-template').checked;
            
            if (!content) {
                showMessage('请输入短信内容', 'error');
                return;
            }

            // 保存为模板（如果选择了）
            if (saveTemplate) {
                const templateName = document.getElementById('sms-template-name').value.trim();
                const templateCategory = document.getElementById('sms-template-new-category').value;
                
                if (templateName) {
                    // 模拟保存模板
                    const customTemplates = JSON.parse(localStorage.getItem('customSmsTemplates') || '{}');
                    if (!customTemplates[templateCategory]) {
                        customTemplates[templateCategory] = [];
                    }
                    
                    customTemplates[templateCategory].push({
                        id: Date.now().toString(),
                        name: templateName,
                        content: content,
                        createdAt: new Date().toISOString()
                    });
                    
                    localStorage.setItem('customSmsTemplates', JSON.stringify(customTemplates));
                }
            }

            if (confirm(`确定要发送短信给 ${recipientName}（${recipientPhone}）吗？\n\n内容：${content}`)) {
                // 模拟发送短信
                setTimeout(() => {
                    showMessage('短信发送成功', 'success');
                    bootstrap.Modal.getInstance(document.getElementById('customSmsModal')).hide();
                }, 1000);
                
                showMessage('正在发送短信...', 'info');
            }
        }

        // 监听保存模板复选框
        document.addEventListener('DOMContentLoaded', function() {
            const saveTemplateCheckbox = document.getElementById('sms-save-template');
            const templateSaveDiv = document.getElementById('sms-template-save');
            
            if (saveTemplateCheckbox && templateSaveDiv) {
                saveTemplateCheckbox.addEventListener('change', function() {
                    templateSaveDiv.style.display = this.checked ? 'block' : 'none';
                });
            }
        });
        
        // 联系客户相关
        let currentPhoneNumber = '';
        
        function showPhoneQRCode() {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) return;
            
            currentPhoneNumber = customer.phone;
            
            // 更新模态框中的客户信息
            document.getElementById('qr-customer-name').textContent = customer.name;
            document.getElementById('qr-customer-phone').textContent = customer.phone;
            
            // 生成二维码
            generatePhoneQRCode(customer.phone);
            
            // 显示模态框
            const modal = new bootstrap.Modal(document.getElementById('phoneQRModal'));
            modal.show();
        }
        

        
        function generatePhoneQRCode(phoneNumber) {
            const qrContainer = document.getElementById('qr-code-display');
            if (!qrContainer) {
                console.error('二维码容器未找到');
                return;
            }
            
            qrContainer.innerHTML = `
                <div class="text-center">
                    <div class="spinner-border text-primary" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                    <p class="text-muted mt-2">二维码生成中...</p>
                </div>
            `;
            
            currentPhoneNumber = phoneNumber;
            const phoneUrl = `tel:${phoneNumber}`;
            
            setTimeout(() => {
                try {
                    if (typeof QRCode !== 'undefined') {
                        // 清空容器
                        qrContainer.innerHTML = '';
                        
                        // 创建QRCode
                        new QRCode(qrContainer, {
                            text: phoneUrl,
                            width: 200,
                            height: 200,
                            colorDark: '#000000',
                            colorLight: '#ffffff',
                            correctLevel: QRCode.CorrectLevel ? QRCode.CorrectLevel.M : 0
                        });
                        
                        console.log('QRCode生成成功');
                    } else {
                        throw new Error('QRCode库未加载');
                    }
                } catch (error) {
                    console.error('QRCode生成失败:', error);
                    qrContainer.innerHTML = `
                        <div class="text-center">
                            <i class="fas fa-exclamation-triangle text-warning" style="font-size: 2rem;"></i>
                            <p class="text-muted mt-2">二维码生成失败</p>
                            <p class="text-muted small">${error.message}</p>
                            <button class="btn btn-sm btn-outline-primary" onclick="generatePhoneQRCode('${phoneNumber}')">
                                <i class="fas fa-redo me-1"></i>重试
                            </button>
                            <div class="mt-2">
                                <small class="text-muted">或直接拨打：${phoneNumber}</small><br>
                                <button class="btn btn-sm btn-success mt-1" onclick="directCall()">
                                    <i class="fas fa-phone me-1"></i>直接拨打
                                </button>
                            </div>
                        </div>
                    `;
                }
            }, 100);
        }
        

        
        function copyPhoneNumber() {
            if (currentPhoneNumber) {
                navigator.clipboard.writeText(currentPhoneNumber).then(() => {
                    showMessage('电话号码已复制到剪贴板', 'success');
                }).catch(() => {
                    // 如果现代API不支持，使用传统方法
                    const textArea = document.createElement('textarea');
                    textArea.value = currentPhoneNumber;
                    document.body.appendChild(textArea);
                    textArea.select();
                    document.execCommand('copy');
                    document.body.removeChild(textArea);
                    showMessage('电话号码已复制到剪贴板', 'success');
                });
            }
        }
        
        function directCall() {
            if (currentPhoneNumber) {
                window.location.href = `tel:${currentPhoneNumber}`;
                showMessage(`正在拨打 ${currentPhoneNumber}...`, 'info');
            } else {
                // 如果没有当前电话号码，从客户数据中获取
                const customer = sampleData.customers.find(c => c.id === currentCustomerId);
                if (customer && customer.phone) {
                    window.location.href = `tel:${customer.phone}`;
                    showMessage(`正在拨打 ${customer.phone}...`, 'info');
                } else {
                    showMessage('未找到有效的电话号码', 'warning');
                }
            }
        }
        
        function useExternalDialer() {
            showMessage('正在通过外呼系统拨打电话...', 'info');
            // 这里会调用外呼系统API
        }
        
        // 随访记录相关
        function saveFollowUpRecord() {
            const followUpType = document.getElementById('follow-up-type').value;
            const contactResult = document.getElementById('contact-result').value;
            const content = document.getElementById('follow-up-content').value.trim();
            const nextDate = document.getElementById('next-follow-up-date').value;
            
            if (!content) {
                showMessage('请输入随访内容', 'error');
                return;
            }
            
            // 模拟保存
            showMessage('随访记录保存成功', 'success');
            
            // 清空表单
            document.getElementById('follow-up-content').value = '';
            document.getElementById('next-follow-up-date').value = '';
            
            // 刷新历史记录显示
            refreshFollowupRecords();
        }
        
        function refreshFollowupRecords() {
            renderFollowupRecordsPreview();
        }
        
        function renderFollowupHistory() {
            // 这个函数已经合并到 renderFollowupRecordsPreview 中
            console.log('renderFollowupHistory 已弃用，请使用 renderFollowupRecordsPreview');
            renderFollowupRecordsPreview();
        }
        
        // renderFollowupHistoryLegacy 函数已移除，功能合并到 renderFollowupRecordsPreview
        
        function getResultBadgeClass(result) {
            switch(result) {
                case '成功': return 'success';
                case '部分成功': return 'warning';
                case '失败': return 'danger';
                case '需要再次联系': return 'info';
                default: return 'secondary';
            }
        }
        
        // 随访计划相关
        let currentCalendarDate = new Date();
        let currentViewMode = 'list'; // 'list' 或 'calendar'
        
        // 模拟随访计划数据
        const followUpPlans = [
            {
                id: 1,
                customerId: 1,
                date: '2024-03-25',
                time: '14:00',
                type: '重大阳性复查提醒',
                title: '血脂复查提醒',
                description: '提醒客户进行血脂四项复查',
                status: 'pending', // pending, completed, overdue
                operator: '李医生'
            },
            {
                id: 2,
                customerId: 1,
                date: '2024-03-28',
                time: '10:30',
                type: '营养指导随访',
                title: '饮食执行情况随访',
                description: '了解客户饮食调整执行情况',
                status: 'pending',
                operator: '营养师李莉'
            },
            {
                id: 3,
                customerId: 1,
                date: '2024-03-20',
                time: '16:00',
                type: '健康教育随访',
                title: '血脂管理知识普及',
                description: '普及血脂管理相关知识',
                status: 'completed',
                operator: '客服小王'
            },
            {
                id: 4,
                customerId: 1,
                date: '2024-03-15',
                time: '09:00',
                type: '重大阳性检后随访',
                title: '血脂异常详细沟通',
                description: '详细沟通血脂异常情况和管理建议',
                status: 'completed',
                operator: '李医生'
            },
            {
                id: 5,
                customerId: 1,
                date: '2024-04-01',
                time: '15:30',
                type: '复查结果跟进',
                title: '血脂复查结果解读',
                description: '解读血脂复查结果并调整方案',
                status: 'pending',
                operator: '李医生'
            }
        ];
        
        function addFollowUpPlan() {
            createNewFollowupPlan();
        }
        
        function switchToCalendarView() {
            currentViewMode = 'calendar';
            document.getElementById('followup-list-view').style.display = 'none';
            document.getElementById('followup-calendar-view').style.display = 'block';
            document.getElementById('calendar-view-btn').classList.add('active');
            document.getElementById('list-view-btn').classList.remove('active');
            
            renderCalendar();
        }
        
        function switchToListView() {
            currentViewMode = 'list';
            document.getElementById('followup-list-view').style.display = 'block';
            document.getElementById('followup-calendar-view').style.display = 'none';
            document.getElementById('list-view-btn').classList.add('active');
            document.getElementById('calendar-view-btn').classList.remove('active');
            
            renderFollowupPlans();
        }
        
        // 旧的renderFollowUpPlans函数已合并到新的随访操作面板中

        

        
        function previousMonth() {
            changeCalendarMonth(-1);
        }
        
        function nextMonth() {
            changeCalendarMonth(1);
        }
        
        function showDayDetailsModal(dateStr, plans, records) {
            const modalHtml = `
                <div class="modal fade" id="dayDetailsModal" tabindex="-1">
                    <div class="modal-dialog modal-lg">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-calendar-day me-2"></i>${dateStr} 的随访安排
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                ${plans.length > 0 ? `
                                    <h6 class="mb-3"><i class="fas fa-calendar-check me-2"></i>随访计划 (${plans.length})</h6>
                                    ${plans.map(plan => `
                                        <div class="border rounded p-3 mb-3 bg-light">
                                            <div class="d-flex justify-content-between align-items-start">
                                                <div>
                                                    <h6 class="text-primary">${plan.title}</h6>
                                                    <p class="text-muted mb-1">${plan.description}</p>
                                                    <div class="small text-muted">
                                                        <i class="fas fa-clock me-1"></i>${plan.time}
                                                        <i class="fas fa-user ms-3 me-1"></i>${plan.operator}
                                                    </div>
                                                </div>
                                                <span class="badge bg-${plan.status === 'completed' ? 'success' : 'warning'}">
                                                    ${plan.status === 'completed' ? '已完成' : '待执行'}
                                                </span>
                                            </div>
                                            <div class="mt-2">
                                                <button class="btn btn-sm btn-primary me-1" onclick="executePlan(${plan.id})">
                                                    <i class="fas fa-play me-1"></i>执行
                                                </button>
                                                <button class="btn btn-sm btn-outline-secondary" onclick="editPlan(${plan.id})">
                                                    <i class="fas fa-edit me-1"></i>编辑
                                                </button>
                                            </div>
                                        </div>
                                    `).join('')}
                                ` : ''}
                                
                                ${records.length > 0 ? `
                                    <h6 class="mb-3 ${plans.length > 0 ? 'mt-4' : ''}"><i class="fas fa-file-medical me-2"></i>随访记录 (${records.length})</h6>
                                    ${records.map(record => {
                                        const recordTime = new Date(record.followUpDate).toLocaleTimeString('zh-CN', {hour: '2-digit', minute: '2-digit'});
                                        const recordDate = new Date(record.followUpDate).toLocaleDateString('zh-CN');
                                        return `
                                            <div class="border rounded p-3 mb-3 bg-white">
                                                <div class="d-flex justify-content-between align-items-start">
                                                    <div>
                                                        <h6 class="text-success">${record.title}</h6>
                                                        <p class="text-muted mb-1">${record.description || '随访记录详情'}</p>
                                                        <div class="small text-muted">
                                                            <i class="fas fa-clock me-1"></i>${recordTime}
                                                            <i class="fas fa-user ms-3 me-1"></i>${record.operator}
                                                            <i class="fas fa-tag ms-3 me-1"></i>${record.followUpType}
                                                        </div>
                                                    </div>
                                                    <span class="badge bg-success">已完成</span>
                                                </div>
                                                <div class="mt-2">
                                                    <!-- 查看详情按钮已删除 -->
                                                </div>
                                            </div>
                                        `;
                                    }).join('')}
                                ` : ''}
                                
                                ${plans.length === 0 && records.length === 0 ? `
                                    <div class="text-center text-muted py-4">
                                        <i class="fas fa-calendar-times fa-3x mb-3"></i>
                                        <p>该日期暂无随访安排</p>
                                    </div>
                                ` : ''}
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                                <button type="button" class="btn btn-primary" onclick="addFollowUpPlan()">
                                    <i class="fas fa-plus me-1"></i>新增计划
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 移除已存在的模态框
            const existingModal = document.getElementById('dayDetailsModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            const modal = new bootstrap.Modal(document.getElementById('dayDetailsModal'));
            modal.show();
        }
        
        function viewPlanDetail(planId) {
            const plan = followUpPlans.find(p => p.id === planId);
            if (plan) {
                showMessage(`查看随访计划详情：${plan.title}`, 'info');
            }
        }
        
        // 随访记录详情查看函数已删除
        
        // 基于记录创建后续随访
        function createFollowupFromRecord(recordId) {
            const record = (typeof enhancedFollowupData !== 'undefined' ? 
                enhancedFollowupData.followupRecords : []).find(r => r.id === recordId);
            
            if (!record) {
                showMessage('记录未找到', 'error');
                return;
            }
            
            // 关闭当前模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('recordDetailModalNew'));
            modal.hide();
            
            // 显示创建随访计划的模态框，并预填相关信息
            setTimeout(() => {
                if (typeof showCreatePlanModal === 'function') {
                    showCreatePlanModal(record);
                } else {
                    showMessage('创建后续随访功能开发中...', 'info');
                }
            }, 300);
        }
        
        function copyRecordContent(recordId) {
            const record = (typeof enhancedFollowupData !== 'undefined' ? 
                enhancedFollowupData.followupRecords : []).find(r => r.id === recordId);
            
            if (record) {
                navigator.clipboard.writeText(record.content).then(() => {
                    showMessage('随访记录内容已复制到剪贴板', 'success');
                }).catch(() => {
                    showMessage('复制失败，请手动复制', 'error');
                });
            }
        }
        
        // 从详情页编辑记录
        function editRecordFromDetail(recordId) {
            const record = (typeof enhancedFollowupData !== 'undefined' ? 
                enhancedFollowupData.followupRecords : []).find(r => r.id === recordId);
            
            if (record) {
                // 关闭详情模态框
                const detailModal = bootstrap.Modal.getInstance(document.getElementById('recordDetailModal'));
                if (detailModal) {
                    detailModal.hide();
                }
                
                // 打开编辑模态框
                setTimeout(() => {
                    showCreateFollowupModal();
                    // 填充编辑表单数据
                    fillEditForm(record);
                }, 300);
            }
        }
        
        // 从记录创建新任务
        function createTaskFromRecord(recordId) {
            const record = (typeof enhancedFollowupData !== 'undefined' ? 
                enhancedFollowupData.followupRecords : []).find(r => r.id === recordId);
            
            if (record) {
                const newTask = {
                    id: `T${Date.now()}`,
                    customerId: record.customerId,
                    customerName: `客户${record.customerId}`,
                    type: '后续随访',
                    priority: 'medium',
                    status: 'pending',
                    date: formatDate(addDays(new Date(), 7)),
                    dueTime: '14:00',
                    assignee: record.operator,
                    taskDetails: {
                        description: `基于记录${record.id}的后续随访`,
                        requirements: `继续跟进${record.followUpType}的治疗进展`,
                        expectedDuration: record.duration || 15
                    }
                };
                
                // 添加到任务列表
                if (typeof sampleData !== 'undefined' && sampleData.tasks) {
                    sampleData.tasks.push(newTask);
                }
                
                showMessage(`已创建新任务：${newTask.id}`, 'success');
                
                // 关闭详情模态框
                const detailModal = bootstrap.Modal.getInstance(document.getElementById('recordDetailModal'));
                if (detailModal) {
                    detailModal.hide();
                }
                
                // 刷新任务列表
                if (typeof refreshTaskList === 'function') {
                    refreshTaskList();
                }
            }
        }
        
        // 填充编辑表单
        function fillEditForm(record) {
            // 这里可以根据实际的编辑表单结构来填充数据
            const fields = {
                'followup-type': record.followUpType,
                'contact-method': record.contactMethod === '电话' ? 'phone' : record.contactMethod === '微信' ? 'wechat' : 'visit',
                'followup-content': record.content,
                'duration': record.duration,
                'satisfaction': record.satisfaction
            };
            
            Object.keys(fields).forEach(fieldId => {
                const element = document.getElementById(fieldId);
                if (element) {
                    element.value = fields[fieldId];
                }
            });
        }
        
        function executePlan(planId) {
            const plan = followUpPlans.find(p => p.id === planId);
            if (plan) {
                showMessage(`执行随访计划：${plan.title}`, 'info');
                // 这里可以跳转到具体的随访执行页面
            }
        }
        
        function editPlan(planId) {
            const plan = followUpPlans.find(p => p.id === planId);
            if (plan) {
                showMessage(`编辑随访计划：${plan.title}`, 'info');
            }
        }
        
        // 任务操作相关
        function completeCurrentTask() {
            const content = document.getElementById('follow-up-content').value.trim();
            if (!content) {
                showMessage('请先填写随访记录再完成任务', 'error');
                return;
            }
            
            if (confirm('确定完成当前随访任务吗？')) {
                saveFollowUpRecord();
                showMessage('随访任务已完成', 'success');
                
                setTimeout(() => {
                    window.close();
                }, 1500);
            }
        }
        
        function cancelCurrentTask() {
            if (confirm('确定取消当前随访任务吗？')) {
                showMessage('随访任务已取消', 'info');
                
                setTimeout(() => {
                    window.close();
                }, 1500);
            }
        }
        
        // 显示消息提示
        function showMessage(message, type = 'info') {
            // 创建消息提示元素
            const alertDiv = document.createElement('div');
            alertDiv.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show`;
            alertDiv.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
            alertDiv.innerHTML = `
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            `;
            
            document.body.appendChild(alertDiv);
            
            // 3秒后自动移除
            setTimeout(() => {
                if (alertDiv.parentNode) {
                    alertDiv.parentNode.removeChild(alertDiv);
                }
            }, 3000);
        }

        // 初始化拖拽分隔线
        function initializeResizers() {
            const resizer1 = document.getElementById('resizer1');
            const resizer2 = document.getElementById('resizer2');
            const leftColumn = document.querySelector('.left-column');
            const centerColumn = document.querySelector('.center-column');
            const rightColumn = document.querySelector('.right-column');
            const container = document.querySelector('.health-layout');
            
            if (!resizer1 || !resizer2 || !leftColumn || !centerColumn || !rightColumn || !container) {
                console.error('拖拽元素未找到', {
                    resizer1: !!resizer1,
                    resizer2: !!resizer2,
                    leftColumn: !!leftColumn,
                    centerColumn: !!centerColumn,
                    rightColumn: !!rightColumn,
                    container: !!container
                });
                return;
            }
            
            console.log('拖拽功能初始化成功');
            
            let isResizing = false;
            let currentResizer = null;
            let startX = 0;
            let startWidths = [];
            
            function startResize(e, resizerType) {
                isResizing = true;
                currentResizer = resizerType;
                startX = e.clientX;
                
                // 记录当前各栏的宽度
                const containerRect = container.getBoundingClientRect();
                startWidths = [
                    leftColumn.getBoundingClientRect().width,
                    centerColumn.getBoundingClientRect().width,
                    rightColumn.getBoundingClientRect().width
                ];
                
                document.body.style.cursor = 'col-resize';
                document.body.style.userSelect = 'none';
                
                if (resizerType === 'resizer1') {
                    resizer1.classList.add('resizing');
                } else {
                    resizer2.classList.add('resizing');
                }
                
                e.preventDefault();
            }
            
            function doResize(e) {
                if (!isResizing) return;
                
                const deltaX = e.clientX - startX;
                const containerRect = container.getBoundingClientRect();
                const totalWidth = containerRect.width - 16; // 减去两个分隔线的宽度
                
                if (currentResizer === 'resizer1') {
                    // 拖动第一个分隔线，调整左栏和中栏
                    const newLeftWidth = Math.max(150, Math.min(startWidths[0] + deltaX, totalWidth * 0.7));
                    const newCenterWidth = Math.max(150, startWidths[1] - deltaX);
                    const newRightWidth = startWidths[2];
                    
                    if (newLeftWidth + newCenterWidth + newRightWidth <= totalWidth) {
                        const leftPercent = (newLeftWidth / totalWidth) * 100;
                        const centerPercent = (newCenterWidth / totalWidth) * 100;
                        const rightPercent = (newRightWidth / totalWidth) * 100;
                        
                        leftColumn.style.flex = `0 0 ${leftPercent}%`;
                        centerColumn.style.flex = `0 0 ${centerPercent}%`;
                        rightColumn.style.flex = `0 0 ${rightPercent}%`;
                    }
                } else if (currentResizer === 'resizer2') {
                    // 拖动第二个分隔线，调整中栏和右栏
                    const newLeftWidth = startWidths[0];
                    const newCenterWidth = Math.max(150, Math.min(startWidths[1] + deltaX, totalWidth * 0.7));
                    const newRightWidth = Math.max(150, startWidths[2] - deltaX);
                    
                    if (newLeftWidth + newCenterWidth + newRightWidth <= totalWidth) {
                        const leftPercent = (newLeftWidth / totalWidth) * 100;
                        const centerPercent = (newCenterWidth / totalWidth) * 100;
                        const rightPercent = (newRightWidth / totalWidth) * 100;
                        
                        leftColumn.style.flex = `0 0 ${leftPercent}%`;
                        centerColumn.style.flex = `0 0 ${centerPercent}%`;
                        rightColumn.style.flex = `0 0 ${rightPercent}%`;
                    }
                }
            }
            
            function stopResize() {
                if (isResizing) {
                    isResizing = false;
                    currentResizer = null;
                    document.body.style.cursor = '';
                    document.body.style.userSelect = '';
                    resizer1.classList.remove('resizing');
                    resizer2.classList.remove('resizing');
                }
            }
            
            // 绑定事件
            resizer1.addEventListener('mousedown', (e) => startResize(e, 'resizer1'));
            resizer2.addEventListener('mousedown', (e) => startResize(e, 'resizer2'));
            document.addEventListener('mousemove', doResize);
            document.addEventListener('mouseup', stopResize);
            
            // 防止选择文本
            document.addEventListener('selectstart', (e) => {
                if (isResizing) e.preventDefault();
            });
        }

        // 返回上一页
        function goBack() {
            if (fromPage === 'tasks') {
                window.location.href = 'index.html#tasks';
            } else {
                window.location.href = 'index.html#customers';
            }
        }

        // 页面导航功能已移到文件开头定义

        // 关闭模态框
        function closeModal(modalId) {
            document.getElementById(modalId).style.display = 'none';
            
            // 清理表单数据
            if (modalId === 'ai-generate-modal') {
                document.getElementById('ai-prompt-text').value = '';
            }
        }
        
        // 点击模态框外部关闭
        window.onclick = function(event) {
            const modals = document.querySelectorAll('.custom-modal');
            modals.forEach(modal => {
                if (event.target === modal) {
                    modal.style.display = 'none';
                }
            });
        }
        
        // 编辑功能相关变量
        let currentCustomerData = null;
        
        // 编辑基本信息
        function editBasicInfo() {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) return;
            
            // 填充表单
            document.getElementById('edit-name').value = customer.name || '';
            document.getElementById('edit-gender').value = customer.gender || '男';
            document.getElementById('edit-birthday').value = customer.birthday || '';
            document.getElementById('edit-idcard').value = customer.idCard || '';
            document.getElementById('edit-phone').value = customer.phone || '';
            document.getElementById('edit-email').value = customer.email || '';
            document.getElementById('edit-height').value = customer.height || '';
            document.getElementById('edit-weight').value = customer.weight || '';
            document.getElementById('edit-marital').value = customer.maritalStatus || '未婚';
            document.getElementById('edit-address').value = customer.address || '';
            
            // 显示模态框 - 添加调试信息
            console.log('尝试显示基本信息编辑模态框');
            try {
                const modalElement = document.getElementById('basicInfoModal');
                console.log('模态框元素:', modalElement);
                const modal = new bootstrap.Modal(modalElement);
                console.log('Bootstrap模态框实例:', modal);
                modal.show();
                console.log('模态框显示命令已执行');
            } catch (error) {
                console.error('显示模态框时出错:', error);
                alert('显示编辑界面时出现错误，请检查浏览器控制台');
            }
        }
        
        // 保存基本信息
        function saveBasicInfo() {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) return;
            
            // 更新数据
            customer.name = document.getElementById('edit-name').value;
            customer.gender = document.getElementById('edit-gender').value;
            customer.birthday = document.getElementById('edit-birthday').value;
            customer.idCard = document.getElementById('edit-idcard').value;
            customer.phone = document.getElementById('edit-phone').value;
            customer.email = document.getElementById('edit-email').value;
            customer.height = parseInt(document.getElementById('edit-height').value) || null;
            customer.weight = parseInt(document.getElementById('edit-weight').value) || null;
            customer.maritalStatus = document.getElementById('edit-marital').value;
            customer.address = document.getElementById('edit-address').value;
            
            // 计算年龄
            if (customer.birthday) {
                const today = new Date();
                const birthDate = new Date(customer.birthday);
                customer.age = today.getFullYear() - birthDate.getFullYear();
                const monthDiff = today.getMonth() - birthDate.getMonth();
                if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                    customer.age--;
                }
            }
            
            // 刷新显示
            fillCustomerBasicInfo(customer);
            
            // 关闭模态框
            bootstrap.Modal.getInstance(document.getElementById('basicInfoModal')).hide();
            showMessage('基本信息已更新', 'success');
        }
        
        // 添加客户关系
        function addRelation() {
            currentEditingRelationIndex = -1;
            selectedRelationCustomer = null;
            document.getElementById('relationModalTitle').textContent = '添加客户关系';
            
            // 清空表单
            document.getElementById('edit-relation-type').value = '父亲';
            document.getElementById('customer-search-input').value = '';
            document.getElementById('customer-search-results').style.display = 'none';
            document.getElementById('selected-customer-info').style.display = 'none';
            
            // 设置搜索事件监听器
            setupCustomerSearch();
            
            // 显示模态框
            new bootstrap.Modal(document.getElementById('relationModal')).show();
        }
        
        // 编辑客户关系
        function editRelation(index) {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer || !customer.familyMembers || index >= customer.familyMembers.length) return;
            
            currentEditingRelationIndex = index;
            const relation = customer.familyMembers[index];
            
            document.getElementById('relationModalTitle').textContent = '编辑客户关系';
            
            // 填充表单
            document.getElementById('edit-relation-type').value = relation.relationship || '父亲';
            
            // 设置选中的客户信息
            selectedRelationCustomer = {
                name: relation.name,
                idCard: relation.idCard,
                phone: relation.phone
            };
            
            // 显示已选择的客户信息
            document.getElementById('customer-search-input').value = relation.name || '';
            showSelectedCustomerInfo(selectedRelationCustomer);
            document.getElementById('customer-search-results').style.display = 'none';
            
            // 设置搜索事件监听器
            setupCustomerSearch();
            
            // 显示模态框
            new bootstrap.Modal(document.getElementById('relationModal')).show();
        }
        
        // 保存客户关系
        function saveRelation() {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) return;
            
            if (!selectedRelationCustomer) {
                showMessage('请选择客户', 'error');
                return;
            }
            
            if (!customer.familyMembers) {
                customer.familyMembers = [];
            }
            
            const relationData = {
                relationship: document.getElementById('edit-relation-type').value,
                name: selectedRelationCustomer.name,
                idCard: selectedRelationCustomer.idCard,
                phone: selectedRelationCustomer.phone
            };
            
            if (currentEditingRelationIndex === -1) {
                // 添加新关系
                customer.familyMembers.push(relationData);
            } else {
                // 更新现有关系
                customer.familyMembers[currentEditingRelationIndex] = relationData;
            }
            
            // 刷新显示
            fillCustomerRelations(customer.familyMembers);
            
            // 关闭模态框
            bootstrap.Modal.getInstance(document.getElementById('relationModal')).hide();
            showMessage('客户关系已保存', 'success');
        }
        
        // 删除客户关系
        function deleteRelation(index) {
            if (!confirm('确定要删除这条客户关系记录吗？')) return;
            
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer || !customer.familyMembers || index >= customer.familyMembers.length) return;
            
            customer.familyMembers.splice(index, 1);
            fillCustomerRelations(customer.familyMembers);
            showMessage('客户关系已删除', 'success');
        }
        
        // 设置客户搜索功能
        function setupCustomerSearch() {
            const searchInput = document.getElementById('customer-search-input');
            const searchResults = document.getElementById('customer-search-results');
            
            // 移除之前的事件监听器
            searchInput.removeEventListener('input', handleCustomerSearch);
            searchInput.removeEventListener('blur', hideSearchResults);
            
            // 添加新的事件监听器
            searchInput.addEventListener('input', handleCustomerSearch);
            searchInput.addEventListener('blur', hideSearchResults);
        }
        
        // 处理客户搜索
        function handleCustomerSearch(event) {
            const query = event.target.value.trim();
            const searchResults = document.getElementById('customer-search-results');
            
            // 清除之前的搜索延时
            if (searchTimeout) {
                clearTimeout(searchTimeout);
            }
            
            if (query.length < 1) {
                searchResults.style.display = 'none';
                return;
            }
            
            // 延时搜索（防抖）
            searchTimeout = setTimeout(() => {
                performCustomerSearch(query);
            }, 300);
        }
        
        // 执行客户搜索
        function performCustomerSearch(query) {
            const searchResults = document.getElementById('customer-search-results');
            const allCustomers = sampleData.customers || [];
            
            // 排除当前客户
            const availableCustomers = allCustomers.filter(c => c.id !== currentCustomerId);
            
            // 搜索匹配的客户
            const matchedCustomers = availableCustomers.filter(customer => {
                const name = (customer.name || '').toLowerCase();
                const idCard = (customer.idCard || '').toLowerCase();
                const phone = (customer.phone || '').toLowerCase();
                const searchTerm = query.toLowerCase();
                
                return name.includes(searchTerm) || 
                       idCard.includes(searchTerm) || 
                       phone.includes(searchTerm);
            });
            
            // 显示搜索结果
            if (matchedCustomers.length === 0) {
                searchResults.innerHTML = '<div class="dropdown-item-text text-muted">未找到匹配的客户</div>';
            } else {
                searchResults.innerHTML = matchedCustomers.map(customer => {
                    return `
                        <div class="dropdown-item customer-search-item" data-customer-id="${customer.id}" onclick="selectCustomer(${customer.id})">
                            <div><strong>${customer.name || '未知'}</strong></div>
                            <div class="text-muted small">身份证：${customer.idCard || '未知'}</div>
                            <div class="text-muted small">手机：${customer.phone || '未知'}</div>
                        </div>
                    `;
                }).join('');
            }
            
            searchResults.style.display = 'block';
        }
        
        // 选择客户
        function selectCustomer(customerId) {
            const customer = sampleData.customers.find(c => c.id === customerId);
            if (!customer) return;
            
            selectedRelationCustomer = {
                name: customer.name,
                idCard: customer.idCard,
                phone: customer.phone
            };
            
            // 更新输入框和显示信息
            document.getElementById('customer-search-input').value = customer.name || '';
            showSelectedCustomerInfo(selectedRelationCustomer);
            
            // 隐藏搜索结果
            document.getElementById('customer-search-results').style.display = 'none';
        }
        
        // 显示选中的客户信息
        function showSelectedCustomerInfo(customerInfo) {
            document.getElementById('selected-customer-name').textContent = customerInfo.name || '-';
            document.getElementById('selected-customer-idcard').textContent = customerInfo.idCard || '-';
            document.getElementById('selected-customer-phone').textContent = customerInfo.phone || '-';
            document.getElementById('selected-customer-info').style.display = 'block';
        }
        
        // 隐藏搜索结果
        function hideSearchResults() {
            setTimeout(() => {
                document.getElementById('customer-search-results').style.display = 'none';
            }, 200); // 延时以允许点击搜索结果
        }

        // 打开客户健康管理页面
        function openCustomerHealthPage(idCard) {
            // 根据身份证号找到对应的客户ID
            let customer = sampleData.customers.find(c => c.idCard === idCard);
            
            // 如果没有找到客户，创建一个模拟的客户数据来展示效果
            if (!customer) {
                // 生成模拟的客户数据
                customer = generateMockCustomer(idCard);
                showMessage(`正在为关系客户 ${customer.name} 创建健康管理档案...`, 'info');
            }
            
            // 在新窗口中打开客户健康管理页面
            const url = `customer-health.html?customerId=${customer.id}&fromPage=relation&mockData=${encodeURIComponent(JSON.stringify(customer))}`;
            window.open(url, '_blank', 'width=1400,height=900,scrollbars=yes,resizable=yes');
        }
        
        // 生成模拟客户数据
        function generateMockCustomer(idCard) {
            const mockNames = ['张三', '李四', '王五', '赵六', '孙七', '周八', '吴九', '郑十'];
            const mockName = mockNames[Math.floor(Math.random() * mockNames.length)];
            const mockId = Date.now() + Math.floor(Math.random() * 1000);
            
            return {
                id: mockId,
                name: mockName,
                idCard: idCard,
                phone: '138' + Math.floor(Math.random() * 100000000).toString().padStart(8, '0'),
                gender: Math.random() > 0.5 ? '男' : '女',
                age: Math.floor(Math.random() * 50) + 20,
                orderTime: new Date().toISOString().split('T')[0],
                dataSource: '示例医院',
                healthManager: '李医生',
                diagnosisResult: ['血脂异常', '高血压'],
                riskLevel: '中风险',
                followUpStatus: '待随访',
                lastFollowUp: '2024-03-15',
                nextFollowUp: '2024-04-15',
                customerRelations: [
                    {
                        name: '返回原客户',
                        relationship: '关系客户',
                        idCard: sampleData.customers.find(c => c.id === currentCustomerId)?.idCard || '000000000000000000',
                        phone: sampleData.customers.find(c => c.id === currentCustomerId)?.phone || '未知'
                    }
                ],
                medicalHistory: {
                    surgicalHistory: ['无重大手术史'],
                    allergyHistory: ['无已知过敏史'],
                    chronicDiseases: ['高血压', '血脂异常'],
                    hereditaryDiseases: ['家族性高血压史']
                },
                medicationInfo: {
                    longTermMedication: ['降压药', '他汀类药物'],
                    vaccinationRecords: ['新冠疫苗 2023-01-15']
                },
                lifestyleInfo: {
                    exercise: '每周2-3次散步',
                    diet: '低盐低脂饮食',
                    sleep: '每晚7-8小时',
                    mentalState: '情绪稳定',
                    smoking: '不吸烟',
                    drinking: '偶尔饮酒'
                }
            };
        }
        
        // 添加健康信息项
        function addHealthItem(category) {
            currentEditingHealthCategory = category;
            currentEditingHealthIndex = -1;
            
            const categoryNames = {
                'surgical-history': '手术史',
                'allergy-history': '过敏史',
                'chronic-diseases': '慢性病',
                'hereditary-diseases': '遗传疾病',
                'long-term-medication': '长期用药',
                'vaccination-records': '疫苗接种记录'
            };
            
            document.getElementById('healthItemModalTitle').textContent = `添加${categoryNames[category]}`;
            document.getElementById('edit-health-content').value = '';
            
            // 疫苗接种记录显示日期字段
            if (category === 'vaccination-records') {
                document.getElementById('health-date-field').style.display = 'block';
                document.getElementById('edit-health-date').value = '';
            } else {
                document.getElementById('health-date-field').style.display = 'none';
            }
            
            new bootstrap.Modal(document.getElementById('healthItemModal')).show();
        }
        
        // 编辑健康信息项
        function editHealthListItem(category, index) {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) return;
            
            currentEditingHealthCategory = category;
            currentEditingHealthIndex = index;
            
            const categoryNames = {
                'surgical-history': '手术史',
                'allergy-history': '过敏史', 
                'chronic-diseases': '慢性病',
                'hereditary-diseases': '遗传疾病',
                'long-term-medication': '长期用药',
                'vaccination-records': '疫苗接种记录'
            };
            
            // 获取数据
            let data = null;
            if (category === 'surgical-history') data = customer.medicalHistory?.surgicalHistory;
            else if (category === 'allergy-history') data = customer.medicalHistory?.allergyHistory;
            else if (category === 'chronic-diseases') data = customer.medicalHistory?.chronicDiseases;
            else if (category === 'hereditary-diseases') data = customer.medicalHistory?.hereditaryDiseases;
            else if (category === 'long-term-medication') data = customer.medicationInfo?.longTermMedication;
            else if (category === 'vaccination-records') data = customer.medicationInfo?.vaccinationRecords;
            
            if (!data || index >= data.length) return;
            
            document.getElementById('healthItemModalTitle').textContent = `编辑${categoryNames[category]}`;
            document.getElementById('edit-health-content').value = data[index];
            
            if (category === 'vaccination-records') {
                document.getElementById('health-date-field').style.display = 'block';
            } else {
                document.getElementById('health-date-field').style.display = 'none';
            }
            
            new bootstrap.Modal(document.getElementById('healthItemModal')).show();
        }
        
        // 保存健康信息项
        function saveHealthItem() {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) return;
            
            const content = document.getElementById('edit-health-content').value.trim();
            if (!content) {
                showMessage('请输入内容', 'error');
                return;
            }
            
            // 确保对象结构存在
            if (!customer.medicalHistory) customer.medicalHistory = {};
            if (!customer.medicationInfo) customer.medicationInfo = {};
            
            // 获取目标数组
            let targetArray = null;
            if (currentEditingHealthCategory === 'surgical-history') {
                if (!customer.medicalHistory.surgicalHistory) customer.medicalHistory.surgicalHistory = [];
                targetArray = customer.medicalHistory.surgicalHistory;
            } else if (currentEditingHealthCategory === 'allergy-history') {
                if (!customer.medicalHistory.allergyHistory) customer.medicalHistory.allergyHistory = [];
                targetArray = customer.medicalHistory.allergyHistory;
            } else if (currentEditingHealthCategory === 'chronic-diseases') {
                if (!customer.medicalHistory.chronicDiseases) customer.medicalHistory.chronicDiseases = [];
                targetArray = customer.medicalHistory.chronicDiseases;
            } else if (currentEditingHealthCategory === 'hereditary-diseases') {
                if (!customer.medicalHistory.hereditaryDiseases) customer.medicalHistory.hereditaryDiseases = [];
                targetArray = customer.medicalHistory.hereditaryDiseases;
            } else if (currentEditingHealthCategory === 'long-term-medication') {
                if (!customer.medicationInfo.longTermMedication) customer.medicationInfo.longTermMedication = [];
                targetArray = customer.medicationInfo.longTermMedication;
            } else if (currentEditingHealthCategory === 'vaccination-records') {
                if (!customer.medicationInfo.vaccinationRecords) customer.medicationInfo.vaccinationRecords = [];
                targetArray = customer.medicationInfo.vaccinationRecords;
            }
            
            if (!targetArray) return;
            
            if (currentEditingHealthIndex === -1) {
                // 添加新项
                targetArray.push(content);
            } else {
                // 更新现有项
                targetArray[currentEditingHealthIndex] = content;
            }
            
            // 刷新显示
            fillMedicalList(currentEditingHealthCategory, targetArray);
            
            // 关闭模态框
            bootstrap.Modal.getInstance(document.getElementById('healthItemModal')).hide();
            showMessage('健康信息已保存', 'success');
        }
        
        // 删除健康信息项
        function deleteHealthListItem(category, index) {
            if (!confirm('确定要删除这条记录吗？')) return;
            
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) return;
            
            // 获取目标数组
            let targetArray = null;
            if (category === 'surgical-history') targetArray = customer.medicalHistory?.surgicalHistory;
            else if (category === 'allergy-history') targetArray = customer.medicalHistory?.allergyHistory;
            else if (category === 'chronic-diseases') targetArray = customer.medicalHistory?.chronicDiseases;
            else if (category === 'hereditary-diseases') targetArray = customer.medicalHistory?.hereditaryDiseases;
            else if (category === 'long-term-medication') targetArray = customer.medicationInfo?.longTermMedication;
            else if (category === 'vaccination-records') targetArray = customer.medicationInfo?.vaccinationRecords;
            
            if (!targetArray || index >= targetArray.length) return;
            
            targetArray.splice(index, 1);
            fillMedicalList(category, targetArray);
            showMessage('记录已删除', 'success');
        }
        
        // 编辑医疗历史（批量编辑）
        function editMedicalHistory() {
            showMessage('医疗历史批量编辑功能开发中...', 'info');
        }
        
        // 编辑用药信息（批量编辑）
        function editMedicationInfo() {
            showMessage('用药信息批量编辑功能开发中...', 'info');
        }
        
        // 编辑生活质量信息
        function editLifestyleInfo() {
            showMessage('生活质量信息编辑功能开发中...', 'info');
        }

        // 编辑生活质量单个项目
        function editLifestyleItem(itemType) {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) return;

            const itemNames = {
                'exercise': '运动情况',
                'diet': '饮食习惯',
                'sleep': '睡眠情况',
                'mental': '心理状态',
                'smoking': '吸烟情况',
                'drinking': '饮酒情况'
            };

            const currentValue = customer.lifestyleInfo ? customer.lifestyleInfo[itemType === 'mental' ? 'mentalState' : itemType] || '' : '';

            const modalHtml = `
                <div class="modal fade" id="lifestyleItemModal" tabindex="-1">
                    <div class="modal-dialog">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">编辑${itemNames[itemType]}</h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <div class="mb-3">
                                    <label class="form-label">${itemNames[itemType]}</label>
                                    <textarea class="form-control" id="lifestyle-item-content" rows="3" placeholder="请描述具体情况...">${currentValue}</textarea>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                                <button type="button" class="btn btn-primary" onclick="saveLifestyleItem('${itemType}')">保存</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            // 移除已存在的模态框
            const existingModal = document.getElementById('lifestyleItemModal');
            if (existingModal) {
                existingModal.remove();
            }

            document.body.insertAdjacentHTML('beforeend', modalHtml);
            new bootstrap.Modal(document.getElementById('lifestyleItemModal')).show();
        }

        // 保存生活质量单个项目
        function saveLifestyleItem(itemType) {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) return;

            const content = document.getElementById('lifestyle-item-content').value.trim();

            // 确保lifestyleInfo对象存在
            if (!customer.lifestyleInfo) {
                customer.lifestyleInfo = {};
            }

            // 保存数据
            const fieldName = itemType === 'mental' ? 'mentalState' : itemType;
            customer.lifestyleInfo[fieldName] = content || '-';

            // 更新显示
            const displayId = itemType === 'mental' ? 'mental-info' : `${itemType}-info`;
            setInfoItemContent(displayId, content || '-');

            // 关闭模态框
            bootstrap.Modal.getInstance(document.getElementById('lifestyleItemModal')).hide();
            showMessage('生活质量信息已更新', 'success');
        }

        // ==================== 操作日志相关功能 ====================
        
        // 操作日志数据存储
        let operationLogs = {
            'basic-info': [
                {
                    id: 1,
                    content: '修改客户基本信息：姓名从"刘志强"更改为"刘志强"，手机号从"13800138001"更改为"13800138001"',
                    operator: '李医生',
                    role: '健康管理师',
                    timestamp: '2024-12-20 14:30:25',
                    action: 'edit'
                },
                {
                    id: 2,
                    content: '创建客户档案，录入基本信息',
                    operator: '张护士',
                    role: '录入员',
                    timestamp: '2024-12-19 09:15:10',
                    action: 'create'
                }
            ],
            'customer-relations': [
                {
                    id: 1,
                    content: '添加客户关系：李美丽 (配偶)',
                    operator: '李医生',
                    role: '健康管理师',
                    timestamp: '2024-12-20 10:20:15',
                    action: 'add'
                },
                {
                    id: 2,
                    content: '添加客户关系：刘小强 (儿子)',
                    operator: '李医生',
                    role: '健康管理师',
                    timestamp: '2024-12-20 10:22:30',
                    action: 'add'
                }
            ],
            'surgical-history': [
                {
                    id: 1,
                    content: '删除手术史记录：阑尾切除术 (2015年)',
                    operator: '王医生',
                    role: '主治医师',
                    timestamp: '2024-12-19 16:45:20',
                    action: 'delete'
                }
            ],
            'allergy-history': [
                {
                    id: 1,
                    content: '添加过敏史：青霉素过敏',
                    operator: '李医生',
                    role: '健康管理师',
                    timestamp: '2024-12-18 11:30:45',
                    action: 'add'
                }
            ],
            'chronic-diseases': [
                {
                    id: 1,
                    content: '修改慢性病信息：高血压 -> 1级高血压',
                    operator: '李医生',
                    role: '健康管理师',
                    timestamp: '2024-12-20 13:15:30',
                    action: 'edit'
                },
                {
                    id: 2,
                    content: '添加慢性病：糖尿病前期',
                    operator: '王医生',
                    role: '主治医师',
                    timestamp: '2024-12-19 14:20:10',
                    action: 'add'
                }
            ],
            'hereditary-diseases': [],
            'medication-info': [
                {
                    id: 1,
                    content: '更新用药信息：添加降压药（氨氯地平 5mg 每日一次）',
                    operator: '王医生',
                    role: '主治医师',
                    timestamp: '2024-12-20 15:45:20',
                    action: 'add'
                }
            ],
            'long-term-medication': [
                {
                    id: 1,
                    content: '添加长期用药：氨氯地平片 5mg 每日一次',
                    operator: '王医生',
                    role: '主治医师',
                    timestamp: '2024-12-20 15:45:25',
                    action: 'add'
                }
            ],
            'vaccination-records': [
                {
                    id: 1,
                    content: '添加疫苗接种记录：新冠疫苗第三针 (2024-03-15)',
                    operator: '李护士',
                    role: '护士',
                    timestamp: '2024-12-15 10:30:00',
                    action: 'add'
                }
            ]
        };
        
        // 模块名称映射
        const moduleNames = {
            'basic-info': '基本信息',
            'customer-relations': '客户关系',
            'surgical-history': '手术史',
            'allergy-history': '过敏史',
            'chronic-diseases': '慢性病',
            'hereditary-diseases': '遗传疾病',
            'medication-info': '用药信息',
            'long-term-medication': '长期用药',
            'vaccination-records': '疫苗接种记录'
        };
        

        
        // 显示操作日志模态框
        function showOperationLog(moduleId) {
            const moduleName = moduleNames[moduleId] || moduleId;
            const logs = operationLogs[moduleId] || [];
            
            // 设置标题
            document.getElementById('logModalTitle').textContent = moduleName;
            
            // 渲染日志表格
            renderOperationLogTable(logs);
            
            // 显示模态框
            new bootstrap.Modal(document.getElementById('operationLogModal')).show();
        }
        
        // 渲染操作日志表格
        function renderOperationLogTable(logs) {
            const tableBody = document.getElementById('operationLogTableBody');
            const noDataDiv = document.getElementById('noLogData');
            
            if (!logs || logs.length === 0) {
                tableBody.innerHTML = '';
                noDataDiv.style.display = 'block';
                return;
            }
            
            noDataDiv.style.display = 'none';
            
            // 按时间倒序排列
            const sortedLogs = logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            
            tableBody.innerHTML = sortedLogs.map(log => `
                <tr>
                    <td>
                        <span>${log.content}</span>
                    </td>
                    <td>
                        <span class="fw-medium">${log.operator}</span>
                    </td>
                    <td>
                        <span>${log.role}</span>
                    </td>
                    <td>
                        <small class="text-muted">${formatLogTimestamp(log.timestamp)}</small>
                    </td>
                </tr>
            `).join('');
        }
        
        // 格式化时间戳
        function formatLogTimestamp(timestamp) {
            const date = new Date(timestamp);
            const now = new Date();
            const diffMs = now - date;
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            
            if (diffDays === 0) {
                return '今天 ' + date.toTimeString().slice(0, 5);
            } else if (diffDays === 1) {
                return '昨天 ' + date.toTimeString().slice(0, 5);
            } else if (diffDays < 7) {
                return diffDays + '天前';
            } else {
                return date.toLocaleDateString() + ' ' + date.toTimeString().slice(0, 5);
            }
        }
        

        
        // 添加操作日志记录
        function addOperationLog(moduleId, content, action = 'edit') {
            if (!operationLogs[moduleId]) {
                operationLogs[moduleId] = [];
            }
            
            const newLog = {
                id: Date.now(), // 简单的ID生成
                content: content,
                operator: '李医生', // 当前用户
                role: '健康管理师', // 当前用户角色
                timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
                action: action
            };
            
            operationLogs[moduleId].unshift(newLog); // 添加到开头
        }

        // 折叠卡片功能
        function toggleCollapseCard(headerElement) {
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

        // 阳性指标解读功能
        function toggleInterpretation(buttonElement) {
            const interpretationContent = buttonElement.closest('.positive-indicator').querySelector('.interpretation-content');
            if (interpretationContent.style.display === 'none' || !interpretationContent.style.display) {
                interpretationContent.style.display = 'block';
                buttonElement.textContent = '收起解读';
            } else {
                interpretationContent.style.display = 'none';
                buttonElement.textContent = '查看解读';
            }
        }

        // 获取风险等级对应的CSS类
        function getRiskLevelClass(riskLevel) {
            const highRiskLevels = ['高风险', '高等风险', '重度抑郁', '重度焦虑'];
            const mediumRiskLevels = ['中风险', '中等风险', '中度压力', '轻度抑郁', '轻度焦虑', '轻度症状'];
            
            if (highRiskLevels.includes(riskLevel)) {
                return 'status-abnormal';
            } else if (mediumRiskLevels.includes(riskLevel)) {
                return 'status-pending';
            }
            return 'status-completed';
        }

        // 获取风险等级对应的图标
        function getRiskLevelIcon(riskLevel) {
            const highRiskLevels = ['高风险', '高等风险', '重度抑郁', '重度焦虑'];
            const mediumRiskLevels = ['中风险', '中等风险', '中度压力', '轻度抑郁', '轻度焦虑', '轻度症状'];
            
            if (highRiskLevels.includes(riskLevel)) {
                return 'exclamation-triangle';
            } else if (mediumRiskLevels.includes(riskLevel)) {
                return 'exclamation-circle';
            }
            return 'check-circle';
        }

        // 重新加载健康问卷函数 - 使用折叠卡片
        function loadHealthQuestionnairesWithCollapse(customer) {
            const container = document.getElementById('questionnaires-list');
            // 使用数据管理器获取详细问卷数据
            const detailedQuestionnaires = dataManager.getCustomerQuestionnaires(customer.id);
            const customerQuestionnaires = customer.healthQuestionnaires || [];
            
            // 合并简化问卷数据和详细问卷数据
            const allQuestionnaires = [...detailedQuestionnaires];
            if (customerQuestionnaires.length > 0) {
                customerQuestionnaires.forEach(q => {
                    if (!allQuestionnaires.find(dq => dq.questionnaireId === q.id)) {
                        allQuestionnaires.push({
                            questionnaireId: q.id,
                            title: q.title,
                            type: q.type,
                            submitDate: q.date,
                            status: q.status,
                            score: q.totalScore,
                            riskLevel: q.riskLevel,
                            questions: []
                        });
                    }
                });
            }
            
            if (allQuestionnaires.length === 0) {
                container.innerHTML = `
                    <div class="no-exams-message">
                        <i class="fas fa-clipboard-list"></i>
                        <div style="font-size: 16px; font-weight: 500; margin-bottom: 8px;">暂无健康问卷记录</div>
                        <div style="font-size: 14px; opacity: 0.7;">当前客户尚未填写健康问卷</div>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = allQuestionnaires.map(questionnaire => {
                // 优先使用详细数据，如果没有则使用简化数据
                const detailData = questionnaire;
                
                return `
                    <div class="collapse-card">
                        <div class="collapse-card-header" onclick="toggleCollapseCard(this)">
                            <div>
                                <div class="collapse-card-title">
                                    ${detailData.title}
                                </div>
                                <div class="collapse-card-meta">
                                    <span><i class="fas fa-list-alt me-1"></i>${detailData.type}</span>
                                    <span><i class="fas fa-calendar-alt me-1"></i>${detailData.submitDate || detailData.date}</span>
                                </div>
                                <div class="collapse-card-summary">
                                    ${detailData.score ? `
                                        <span class="summary-item">
                                            <i class="fas fa-chart-line me-1"></i>总分: ${detailData.score}分
                                        </span>
                                        <span class="summary-item ${detailData.status === '已完成' ? 'status-completed' : 'status-pending'}">
                                            <i class="fas fa-${detailData.status === '已完成' ? 'check-circle' : 'clock'} me-1"></i>状态: ${detailData.status}
                                        </span>
                                    ` : ''}
                                    <span class="summary-item ${getRiskLevelClass(detailData.riskLevel || '无风险')}">
                                        <i class="fas fa-${getRiskLevelIcon(detailData.riskLevel || '无风险')} me-1"></i>${detailData.riskLevel || '无风险'}
                                    </span>
                                </div>
                            </div>
                            <div class="collapse-toggle">
                                <i class="fas fa-chevron-down"></i>
                            </div>
                        </div>
                        <div class="collapse-card-body">
                            <div class="questionnaire-details">
                                ${detailData.questions && detailData.questions.length > 0 ? `
                                    <div style="margin-bottom: 15px;">
                                        <strong style="color: #333;">问卷详情</strong>
                                        <div style="font-size: 12px; color: #666; margin-top: 5px;">
                                            问卷ID: ${detailData.questionnaireId} | 总分: ${detailData.score}分 | 风险等级: ${detailData.riskLevel}
                                        </div>
                                    </div>
                                    ${detailData.questions.map(q => `
                                        <div class="question-item">
                                            <div class="question-text">问题${q.id}: ${q.question}</div>
                                            <div class="question-options">
                                                <strong>选项：</strong>
                                                <div style="margin: 5px 0; padding-left: 15px;">
                                                    ${q.options.map((option, index) => `
                                                        <div style="margin: 2px 0; ${option === q.selectedOption ? 'color: #007bff; font-weight: 600;' : 'color: #666;'}">
                                                            ${String.fromCharCode(65 + index)}. ${option} ${option === q.selectedOption ? '✓' : ''}
                                                        </div>
                                                    `).join('')}
                                                </div>
                                            </div>
                                            <div class="question-answer">
                                                <strong>选中答案：</strong>${q.selectedOption}
                                                <span class="question-score">${q.score}分</span>
                                            </div>
                                        </div>
                                    `).join('')}
                                ` : `
                                    <div style="color: #999; text-align: center; padding: 20px;">
                                        暂无详细问卷数据
                                    </div>
                                `}
                                <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee; display: flex; gap: 8px;">
                                    <button class="btn-icon-only" onclick="viewQuestionnaire('${detailData.questionnaireId}')" title="查看详情">
                                        <i class="fas fa-eye text-primary"></i>
                                    </button>
                                    <button class="btn-icon-only" onclick="editQuestionnaire('${detailData.questionnaireId}')" title="编辑问卷">
                                        <i class="fas fa-edit text-primary"></i>
                                    </button>
                                    <button class="btn-icon-only" onclick="downloadQuestionnaire('${detailData.questionnaireId}')" title="下载报告">
                                        <i class="fas fa-download text-secondary"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // 重新加载体检记录函数 - 使用折叠卡片
        function loadMedicalExamsWithCollapse(customer) {
            const container = document.getElementById('exam-records-list');
            // 使用数据管理器获取详细的体检数据
            const customerExams = dataManager.getCustomerMedicalExams(customer.id);
            
            if (customerExams.length === 0) {
                container.innerHTML = `
                    <div class="no-exams-message">
                        <i class="fas fa-clipboard-list"></i>
                        <div style="font-size: 16px; font-weight: 500; margin-bottom: 8px;">暂无体检记录</div>
                        <div style="font-size: 14px; opacity: 0.7;">当前客户尚未上传体检记录</div>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = customerExams.map(exam => {
                // 获取阳性指标数量
                const positiveCount = exam.positiveIndicators ? exam.positiveIndicators.length : 0;
                
                return `
                    <div class="collapse-card">
                        <div class="collapse-card-header" onclick="toggleCollapseCard(this)">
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
                                ${exam.positiveIndicators && exam.positiveIndicators.length > 0 ? `
                                    <div class="detail-section">
                                        <div class="detail-section-title">
                                            <i class="fas fa-exclamation-triangle"></i>
                                            诊断结果（阳性指标）
                                        </div>
                                        ${exam.positiveIndicators.map(indicator => `
                                            <div class="positive-indicator">
                                                <div class="indicator-header">
                                                    <span class="indicator-name">${indicator.name}</span>
                                                    <span class="indicator-value">${indicator.value}</span>
                                                </div>
                                                <div class="indicator-note">${indicator.note}</div>
                                                <div class="indicator-actions">
                                                    <button class="btn-interpret" onclick="toggleInterpretation(this)">查看解读</button>
                                                </div>
                                                <div class="interpretation-content">
                                                    <div class="interpretation-section">
                                                        <div class="interpretation-title">医学解释</div>
                                                        <div class="interpretation-text">${indicator.interpretation}</div>
                                                    </div>
                                                    <div class="interpretation-section">
                                                        <div class="interpretation-title">饮食建议</div>
                                                        <div class="interpretation-text">${indicator.dietAdvice}</div>
                                                    </div>
                                                    <div class="interpretation-section">
                                                        <div class="interpretation-title">运动建议</div>
                                                        <div class="interpretation-text">${indicator.exerciseAdvice}</div>
                                                    </div>
                                                    <div class="interpretation-section">
                                                        <div class="interpretation-title">治疗建议</div>
                                                        <div class="interpretation-text">${indicator.treatmentAdvice}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        `).join('')}
                                    </div>
                                ` : ''}
                                
                                ${exam.physicalMeasurements ? `
                                    <div class="detail-section">
                                        <div class="detail-section-title">
                                            <i class="fas fa-ruler"></i>
                                            体格测量
                                        </div>
                                        <div class="measurements-grid">
                                            <div class="measurement-item ${exam.physicalMeasurements.height.status === '异常' ? 'abnormal' : ''}">
                                                <div class="measurement-label">身高</div>
                                                <div class="measurement-value">${exam.physicalMeasurements.height.value} ${exam.physicalMeasurements.height.unit}</div>
                                            </div>
                                            <div class="measurement-item ${exam.physicalMeasurements.weight.status === '异常' ? 'abnormal' : ''}">
                                                <div class="measurement-label">体重</div>
                                                <div class="measurement-value">${exam.physicalMeasurements.weight.value} ${exam.physicalMeasurements.weight.unit}</div>
                                            </div>
                                            <div class="measurement-item ${exam.physicalMeasurements.bmi.status === '异常' ? 'abnormal' : ''}">
                                                <div class="measurement-label">BMI</div>
                                                <div class="measurement-value">${exam.physicalMeasurements.bmi.value} ${exam.physicalMeasurements.bmi.unit}</div>
                                                <div class="measurement-reference">参考: ${exam.physicalMeasurements.bmi.reference}</div>
                                            </div>
                                            <div class="measurement-item ${exam.physicalMeasurements.bloodPressure.status === '异常' ? 'abnormal' : ''}">
                                                <div class="measurement-label">血压</div>
                                                <div class="measurement-value">${exam.physicalMeasurements.bloodPressure.systolic}/${exam.physicalMeasurements.bloodPressure.diastolic} ${exam.physicalMeasurements.bloodPressure.unit}</div>
                                                <div class="measurement-reference">参考: ${exam.physicalMeasurements.bloodPressure.reference}</div>
                                            </div>
                                            <div class="measurement-item ${exam.physicalMeasurements.waistCircumference.status === '异常' ? 'abnormal' : ''}">
                                                <div class="measurement-label">腰围</div>
                                                <div class="measurement-value">${exam.physicalMeasurements.waistCircumference.value} ${exam.physicalMeasurements.waistCircumference.unit}</div>
                                                <div class="measurement-reference">参考: ${exam.physicalMeasurements.waistCircumference.reference}</div>
                                            </div>
                                            <div class="measurement-item">
                                                <div class="measurement-label">臀围</div>
                                                <div class="measurement-value">${exam.physicalMeasurements.hipCircumference.value} ${exam.physicalMeasurements.hipCircumference.unit}</div>
                                            </div>
                                            <div class="measurement-item">
                                                <div class="measurement-label">胸围</div>
                                                <div class="measurement-value">${exam.physicalMeasurements.chestCircumference.value} ${exam.physicalMeasurements.chestCircumference.unit}</div>
                                            </div>
                                        </div>
                                    </div>
                                ` : ''}
                                
                                ${exam.examItems ? `
                                    <div class="detail-section">
                                        <div class="detail-section-title">
                                            <i class="fas fa-stethoscope"></i>
                                            检查项目情况
                                        </div>
                                        ${exam.examItems.map(category => `
                                            <div class="exam-category">
                                                <div class="category-title">
                                                    ${category.category}
                                                    <button class="btn-report btn-small" onclick="openElectronicReport('${exam.examId}', '${category.category}')" style="margin-left: 10px;">
                                                        <i class="fas fa-file-pdf me-1"></i>电子报告
                                                    </button>
                                                </div>
                                                <div class="exam-items-grid">
                                                    ${category.items.map(item => `
                                                        <div class="exam-item ${item.status === '异常' ? 'abnormal' : ''}">
                                                            <div class="exam-item-name">${item.name}</div>
                                                            <div class="exam-item-value">${item.value !== undefined ? item.value + ' ' + (item.unit || '') : item.result}</div>
                                                            <div class="exam-item-reference">${item.reference}</div>
                                                            <div class="exam-item-status ${item.status === '正常' ? 'status-normal' : 'status-abnormal'}">
                                                                ${item.status}
                                                            </div>
                                                        </div>
                                                    `).join('')}
                                                </div>
                                            </div>
                                        `).join('')}
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }
        
        // 打卡管理功能
        let checkinGoals = [];
        let checkinStats = {
            totalCheckins: 0,
            checkinRate: 0,
            streakDays: 0
        };
        
        // 初始化示例打卡目标数据
        function initializeSampleCheckinGoals() {
            const today = new Date();
            const futureDate1 = new Date(today);
            futureDate1.setDate(today.getDate() + 20);
            const futureDate2 = new Date(today);
            futureDate2.setDate(today.getDate() + 45);
            const futureDate3 = new Date(today);
            futureDate3.setDate(today.getDate() + 60);
            
            // 创建示例打卡目标
            const sampleGoals = [
                {
                    id: 1001,
                    type: 'exercise',
                    name: '每日步行锻炼',
                    exerciseType: '步行',
                    targetAmount: 8000,
                    unit: 'steps',
                    frequency: 'daily',
                    endDate: futureDate1.toISOString().split('T')[0],
                    createdDate: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10天前创建
                    status: 'active',
                    progress: 78,
                    checkins: generateSampleCheckins(10, 8) // 10天内打卡8次
                },
                {
                    id: 1002,
                    type: 'diet',
                    name: '低盐低脂饮食',
                    description: '每日摄入钠<2300mg，饱和脂肪<7%总热量，多吃蔬菜水果',
                    frequency: 'daily',
                    endDate: futureDate2.toISOString().split('T')[0],
                    createdDate: new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15天前创建
                    status: 'active',
                    progress: 85,
                    checkins: generateSampleCheckins(15, 13) // 15天内打卡13次
                },
                {
                    id: 1003,
                    type: 'weight',
                    name: '体重管理目标',
                    targetWeight: 68,
                    frequency: 'weekly',
                    endDate: futureDate3.toISOString().split('T')[0],
                    createdDate: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7天前创建
                    status: 'active',
                    progress: 35,
                    checkins: generateSampleCheckins(7, 2, 'weekly') // 7天内打卡2次（每周）
                },
                {
                    id: 1004,
                    type: 'custom',
                    name: '血压监测',
                    description: '每日早晚各测量一次血压并记录，保持血压在130/80以下',
                    frequency: 'twice-daily',
                    endDate: futureDate1.toISOString().split('T')[0],
                    createdDate: new Date(today.getTime() - 12 * 24 * 60 * 60 * 1000).toISOString(), // 12天前创建
                    status: 'active',
                    progress: 92,
                    checkins: generateSampleCheckins(12, 11) // 12天内打卡11次
                },
                {
                    id: 1005,
                    type: 'custom',
                    name: '药物服用提醒',
                    description: '每日定时服用降压药和调脂药，餐后30分钟服用',
                    frequency: 'daily',
                    endDate: futureDate2.toISOString().split('T')[0],
                    createdDate: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000).toISOString(), // 20天前创建
                    status: 'active',
                    progress: 95,
                    checkins: generateSampleCheckins(20, 19) // 20天内打卡19次
                },
                {
                    id: 1006,
                    type: 'exercise',
                    name: '力量训练',
                    exerciseType: '力量训练',
                    targetAmount: 3,
                    unit: 'times',
                    frequency: '3times',
                    endDate: futureDate3.toISOString().split('T')[0],
                    createdDate: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5天前创建
                    status: 'active',
                    progress: 60,
                    checkins: generateSampleCheckins(5, 2, '3times') // 5天内打卡2次（每周3次）
                }
            ];
            
            checkinGoals = sampleGoals;
        }
        
        // 生成示例打卡记录
        function generateSampleCheckins(totalDays, checkinCount, frequency = 'daily') {
            const checkins = [];
            const today = new Date();
            
            // 随机生成打卡记录
            const checkinDays = [];
            while (checkinDays.length < checkinCount) {
                const randomDay = Math.floor(Math.random() * totalDays);
                if (!checkinDays.includes(randomDay)) {
                    checkinDays.push(randomDay);
                }
            }
            
            checkinDays.forEach(dayOffset => {
                const checkinDate = new Date(today.getTime() - dayOffset * 24 * 60 * 60 * 1000);
                checkins.push({
                    date: checkinDate.toISOString(),
                    completed: true,
                    note: frequency === 'weekly' ? '本周完成' : '按时完成'
                });
            });
            
            return checkins.sort((a, b) => new Date(b.date) - new Date(a.date)); // 按日期倒序
        }
        
        // 显示目标表单
        function showGoalForm() {
            const goalType = document.getElementById('goal-type').value;
            
            // 隐藏所有表单
            document.getElementById('diet-goal-form').style.display = 'none';
            document.getElementById('exercise-goal-form').style.display = 'none';
            document.getElementById('weight-goal-form').style.display = 'none';
            document.getElementById('custom-goal-form').style.display = 'none';
            
            // 显示对应的表单
            if (goalType) {
                document.getElementById(goalType + '-goal-form').style.display = 'block';
            }
        }
        
        // 使用预设目标
        function usePresetGoal(goalType) {
            const presetGoals = {
                'blood-pressure': {
                    type: 'custom',
                    name: '血压监测',
                    description: '每日早晚各测量一次血压并记录，保持血压在正常范围内',
                    frequency: 'twice-daily',
                    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                },
                'medication': {
                    type: 'custom',
                    name: '按时服药',
                    description: '按医嘱时间服用降压药物，不漏服不多服',
                    frequency: 'daily',
                    endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                },
                'walking': {
                    type: 'exercise',
                    name: '步行锻炼',
                    description: '每天步行8000步，保持运动习惯，提高心肺功能',
                    frequency: 'daily',
                    targetAmount: '8000',
                    unit: 'steps',
                    exerciseType: 'walking',
                    endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                },
                'diet-control': {
                    type: 'diet',
                    name: '饮食控制',
                    description: '记录每日三餐，控制盐分和糖分摄入，营养均衡',
                    frequency: 'daily',
                    endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                },
                'weight-loss': {
                    type: 'weight',
                    name: '体重管理',
                    description: '每周称重两次，记录体重变化，目标减重5kg',
                    frequency: 'weekly',
                    endDate: new Date(Date.now() + 84 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                },
                'sleep-regular': {
                    type: 'custom',
                    name: '睡眠规律',
                    description: '记录睡眠时间和质量，保持每日8小时睡眠，规律作息',
                    frequency: 'daily',
                    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                }
            };
            
            const goal = presetGoals[goalType];
            if (!goal) return;
            
            // 填充表单
            document.getElementById('goal-type').value = goal.type;
            showGoalForm();
            
            // 根据目标类型填充不同的字段
            setTimeout(() => {
                switch(goal.type) {
                    case 'diet':
                        document.getElementById('diet-goal-name').value = goal.name;
                        document.getElementById('diet-goal-desc').value = goal.description;
                        document.getElementById('diet-frequency').value = goal.frequency;
                        document.getElementById('diet-end-date').value = goal.endDate;
                        break;
                    case 'exercise':
                        document.getElementById('exercise-goal-name').value = goal.name;
                        document.getElementById('exercise-type').value = goal.exerciseType;
                        document.getElementById('exercise-target-amount').value = goal.targetAmount;
                        document.getElementById('exercise-unit').value = goal.unit;
                        document.getElementById('exercise-frequency').value = goal.frequency;
                        document.getElementById('exercise-end-date').value = goal.endDate;
                        break;
                    case 'weight':
                        const customer = sampleData.customers.find(c => c.id === currentCustomerId);
                        const currentWeight = customer?.weight || 70;
                        document.getElementById('target-weight').value = currentWeight - 5;
                        document.getElementById('weight-frequency').value = goal.frequency;
                        document.getElementById('weight-end-date').value = goal.endDate;
                        break;
                    case 'custom':
                        document.getElementById('custom-goal-name').value = goal.name;
                        document.getElementById('custom-goal-desc').value = goal.description;
                        document.getElementById('custom-frequency').value = goal.frequency;
                        document.getElementById('custom-end-date').value = goal.endDate;
                        break;
                }
            }, 100);
            
            showMessage(`已选择预设目标：${goal.name}，请检查并完善设置后点击创建`, 'success');
        }
        
        // 创建打卡目标
        function createCheckinGoal() {
            const goalType = document.getElementById('goal-type').value;
            if (!goalType) {
                alert('请先选择目标类型');
                return;
            }
            
            let goalData = {};
            
            switch(goalType) {
                case 'diet':
                    goalData = {
                        id: Date.now(),
                        type: 'diet',
                        name: document.getElementById('diet-goal-name').value,
                        description: document.getElementById('diet-goal-desc').value,
                        frequency: document.getElementById('diet-frequency').value,
                        endDate: document.getElementById('diet-end-date').value,
                        createdDate: new Date().toISOString(),
                        status: 'active',
                        progress: 0,
                        checkins: []
                    };
                    break;
                case 'exercise':
                    goalData = {
                        id: Date.now(),
                        type: 'exercise',
                        name: document.getElementById('exercise-goal-name').value,
                        exerciseType: document.getElementById('exercise-type').value,
                        targetAmount: document.getElementById('exercise-target-amount').value,
                        unit: document.getElementById('exercise-unit').value,
                        frequency: document.getElementById('exercise-frequency').value,
                        endDate: document.getElementById('exercise-end-date').value,
                        createdDate: new Date().toISOString(),
                        status: 'active',
                        progress: 0,
                        checkins: []
                    };
                    break;
                case 'weight':
                    goalData = {
                        id: Date.now(),
                        type: 'weight',
                        name: '体重管理目标',
                        targetWeight: document.getElementById('target-weight').value,
                        frequency: document.getElementById('weight-frequency').value,
                        endDate: document.getElementById('weight-end-date').value,
                        createdDate: new Date().toISOString(),
                        status: 'active',
                        progress: 0,
                        checkins: []
                    };
                    break;
                case 'custom':
                    goalData = {
                        id: Date.now(),
                        type: 'custom',
                        name: document.getElementById('custom-goal-name').value,
                        description: document.getElementById('custom-goal-desc').value,
                        frequency: document.getElementById('custom-frequency').value,
                        endDate: document.getElementById('custom-end-date').value,
                        createdDate: new Date().toISOString(),
                        status: 'active',
                        progress: 0,
                        checkins: []
                    };
                    break;
            }
            
            // 验证必填字段
            if (!goalData.name || !goalData.endDate) {
                alert('请填写完整的目标信息');
                return;
            }
            
            checkinGoals.push(goalData);
            renderCheckinGoals();
            resetGoalForm();
            
            alert('打卡目标创建成功！');
        }
        
        // 重置目标表单
        function resetGoalForm() {
            document.getElementById('goal-type').value = '';
            document.querySelectorAll('.goal-form').forEach(form => {
                form.style.display = 'none';
                form.querySelectorAll('input, textarea, select').forEach(input => {
                    if (input.type !== 'submit' && input.type !== 'button') {
                        input.value = '';
                    }
                });
            });
        }
        
        // 渲染打卡目标
        function renderCheckinGoals() {
            const container = document.getElementById('current-checkin-goals');
            
            if (checkinGoals.length === 0) {
                container.innerHTML = '<div style="text-align: center; color: #6c757d; padding: 20px;">暂无打卡目标</div>';
                return;
            }
            
            container.innerHTML = checkinGoals.map(goal => {
                const endDate = new Date(goal.endDate);
                const today = new Date();
                const isExpired = endDate < today;
                const daysLeft = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
                
                let statusClass = 'active';
                let statusText = '进行中';
                if (isExpired) {
                    statusClass = 'expired';
                    statusText = '已过期';
                } else if (goal.progress >= 100) {
                    statusClass = 'completed';
                    statusText = '已完成';
                }
                
                let goalDetails = '';
                if (goal.type === 'exercise' && goal.targetAmount) {
                    goalDetails = `<div class="goal-details">目标：${goal.targetAmount} ${getUnitText(goal.unit)}</div>`;
                } else if (goal.type === 'weight' && goal.targetWeight) {
                    goalDetails = `<div class="goal-details">目标体重：${goal.targetWeight} kg</div>`;
                }
                
                return `
                    <div class="checkin-goal-item">
                        <div class="goal-header">
                            <div class="goal-title">${goal.name}</div>
                            <span class="goal-status ${statusClass}">${statusText}</span>
                        </div>
                        ${goalDetails}
                        ${goal.description ? `<div class="goal-description">${goal.description}</div>` : ''}
                        <div class="goal-progress">
                            <div class="progress-bar-custom">
                                <div class="progress-fill" style="width: ${goal.progress}%"></div>
                            </div>
                            <div class="progress-text">${goal.progress}% 完成 • ${daysLeft > 0 ? `还有${daysLeft}天` : '已截止'}</div>
                        </div>
                        <div class="goal-actions">
                            <button class="goal-action-btn view" onclick="viewGoalDetails(${goal.id})">
                                <i class="fas fa-eye me-1"></i>查看详情
                            </button>
                            <button class="goal-action-btn edit" onclick="editGoal(${goal.id})">
                                <i class="fas fa-edit me-1"></i>编辑目标
                            </button>
                            <button class="goal-action-btn delete" onclick="deleteGoal(${goal.id})">
                                <i class="fas fa-trash me-1"></i>删除
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }
        
        // 获取单位文本
        function getUnitText(unit) {
            const unitMap = {
                'steps': '步',
                'minutes': '分钟',
                'km': '公里',
                'times': '次'
            };
            return unitMap[unit] || unit;
        }
        
        // 查看目标详情
        function viewGoalDetails(goalId) {
            const goal = checkinGoals.find(g => g.id === goalId);
            if (!goal) return;
            
            // 生成打卡记录表格
            const checkinRecords = goal.checkins.map((checkin, index) => {
                const date = new Date(checkin.date);
                const dateStr = date.toLocaleDateString('zh-CN');
                const timeStr = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
                return `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${dateStr}</td>
                        <td>${timeStr}</td>
                        <td><span class="badge bg-success">已完成</span></td>
                        <td>${checkin.note || '无'}</td>
                    </tr>
                `;
            }).join('');
            
            const modalHtml = `
                <div class="modal fade" id="goalDetailModal" tabindex="-1">
                    <div class="modal-dialog modal-lg">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-bullseye me-2"></i>打卡目标详情
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <div class="goal-detail-info">
                                    <div class="row mb-3">
                                        <div class="col-md-6">
                                            <strong>目标名称：</strong>${goal.name}
                                        </div>
                                        <div class="col-md-6">
                                            <strong>目标类型：</strong>${getGoalTypeName(goal.type)}
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <div class="col-md-6">
                                            <strong>创建日期：</strong>${new Date(goal.createdDate).toLocaleDateString('zh-CN')}
                                        </div>
                                        <div class="col-md-6">
                                            <strong>截止日期：</strong>${new Date(goal.endDate).toLocaleDateString('zh-CN')}
                                        </div>
                                    </div>
                                    ${goal.description ? `
                                    <div class="row mb-3">
                                        <div class="col-12">
                                            <strong>目标描述：</strong><br>
                                            <div class="bg-light p-2 rounded">${goal.description}</div>
                                        </div>
                                    </div>
                                    ` : ''}
                                    <div class="row mb-3">
                                        <div class="col-md-6">
                                            <strong>完成进度：</strong>
                                            <div class="progress mt-2">
                                                <div class="progress-bar bg-success" style="width: ${goal.progress}%">${goal.progress}%</div>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <strong>打卡次数：</strong>${goal.checkins.length} 次
                                        </div>
                                    </div>
                                </div>
                                
                                <hr>
                                
                                <h6><i class="fas fa-history me-2"></i>打卡记录 (最近${Math.min(goal.checkins.length, 10)}次)</h6>
                                <div class="table-responsive">
                                    <table class="table table-sm">
                                        <thead>
                                            <tr>
                                                <th>序号</th>
                                                <th>打卡日期</th>
                                                <th>打卡时间</th>
                                                <th>状态</th>
                                                <th>备注</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${checkinRecords || '<tr><td colspan="5" class="text-center text-muted">暂无打卡记录</td></tr>'}
                                        </tbody>
                                    </table>
                                </div>
                                
                                <div class="mt-3 text-muted">
                                    <small><i class="fas fa-info-circle me-1"></i>客户通过移动端应用进行打卡，此处仅供查看和管理</small>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                                <button type="button" class="btn btn-primary" onclick="editGoal(${goalId}); $('#goalDetailModal').modal('hide');">编辑目标</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 移除现有模态框
            const existingModal = document.getElementById('goalDetailModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            // 添加新模态框
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            
            // 显示模态框
            const modal = new bootstrap.Modal(document.getElementById('goalDetailModal'));
            modal.show();
        }
        
        // 获取目标类型名称
        function getGoalTypeName(type) {
            const typeMap = {
                'diet': '饮食打卡',
                'exercise': '运动打卡',
                'weight': '体重记录',
                'custom': '自定义目标'
            };
            return typeMap[type] || type;
        }
        
        // 编辑目标
        function editGoal(goalId) {
            const goal = checkinGoals.find(g => g.id === goalId);
            if (!goal) return;
            
            showMessage('目标编辑功能：可以修改目标名称、描述、截止日期等信息', 'info');
            // 这里可以实现具体的编辑功能，如弹出编辑表单
        }
        
        // 删除目标
        function deleteGoal(goalId) {
            if (confirm('确定要删除这个打卡目标吗？')) {
                checkinGoals = checkinGoals.filter(g => g.id !== goalId);
                renderCheckinGoals();
                updateCheckinStats();
            }
        }
        
        // 更新打卡统计
        function updateCheckinStats() {
            // 计算真实统计数据
            const totalCheckins = checkinGoals.reduce((sum, goal) => sum + goal.checkins.length, 0);
            const activeGoals = checkinGoals.filter(g => g.status === 'active').length;
            
            // 计算平均完成率
            let totalProgress = 0;
            checkinGoals.forEach(goal => {
                totalProgress += goal.progress;
            });
            const averageProgress = checkinGoals.length > 0 ? Math.round(totalProgress / checkinGoals.length) : 0;
            
            // 计算连续打卡天数
            let streakDays = calculateStreakDays();
            
            // 更新显示
            document.getElementById('total-checkins').textContent = totalCheckins;
            document.getElementById('checkin-rate').textContent = averageProgress + '%';
            document.getElementById('streak-days').textContent = streakDays;
            
            // 添加详细统计信息
            renderDetailedCheckinStats();
        }
        
        // 计算连续打卡天数
        function calculateStreakDays() {
            if (checkinGoals.length === 0) return 12; // 示例数据
            
            let streakDays = 0;
            const today = new Date();
            
            // 检查每一天是否有打卡记录
            for (let i = 0; i < 30; i++) {
                const checkDate = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
                const dateString = checkDate.toDateString();
                
                let hasCheckinToday = false;
                for (const goal of checkinGoals) {
                    if (goal.status === 'active') {
                        const checkin = goal.checkins.find(c => 
                            new Date(c.date).toDateString() === dateString
                        );
                        if (checkin) {
                            hasCheckinToday = true;
                            break;
                        }
                    }
                }
                
                if (hasCheckinToday) {
                    streakDays++;
                } else if (i > 0) { // 如果不是今天且没打卡，中断连续
                    break;
                }
            }
            
            return Math.max(streakDays, 5); // 最少显示5天，保持界面美观
        }
        
        // 渲染详细打卡统计
        function renderDetailedCheckinStats() {
            const statsContainer = document.querySelector('.checkin-stats');
            
            // 如果已经添加了详细统计，则不重复添加
            if (statsContainer.querySelector('.detailed-stats')) return;
            
            const detailedStatsHtml = `
                <div class="detailed-stats" style="margin-top: 20px;">
                    <h6 style="color: #4a5568; margin-bottom: 16px; display: flex; align-items: center;">
                        <i class="fas fa-chart-line me-2" style="color: #667eea;"></i>
                        详细统计数据
                    </h6>
                    
                    <!-- 本周统计 -->
                    <div class="weekly-stats" style="background: #f8fafc; border-radius: 8px; padding: 15px; margin-bottom: 15px;">
                        <h6 style="color: #2d3748; margin-bottom: 12px; font-size: 0.9rem;">本周表现</h6>
                        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;">
                            <div style="text-align: center; padding: 10px; background: white; border-radius: 6px;">
                                <div style="font-size: 1.3rem; font-weight: 600; color: #10b981;">23</div>
                                <div style="font-size: 0.75rem; color: #64748b;">本周打卡</div>
                            </div>
                            <div style="text-align: center; padding: 10px; background: white; border-radius: 6px;">
                                <div style="font-size: 1.3rem; font-weight: 600; color: #f59e0b;">5</div>
                                <div style="font-size: 0.75rem; color: #64748b;">活跃目标</div>
                            </div>
                            <div style="text-align: center; padding: 10px; background: white; border-radius: 6px;">
                                <div style="font-size: 1.3rem; font-weight: 600; color: #6366f1;">92%</div>
                                <div style="font-size: 0.75rem; color: #64748b;">本周完成率</div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 目标分类统计 -->
                    <div class="goal-category-stats" style="background: #f8fafc; border-radius: 8px; padding: 15px; margin-bottom: 15px;">
                        <h6 style="color: #2d3748; margin-bottom: 12px; font-size: 0.9rem;">目标分类表现</h6>
                        <div class="category-progress-list">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 8px 12px; background: white; border-radius: 6px;">
                                <div style="display: flex; align-items: center;">
                                    <i class="fas fa-heartbeat" style="color: #dc2626; margin-right: 8px; font-size: 0.9rem;"></i>
                                    <span style="font-size: 0.85rem; color: #2d3748;">血压监测</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <div style="width: 60px; height: 6px; background: #e2e8f0; border-radius: 3px;">
                                        <div style="width: 95%; height: 100%; background: #10b981; border-radius: 3px;"></div>
                                    </div>
                                    <span style="font-size: 0.75rem; color: #10b981; font-weight: 600;">95%</span>
                                </div>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 8px 12px; background: white; border-radius: 6px;">
                                <div style="display: flex; align-items: center;">
                                    <i class="fas fa-pills" style="color: #059669; margin-right: 8px; font-size: 0.9rem;"></i>
                                    <span style="font-size: 0.85rem; color: #2d3748;">按时服药</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <div style="width: 60px; height: 6px; background: #e2e8f0; border-radius: 3px;">
                                        <div style="width: 100%; height: 100%; background: #10b981; border-radius: 3px;"></div>
                                    </div>
                                    <span style="font-size: 0.75rem; color: #10b981; font-weight: 600;">100%</span>
                                </div>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 8px 12px; background: white; border-radius: 6px;">
                                <div style="display: flex; align-items: center;">
                                    <i class="fas fa-walking" style="color: #d97706; margin-right: 8px; font-size: 0.9rem;"></i>
                                    <span style="font-size: 0.85rem; color: #2d3748;">步行锻炼</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <div style="width: 60px; height: 6px; background: #e2e8f0; border-radius: 3px;">
                                        <div style="width: 78%; height: 100%; background: #f59e0b; border-radius: 3px;"></div>
                                    </div>
                                    <span style="font-size: 0.75rem; color: #f59e0b; font-weight: 600;">78%</span>
                                </div>
                            </div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; padding: 8px 12px; background: white; border-radius: 6px;">
                                <div style="display: flex; align-items: center;">
                                    <i class="fas fa-apple-alt" style="color: #be185d; margin-right: 8px; font-size: 0.9rem;"></i>
                                    <span style="font-size: 0.85rem; color: #2d3748;">饮食记录</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <div style="width: 60px; height: 6px; background: #e2e8f0; border-radius: 3px;">
                                        <div style="width: 85%; height: 100%; background: #10b981; border-radius: 3px;"></div>
                                    </div>
                                    <span style="font-size: 0.75rem; color: #10b981; font-weight: 600;">85%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 近期趋势 -->
                    <div class="trend-stats" style="background: #f8fafc; border-radius: 8px; padding: 15px;">
                        <h6 style="color: #2d3748; margin-bottom: 12px; font-size: 0.9rem;">近期趋势</h6>
                        <div style="display: flex; justify-content: space-between; text-align: center;">
                            <div>
                                <div style="font-size: 1.1rem; font-weight: 600; color: #10b981;">+12</div>
                                <div style="font-size: 0.7rem; color: #64748b;">较上周</div>
                            </div>
                            <div>
                                <div style="font-size: 1.1rem; font-weight: 600; color: #6366f1;">89%</div>
                                <div style="font-size: 0.7rem; color: #64748b;">月度平均</div>
                            </div>
                            <div>
                                <div style="font-size: 1.1rem; font-weight: 600; color: #f59e0b;">7天</div>
                                <div style="font-size: 0.7rem; color: #64748b;">最长连续</div>
                            </div>
                            <div>
                                <div style="font-size: 1.1rem; font-weight: 600; color: #be185d;">4个</div>
                                <div style="font-size: 0.7rem; color: #64748b;">已完成目标</div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            statsContainer.insertAdjacentHTML('beforeend', detailedStatsHtml);
        }
        
        // 初始化打卡管理
        function initializeCheckinManagement() {
            // 初始化示例数据
            initializeSampleCheckinGoals();
            // 渲染打卡目标
            renderCheckinGoals();
            // 更新统计
            updateCheckinStats();
        }
        
        // ===========================================
        // 新增功能实现
        // ===========================================
        
        // 1. 健康管理周报月报功能
        let healthReports = [
            {
                id: 'R001',
                type: 'weekly',
                title: '2024年第12周健康管理周报',
                createDate: '2024-03-25',
                period: '2024-03-18 至 2024-03-24',
                status: '已发送',
                content: '' // 将在页面加载时生成
            },
            {
                id: 'R002',
                type: 'weekly', 
                title: '2024年第11周健康管理周报',
                createDate: '2024-03-18',
                period: '2024-03-11 至 2024-03-17',
                status: '已发送',
                content: '' // 将在页面加载时生成
            },
            {
                id: 'R003',
                type: 'weekly',
                title: '2024年第10周健康管理周报', 
                createDate: '2024-03-11',
                period: '2024-03-04 至 2024-03-10',
                status: '已发送',
                content: '' // 将在页面加载时生成
            },
            {
                id: 'R004', 
                type: 'monthly',
                title: '2024年3月健康管理月报',
                createDate: '2024-03-30',
                period: '2024年3月',
                status: '草稿',
                content: '' // 将在页面加载时生成
            },
            {
                id: 'R005',
                type: 'monthly',
                title: '2024年2月健康管理月报',
                createDate: '2024-02-29', 
                period: '2024年2月',
                status: '已发送',
                content: '' // 将在页面加载时生成
            },
            {
                id: 'R006',
                type: 'monthly',
                title: '2024年1月健康管理月报',
                createDate: '2024-01-31',
                period: '2024年1月', 
                status: '已发送',
                content: '' // 将在页面加载时生成
            }
        ];
        
        let currentReportType = 'weekly';
        
        // 生成周报内容示例
        function generateWeeklyReportContent() {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId) || sampleData.customers[0];
            if (!customer) return '暂无客户数据';
            
            return `
                <div class="report-header">
                    <h2>🎉 您的健康管理成果周报</h2>
                    <p class="report-greeting">亲爱的${customer.name}，恭喜您又完成了一周的健康管理！</p>
                    <p class="report-date">报告期间：2024年3月18日-3月24日</p>
                </div>
                
                <div class="report-section highlight">
                    <h3>🏆 本周精彩表现</h3>
                    <div class="achievements">
                        <div class="achievement-item success">
                            <span class="achievement-icon">🎯</span>
                            <div class="achievement-text">
                                <strong>运动目标完美达成！</strong>
                                <p>您本周坚持运动5次，太棒了！运动让您更有活力，身体越来越健康！</p>
                            </div>
                        </div>
                        <div class="achievement-item success">
                            <span class="achievement-icon">⚖️</span>
                            <div class="achievement-text">
                                <strong>体重管理见成效</strong>
                                <p>体重${customer.weight}kg，比上周减少0.5kg，健康减重的节奏很棒，继续保持！</p>
                            </div>
                        </div>
                        <div class="achievement-item info">
                            <span class="achievement-icon">💗</span>
                            <div class="achievement-text">
                                <strong>血压控制良好</strong>
                                <p>平均血压128/82 mmHg，控制得很好，您的努力看得见！</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="report-section">
                    <h3>📊 您的健康数据趋势</h3>
                    <div class="data-cards">
                        <div class="metric-card positive">
                            <div class="metric-header">
                                <span class="metric-icon">🏃‍♂️</span>
                                <span class="metric-title">运动表现</span>
                            </div>
                            <div class="metric-value">5次/周</div>
                            <div class="metric-change positive">完成300分钟 🔥</div>
                            <p class="metric-note">您的运动坚持度100%，真是太厉害了！</p>
                        </div>
                        <div class="metric-card positive">
                            <div class="metric-header">
                                <span class="metric-icon">😴</span>
                                <span class="metric-title">睡眠质量</span>
                            </div>
                            <div class="metric-value">7.2小时</div>
                            <div class="metric-change positive">质量较好 ✨</div>
                            <p class="metric-note">优质睡眠是健康的基础，您做得很好！</p>
                        </div>
                    </div>
                </div>
                
                <div class="report-section">
                    <h3>🌟 专属健康建议</h3>
                    <div class="recommendations-modern">
                        <div class="recommendation-card priority-high">
                            <div class="rec-header">
                                <span class="rec-icon">💪</span>
                                <span class="rec-title">力量训练加成</span>
                            </div>
                            <p>您的有氧运动棒极了！现在可以尝试加入一些力量训练，让肌肉更有力量，代谢更旺盛！</p>
                        </div>
                        <div class="recommendation-card priority-medium">
                            <div class="rec-header">
                                <span class="rec-icon">🍽️</span>
                                <span class="rec-title">晚餐小技巧</span>
                            </div>
                            <p>建议晚餐时间提前到18:00前，选择清淡易消化的食物，这样既有利于减重又能提升睡眠质量！</p>
                        </div>
                        <div class="recommendation-card priority-medium">
                            <div class="rec-header">
                                <span class="rec-icon">📈</span>
                                <span class="rec-title">血压监测</span>
                            </div>
                            <p>您目前的血压控制很好，建议继续每日监测并记录，让我们一起见证更多进步！</p>
                        </div>
                    </div>
                </div>
                
                <div class="report-section">
                    <h3>📅 下周精彩计划</h3>
                    <div class="weekly-plan-modern">
                        <div class="plan-item-modern featured">
                            <div class="plan-date">3月28日</div>
                            <div class="plan-content">
                                <strong>健康复查日</strong>
                                <p>14:00 血脂复查+减重效果评估，期待看到您更多的进步！</p>
                            </div>
                            <div class="plan-badge">重要</div>
                        </div>
                    </div>
                </div>
                
                <div class="report-footer motivational">
                    <div class="encouragement">
                        <h4>💪 为您点赞</h4>
                        <p>您这一周的表现真的很出色！每一次运动、每一个健康的选择都是对自己最好的投资。健康管理不是短跑，而是马拉松，您已经找到了属于自己的节奏。让我们继续携手前行，迎接更健康、更美好的自己！</p>
                    </div>
                    <div class="contact-info">
                        <p>💌 您的专属健康管理师 ${customer.healthManager || '李医生'} 随时为您服务</p>
                        <p>📞 健康热线：400-123-4567 | 💬 微信咨询：health-care-2024</p>
                    </div>
                </div>
            `;
        }
        
        // 生成月报内容示例
        function generateMonthlyReportContent() {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId) || sampleData.customers[0];
            if (!customer) return '暂无客户数据';
            
            return `
                <div class="report-header monthly">
                    <h2>🏆 您的健康管理月度成就报告</h2>
                    <p class="report-greeting">亲爱的${customer.name}，恭喜您完成了一个月的健康管理征程！</p>
                    <p class="report-date">报告月份：2024年3月 | 您的健康蜕变之月</p>
                </div>
                
                <div class="report-section achievement-showcase">
                    <h3>🎊 本月重大成就</h3>
                    <div class="monthly-achievements">
                        <div class="big-achievement">
                            <div class="achievement-number">-2kg</div>
                            <div class="achievement-desc">健康减重成功</div>
                            <div class="achievement-detail">从${customer.weight + 2}kg降至${customer.weight}kg，完美达成目标！</div>
                        </div>
                        <div class="big-achievement">
                            <div class="achievement-number">95%</div>
                            <div class="achievement-desc">运动计划完成率</div>
                            <div class="achievement-detail">20次运动，1200分钟，超越了许多人！</div>
                        </div>
                        <div class="big-achievement">
                            <div class="achievement-number">-7</div>
                            <div class="achievement-desc">血压降低（mmHg）</div>
                            <div class="achievement-detail">收缩压从142降至135，效果显著！</div>
                        </div>
                    </div>
                </div>
                
                <div class="report-section">
                    <h3>📈 健康数据对比图</h3>
                    <div class="comparison-cards">
                        <div class="comparison-card excellent">
                            <div class="comparison-header">
                                <span class="metric-icon">⚖️</span>
                                <span class="metric-name">体重管理</span>
                            </div>
                            <div class="comparison-data">
                                <div class="data-point">
                                    <span class="label">月初</span>
                                    <span class="value">${customer.weight + 2}kg</span>
                                </div>
                                <div class="arrow">→</div>
                                <div class="data-point">
                                    <span class="label">月末</span>
                                    <span class="value highlight">${customer.weight}kg</span>
                                </div>
                            </div>
                            <div class="improvement">减重2kg，BMI改善0.7个点！</div>
                        </div>
                        
                        <div class="comparison-card good">
                            <div class="comparison-header">
                                <span class="metric-icon">💗</span>
                                <span class="metric-name">血压控制</span>
                            </div>
                            <div class="comparison-data">
                                <div class="data-point">
                                    <span class="label">月初</span>
                                    <span class="value">142/88</span>
                                </div>
                                <div class="arrow">→</div>
                                <div class="data-point">
                                    <span class="label">月末</span>
                                    <span class="value highlight">135/82</span>
                                </div>
                            </div>
                            <div class="improvement">血压明显改善，进入理想范围！</div>
                        </div>
                    </div>
                </div>
                
                <div class="report-section">
                    <h3>🏃‍♂️ 运动成就统计</h3>
                    <div class="exercise-stats">
                        <div class="stat-item featured">
                            <div class="stat-icon">🔥</div>
                            <div class="stat-content">
                                <div class="stat-number">20次</div>
                                <div class="stat-label">总运动次数</div>
                                <div class="stat-note">平均每周5次，坚持度满分！</div>
                            </div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-icon">⏱️</div>
                            <div class="stat-content">
                                <div class="stat-number">1200分钟</div>
                                <div class="stat-label">累计运动时长</div>
                                <div class="stat-note">相当于20小时的健康投资</div>
                            </div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-icon">🏊‍♂️</div>
                            <div class="stat-content">
                                <div class="stat-number">3种</div>
                                <div class="stat-label">运动类型</div>
                                <div class="stat-note">快走、游泳、瑜伽，丰富多样</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="report-section">
                    <h3>💊 用药管理表现</h3>
                    <div class="medication-compliance">
                        <div class="med-item excellent">
                            <div class="med-header">
                                <span class="med-icon">💊</span>
                                <span class="med-name">降脂药物</span>
                            </div>
                            <div class="compliance-rate">100%</div>
                            <div class="compliance-note">完美依从性，为您点赞！</div>
                        </div>
                        <div class="med-item good">
                            <div class="med-header">
                                <span class="med-icon">🩺</span>
                                <span class="med-name">降压药物</span>
                            </div>
                            <div class="compliance-rate">95%</div>
                            <div class="compliance-note">仅漏服2次，表现优秀</div>
                        </div>
                        <div class="med-item good">
                            <div class="med-header">
                                <span class="med-icon">🌟</span>
                                <span class="med-name">维生素补充</span>
                            </div>
                            <div class="compliance-rate">90%</div>
                            <div class="compliance-note">营养补充很到位</div>
                        </div>
                    </div>
                </div>
                
                <div class="report-section future-focused">
                    <h3>🚀 下月健康升级计划</h3>
                    <div class="next-month-plan">
                        <div class="plan-goal primary">
                            <div class="goal-icon">🎯</div>
                            <div class="goal-content">
                                <h4>体重管理目标</h4>
                                <p>继续健康减重1.5kg，让身体更轻盈，更有活力！</p>
                            </div>
                        </div>
                        <div class="plan-goal secondary">
                            <div class="goal-icon">💪</div>
                            <div class="goal-content">
                                <h4>运动升级计划</h4>
                                <p>在现有运动基础上，加入力量训练（每周2次），塑造更好的身材！</p>
                            </div>
                        </div>
                        <div class="plan-goal secondary">
                            <div class="goal-icon">🧂</div>
                            <div class="goal-content">
                                <h4>营养管理优化</h4>
                                <p>将钠盐摄入控制在每日6g以内，让血压控制得更好！</p>
                            </div>
                        </div>
                        <div class="plan-goal secondary">
                            <div class="goal-icon">🔍</div>
                            <div class="goal-content">
                                <h4>健康监测计划</h4>
                                <p>安排血脂、肝功能复查，确保身体各项指标都在最佳状态！</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="report-footer celebratory">
                    <div class="monthly-celebration">
                        <h4>🎉 致敬您的坚持</h4>
                        <p>这一个月来，您展现了惊人的毅力和决心！从体重管理到血压控制，从运动坚持到用药依从性，每一个数据的改善都是您努力的见证。健康管理的道路上，您不是在独自前行——我们的专业团队始终陪伴在您身边。</p>
                        <p><strong>记住：每一天的健康选择，都在为未来更美好的自己铺路！</strong></p>
                    </div>
                    <div class="contact-info monthly">
                        <div class="contact-main">
                            <p>🏥 您的健康管理团队随时为您服务</p>
                            <p>主管医师：${customer.healthManager || '李医生'} | 随访护士：张护士</p>
                        </div>
                        <div class="contact-methods">
                            <p>📞 24小时健康热线：400-123-4567</p>
                            <p>💬 微信健康顾问：health-care-2024</p>
                            <p>📧 健康邮箱：health@example.com</p>
                        </div>
                    </div>
                </div>
            `;
        }
        
        // 切换报告类型
        function switchReportType(type) {
            currentReportType = type;
            renderHealthReports();
        }
        
        // 渲染健康报告列表
        function renderHealthReports() {
            const container = document.getElementById('health-reports-list');
            const filteredReports = healthReports.filter(r => r.type === currentReportType);
            
            if (filteredReports.length === 0) {
                container.innerHTML = `
                    <div style="text-align: center; color: #6c757d; padding: 20px;">
                        暂无${currentReportType === 'weekly' ? '周报' : '月报'}记录
                    </div>
                `;
                return;
            }
            
            container.innerHTML = filteredReports.map(report => `
                <div class="report-card" onclick="viewReport('${report.id}')">
                    <div class="report-card-header">
                        <div>
                            <div class="report-date">${report.createDate}</div>
                        </div>
                        <span class="badge ${report.status === '已发送' ? 'bg-success' : 'bg-warning'}">${report.status}</span>
                    </div>
                    <div class="report-preview">
                        <strong>${report.title}</strong><br>
                        <small class="text-muted">报告期间：${report.period}</small>
                    </div>
                    <div class="report-actions">
                        <button class="btn btn-sm btn-outline-primary" onclick="editReport('${report.id}'); event.stopPropagation();">
                            <i class="fas fa-edit me-1"></i>编辑
                        </button>
                        <button class="btn btn-sm btn-outline-success" onclick="sendReport('${report.id}'); event.stopPropagation();">
                            <i class="fas fa-paper-plane me-1"></i>推送
                        </button>
                    </div>
                </div>
            `).join('');
        }
        
        // 创建新报告
        function createNewReport() {
            const reportType = currentReportType;
            const newId = 'R' + String(Date.now()).slice(-3);
            const currentDate = new Date().toISOString().split('T')[0];
            
            let title, period;
            if (reportType === 'weekly') {
                const weekNum = Math.ceil((new Date().getDate()) / 7);
                title = `2024年第${weekNum}周健康管理周报`;
                period = '本周';
            } else {
                const month = new Date().getMonth() + 1;
                title = `2024年${month}月健康管理月报`;
                period = `2024年${month}月`;
            }
            
            const newReport = {
                id: newId,
                type: reportType,
                title: title,
                createDate: currentDate,
                period: period,
                status: '草稿',
                content: reportType === 'weekly' ? generateWeeklyReportContent() : generateMonthlyReportContent()
            };
            
            healthReports.unshift(newReport);
            renderHealthReports();
            editReport(newId);
        }
        
        // 查看报告
        function viewReport(reportId) {
            const report = healthReports.find(r => r.id === reportId);
            if (!report) return;
            
            const modal = document.createElement('div');
            modal.className = 'custom-modal';
            modal.style.display = 'block';
            modal.innerHTML = `
                <div class="custom-modal-content large-modal">
                    <div class="custom-modal-header">
                        <h3><i class="fas fa-file-alt me-2"></i>${report.title}</h3>
                        <span class="close" onclick="this.closest('.custom-modal').remove()">&times;</span>
                    </div>
                    <div class="custom-modal-body">
                        ${report.content}
                    </div>
                    <div class="custom-modal-footer">
                        <button class="btn btn-secondary" onclick="this.closest('.custom-modal').remove()">关闭</button>
                        <button class="btn btn-primary" onclick="editReport('${reportId}'); this.closest('.custom-modal').remove();">编辑</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }
        
        // 编辑报告
        function editReport(reportId) {
            showMessage('报告编辑器开发中...', 'info');
        }
        
        // 发送报告
        function sendReport(reportId) {
            const report = healthReports.find(r => r.id === reportId);
            if (!report) return;
            
            if (confirm(`确定要推送"${report.title}"给客户吗？`)) {
                report.status = '已发送';
                renderHealthReports();
                showMessage('报告推送成功！', 'success');
            }
        }
        
        // 2. AI疾病风险预测功能
        let riskAssessments = [];
        
        // 执行风险评估
        function performRiskAssessment() {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (!customer) return;
            
            // 模拟AI风险评估计算
            setTimeout(() => {
                const assessments = generateRiskAssessments(customer);
                riskAssessments = assessments;
                renderRiskAssessments();
            }, 100);
        }
        
        // 生成风险评估结果
        function generateRiskAssessments(customer) {
            const assessments = [];
            
            // 计算BMI
            const bmi = customer.weight && customer.height ? customer.weight / Math.pow(customer.height / 100, 2) : 0;
            
            // 糖尿病风险评估 - 基于体检指标和问卷
            let diabetesScore = 0;
            let diabetesFactors = [];
            
            // 年龄因素
            if (customer.age > 45) {
                diabetesScore += 20;
                diabetesFactors.push({ name: '年龄≥45岁', weight: 20, source: '基本信息' });
            }
            
            // 体检阳性指标
            if (customer.diagnosisResult?.includes('血糖异常') || customer.diagnosisResult?.includes('糖耐量异常')) {
                diabetesScore += 35;
                diabetesFactors.push({ name: '血糖/糖耐量异常', weight: 35, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('糖尿病前期')) {
                diabetesScore += 40;
                diabetesFactors.push({ name: '糖尿病前期', weight: 40, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('高血压') || customer.diagnosisResult?.includes('血压高')) {
                diabetesScore += 15;
                diabetesFactors.push({ name: '合并高血压', weight: 15, source: '体检记录' });
            }
            
            // 既往病史
            if (customer.medicalHistory?.chronicDiseases?.includes('糖尿病前期')) {
                diabetesScore += 30;
                diabetesFactors.push({ name: '糖尿病前期病史', weight: 30, source: '既往病史' });
            }
            if (customer.medicalHistory?.hereditaryDiseases?.includes('家族性糖尿病')) {
                diabetesScore += 25;
                diabetesFactors.push({ name: '糖尿病家族史', weight: 25, source: '既往病史' });
            }
            
            // BMI和生活方式
            if (bmi >= 24) {
                diabetesScore += 15;
                diabetesFactors.push({ name: `BMI超标(${bmi.toFixed(1)})`, weight: 15, source: '生活方式' });
            }
            if (customer.lifestyleInfo?.exercise?.includes('不足') || customer.lifestyleInfo?.exercise?.includes('很少')) {
                diabetesScore += 10;
                diabetesFactors.push({ name: '运动量不足', weight: 10, source: '生活方式' });
            }
            
            // 问卷结果风险
            const diabetesQuestionnaire = customer.healthQuestionnaires?.find(q => q.type?.includes('代谢') || q.title?.includes('糖尿病'));
            if (diabetesQuestionnaire?.riskLevel === '高风险') {
                diabetesScore += 20;
                diabetesFactors.push({ name: '糖尿病风险问卷高风险', weight: 20, source: '问卷评估' });
            } else if (diabetesQuestionnaire?.riskLevel === '中风险') {
                diabetesScore += 10;
                diabetesFactors.push({ name: '糖尿病风险问卷中风险', weight: 10, source: '问卷评估' });
            }
            
            let diabetesLevel = diabetesScore < 35 ? 'low' : diabetesScore < 70 ? 'medium' : 'high';
            
            if (diabetesScore > 0) {
            assessments.push({
                disease: '糖尿病',
                score: diabetesScore,
                level: diabetesLevel,
                    factors: diabetesFactors,
                    recommendations: diabetesLevel === 'high' ? 
                        ['糖化血红蛋白检测', '胰岛素释放试验', '眼底血管检查', '24小时动态血糖监测'] :
                        diabetesLevel === 'medium' ?
                        ['空腹血糖检测', '糖耐量试验', '血脂全套检查', '尿微量白蛋白检测'] :
                        ['空腹血糖监测', '定期体检'],
                    managementPlans: diabetesLevel === 'high' ? 
                        ['代谢健康管理方案', '糖尿病专项管理', '营养膳食管理'] :
                        diabetesLevel === 'medium' ?
                        ['代谢健康管理方案', '减重健康管理方案'] :
                        ['健康生活方式指导']
            });
            }
            
            // 心血管疾病风险评估
            let cvdScore = 0;
            let cvdFactors = [];
            
            // 年龄和性别
            if ((customer.gender === '男' && customer.age > 45) || (customer.gender === '女' && customer.age > 55)) {
                cvdScore += 25;
                cvdFactors.push({ name: '年龄性别高危', weight: 25, source: '基本信息' });
            }
            
            // 体检阳性指标
            if (customer.diagnosisResult?.includes('高血压') || customer.diagnosisResult?.includes('血压高')) {
                cvdScore += 30;
                cvdFactors.push({ name: '高血压', weight: 30, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('高胆固醇') || customer.diagnosisResult?.includes('血脂异常') || customer.diagnosisResult?.includes('高血脂')) {
                cvdScore += 25;
                cvdFactors.push({ name: '血脂异常', weight: 25, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('冠心病') || customer.diagnosisResult?.includes('心脏病')) {
                cvdScore += 40;
                cvdFactors.push({ name: '冠心病/心脏病', weight: 40, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('颈动脉斑块') || customer.diagnosisResult?.includes('动脉硬化') || customer.diagnosisResult?.includes('动脉粥样硬化')) {
                cvdScore += 30;
                cvdFactors.push({ name: '血管病变', weight: 30, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('左心房扩大') || customer.diagnosisResult?.includes('心脏异常')) {
                cvdScore += 20;
                cvdFactors.push({ name: '心脏结构异常', weight: 20, source: '体检记录' });
            }
            
            // 既往病史
            if (customer.medicalHistory?.chronicDiseases?.includes('冠心病') || customer.medicalHistory?.chronicDiseases?.includes('高血压')) {
                cvdScore += 35;
                cvdFactors.push({ name: '心血管疾病史', weight: 35, source: '既往病史' });
            }
            if (customer.medicalHistory?.hereditaryDiseases?.includes('冠心病家族史') || customer.medicalHistory?.hereditaryDiseases?.includes('家族性心脏病')) {
                cvdScore += 20;
                cvdFactors.push({ name: '心血管疾病家族史', weight: 20, source: '既往病史' });
            }
            if (customer.medicalHistory?.surgicalHistory?.includes('心脏支架') || customer.medicalHistory?.surgicalHistory?.includes('心脏手术')) {
                cvdScore += 30;
                cvdFactors.push({ name: '心脏手术史', weight: 30, source: '既往病史' });
            }
            
            // 生活方式风险
            if (customer.lifestyleInfo?.smoking && !customer.lifestyleInfo.smoking.includes('从不')) {
                cvdScore += 20;
                cvdFactors.push({ name: '吸烟史', weight: 20, source: '生活方式' });
            }
            if (customer.lifestyleInfo?.drinking?.includes('经常') || customer.lifestyleInfo?.drinking?.includes('大量')) {
                cvdScore += 10;
                cvdFactors.push({ name: '过量饮酒', weight: 10, source: '生活方式' });
            }
            if (customer.lifestyleInfo?.diet?.includes('偏咸') || customer.lifestyleInfo?.diet?.includes('偏油')) {
                cvdScore += 15;
                cvdFactors.push({ name: '高盐高脂饮食', weight: 15, source: '生活方式' });
            }
            
            // 问卷结果
            const cvdQuestionnaire = customer.healthQuestionnaires?.find(q => q.type?.includes('心血管') || q.title?.includes('心血管'));
            if (cvdQuestionnaire?.riskLevel === '高风险') {
                cvdScore += 25;
                cvdFactors.push({ name: '心血管风险问卷高风险', weight: 25, source: '问卷评估' });
            } else if (cvdQuestionnaire?.riskLevel === '中风险') {
                cvdScore += 15;
                cvdFactors.push({ name: '心血管风险问卷中风险', weight: 15, source: '问卷评估' });
            }
            
            let cvdLevel = cvdScore < 40 ? 'low' : cvdScore < 75 ? 'medium' : 'high';
            
            if (cvdScore > 0) {
            assessments.push({
                disease: '心血管疾病',
                score: cvdScore,
                level: cvdLevel,
                    factors: cvdFactors,
                    recommendations: cvdLevel === 'high' ? 
                        ['心电图检查', '心脏超声检查', '冠脉CTA检查', '24小时动态心电图'] :
                        cvdLevel === 'medium' ?
                        ['血压监测', '血脂全套检查', '心电图检查', '颈动脉超声检查'] :
                        ['血压监测', '心电图检查', '血脂检测'],
                    managementPlans: cvdLevel === 'high' ? 
                        ['心脑血管健康管理方案', '高血压专项管理', '血脂管理方案', '戒烟限酒指导'] :
                        cvdLevel === 'medium' ?
                        ['心脑血管健康管理方案', '血脂管理方案'] :
                        ['心血管健康监测', '运动健康指导']
                });
            }

            // 肿瘤风险评估
            let cancerScore = 0;
            let cancerFactors = [];
            
            // 年龄因素
            if (customer.age > 50) {
                cancerScore += 15;
                cancerFactors.push({ name: '年龄>50岁', weight: 15, source: '基本信息' });
            }
            
            // 体检阳性指标（主要风险因素）
            if (customer.diagnosisResult?.includes('肺结节')) {
                cancerScore += 35;
                cancerFactors.push({ name: '肺结节', weight: 35, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('乳腺结节') || customer.diagnosisResult?.includes('乳腺纤维瘤') || customer.diagnosisResult?.includes('乳腺增生')) {
                cancerScore += 25;
                cancerFactors.push({ name: '乳腺病变', weight: 25, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('甲状腺结节')) {
                cancerScore += 20;
                cancerFactors.push({ name: '甲状腺结节', weight: 20, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('肝囊肿') || customer.diagnosisResult?.includes('肝结节')) {
                cancerScore += 15;
                cancerFactors.push({ name: '肝脏占位性病变', weight: 15, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('HPV阳性')) {
                cancerScore += 30;
                cancerFactors.push({ name: 'HPV阳性', weight: 30, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('宫颈糜烂') || customer.diagnosisResult?.includes('宫颈炎')) {
                cancerScore += 10;
                cancerFactors.push({ name: '宫颈病变', weight: 10, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('子宫肌瘤') || customer.diagnosisResult?.includes('卵巢囊肿')) {
                cancerScore += 15;
                cancerFactors.push({ name: '妇科肿物', weight: 15, source: '体检记录' });
            }
            
            // 肿瘤标志物异常
            if (customer.diagnosisResult?.includes('CEA升高') || customer.diagnosisResult?.includes('肿瘤标志物异常')) {
                cancerScore += 30;
                cancerFactors.push({ name: '肿瘤标志物升高', weight: 30, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('CA125异常') || customer.diagnosisResult?.includes('CA199异常')) {
                cancerScore += 25;
                cancerFactors.push({ name: '特异性肿瘤标志物异常', weight: 25, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('PSA升高') || customer.diagnosisResult?.includes('PSA轻度升高')) {
                cancerScore += 25;
                cancerFactors.push({ name: 'PSA前列腺特异抗原升高', weight: 25, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('AFP升高') || customer.diagnosisResult?.includes('甲胎蛋白异常')) {
                cancerScore += 30;
                cancerFactors.push({ name: 'AFP甲胎蛋白升高', weight: 30, source: '体检记录' });
            }
            
            // 免疫功能指标
            if (customer.diagnosisResult?.includes('淋巴细胞减少') || customer.diagnosisResult?.includes('免疫力低下')) {
                cancerScore += 15;
                cancerFactors.push({ name: '免疫功能异常', weight: 15, source: '体检记录' });
            }
            
            // 家族史
            if (customer.medicalHistory?.hereditaryDiseases?.includes('家族性乳腺癌') || 
                customer.medicalHistory?.hereditaryDiseases?.includes('肿瘤家族史')) {
                cancerScore += 25;
                cancerFactors.push({ name: '肿瘤家族史', weight: 25, source: '既往病史' });
            }
            
            // 生活方式（权重降低）
            if (customer.lifestyleInfo?.smoking && !customer.lifestyleInfo.smoking.includes('从不')) {
                cancerScore += 15;
                cancerFactors.push({ name: '吸烟史', weight: 15, source: '生活方式' });
            }
            
            let cancerLevel = cancerScore < 30 ? 'low' : cancerScore < 60 ? 'medium' : 'high';
            
            if (cancerScore > 0) {
            assessments.push({
                    disease: '肿瘤',
                    score: cancerScore,
                    level: cancerLevel,
                    factors: cancerFactors,
                    recommendations: cancerLevel === 'high' ? 
                        ['增强CT/MRI检查', '肿瘤标志物检测', '病理学检查', 'PET-CT全身检查'] :
                        cancerLevel === 'medium' ?
                        ['胸部CT检查', '肿瘤标志物筛查', '腹部超声检查', '乳腺钼靶检查'] :
                        ['常规体检', '血常规检查'],
                    managementPlans: cancerLevel === 'high' ? 
                        ['肿瘤健康管理方案', '专科随访管理', '营养支持方案', '心理健康支持'] :
                        cancerLevel === 'medium' ?
                        ['肿瘤筛查管理方案', '预防性健康管理'] :
                        ['健康体检管理', '预防保健指导']
                });
            }

            // 肝脏疾病风险评估
            let liverScore = 0;
            let liverFactors = [];
            
            if (customer.diagnosisResult?.includes('脂肪肝')) {
                liverScore += 30;
                liverFactors.push({ name: '脂肪肝', weight: 30, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('肝囊肿') || customer.diagnosisResult?.includes('肝功能异常')) {
                liverScore += 20;
                liverFactors.push({ name: '肝脏异常', weight: 20, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('胆结石') || customer.diagnosisResult?.includes('胆囊炎')) {
                liverScore += 15;
                liverFactors.push({ name: '胆道疾病', weight: 15, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('血脂异常') || customer.diagnosisResult?.includes('高血脂')) {
                liverScore += 15;
                liverFactors.push({ name: '血脂异常', weight: 15, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('ALT升高') || customer.diagnosisResult?.includes('AST升高')) {
                liverScore += 25;
                liverFactors.push({ name: '转氨酶升高', weight: 25, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('总胆红素升高') || customer.diagnosisResult?.includes('直接胆红素升高')) {
                liverScore += 20;
                liverFactors.push({ name: '胆红素升高', weight: 20, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('GGT升高') || customer.diagnosisResult?.includes('碱性磷酸酶升高')) {
                liverScore += 18;
                liverFactors.push({ name: '肝酶谱异常', weight: 18, source: '体检记录' });
            }
            if (customer.lifestyleInfo?.drinking?.includes('经常') || customer.lifestyleInfo?.drinking?.includes('应酬')) {
                liverScore += 25;
                liverFactors.push({ name: '饮酒习惯', weight: 25, source: '生活方式' });
            }
            if (bmi > 25) {
                liverScore += 15;
                liverFactors.push({ name: '体重超标', weight: 15, source: '生活方式' });
            }
            
            let liverLevel = liverScore < 35 ? 'low' : liverScore < 65 ? 'medium' : 'high';
            
            if (liverScore > 0) {
                assessments.push({
                    disease: '肝脏疾病',
                    score: liverScore,
                    level: liverLevel,
                    factors: liverFactors,
                    recommendations: liverLevel === 'high' ? 
                        ['肝功能全套检查', '腹部超声检查', '腹部CT检查', '病毒性肝炎筛查'] :
                        liverLevel === 'medium' ?
                        ['肝功能检查', '腹部超声检查', '血脂检测', '胆红素检测'] :
                        ['肝功能检查', '腹部超声检查'],
                    managementPlans: liverLevel === 'high' ? 
                        ['肝脏健康管理方案', '脂肪肝管理', '戒酒康复指导', '营养膳食管理'] :
                        liverLevel === 'medium' ?
                        ['脂肪肝管理方案', '减重健康管理方案'] :
                        ['肝脏保健指导']
            });
            }
            
            // 肾脏疾病风险评估
            let kidneyScore = 0;
            let kidneyFactors = [];
            
            if (customer.age > 60) {
                kidneyScore += 15;
                kidneyFactors.push({ name: '年龄>60岁', weight: 15, source: '基本信息' });
            }
            if (customer.diagnosisResult?.includes('肾结石') || customer.diagnosisResult?.includes('肾囊肿')) {
                kidneyScore += 25;
                kidneyFactors.push({ name: '肾脏疾病', weight: 25, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('血尿酸高') || customer.diagnosisResult?.includes('高尿酸')) {
                kidneyScore += 20;
                kidneyFactors.push({ name: '高尿酸血症', weight: 20, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('高血压')) {
                kidneyScore += 15;
                kidneyFactors.push({ name: '高血压', weight: 15, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('糖尿病')) {
                kidneyScore += 25;
                kidneyFactors.push({ name: '糖尿病', weight: 25, source: '体检记录' });
            }
            if (customer.lifestyleInfo?.drinking?.includes('经常')) {
                kidneyScore += 10;
                kidneyFactors.push({ name: '饮酒习惯', weight: 10, source: '生活方式' });
            }
            
            let kidneyLevel = kidneyScore < 30 ? 'low' : kidneyScore < 60 ? 'medium' : 'high';
            
            if (kidneyScore > 0) {
            assessments.push({
                disease: '肾脏疾病',
                score: kidneyScore,
                level: kidneyLevel,
                    factors: kidneyFactors,
                    recommendations: kidneyLevel === 'high' ? 
                        ['肾功能全套检查', '肾脏超声检查', '24小时尿蛋白检测', '肾脏CT检查'] :
                        kidneyLevel === 'medium' ?
                        ['肾功能检查', '尿常规检查', '尿酸检测', '肾脏超声检查'] :
                        ['尿常规检查', '肾功能检查'],
                    managementPlans: kidneyLevel === 'high' ? 
                        ['肾脏健康管理方案', '慢性肾病管理', '血压血糖控制方案', '营养膳食管理'] :
                        kidneyLevel === 'medium' ?
                        ['肾脏保健方案', '高尿酸管理方案'] :
                        ['肾脏健康监测']
                });
            }

            // 甲状腺疾病风险评估
            let thyroidScore = 0;
            let thyroidFactors = [];
            
            // 体检异常指标（主要来源）
            if (customer.diagnosisResult?.includes('甲状腺结节')) {
                thyroidScore += 40;
                thyroidFactors.push({ name: '甲状腺结节', weight: 40, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('甲状腺肿大') || customer.diagnosisResult?.includes('甲状腺增大')) {
                thyroidScore += 30;
                thyroidFactors.push({ name: '甲状腺形态异常', weight: 30, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('TSH异常') || customer.diagnosisResult?.includes('甲状腺功能异常')) {
                thyroidScore += 35;
                thyroidFactors.push({ name: '甲状腺功能指标异常', weight: 35, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('甲状腺抗体阳性') || customer.diagnosisResult?.includes('TPOAb阳性')) {
                thyroidScore += 30;
                thyroidFactors.push({ name: '甲状腺自身抗体阳性', weight: 30, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('甲状腺彩超异常') || customer.diagnosisResult?.includes('甲状腺低回声')) {
                thyroidScore += 25;
                thyroidFactors.push({ name: '甲状腺超声异常', weight: 25, source: '体检记录' });
            }
            
            // 年龄性别因素
            if (customer.gender === '女' && customer.age > 40) {
                thyroidScore += 15;
                thyroidFactors.push({ name: '女性≥40岁', weight: 15, source: '基本信息' });
            }
            
            // 家族史
            if (customer.medicalHistory?.hereditaryDiseases?.includes('甲状腺疾病家族史')) {
                thyroidScore += 20;
                thyroidFactors.push({ name: '甲状腺疾病家族史', weight: 20, source: '既往病史' });
            }
            
            // 放射暴露史
            if (customer.medicalHistory?.surgicalHistory?.includes('颈部放疗') || customer.occupationalExposure?.includes('辐射')) {
                thyroidScore += 25;
                thyroidFactors.push({ name: '放射线暴露史', weight: 25, source: '既往病史' });
            }
            
            let thyroidLevel = thyroidScore < 30 ? 'low' : thyroidScore < 65 ? 'medium' : 'high';
            
            if (thyroidScore > 0) {
            assessments.push({
                    disease: '甲状腺疾病',
                    score: thyroidScore,
                    level: thyroidLevel,
                    factors: thyroidFactors,
                    recommendations: thyroidLevel === 'high' ? 
                        ['甲状腺功能全套检查', '甲状腺超声检查', '甲状腺细针穿刺', '甲状腺核素扫描'] :
                        thyroidLevel === 'medium' ?
                        ['甲状腺功能检查', '甲状腺超声检查', '甲状腺抗体检测', 'TSH监测'] :
                        ['甲状腺功能检查', '甲状腺超声检查'],
                    managementPlans: thyroidLevel === 'high' ? 
                        ['甲状腺专科管理', '内分泌健康管理方案', '定期监测方案', '手术评估'] :
                        thyroidLevel === 'medium' ?
                        ['甲状腺监测方案', '内分泌健康管理方案'] :
                        ['甲状腺健康监测']
                });
            }

            // 骨质疏松风险评估
            let boneScore = 0;
            let boneFactors = [];
            
            if (customer.age > 50 && customer.gender === '女') {
                boneScore += 30;
                boneFactors.push({ name: '绝经期女性', weight: 30, source: '基本信息' });
            }
            if (customer.age > 65) {
                boneScore += 25;
                boneFactors.push({ name: '年龄>65岁', weight: 25, source: '基本信息' });
            }
            if (customer.diagnosisResult?.includes('骨质疏松') || customer.diagnosisResult?.includes('骨密度低')) {
                boneScore += 40;
                boneFactors.push({ name: '骨密度异常', weight: 40, source: '体检记录' });
            }
            if (customer.lifestyleInfo?.exercise?.includes('不足') || customer.lifestyleInfo?.exercise?.includes('很少')) {
                boneScore += 15;
                boneFactors.push({ name: '缺乏运动', weight: 15, source: '生活方式' });
            }
            if (customer.medicalHistory?.hereditaryDiseases?.includes('骨质疏松家族史')) {
                boneScore += 20;
                boneFactors.push({ name: '骨质疏松家族史', weight: 20, source: '既往病史' });
            }
            
            let boneLevel = boneScore < 35 ? 'low' : boneScore < 70 ? 'medium' : 'high';
            
            if (boneScore > 0) {
                assessments.push({
                    disease: '骨质疏松',
                    score: boneScore,
                    level: boneLevel,
                    factors: boneFactors,
                    recommendations: boneLevel === 'high' ? 
                        ['骨密度检查', 'X线骨骼检查', '骨代谢标志物检测', '维生素D检测'] :
                        boneLevel === 'medium' ?
                        ['骨密度检查', '钙磷检测', '碱性磷酸酶检测', '维生素D检测'] :
                        ['骨密度检查', '钙磷检测'],
                    managementPlans: boneLevel === 'high' ? 
                        ['骨质疏松管理方案', '老年健康管理方案', '跌倒预防方案', '营养强化指导'] :
                        boneLevel === 'medium' ?
                        ['骨密度监测方案', '钙质营养管理'] :
                        ['骨骼健康保健']
            });
            }
            
            // 呼吸系统疾病风险评估
            let respiratoryScore = 0;
            let respiratoryFactors = [];
            
            // 体检异常指标（主要风险）
            if (customer.diagnosisResult?.includes('肺结节') || customer.diagnosisResult?.includes('肺部异常')) {
                respiratoryScore += 40;
                respiratoryFactors.push({ name: '肺部影像学异常', weight: 40, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('肺功能异常') || customer.diagnosisResult?.includes('FEV1异常')) {
                respiratoryScore += 35;
                respiratoryFactors.push({ name: '肺功能检查异常', weight: 35, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('胸片异常') || customer.diagnosisResult?.includes('肺纹理增粗')) {
                respiratoryScore += 25;
                respiratoryFactors.push({ name: '胸部影像异常', weight: 25, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('血氧饱和度低') || customer.diagnosisResult?.includes('动脉血气异常')) {
                respiratoryScore += 30;
                respiratoryFactors.push({ name: '血气分析异常', weight: 30, source: '体检记录' });
            }
            
            // 年龄因素
            if (customer.age > 50) {
                respiratoryScore += 10;
                respiratoryFactors.push({ name: '年龄>50岁', weight: 10, source: '基本信息' });
            }
            
            // 生活方式（权重相对较低）
            if (customer.lifestyleInfo?.smoking && !customer.lifestyleInfo.smoking.includes('从不')) {
                respiratoryScore += 20;
                respiratoryFactors.push({ name: '吸烟史', weight: 20, source: '生活方式' });
            }
            if (customer.workEnvironment === '粉尘环境' || customer.occupation?.includes('化工') || customer.occupation?.includes('建筑')) {
                respiratoryScore += 20;
                respiratoryFactors.push({ name: '职业暴露', weight: 20, source: '职业因素' });
            }
            
            let respiratoryLevel = respiratoryScore < 30 ? 'low' : respiratoryScore < 65 ? 'medium' : 'high';
            
            if (respiratoryScore > 0) {
            assessments.push({
                disease: '呼吸系统疾病',
                score: respiratoryScore,
                level: respiratoryLevel,
                    factors: respiratoryFactors,
                    recommendations: respiratoryLevel === 'high' ? 
                        ['肺功能检查', '胸部CT检查', '支气管镜检查', '痰细胞学检查'] :
                        respiratoryLevel === 'medium' ?
                        ['胸部X线检查', '肺功能检查', '胸部CT检查', '血气分析检查'] :
                        ['胸部X线检查', '肺功能检查'],
                    managementPlans: respiratoryLevel === 'high' ? 
                        ['呼吸系统健康管理', '肺结节监测方案', '戒烟康复指导', '职业防护指导'] :
                        respiratoryLevel === 'medium' ?
                        ['肺部健康监测', '戒烟管理方案'] :
                        ['呼吸健康保健']
                });
            }

            // 消化系统疾病风险评估
            let digestiveScore = 0;
            let digestiveFactors = [];
            
            if (customer.diagnosisResult?.includes('胃炎') || customer.diagnosisResult?.includes('胃部疾病')) {
                digestiveScore += 25;
                digestiveFactors.push({ name: '胃部疾病', weight: 25, source: '体检记录' });
            }
            if (customer.diagnosisResult?.includes('胆结石') || customer.diagnosisResult?.includes('胆囊炎')) {
                digestiveScore += 20;
                digestiveFactors.push({ name: '胆道疾病', weight: 20, source: '体检记录' });
            }
            if (customer.lifestyleInfo?.diet?.includes('不规律') || customer.lifestyleInfo?.diet?.includes('偏咸偏油')) {
                digestiveScore += 15;
                digestiveFactors.push({ name: '不良饮食习惯', weight: 15, source: '生活方式' });
            }
            if (customer.lifestyleInfo?.mentalState?.includes('压力') || customer.lifestyleInfo?.mentalState?.includes('担忧')) {
                digestiveScore += 10;
                digestiveFactors.push({ name: '精神压力', weight: 10, source: '生活方式' });
            }
            if (customer.age > 50) {
                digestiveScore += 10;
                digestiveFactors.push({ name: '年龄>50岁', weight: 10, source: '基本信息' });
            }
            
            let digestiveLevel = digestiveScore < 25 ? 'low' : digestiveScore < 50 ? 'medium' : 'high';
            
            if (digestiveScore > 0) {
            assessments.push({
                    disease: '消化系统疾病',
                    score: digestiveScore,
                    level: digestiveLevel,
                    factors: digestiveFactors,
                    recommendations: digestiveLevel === 'high' ? 
                        ['胃镜检查', '肠镜检查', '胃肠造影检查', '幽门螺杆菌检测'] :
                        digestiveLevel === 'medium' ?
                        ['胃镜检查', '腹部超声检查', '大便常规检查', '胃功能检测'] :
                        ['腹部超声检查', '大便常规检查'],
                    managementPlans: digestiveLevel === 'high' ? 
                        ['消化系统健康管理', '胃肠疾病专项管理', '营养膳食指导', '心理健康支持'] :
                        digestiveLevel === 'medium' ?
                        ['消化健康监测', '膳食营养管理'] :
                        ['消化健康保健']
            });
            }

            // 按风险分数从高到低排序
            return assessments.sort((a, b) => b.score - a.score);
        }
        
        // 渲染风险评估结果
        function renderRiskAssessments() {
            const container = document.getElementById('risk-assessment-container');
            
            if (riskAssessments.length === 0) {
                container.innerHTML = `
                    <div style="text-align: center; color: #6c757d; padding: 20px;">
                        暂无健康评估结果<br>
                        <small>点击"计算健康分数"开始AI分析</small>
                    </div>
                `;
                return;
            }
            
            // 计算总分和健康等级（100分制，100分为健康上限）
            const totalRiskScore = riskAssessments.reduce((sum, assessment) => sum + assessment.score, 0);
            const averageRiskScore = Math.round(totalRiskScore / riskAssessments.length);
            
            // 转换为健康分数：100分为完全健康，分数越低健康状况越差
            // 风险分数转换为健康分数：健康分数 = 100 - (总风险分数 / 评估项数 * 严重程度系数)
            const severityFactor = 0.8; // 严重程度系数，可调整
            const healthScore = Math.max(0, Math.min(100, Math.round(100 - (averageRiskScore * severityFactor))));
            
            let healthLevel = '';
            let healthColor = '';
            if (healthScore >= 90) {
                healthLevel = '优秀';
                healthColor = '#10b981';
            } else if (healthScore >= 80) {
                healthLevel = '良好';
                healthColor = '#22c55e';
            } else if (healthScore >= 70) {
                healthLevel = '中等';
                healthColor = '#f59e0b';
            } else if (healthScore >= 60) {
                healthLevel = '偏低';
                healthColor = '#ef4444';
            } else {
                healthLevel = '需要关注';
                healthColor = '#dc2626';
            }
            
            // 渲染总体健康评估
            const overallAssessment = `
                <div class="overall-health-card" style="background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); border-radius: 12px; padding: 20px; margin-bottom: 20px; border-left: 4px solid ${healthColor};">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                        <h5 style="margin: 0; color: #1a202c; display: flex; align-items: center;">
                            <i class="fas fa-chart-pie me-2" style="color: ${healthColor};"></i>
                            总体健康评估
                        </h5>
                        <div style="text-align: right;">
                            <div style="font-size: 2rem; font-weight: 700; color: ${healthColor}; line-height: 1;">${healthScore}</div>
                            <div style="font-size: 0.9rem; color: #64748b;">健康分数</div>
                        </div>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                        <div style="text-align: center; padding: 10px; background: white; border-radius: 8px;">
                            <div style="font-size: 1.5rem; font-weight: 600; color: #ef4444;">${totalRiskScore}</div>
                            <div style="font-size: 0.8rem; color: #64748b;">风险积分</div>
                        </div>
                        <div style="text-align: center; padding: 10px; background: white; border-radius: 8px;">
                            <div style="font-size: 1.5rem; font-weight: 600; color: #8b5cf6;">${riskAssessments.length}</div>
                            <div style="font-size: 0.8rem; color: #64748b;">评估项目</div>
                        </div>
                        <div style="text-align: center; padding: 10px; background: white; border-radius: 8px;">
                            <div style="font-size: 1.5rem; font-weight: 600; color: ${healthColor};">${healthLevel}</div>
                            <div style="font-size: 0.8rem; color: #64748b;">健康等级</div>
                        </div>
                    </div>
                    <div style="background: white; border-radius: 8px; padding: 12px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                            <span style="font-size: 0.85rem; color: #64748b;">健康指数</span>
                            <span style="font-size: 0.85rem; color: #64748b;">${healthScore}/100</span>
                        </div>
                        <div style="width: 100%; background: #e2e8f0; border-radius: 6px; height: 8px;">
                            <div style="width: ${healthScore}%; background: ${healthColor}; border-radius: 6px; height: 100%; transition: width 0.3s ease;"></div>
                        </div>
                        <div style="font-size: 0.8rem; color: #64748b; margin-top: 8px; line-height: 1.4;">
                            ${healthScore >= 80 ? '您的健康状况良好，请继续保持！' : healthScore >= 60 ? '健康状况一般，建议加强健康管理。' : '健康状况需要关注，建议及时咨询医生。'}
                        </div>
                    </div>
                </div>
            `;
            
            container.innerHTML = overallAssessment + riskAssessments.map((assessment, index) => {
                const levelText = {
                    'low': '低风险',
                    'medium': '中风险', 
                    'high': '高风险'
                };
                
                return `
                    <div class="risk-card">
                        <div class="risk-header">
                            <div class="risk-header-left">
                                <span class="risk-rank">${index + 1}</span>
                                <div class="risk-title">
                                    ${assessment.disease}风险评估
                                </div>
                            </div>
                            <span class="risk-level ${assessment.level}">${levelText[assessment.level]}</span>
                        </div>
                        
                        <div class="risk-factors">
                            <div class="risk-factors-header">
                            <h6><i class="fas fa-list-ul"></i>主要风险因素</h6>
                                <div class="risk-total-score" data-level="${assessment.level}">${Math.max(0, 100 - assessment.score)}分</div>
                            </div>
                            ${assessment.factors && assessment.factors.length > 0 ? assessment.factors.map(factor => `
                                <div class="risk-factor-item" style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: #f8f9fa; border-radius: 6px; margin-bottom: 6px;">
                                    <span style="display: flex; align-items: center;">
                                        <i class="fas fa-circle me-2" style="font-size: 6px; color: #6c757d;"></i>
                                        ${factor.name}
                                        <small style="margin-left: 8px; color: #6c757d; font-size: 0.75rem;">(${factor.source})</small>
                                    </span>
                                    <span class="badge risk-score-badge" data-level="${assessment.level}">-${factor.weight}</span>
                                </div>
                            `).join('') : 
                                '<div style="text-align: center; color: #68d391; padding: 16px; font-size: 0.9rem;"><i class="fas fa-check-circle me-2"></i>暂无明显风险因素，继续保持健康生活方式</div>'}
                        </div>
                        
                        ${assessment.recommendations ? `
                        <div class="risk-recommendations" style="margin-top: 15px;">
                            <h6><i class="fas fa-lightbulb"></i>建议措施</h6>
                            <div style="background: #f0f8ff; border-radius: 6px; padding: 12px;">
                                ${assessment.recommendations.map(rec => `
                                    <div style="display: flex; align-items: center; margin-bottom: 6px; font-size: 0.9rem; color: #2c5aa0;">
                                        <i class="fas fa-check-circle me-2" style="color: #28a745; font-size: 0.8rem;"></i>
                                        ${rec}
                                </div>
                            `).join('')}
                        </div>
                        </div>
                        ` : ''}
                        
                        ${assessment.managementPlans ? `
                        <div class="management-plans-section" style="margin-top: 15px;">
                            <h6><i class="fas fa-clipboard-list"></i>推荐健康管理方案</h6>
                            <div style="background: #f8f9fa; border-radius: 6px; padding: 12px; border-left: 4px solid #007bff;">
                                <div class="plans-grid" style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px;">
                                    ${assessment.managementPlans.map(plan => `
                                        <span class="management-plan-tag" style="background: linear-gradient(135deg, #007bff, #0056b3); color: white; padding: 4px 10px; border-radius: 12px; font-size: 0.8rem; display: inline-flex; align-items: center; gap: 4px;">
                                            <i class="fas fa-plus-circle" style="font-size: 0.7rem;"></i>
                                            ${plan}
                                        </span>
                                    `).join('')}
                                </div>
                                <button class="btn-join-plan" onclick="addHealthManagementPlan('${assessment.disease}')" 
                                        style="background: linear-gradient(135deg, #28a745, #20c997); color: white; border: none; padding: 8px 16px; border-radius: 6px; font-size: 0.85rem; cursor: pointer; transition: all 0.3s ease; display: inline-flex; align-items: center; gap: 6px;">
                                    <i class="fas fa-user-plus"></i>
                                    加入健康管理服务
                                </button>
                            </div>
                        </div>
                        ` : ''}
                        
                        <div class="mt-4">
                            <button class="btn btn-outline-primary btn-sm" onclick="viewRiskDetail('${assessment.disease}')" 
                                    style="border-radius: 20px; padding: 6px 16px; font-weight: 500;">
                                <i class="fas fa-chart-line me-1"></i>详细分析
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }
        
        // 加入健康管理服务
        function addHealthManagementPlan(disease) {
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            const assessment = riskAssessments.find(a => a.disease === disease);
            
            if (!customer || !assessment) {
                showMessage('数据异常，无法加入健康管理服务', 'error');
                return;
            }
            
            // 显示确认对话框
            const confirmMessage = `
                <div style="text-align: left;">
                    <h6 style="color: #2d3748; margin-bottom: 15px;">
                        <i class="fas fa-info-circle text-primary me-2"></i>
                        为 ${customer.name} 加入${disease}相关健康管理服务
                    </h6>
                    <div style="background: #f7fafc; padding: 12px; border-radius: 6px; margin-bottom: 15px;">
                        <strong>推荐管理方案：</strong>
                        <ul style="margin: 8px 0 0 20px; color: #4a5568;">
                            ${assessment.managementPlans.map(plan => `<li>${plan}</li>`).join('')}
                        </ul>
                    </div>
                    <div style="color: #718096; font-size: 0.9rem;">
                        <i class="fas fa-exclamation-triangle text-warning me-1"></i>
                        确认后将自动为该客户创建相应的健康管理方案
                    </div>
                </div>
            `;
            
            if (confirm('确认为该客户加入健康管理服务吗？\n\n这将根据风险评估结果自动创建相应的健康管理方案。')) {
                // 模拟加入健康管理服务
                const planData = {
                    customerId: customer.id,
                    customerName: customer.name,
                    riskType: disease,
                    plans: assessment.managementPlans,
                    createTime: new Date().toISOString(),
                    status: 'pending'
                };
                
                // 这里可以调用API保存数据
                console.log('创建健康管理方案:', planData);
                
                showMessage(`已成功为 ${customer.name} 创建${disease}健康管理方案！`, 'success');
                
                // 更新界面显示
                setTimeout(() => {
                    // 可以刷新相关数据或跳转到管理方案页面
                    updateHealthManagementStatus(disease, '已加入');
                }, 1000);
            }
        }
        
        // 更新健康管理状态显示
        function updateHealthManagementStatus(disease, status) {
            // 在对应的风险评估卡片上显示状态标识
            const riskCards = document.querySelectorAll('.risk-card');
            riskCards.forEach(card => {
                const titleElement = card.querySelector('.risk-title');
                if (titleElement && titleElement.textContent.includes(disease)) {
                    // 添加状态标识
                    const statusBadge = document.createElement('span');
                    statusBadge.className = 'status-badge';
                    statusBadge.style.cssText = `
                        background: #d4edda;
                        color: #155724;
                        padding: 2px 8px;
                        border-radius: 10px;
                        font-size: 0.7rem;
                        margin-left: 8px;
                        font-weight: 500;
                    `;
                    statusBadge.innerHTML = `<i class="fas fa-check-circle me-1"></i>${status}`;
                    
                    // 移除已存在的状态标识
                    const existingBadge = card.querySelector('.status-badge');
                    if (existingBadge) {
                        existingBadge.remove();
                    }
                    
                    titleElement.appendChild(statusBadge);
                }
            });
        }
        
        // 查看风险详情
        function viewRiskDetail(disease) {
            const assessment = riskAssessments.find(a => a.disease === disease);
            if (!assessment) {
                showMessage('未找到该疾病的风险评估数据', 'error');
                return;
            }
            
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            
            // 生成详细分析内容
            const analysisContent = generateDetailedAnalysis(assessment, customer);
            
            // 显示详细分析模态框
            showRiskDetailModal(disease, analysisContent);
        }
        
        // 生成详细风险分析
        function generateDetailedAnalysis(assessment, customer) {
            const riskLevelDescriptions = {
                'low': { text: '低风险', color: '#10b981', advice: '继续保持当前的健康生活方式，定期进行健康检查。' },
                'medium': { text: '中等风险', color: '#f59e0b', advice: '建议调整生活方式，增加体检频率，必要时咨询专科医生。' },
                'high': { text: '高风险', color: '#ef4444', advice: '强烈建议立即就医咨询，制定专业的预防和治疗方案。' }
            };
            
            const levelInfo = riskLevelDescriptions[assessment.level];
            const activeFactors = assessment.factors.filter(f => f.weight > 0);
            const totalFactorWeight = activeFactors.reduce((sum, f) => sum + f.weight, 0);
            
            // 生成具体建议
            const suggestions = generateSpecificSuggestions(assessment.disease, activeFactors, customer);
            
            return `
                <div class="risk-detail-content">
                    <div class="risk-summary" style="background: linear-gradient(135deg, ${levelInfo.color}15 0%, ${levelInfo.color}05 100%); border-radius: 8px; padding: 16px; margin-bottom: 20px;">
                        <div style="display: flex; align-items: center; margin-bottom: 10px;">
                            <div style="width: 12px; height: 12px; background: ${levelInfo.color}; border-radius: 50%; margin-right: 8px;"></div>
                            <strong style="color: ${levelInfo.color};">${levelInfo.text} (${assessment.score}分)</strong>
                        </div>
                        <p style="margin: 0; color: #4a5568; font-size: 0.9rem;">${levelInfo.advice}</p>
                    </div>
                    
                    <div class="risk-factors-detail" style="margin-bottom: 20px;">
                        <h6 style="color: #2d3748; margin-bottom: 12px; display: flex; align-items: center;">
                            <i class="fas fa-exclamation-triangle me-2" style="color: #f59e0b;"></i>
                            风险因素分析
                        </h6>
                        ${activeFactors.map(factor => {
                            const percentage = Math.round((factor.weight / totalFactorWeight) * 100);
                            return `
                                <div style="margin-bottom: 10px; padding: 12px; background: #f7fafc; border-radius: 6px; border-left: 3px solid #667eea;">
                                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                                        <span style="font-weight: 500; color: #2d3748;">${factor.name}</span>
                                        <span style="background: #667eea; color: white; padding: 2px 8px; border-radius: 12px; font-size: 0.75rem;">${factor.weight}分 (${percentage}%)</span>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                    
                    <div class="risk-suggestions">
                        <h6 style="color: #2d3748; margin-bottom: 12px; display: flex; align-items: center;">
                            <i class="fas fa-lightbulb me-2" style="color: #10b981;"></i>
                            个性化建议
                        </h6>
                        ${suggestions.map(suggestion => `
                            <div style="margin-bottom: 12px; padding: 12px; background: #f0fff4; border-radius: 6px; border-left: 3px solid #10b981;">
                                <div style="font-weight: 500; color: #065f46; margin-bottom: 4px;">
                                    <i class="fas fa-check-circle me-2"></i>${suggestion.title}
                                </div>
                                <div style="color: #047857; font-size: 0.9rem;">${suggestion.content}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
        
        // 生成具体建议
        function generateSpecificSuggestions(disease, activeFactors, customer) {
            const suggestions = [];
            
            switch(disease) {
                case '糖尿病':
                    suggestions.push(
                        { title: '饮食管理', content: '控制碳水化合物摄入，选择低GI食物，定时定量进餐，避免含糖饮料。' },
                        { title: '运动计划', content: '每周至少150分钟中等强度有氧运动，如快走、游泳等，运动前后监测血糖。' },
                        { title: '血糖监测', content: '定期监测血糖，记录血糖变化趋势，及时调整治疗方案。' }
                    );
                    break;
                case '心血管疾病':
                    suggestions.push(
                        { title: '戒烟限酒', content: '立即戒烟，限制酒精摄入，这是预防心血管疾病最重要的措施。' },
                        { title: '血压管理', content: '定期监测血压，保持在正常范围内，按医嘱服用降压药物。' },
                        { title: '胆固醇控制', content: '减少饱和脂肪摄入，增加ω-3脂肪酸，定期检查血脂水平。' }
                    );
                    break;
                case '脑卒中':
                    suggestions.push(
                        { title: '血压控制', content: '严格控制血压在140/90mmHg以下，高危患者应更严格控制。' },
                        { title: '抗血小板治疗', content: '在医生指导下适当使用阿司匹林等抗血小板药物。' },
                        { title: '颈动脉检查', content: '定期进行颈动脉超声检查，监测血管狭窄程度。' }
                    );
                    break;
                case '肾脏疾病':
                    suggestions.push(
                        { title: '蛋白质控制', content: '适量控制蛋白质摄入，选择优质蛋白质，减轻肾脏负担。' },
                        { title: '水分管理', content: '合理控制水分摄入，避免水肿，监测尿量变化。' },
                        { title: '药物安全', content: '避免使用肾毒性药物，用药前咨询医生或药师。' }
                    );
                    break;
                case '肝脏疾病':
                    suggestions.push(
                        { title: '戒酒保肝', content: '完全戒酒是肝脏疾病管理的首要措施。' },
                        { title: '体重控制', content: '合理减重，避免快速减肥，保持BMI在正常范围。' },
                        { title: '药物安全', content: '避免滥用药物和保健品，定期检查肝功能。' }
                    );
                    break;
                case '呼吸系统疾病':
                    suggestions.push(
                        { title: '戒烟计划', content: '制定详细的戒烟计划，必要时寻求专业戒烟帮助。' },
                        { title: '环境改善', content: '避免空气污染，使用空气净化器，佩戴防护口罩。' },
                        { title: '肺功能监测', content: '定期进行肺功能检查和胸部CT筛查。' }
                    );
                    break;
                case '骨质疏松':
                    suggestions.push(
                        { title: '钙质补充', content: '增加钙和维生素D摄入，多食用乳制品、绿叶蔬菜。' },
                        { title: '负重运动', content: '进行适量的负重运动和阻抗训练，促进骨密度增加。' },
                        { title: '骨密度检查', content: '定期进行骨密度检查，监测骨质疏松进展。' }
                    );
                    break;
                default:
                    suggestions.push(
                        { title: '定期体检', content: '建议每年进行全面健康体检，及早发现健康问题。' },
                        { title: '健康生活', content: '保持均衡饮食、适量运动、充足睡眠和良好心态。' }
                    );
            }
            
            return suggestions;
        }
        
        // 显示风险详情模态框
        function showRiskDetailModal(disease, content) {
            // 创建模态框HTML
            const modalHtml = `
                <div class="modal fade" id="riskDetailModal" tabindex="-1" aria-hidden="true">
                    <div class="modal-dialog modal-lg">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">
                                    <i class="fas fa-chart-line me-2 text-primary"></i>
                                    ${disease}风险详细分析
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                ${content}
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                                <button type="button" class="btn btn-primary" onclick="generateRiskReport('${disease}')">
                                    <i class="fas fa-download me-1"></i>生成报告
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // 移除现有模态框
            const existingModal = document.getElementById('riskDetailModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            // 添加新模态框
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            
            // 显示模态框
            const modal = new bootstrap.Modal(document.getElementById('riskDetailModal'));
            modal.show();
        }
        
        // 生成风险报告
        function generateRiskReport(disease) {
            showMessage(`正在生成${disease}风险详细报告...`, 'info');
            // 这里可以实现PDF报告生成功能
        }
        
        // 初始化页面时执行风险评估
        setTimeout(() => {
            if (currentCustomerId) {
                performRiskAssessment();
            }
        }, 1000);
        
        // 3. 客户配合度标记功能
        const complianceItems = [
            { id: 'communication', label: '沟通配合度', description: '客户沟通的积极性和配合程度' },
            { id: 'medication', label: '用药依从性', description: '按时按量服药的情况' },
            { id: 'lifestyle', label: '生活方式改变', description: '对饮食运动建议的执行情况' },
            { id: 'followup', label: '随访参与度', description: '按时参加随访和检查的情况' },
            { id: 'attitude', label: '治疗态度', description: '对疾病管理的重视程度' }
        ];
        
        let currentCompliance = {};
        
        // 渲染配合度评价组件 - 已改为自动计算显示
        function renderComplianceRating() {
            // 配合度评价已集成到新的随访操作面板中，通过updateComplianceScore函数自动更新
            console.log('配合度评价功能已集成到随访操作面板');
        }
        
        // 设置配合度评分
        function setComplianceRating(itemId, rating) {
            currentCompliance[itemId] = rating;
            
            // 更新星星显示
            const stars = document.querySelectorAll(`[data-item="${itemId}"].compliance-star`);
            stars.forEach((star, index) => {
                if (index < rating) {
                    star.classList.add('active');
                } else {
                    star.classList.remove('active');
                }
            });
        }
        
        // 初始化配合度评价
        renderComplianceRating();
        

        
        // 修改saveFollowUpRecord函数，保存配合度评价
        const originalSaveFollowUpRecord = saveFollowUpRecord;
        saveFollowUpRecord = function() {
            // 执行原始保存逻辑
            originalSaveFollowUpRecord();
            
            // 保存配合度评价
            const customer = sampleData.customers.find(c => c.id === currentCustomerId);
            if (customer && Object.keys(currentCompliance).length > 0) {
                if (!customer.complianceHistory) {
                    customer.complianceHistory = [];
                }
                
                customer.complianceHistory.push({
                    date: new Date().toISOString().split('T')[0],
                    ratings: {...currentCompliance},
                    averageScore: Object.values(currentCompliance).reduce((sum, score) => sum + score, 0) / Object.values(currentCompliance).length
                });
                
                // 重置当前评价
                currentCompliance = {};
                renderComplianceRating();
                
                console.log('客户配合度评价已保存:', customer.complianceHistory);
            }
        };
        
        // 初始化健康报告内容
        function initializeHealthReports() {
            // 为所有报告生成内容
            healthReports.forEach(report => {
                if (!report.content || report.content === '') {
                    if (report.type === 'weekly') {
                        report.content = generateWeeklyReportContent();
                    } else {
                        report.content = generateMonthlyReportContent();
                    }
                }
            });
        }

        // 页面加载完成后初始化新功能
        document.addEventListener('DOMContentLoaded', function() {
            // 初始化健康报告内容
            initializeHealthReports();
            
            // 初始化健康报告显示
            renderHealthReports();
            

        });
        
        // 当客户切换时，重新渲染相关内容
        function loadCustomerData(customerId) {
            // 这个函数用于兼容旧的调用，实际上重定向到initializeCustomerHealth
            if (customerId) {
                currentCustomerId = customerId;
            }
            initializeCustomerHealth();
            
            // 重新生成并渲染健康报告
            setTimeout(() => {
                initializeHealthReports(); // 重新生成内容
                renderHealthReports();
                performRiskAssessment();
                
                // 初始化随访功能面板
                initializeFollowupPanel();
            }, 100);
        }
        
        // 导航同步功能已合并到上面的window.goToPage中

    // =============== 客户归属管理系统 ===============
    
    // 自动归属功能
    function assignCustomerToOperator(customerId, operatorId, method = 'auto', reason = '首次拨打电话自动归属') {
        const customer = getCustomerData(customerId);
        const operator = teamMembers ? teamMembers.find(member => member.id === operatorId) : null;
        
        if (!customer || !operator) {
            console.error('客户或操作员信息不存在');
            return false;
        }
        
        // 检查客户是否已归属
        if (customer.assignment && customer.assignment.assignedStaff) {
            console.log('客户已有归属，跳过自动归属');
            return false;
        }
        
        // 记录归属历史
        const assignmentRecord = {
            action: 'assign',
            staffId: operatorId,
            staffName: operator.name,
            time: new Date().toLocaleString(),
            method: method,
            reason: reason
        };
        
        // 更新客户归属信息
        customer.assignment = {
            assignedStaff: operatorId,
            assignedStaffName: operator.name,
            assignedStaffRole: operator.role,
            assignmentTime: new Date().toLocaleString(),
            assignmentMethod: method,
            assignmentHistory: customer.assignment ? 
                [...(customer.assignment.assignmentHistory || []), assignmentRecord] : 
                [assignmentRecord]
        };
        
        // 更新操作员工作负载
        operator.assignedCustomers += 1;
        operator.currentWorkload += 5; // 每个客户增加5分工作负载
        
        console.log(`客户 ${customer.name} 已自动归属给 ${operator.name}`);
        
        // 如果当前正在查看该客户，更新显示
        if (currentCustomerId === customerId) {
            updateAssignmentDisplay();
        }
        
        return true;
    }
    
    // 更新归属信息显示
    function updateAssignmentDisplay() {
        const customer = getCustomerData(currentCustomerId);
        if (!customer) return;
        
        const assignedStaffInfo = document.getElementById('assigned-staff-info');
        const wechatStatusInfo = document.getElementById('wechat-status-info');
        
        if (!assignedStaffInfo || !wechatStatusInfo) return;
        
        // 显示归属信息
        if (customer.assignment && customer.assignment.assignedStaff) {
            const assignment = customer.assignment;
            const staffInitial = assignment.assignedStaffName ? assignment.assignedStaffName.charAt(0) : '?';
            
            assignedStaffInfo.innerHTML = `
                <div class="staff-avatar">${staffInitial}</div>
                <div class="staff-info">
                    <div class="staff-name">${assignment.assignedStaffName || '未知'}</div>
                    <div class="staff-role">${assignment.assignedStaffRole || '未知角色'}</div>
                    <div class="assignment-time">归属时间：${assignment.assignmentTime || '未知'}</div>
                </div>
            `;
        } else {
            assignedStaffInfo.innerHTML = `
                <div class="unassigned-notice">
                    <i class="fas fa-user-slash fa-2x mb-2"></i>
                    <div>该客户尚未归属任何客服</div>
                    <small class="text-muted">首次拨打电话将自动归属</small>
                </div>
            `;
        }
        
        // 显示微信状态信息
        const wechatStatus = customer.wechatStatus || { status: 'not_added', isAdded: false };
        const statusConfig = {
            'added': { icon: 'fas fa-check-circle', color: 'text-success', text: '已添加微信' },
            'pending': { icon: 'fas fa-clock', color: 'text-warning', text: '微信待确认' },
            'not_added': { icon: 'fas fa-times-circle', color: 'text-danger', text: '未添加微信' }
        };
        
        const config = statusConfig[wechatStatus.status] || statusConfig['not_added'];
        
        wechatStatusInfo.innerHTML = `
            <div class="status-item">
                <i class="${config.icon} ${config.color}"></i>
                <span class="status-text">${config.text}</span>
                ${wechatStatus.addedTime ? `<span class="status-time">${wechatStatus.addedTime}</span>` : ''}
            </div>
        `;
        
        // 更新随访备注概览
        updateNotesDisplay();
    }
    
    // 显示归属调整模态框
    function changeAssignment() {
        const customer = getCustomerData(currentCustomerId);
        if (!customer) return;
        
        // 更新当前归属显示
        const currentAssignmentDisplay = document.getElementById('current-assignment-display');
        if (customer.assignment && customer.assignment.assignedStaff) {
            const assignment = customer.assignment;
            currentAssignmentDisplay.innerHTML = `
                <div class="assigned-staff">
                    <div class="staff-avatar">${assignment.assignedStaffName.charAt(0)}</div>
                    <div class="staff-info">
                        <div class="staff-name">${assignment.assignedStaffName}</div>
                        <div class="staff-role">${assignment.assignedStaffRole}</div>
                        <div class="assignment-time">归属时间：${assignment.assignmentTime}</div>
                    </div>
                </div>
            `;
        } else {
            currentAssignmentDisplay.innerHTML = `
                <div class="unassigned-notice">当前客户尚未归属任何客服</div>
            `;
        }
        
        // 生成客服选择列表
        renderStaffSelection();
        
        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('assignmentModal'));
        modal.show();
    }
    
    // 渲染客服选择列表
    function renderStaffSelection() {
        const staffSelection = document.getElementById('staff-selection');
        if (!staffSelection || !teamMembers) return;
        
        staffSelection.innerHTML = teamMembers.map(member => {
            const workloadPercentage = Math.round((member.currentWorkload / member.maxWorkload) * 100);
            const workloadClass = workloadPercentage < 70 ? 'low' : workloadPercentage < 90 ? 'medium' : 'high';
            
            return `
                <div class="staff-option" data-staff-id="${member.id}" onclick="selectStaff('${member.id}')">
                    <div class="staff-avatar">${member.name.charAt(0)}</div>
                    <div class="staff-option-info">
                        <div class="staff-option-name">${member.name}</div>
                        <div class="staff-option-role">${member.role} | ${member.department}</div>
                        <div class="staff-workload">
                            当前负载：${member.assignedCustomers}个客户 (${workloadPercentage}%)
                            <div class="workload-bar">
                                <div class="workload-fill ${workloadClass}" style="width: ${workloadPercentage}%"></div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // 选择客服
    let selectedStaffId = null;
    function selectStaff(staffId) {
        selectedStaffId = staffId;
        
        // 更新选择状态
        document.querySelectorAll('.staff-option').forEach(option => {
            option.classList.remove('selected');
        });
        
        const selectedOption = document.querySelector(`[data-staff-id="${staffId}"]`);
        if (selectedOption) {
            selectedOption.classList.add('selected');
        }
    }
    
    // 确认归属调整
    function confirmAssignmentChange() {
        if (!selectedStaffId) {
            showMessage('请先选择要归属的客服', 'warning');
            return;
        }
        
        const reason = document.getElementById('assignment-reason-input').value.trim();
        if (!reason) {
            showMessage('请填写调整原因', 'warning');
            return;
        }
        
        const customer = getCustomerData(currentCustomerId);
        const newStaff = teamMembers ? teamMembers.find(member => member.id === selectedStaffId) : null;
        
        if (!customer || !newStaff) {
            showMessage('数据错误，请重试', 'error');
            return;
        }
        
        // 如果原来有归属，更新原客服的工作负载
        if (customer.assignment && customer.assignment.assignedStaff) {
            const oldStaff = teamMembers.find(member => member.id === customer.assignment.assignedStaff);
            if (oldStaff) {
                oldStaff.assignedCustomers -= 1;
                oldStaff.currentWorkload -= 5;
            }
        }
        
        // 记录归属历史
        const assignmentRecord = {
            action: 'reassign',
            fromStaffId: customer.assignment ? customer.assignment.assignedStaff : null,
            fromStaffName: customer.assignment ? customer.assignment.assignedStaffName : null,
            toStaffId: selectedStaffId,
            toStaffName: newStaff.name,
            time: new Date().toLocaleString(),
            method: 'manual',
            reason: reason
        };
        
        // 更新客户归属信息
        customer.assignment = {
            assignedStaff: selectedStaffId,
            assignedStaffName: newStaff.name,
            assignedStaffRole: newStaff.role,
            assignmentTime: new Date().toLocaleString(),
            assignmentMethod: 'manual',
            assignmentHistory: customer.assignment ? 
                [...customer.assignment.assignmentHistory, assignmentRecord] : 
                [assignmentRecord]
        };
        
        // 更新新客服的工作负载
        newStaff.assignedCustomers += 1;
        newStaff.currentWorkload += 5;
        
        // 更新显示
        updateAssignmentDisplay();
        
        // 关闭模态框
        const modal = bootstrap.Modal.getInstance(document.getElementById('assignmentModal'));
        modal.hide();
        
        // 清空表单
        document.getElementById('assignment-reason-input').value = '';
        selectedStaffId = null;
        
        showMessage(`客户已成功调整归属给 ${newStaff.name}`, 'success');
    }
    
    // 更新微信状态
    function updateWechatStatus() {
        const customer = getCustomerData(currentCustomerId);
        if (!customer) return;
        
        // 更新当前状态显示
        const currentWechatDisplay = document.getElementById('current-wechat-display');
        const wechatStatus = customer.wechatStatus || { status: 'not_added', isAdded: false };
        
        const statusConfig = {
            'added': { icon: 'fas fa-check-circle text-success', text: '已添加微信' },
            'pending': { icon: 'fas fa-clock text-warning', text: '微信待确认' },
            'not_added': { icon: 'fas fa-times-circle text-danger', text: '未添加微信' }
        };
        
        const config = statusConfig[wechatStatus.status] || statusConfig['not_added'];
        
        currentWechatDisplay.innerHTML = `
            <div class="d-flex align-items-center gap-2">
                <i class="${config.icon}"></i>
                <span>${config.text}</span>
                ${wechatStatus.addedTime ? `<small class="text-muted ms-2">${wechatStatus.addedTime}</small>` : ''}
            </div>
            ${wechatStatus.wechatId ? `<div class="mt-1"><small class="text-muted">微信号：${wechatStatus.wechatId}</small></div>` : ''}
        `;
        
        // 设置表单默认值
        document.getElementById('wechat-status-select').value = wechatStatus.status;
        document.getElementById('wechat-id-input').value = wechatStatus.wechatId || '';
        
        // 控制微信号输入框显示
        toggleWechatIdInput(wechatStatus.status);
        
        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('wechatStatusModal'));
        modal.show();
    }
    
    // 控制微信号输入框显示
    function toggleWechatIdInput(status) {
        const wechatIdGroup = document.getElementById('wechat-id-group');
        if (wechatIdGroup) {
            if (status === 'added') {
                wechatIdGroup.style.display = 'block';
            } else {
                wechatIdGroup.style.display = 'none';
            }
        }
    }
    
    // 确认微信状态更新
    function confirmWechatStatusUpdate() {
        const customer = getCustomerData(currentCustomerId);
        if (!customer) return;
        
        const newStatus = document.getElementById('wechat-status-select').value;
        const wechatId = document.getElementById('wechat-id-input').value.trim();
        const notes = document.getElementById('wechat-notes').value.trim();
        
        // 验证输入
        if (newStatus === 'added' && !wechatId) {
            showMessage('添加微信状态时需要填写微信号', 'warning');
            return;
        }
        
        // 更新客户微信状态
        customer.wechatStatus = {
            status: newStatus,
            isAdded: newStatus === 'added',
            wechatId: newStatus === 'added' ? wechatId : null,
            addedTime: newStatus === 'added' ? new Date().toLocaleString() : 
                      (customer.wechatStatus && customer.wechatStatus.addedTime) || null,
            lastContact: newStatus === 'added' ? new Date().toLocaleString() : null,
            notes: notes
        };
        
        // 如果有备注，添加到随访备注中
        if (notes) {
            if (!customer.followupNotes) {
                customer.followupNotes = [];
            }
            
            customer.followupNotes.push({
                id: Date.now(),
                type: 'other',
                priority: 'normal',
                content: `微信状态更新：${getWechatStatusText(newStatus)}${notes ? ' - ' + notes : ''}`,
                createTime: new Date().toLocaleString(),
                operator: '当前操作员',
                operatorId: 'current_user'
            });
        }
        
        // 更新显示
        updateAssignmentDisplay();
        
        // 关闭模态框
        const modal = bootstrap.Modal.getInstance(document.getElementById('wechatStatusModal'));
        modal.hide();
        
        // 清空表单
        document.getElementById('wechat-notes').value = '';
        
        showMessage('微信状态已更新', 'success');
    }
    
    // 获取微信状态文本
    function getWechatStatusText(status) {
        const statusTexts = {
            'added': '已添加微信',
            'pending': '微信待确认',
            'not_added': '未添加微信'
        };
        return statusTexts[status] || '未知状态';
    }
    
    // =============== 随访备注管理 ===============
    
    // 更新备注显示
    function updateNotesDisplay() {
        const customer = getCustomerData(currentCustomerId);
        if (!customer) return;
        
        const notesSummary = document.getElementById('notes-summary');
        if (!notesSummary) return;
        
        const notes = customer.followupNotes || [];
        
        if (notes.length === 0) {
            notesSummary.innerHTML = `
                <div class="empty-notes">
                    <i class="fas fa-sticky-note text-muted"></i>
                    <div class="mt-2">暂无随访备注</div>
                </div>
            `;
            return;
        }
        
        // 显示最近的3条备注
        const recentNotes = notes.slice(-3).reverse();
        
        notesSummary.innerHTML = recentNotes.map(note => {
            const noteType = followupNoteTypes ? followupNoteTypes.find(type => type.id === note.type) : null;
            const priority = followupNotePriorities ? followupNotePriorities.find(p => p.id === note.priority) : null;
            
            const typeInfo = noteType || { name: '其他', color: '#6c757d' };
            const priorityInfo = priority || { icon: 'fas fa-circle', color: '#6c757d' };
            
            return `
                <div class="notes-summary-item">
                    <i class="${priorityInfo.icon} note-priority-icon" style="color: ${priorityInfo.color}"></i>
                    <span class="note-type-badge" style="background-color: ${typeInfo.color}">
                        ${typeInfo.name}
                    </span>
                    <span class="note-preview">${note.content.substring(0, 30)}${note.content.length > 30 ? '...' : ''}</span>
                    <small class="text-muted">${note.createTime}</small>
                </div>
            `;
        }).join('');
        
        if (notes.length > 3) {
            notesSummary.innerHTML += `
                <div class="mt-2 text-center">
                    <small class="text-muted">共${notes.length}条备注，<a href="#" onclick="viewAllNotes()">查看全部</a></small>
                </div>
            `;
        }
    }
    
    // 添加随访备注
    function addFollowupNote() {
        // 切换到添加备注选项卡
        const addNoteTab = document.getElementById('add-note-tab');
        if (addNoteTab) {
            addNoteTab.click();
        }
        
        // 清空表单
        document.getElementById('note-type-select').value = 'cooperation';
        document.getElementById('note-priority-select').value = 'normal';
        document.getElementById('note-content-textarea').value = '';
        
        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('followupNotesModal'));
        modal.show();
    }
    
    // 查看所有备注
    function viewAllNotes() {
        // 切换到备注历史选项卡
        const historyTab = document.getElementById('notes-history-tab');
        if (historyTab) {
            historyTab.click();
        }
        
        // 渲染备注历史
        renderNotesHistory();
        
        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('followupNotesModal'));
        modal.show();
    }
    
    // 保存随访备注
    function saveFollowupNote() {
        const customer = getCustomerData(currentCustomerId);
        if (!customer) return;
        
        const type = document.getElementById('note-type-select').value;
        const priority = document.getElementById('note-priority-select').value;
        const content = document.getElementById('note-content-textarea').value.trim();
        
        if (!content) {
            showMessage('请填写备注内容', 'warning');
            return;
        }
        
        // 确保客户有备注数组
        if (!customer.followupNotes) {
            customer.followupNotes = [];
        }
        
        // 添加新备注
        const newNote = {
            id: Date.now(),
            type: type,
            priority: priority,
            content: content,
            createTime: new Date().toLocaleString(),
            operator: '当前操作员',
            operatorId: 'current_user'
        };
        
        customer.followupNotes.push(newNote);
        
        // 更新显示
        updateNotesDisplay();
        renderNotesHistory();
        
        // 清空表单
        document.getElementById('note-content-textarea').value = '';
        
        showMessage('随访备注已保存', 'success');
    }
    
    // 渲染备注历史
    function renderNotesHistory() {
        const customer = getCustomerData(currentCustomerId);
        const notesHistoryList = document.getElementById('notes-history-list');
        
        if (!customer || !notesHistoryList) return;
        
        const notes = customer.followupNotes || [];
        
        if (notes.length === 0) {
            notesHistoryList.innerHTML = `
                <div class="empty-notes">
                    <i class="fas fa-sticky-note fa-2x text-muted mb-3"></i>
                    <div>暂无随访备注记录</div>
                    <small class="text-muted">点击"添加备注"创建第一条备注</small>
                </div>
            `;
            return;
        }
        
        // 按时间倒序排列
        const sortedNotes = [...notes].reverse();
        
        notesHistoryList.innerHTML = sortedNotes.map(note => {
            const noteType = followupNoteTypes ? followupNoteTypes.find(type => type.id === note.type) : null;
            const priority = followupNotePriorities ? followupNotePriorities.find(p => p.id === note.priority) : null;
            
            const typeInfo = noteType || { name: '其他', color: '#6c757d' };
            const priorityInfo = priority || { icon: 'fas fa-circle', color: '#6c757d', name: '一般' };
            
            return `
                <div class="note-item">
                    <div class="note-header">
                        <div class="note-meta">
                            <span class="note-type-badge" style="background-color: ${typeInfo.color}">
                                ${typeInfo.name}
                            </span>
                            <i class="${priorityInfo.icon}" style="color: ${priorityInfo.color}" title="${priorityInfo.name}"></i>
                            <span>${note.operator}</span>
                            <span>${note.createTime}</span>
                        </div>
                    </div>
                    <div class="note-content">${note.content}</div>
                </div>
            `;
        }).join('');
    }
    
    // 筛选备注
    function filterNotes() {
        const keyword = document.getElementById('notes-search').value.toLowerCase();
        const typeFilter = document.getElementById('notes-type-filter').value;
        const priorityFilter = document.getElementById('notes-priority-filter').value;
        
        const customer = getCustomerData(currentCustomerId);
        if (!customer || !customer.followupNotes) return;
        
        let filteredNotes = customer.followupNotes.filter(note => {
            // 关键词筛选
            if (keyword && !note.content.toLowerCase().includes(keyword)) {
                return false;
            }
            
            // 类型筛选
            if (typeFilter && note.type !== typeFilter) {
                return false;
            }
            
            // 优先级筛选
            if (priorityFilter && note.priority !== priorityFilter) {
                return false;
            }
            
            return true;
        });
        
        // 渲染筛选结果
        const notesHistoryList = document.getElementById('notes-history-list');
        
        if (filteredNotes.length === 0) {
            notesHistoryList.innerHTML = `
                <div class="empty-notes">
                    <i class="fas fa-search fa-2x text-muted mb-3"></i>
                    <div>没有找到符合条件的备注</div>
                    <small class="text-muted">尝试调整筛选条件</small>
                </div>
            `;
            return;
        }
        
        // 按时间倒序排列
        filteredNotes = filteredNotes.reverse();
        
        notesHistoryList.innerHTML = filteredNotes.map(note => {
            const noteType = followupNoteTypes ? followupNoteTypes.find(type => type.id === note.type) : null;
            const priority = followupNotePriorities ? followupNotePriorities.find(p => p.id === note.priority) : null;
            
            const typeInfo = noteType || { name: '其他', color: '#6c757d' };
            const priorityInfo = priority || { icon: 'fas fa-circle', color: '#6c757d', name: '一般' };
            
            return `
                <div class="note-item">
                    <div class="note-header">
                        <div class="note-meta">
                            <span class="note-type-badge" style="background-color: ${typeInfo.color}">
                                ${typeInfo.name}
                            </span>
                            <i class="${priorityInfo.icon}" style="color: ${priorityInfo.color}" title="${priorityInfo.name}"></i>
                            <span>${note.operator}</span>
                            <span>${note.createTime}</span>
                        </div>
                    </div>
                    <div class="note-content">${note.content}</div>
                </div>
            `;
        }).join('');
    }
    
    // 自动归属检查 - 在拨打电话时触发
    function checkAutoAssignment() {
        const customer = getCustomerData(currentCustomerId);
        if (!customer) return;
        
        // 如果客户未归属，自动归属给当前操作员
        if (!customer.assignment || !customer.assignment.assignedStaff) {
            // 模拟当前操作员为李医生
            const currentOperatorId = 'staff_001';
            assignCustomerToOperator(currentCustomerId, currentOperatorId, 'auto', '首次拨打电话自动归属');
        }
    }
    
    // 页面加载完成后初始化归属显示
    document.addEventListener('DOMContentLoaded', function() {
        // 添加微信状态下拉框事件监听
        const wechatStatusSelect = document.getElementById('wechat-status-select');
        if (wechatStatusSelect) {
            wechatStatusSelect.addEventListener('change', function() {
                toggleWechatIdInput(this.value);
            });
        }
        
        // 延迟执行以确保其他脚本已加载
        setTimeout(() => {
            if (currentCustomerId) {
                updateAssignmentDisplay();
            }
        }, 1000);
    });
    
    // 更新已有的makeOutboundCall函数以包含自动归属检查
    if (typeof makeOutboundCall !== 'undefined') {
        const originalMakeOutboundCall = makeOutboundCall;
        makeOutboundCall = function() {
            // 检查自动归属
            checkAutoAssignment();
            
            // 执行原有的拨打电话逻辑
            originalMakeOutboundCall();
        };
    }
    
    // 导出新增的功能函数到全局
    window.assignCustomerToOperator = assignCustomerToOperator;
    window.updateAssignmentDisplay = updateAssignmentDisplay;
    window.changeAssignment = changeAssignment;
    window.confirmAssignmentChange = confirmAssignmentChange;
    window.updateWechatStatus = updateWechatStatus;
    window.confirmWechatStatusUpdate = confirmWechatStatusUpdate;
    window.addFollowupNote = addFollowupNote;
    window.viewAllNotes = viewAllNotes;
    window.saveFollowupNote = saveFollowupNote;
    window.filterNotes = filterNotes;
    window.selectStaff = selectStaff;

    // =============== 录音播放功能 ===============
    
    let currentRecording = null;
    let currentTranscriptionText = '';
    
    // 播放录音
    function playRecording(recordId) {
        const record = callRecordsData.find(r => r.id === recordId);
        if (!record || !record.hasRecording || !record.recordingData) {
            showMessage('录音文件不存在', 'error');
            return;
        }
        
        currentRecording = record.recordingData;
        
        // 显示录音信息
        renderRecordingInfo(currentRecording, record);
        
        // 设置音频播放器
        setupAudioPlayer(currentRecording);
        
        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('recordingPlayerModal'));
        modal.show();
    }
    
    // 渲染录音信息
    function renderRecordingInfo(recording, record) {
        const recordingInfo = document.getElementById('recording-info');
        if (!recordingInfo) return;
        
        const formatDuration = (seconds) => {
            const mins = Math.floor(seconds / 60);
            const secs = seconds % 60;
            return `${mins}:${secs.toString().padStart(2, '0')}`;
        };
        
        const formatDateTime = (dateTime) => {
            return new Date(dateTime).toLocaleString('zh-CN');
        };
        
        recordingInfo.innerHTML = `
            <div class="recording-meta">
                <div class="meta-item">
                    <div class="meta-label">录音时长</div>
                    <div class="meta-value">${formatDuration(recording.duration)}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">文件大小</div>
                    <div class="meta-value">${recording.fileSize}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">录音质量</div>
                    <div class="meta-value">
                        <span class="quality-badge ${recording.quality.toLowerCase()}">${recording.quality}</span>
                    </div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">上传时间</div>
                    <div class="meta-value">${formatDateTime(recording.uploadTime)}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">转文字状态</div>
                    <div class="meta-value">
                        <span class="transcription-status ${recording.transcriptionStatus}">
                            ${recording.transcriptionStatus === 'processing' ? '<div class="status-spinner"></div>' : ''}
                            ${getTranscriptionStatusText(recording.transcriptionStatus)}
                        </span>
                    </div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">通话对象</div>
                    <div class="meta-value">${getCustomerData(currentCustomerId)?.name || '未知客户'}</div>
                </div>
            </div>
            <div class="mt-2">
                <small class="text-muted">
                    <i class="fas fa-info-circle me-1"></i>
                    录音文件仅用于质量监控和服务改进，严格保密处理
                </small>
            </div>
        `;
    }
    
    // 设置音频播放器
    function setupAudioPlayer(recording) {
        const audioPlayer = document.getElementById('recording-audio');
        if (!audioPlayer) return;
        
        // 由于是示例，使用模拟的音频文件URL
        // 在实际应用中，这里应该是真实的录音文件URL
        audioPlayer.src = recording.recordingUrl;
        
        // 添加播放速度控制事件监听
        const speedControls = document.querySelectorAll('input[name="playback-speed"]');
        speedControls.forEach(control => {
            control.addEventListener('change', function() {
                if (this.checked) {
                    audioPlayer.playbackRate = parseFloat(this.value);
                }
            });
        });
        
        // 重置播放速度为1x
        document.getElementById('speed-1').checked = true;
        audioPlayer.playbackRate = 1.0;
    }
    
    // 获取转文字状态文本
    function getTranscriptionStatusText(status) {
        const statusTexts = {
            'completed': '转换完成',
            'processing': '转换中...',
            'failed': '转换失败'
        };
        return statusTexts[status] || '未知状态';
    }
    
    // 下载录音
    function downloadRecording() {
        if (!currentRecording) {
            showMessage('没有可下载的录音文件', 'error');
            return;
        }
        
        // 模拟下载功能
        showMessage('录音下载功能开发中...', 'info');
        
        // 在实际应用中，这里应该触发文件下载
        // const link = document.createElement('a');
        // link.href = currentRecording.recordingUrl;
        // link.download = `recording_${currentRecording.id}.mp3`;
        // link.click();
    }
    
    // 查看转文字内容
    function viewTranscription() {
        if (!currentRecording) {
            showMessage('没有可查看的转文字内容', 'error');
            return;
        }
        
        if (currentRecording.transcriptionStatus !== 'completed') {
            showMessage('转文字内容尚未准备就绪', 'warning');
            return;
        }
        
        currentTranscriptionText = currentRecording.transcriptionText;
        
        // 渲染转文字内容
        renderTranscriptionContent();
        
        // 渲染质量分析
        renderTranscriptionAnalysis();
        
        // 设置编辑器内容
        const editor = document.getElementById('transcription-editor');
        if (editor) {
            editor.value = currentTranscriptionText;
        }
        
        // 关闭录音播放模态框
        const recordingModal = bootstrap.Modal.getInstance(document.getElementById('recordingPlayerModal'));
        if (recordingModal) {
            recordingModal.hide();
        }
        
        // 显示转文字模态框
        const transcriptionModal = new bootstrap.Modal(document.getElementById('transcriptionModal'));
        transcriptionModal.show();
    }
    
    // 渲染转文字内容
    function renderTranscriptionContent() {
        const transcriptionContent = document.getElementById('transcription-content');
        if (!transcriptionContent || !currentTranscriptionText) return;
        
        // 解析转文字内容，分离说话人和内容
        const lines = currentTranscriptionText.split('\n').filter(line => line.trim());
        
        transcriptionContent.innerHTML = lines.map((line, index) => {
            const isDoctor = line.startsWith('医生：');
            const isCustomer = line.startsWith('客户：');
            
            let speakerClass = '';
            let speakerLabel = '';
            let content = line;
            
            if (isDoctor) {
                speakerClass = 'speaker-doctor';
                speakerLabel = '医生';
                content = line.replace('医生：', '').trim();
            } else if (isCustomer) {
                speakerClass = 'speaker-customer';
                speakerLabel = '客户';
                content = line.replace('客户：', '').trim();
            }
            
            return `
                <div class="transcription-line">
                    ${speakerLabel ? `<span class="speaker-label ${speakerClass}">${speakerLabel}：</span>` : ''}
                    <span class="transcription-text">${content}</span>
                </div>
            `;
        }).join('');
        
        // 应用关键词高亮
        highlightKeywords();
    }
    
    // 渲染质量分析
    function renderTranscriptionAnalysis() {
        const analysisContent = document.getElementById('transcription-analysis-content');
        if (!analysisContent || !currentRecording) return;
        
        const accuracy = currentRecording.transcriptionAccuracy || 0;
        const accuracyPercentage = Math.round(accuracy * 100);
        
        // 计算质量等级
        let qualityClass = 'score-poor';
        let qualityText = '需要改进';
        if (accuracy >= 0.9) {
            qualityClass = 'score-excellent';
            qualityText = '优秀';
        } else if (accuracy >= 0.8) {
            qualityClass = 'score-good';
            qualityText = '良好';
        } else if (accuracy >= 0.7) {
            qualityClass = 'score-fair';
            qualityText = '一般';
        }
        
        analysisContent.innerHTML = `
            <div class="analysis-card">
                <div class="analysis-header">
                    <div class="analysis-title">转文字准确率</div>
                    <div class="analysis-score ${qualityClass}">${accuracyPercentage}%</div>
                </div>
                <div class="progress-container">
                    <div class="progress">
                        <div class="progress-bar bg-${qualityClass.replace('score-', '')}" 
                             style="width: ${accuracyPercentage}%"></div>
                    </div>
                </div>
                <div class="analysis-details">
                    <div class="detail-item">
                        <span class="detail-label">质量等级</span>
                        <span class="detail-value ${qualityClass}">${qualityText}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">说话人分离</span>
                        <span class="detail-value">${currentRecording.speakerSeparation ? '支持' : '不支持'}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">总时长</span>
                        <span class="detail-value">${Math.floor(currentRecording.duration / 60)}:${(currentRecording.duration % 60).toString().padStart(2, '0')}</span>
                    </div>
                </div>
            </div>
            
            <div class="analysis-card">
                <div class="analysis-header">
                    <div class="analysis-title">关键词识别</div>
                    <div class="analysis-score">${currentRecording.highlights?.length || 0}个</div>
                </div>
                <div class="keyword-list">
                    ${(currentRecording.highlights || []).map(highlight => `
                        <span class="keyword-tag ${highlight.importance}-importance">
                            ${highlight.keyword}
                        </span>
                    `).join('')}
                </div>
            </div>
            
            <div class="analysis-card">
                <div class="analysis-header">
                    <div class="analysis-title">内容统计</div>
                </div>
                <div class="analysis-details">
                    <div class="detail-item">
                        <span class="detail-label">总字数</span>
                        <span class="detail-value">${currentTranscriptionText.length}字</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">对话轮次</span>
                        <span class="detail-value">${currentTranscriptionText.split('\n').filter(line => line.includes('：')).length}次</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">平均语速</span>
                        <span class="detail-value">${Math.round(currentTranscriptionText.length / (currentRecording.duration / 60))}字/分钟</span>
                    </div>
                </div>
            </div>
        `;
    }
    
    // 切换说话人着色
    let speakerColorsEnabled = true;
    function toggleSpeakerColors() {
        speakerColorsEnabled = !speakerColorsEnabled;
        const speakerLabels = document.querySelectorAll('.speaker-label');
        
        speakerLabels.forEach(label => {
            if (speakerColorsEnabled) {
                label.style.removeProperty('color');
            } else {
                label.style.color = '#6c757d';
            }
        });
        
        const btn = event.target.closest('button');
        if (btn) {
            btn.classList.toggle('active', speakerColorsEnabled);
        }
    }
    
    // 高亮关键词
    function highlightKeywords() {
        if (!currentRecording || !currentRecording.highlights) return;
        
        const transcriptionContent = document.getElementById('transcription-content');
        if (!transcriptionContent) return;
        
        let content = transcriptionContent.innerHTML;
        
        currentRecording.highlights.forEach(highlight => {
            const regex = new RegExp(`(${highlight.keyword})`, 'gi');
            content = content.replace(regex, `<span class="keyword-highlight ${highlight.importance}">$1</span>`);
        });
        
        transcriptionContent.innerHTML = content;
    }
    
    // 搜索转文字内容
    function searchTranscription() {
        const searchInput = document.getElementById('transcription-search');
        const keyword = searchInput.value.toLowerCase().trim();
        
        if (!keyword) {
            renderTranscriptionContent();
            return;
        }
        
        const transcriptionContent = document.getElementById('transcription-content');
        if (!transcriptionContent) return;
        
        let content = transcriptionContent.innerHTML;
        
        // 移除之前的搜索高亮
        content = content.replace(/<mark class="search-highlight">(.*?)<\/mark>/gi, '$1');
        
        // 添加新的搜索高亮
        const regex = new RegExp(`(${keyword})`, 'gi');
        content = content.replace(regex, '<mark class="search-highlight">$1</mark>');
        
        transcriptionContent.innerHTML = content;
        
        // 滚动到第一个匹配项
        const firstMatch = transcriptionContent.querySelector('.search-highlight');
        if (firstMatch) {
            firstMatch.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
    
    // 绑定搜索框事件
    document.addEventListener('DOMContentLoaded', function() {
        const searchInput = document.getElementById('transcription-search');
        if (searchInput) {
            searchInput.addEventListener('input', searchTranscription);
        }
    });
    
    // 转文字编辑功能
    function addSpeakerLabel() {
        const editor = document.getElementById('transcription-editor');
        if (!editor) return;
        
        const cursor = editor.selectionStart;
        const text = editor.value;
        const newText = text.substring(0, cursor) + '\n医生：' + text.substring(cursor);
        
        editor.value = newText;
        editor.selectionStart = editor.selectionEnd = cursor + 4;
        editor.focus();
    }
    
    function addTimestamp() {
        const editor = document.getElementById('transcription-editor');
        if (!editor) return;
        
        const cursor = editor.selectionStart;
        const text = editor.value;
        const timestamp = '[' + new Date().toLocaleTimeString() + '] ';
        const newText = text.substring(0, cursor) + timestamp + text.substring(cursor);
        
        editor.value = newText;
        editor.selectionStart = editor.selectionEnd = cursor + timestamp.length;
        editor.focus();
    }
    
    function addPunctuation() {
        const editor = document.getElementById('transcription-editor');
        if (!editor) return;
        
        let text = editor.value;
        
        // 简单的智能标点添加
        text = text.replace(/([。！？])\s*([医生客户]：)/g, '$1\n$2');
        text = text.replace(/([^。！？])\s*([医生客户]：)/g, '$1。\n$2');
        text = text.replace(/\s+/g, ' ');
        text = text.replace(/，\s+/g, '，');
        text = text.replace(/。\s+/g, '。');
        
        editor.value = text;
        showMessage('智能标点添加完成', 'success');
    }
    
    // 保存转文字修改
    function saveTranscription() {
        const editor = document.getElementById('transcription-editor');
        if (!editor || !currentRecording) return;
        
        currentTranscriptionText = editor.value;
        currentRecording.transcriptionText = currentTranscriptionText;
        
        // 更新对应的通话记录
        const record = callRecordsData.find(r => r.recordingId === currentRecording.id);
        if (record) {
            record.transcription = currentTranscriptionText;
        }
        
        // 重新渲染查看页面
        renderTranscriptionContent();
        
        showMessage('转文字内容已保存', 'success');
    }
    
    // 重置转文字内容
    function resetTranscription() {
        if (!currentRecording) return;
        
        if (confirm('确定要重置转文字内容吗？所有修改将丢失。')) {
            const editor = document.getElementById('transcription-editor');
            if (editor) {
                editor.value = currentRecording.transcriptionText;
            }
            
            currentTranscriptionText = currentRecording.transcriptionText;
            renderTranscriptionContent();
            
            showMessage('转文字内容已重置', 'info');
        }
    }
    
    // 导出录音
    function exportRecording() {
        if (!currentRecording) {
            showMessage('没有可导出的录音', 'error');
            return;
        }
        
        showMessage('录音导出功能开发中...', 'info');
    }
    
    // 导出转文字内容
    function exportTranscription() {
        if (!currentTranscriptionText) {
            showMessage('没有可导出的转文字内容', 'error');
            return;
        }
        
        // 创建下载链接
        const blob = new Blob([currentTranscriptionText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `transcription_${currentRecording?.id || 'unknown'}.txt`;
        link.click();
        
        URL.revokeObjectURL(url);
        showMessage('转文字内容已导出', 'success');
    }
    
    // =============== 任务详情编辑模态框功能 ===============
    
    // 显示任务详情编辑模态框
    function showTaskDetailsModal(task) {
        const typeConfig = taskTypeConfig[task.type] || {};
        const priorityOptions = [
            { value: 'low', text: '低优先级', color: '#6c757d' },
            { value: 'medium', text: '中优先级', color: '#ffc107' },
            { value: 'high', text: '高优先级', color: '#dc3545' }
        ];
        
        // 计算逾期状态
        const now = new Date();
        const taskDate = new Date(task.date + ' ' + (task.dueTime || '09:00'));
        const isOverdue = taskDate < now;
        const timeDiff = Math.abs(taskDate - now);
        const diffDays = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
        const diffHours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const diffMinutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
        
        let timeStatusText = '';
        let timeStatusClass = '';
        if (isOverdue) {
            if (diffDays > 0) {
                timeStatusText = `已逾期 ${diffDays}天${diffHours > 0 ? diffHours + '小时' : ''}`;
            } else if (diffHours > 0) {
                timeStatusText = `已逾期 ${diffHours}小时${diffMinutes > 0 ? diffMinutes + '分钟' : ''}`;
            } else {
                timeStatusText = `已逾期 ${diffMinutes}分钟`;
            }
            timeStatusClass = 'text-danger fw-bold';
        } else {
            if (diffDays > 0) {
                timeStatusText = `还有 ${diffDays}天${diffHours > 0 ? diffHours + '小时' : ''} 开始执行`;
            } else if (diffHours > 0) {
                timeStatusText = `还有 ${diffHours}小时${diffMinutes > 0 ? diffMinutes + '分钟' : ''} 开始执行`;
            } else {
                timeStatusText = `还有 ${diffMinutes}分钟开始执行`;
            }
            timeStatusClass = 'text-success';
        }
        
        const modalHtml = `
            <div class="modal fade" id="taskDetailsModal" tabindex="-1" data-bs-backdrop="static" data-bs-keyboard="false">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="fas fa-tasks me-2"></i>编辑任务
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="taskDetailsForm">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group mb-3">
                                            <label class="form-label">任务类型</label>
                                            <select class="form-select" id="taskType" name="type" required>
                                                <option value="">请选择任务类型</option>
                                                <option value="followup_call" ${task.type === 'followup_call' ? 'selected' : ''}>随访电话</option>
                                                <option value="health_check" ${task.type === 'health_check' ? 'selected' : ''}>健康检查</option>
                                                <option value="medication_reminder" ${task.type === 'medication_reminder' ? 'selected' : ''}>用药提醒</option>
                                                <option value="lifestyle_guidance" ${task.type === 'lifestyle_guidance' ? 'selected' : ''}>生活指导</option>
                                                <option value="report_review" ${task.type === 'report_review' ? 'selected' : ''}>报告复查</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group mb-3">
                                            <label class="form-label">优先级</label>
                                            <select class="form-select" id="taskPriority" name="priority">
                                                <option value="low" ${task.priority === 'low' ? 'selected' : ''}>低优先级</option>
                                                <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>中优先级</option>
                                                <option value="high" ${task.priority === 'high' ? 'selected' : ''}>高优先级</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group mb-3">
                                            <label class="form-label">计划日期</label>
                                            <input type="date" class="form-control" id="taskDate" name="date" value="${task.date}" required>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group mb-3">
                                            <label class="form-label">计划时间</label>
                                            <input type="time" class="form-control" id="taskTime" name="dueTime" value="${task.dueTime || '09:00'}" required>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="form-group mb-3">
                                    <label class="form-label">负责人</label>
                                    <input type="text" class="form-control" id="taskAssignee" name="assignee" value="${task.assignee || ''}" placeholder="请输入负责人姓名">
                                </div>
                                
                                <div class="form-group mb-3">
                                    <label class="form-label">任务标题</label>
                                    <input type="text" class="form-control" id="taskTitle" name="title" value="${task.title || task.type || ''}" placeholder="请输入任务标题" required>
                                </div>
                                
                                <div class="form-group mb-3">
                                    <label class="form-label">任务描述</label>
                                    <textarea class="form-control" id="taskDescription" name="description" rows="4" placeholder="请详细描述任务内容和要求">${task.taskDetails?.description || '请联系客户进行随访'}</textarea>
                                </div>
                                
                                <div class="form-group mb-3">
                                    <label class="form-label">备注</label>
                                    <textarea class="form-control" id="taskNotes" name="notes" rows="2" placeholder="其他备注信息">${task.taskDetails?.notes || ''}</textarea>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-danger me-2" onclick="cancelTask('${task.id}')">
                                <i class="fas fa-trash me-1"></i>删除任务
                            </button>
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                <i class="fas fa-times me-1"></i>关闭
                            </button>
                            <button type="button" class="btn btn-primary" onclick="saveTaskDetails('${task.id}')">
                                <i class="fas fa-save me-1"></i>保存修改
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // 移除已存在的模态框
        const existingModal = document.getElementById('taskDetailsModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // 添加新模态框到页面
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('taskDetailsModal'));
        modal.show();
    }
    
            // 保存任务详情修改
        window.saveTaskDetails = function(taskId) {
            const task = sampleData.tasks.find(t => t.id === taskId);
            if (!task) {
                showMessage('任务不存在', 'error');
                return;
            }
            
            const form = document.getElementById('taskDetailsForm');
            const formData = new FormData(form);
            
            // 更新任务数据
            task.type = formData.get('type');
            task.title = formData.get('title');
            task.date = formData.get('date');
            task.dueTime = formData.get('dueTime');
            task.priority = formData.get('priority');
            task.assignee = formData.get('assignee');
            
            // 更新任务详情
            if (!task.taskDetails) {
                task.taskDetails = {};
            }
            task.taskDetails.description = formData.get('description');
            task.taskDetails.notes = formData.get('notes');
            task.taskDetails.lastModified = new Date().toLocaleString();
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('taskDetailsModal'));
            modal.hide();
            
            // 刷新任务显示
            renderPendingTasks();
            renderIntegratedTasksAndRecords();
            
            showMessage('任务详情已保存', 'success');
        }
    
    // 从模态框执行任务
    window.executeTaskFromModal = function(taskId) {
        const modal = bootstrap.Modal.getInstance(document.getElementById('taskDetailsModal'));
        modal.hide();
        executeTask(taskId);
    }
    
    // 延期任务
    window.postponeTask = function(taskId) {
        const task = sampleData.tasks.find(t => t.id === taskId);
        if (!task) {
            showMessage('任务不存在', 'error');
            return;
        }
        
        // 简单延期1天
        const currentDate = new Date(task.date);
        currentDate.setDate(currentDate.getDate() + 1);
        task.date = currentDate.toISOString().split('T')[0];
        
        showMessage('任务已延期1天', 'info');
        
        // 更新模态框显示
        showTaskDetailsModal(task);
    }
    
    // 取消任务
    window.cancelTask = function(taskId) {
        if (!confirm('确定要取消这个任务吗？')) {
            return;
        }
        
        const task = sampleData.tasks.find(t => t.id === taskId);
        if (!task) {
            showMessage('任务不存在', 'error');
            return;
        }
        
        task.status = 'cancelled';
        task.cancelledTime = new Date().toLocaleString();
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('taskDetailsModal'));
        modal.hide();
        
        renderPendingTasks();
        renderIntegratedTasksAndRecords();
        
        showMessage('任务已取消', 'warning');
    }
    
    // 导出新增的录音功能函数到全局
    window.playRecording = playRecording;
    window.downloadRecording = downloadRecording;
    window.viewTranscription = viewTranscription;
    window.exportRecording = exportRecording;
    window.toggleSpeakerColors = toggleSpeakerColors;
    window.highlightKeywords = highlightKeywords;
    window.addSpeakerLabel = addSpeakerLabel;
    window.addTimestamp = addTimestamp;
    window.addPunctuation = addPunctuation;
    window.saveTranscription = saveTranscription;
    window.resetTranscription = resetTranscription;
    window.exportTranscription = exportTranscription;
// 问卷数据查询和展示功能
$(document).ready(function() {
    // 初始化，添加问卷标签
    initSurveyTab();

    // 绑定问卷标签点击事件
    $(document).on('click', '.medical-tab-link[data-type="survey"]', function(e) {
        e.preventDefault();
        
        // 激活标签
        $('.medical-tab-link').removeClass('active');
        $(this).addClass('active');
        
        // 显示内容区域
        $('.medical-tab-content').addClass('d-none');
        $('#' + $(this).data('target')).removeClass('d-none');
        
        // 加载问卷数据
        loadSurveyData();
    });
    
    // 监听所有其他标签的点击事件，确保问卷标签能正确失活
    $(document).on('click', '.medical-tab-link:not([data-type="survey"])', function(e) {
        // 确保问卷标签不再处于激活状态
        $('.medical-tab-link[data-type="survey"]').removeClass('active');
    });
});

// 初始化问卷标签
function initSurveyTab() {
    console.log('初始化问卷标签');
    
    // 创建问卷标签，插入到体检记录后面
    const surveyTab = `
        <a href="#" class="medical-tab-link" data-target="survey-content" data-type="survey">
            问卷
        </a>
    `;
    
    // 将标签添加到标签栏
    $('.medical-tab-link[data-type="follow-up"]').before(surveyTab);
    
    // 创建问卷内容区域
    const surveyContent = `
        <div id="survey-content" class="medical-tab-content d-none">
            <div class="survey-container" id="survey-tab">
                <div class="d-flex justify-content-end mb-2">
                    <button id="refresh-survey" class="btn btn-sm btn-outline-secondary">
                        <i class="fas fa-sync-alt"></i> 刷新问卷数据
                    </button>
                </div>
                <div id="survey-loading" class="text-center py-3">
                    <div class="spinner-border text-primary" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                    <p class="mt-2">加载中...</p>
                </div>
                <div id="survey-data" class="d-none">
                    <!-- 问卷数据将在这里显示 -->
                </div>
                <div id="survey-empty" class="d-none bg-light-blue p-3">
                    该用户尚未填写问卷
                </div>
            </div>
        </div>
    `;
    
    // 将内容区域添加到内容容器
    $('#follow-up-content').after(surveyContent);
    
    // 添加问卷相关样式
    if (!document.getElementById('survey-styles')) {
        const styleElement = document.createElement('style');
        styleElement.id = 'survey-styles';
        styleElement.textContent = `
            .bg-light-blue {
                background-color: #d9edf7;
                border-radius: 0.25rem;
            }
            #survey-tab .card-header {
                font-weight: 600;
            }
            #survey-tab .text-muted {
                color: #6c757d !important;
            }
            #survey-tab .badge {
                font-size: 0.875rem;
                padding: 0.35em 0.65em;
            }
            #survey-tab .text-pre-wrap {
                white-space: pre-wrap;
                word-break: break-word;
            }
            #survey-tab .fw-medium {
                font-weight: 500;
            }
            #survey-tab .survey-form {
                max-width: 800px;
                margin: 0 auto;
            }
            #survey-tab .survey-question {
                border-bottom: 1px solid #e9ecef;
                padding-bottom: 1.5rem;
            }
            #survey-tab .survey-question:last-child {
                border-bottom: none;
            }
            #survey-tab .form-check {
                margin-bottom: 0.5rem;
            }
            #survey-tab .form-option {
                margin-right: 0.5rem;
                margin-bottom: 0.5rem;
            }
            #survey-tab .btn-check:checked + .btn-outline-secondary {
                background-color: rgba(108, 117, 125, 0.2);
                color: #212529;
            }
            #survey-tab .btn-check:checked + .btn-outline-success {
                background-color: rgba(25, 135, 84, 0.2);
                color: #198754;
            }
            #survey-tab .btn-check:checked + .btn-outline-warning {
                background-color: rgba(255, 193, 7, 0.2);
                color: #212529;
            }
            #survey-tab .btn-check:checked + .btn-outline-danger {
                background-color: rgba(220, 53, 69, 0.2);
                color: #dc3545;
            }
            #survey-tab .form-control:disabled {
                background-color: #f8f9fa;
                opacity: 1;
            }
            #survey-tab textarea:disabled {
                resize: none;
            }
            #survey-tab .empty-input {
                color: #6c757d;
                font-style: italic;
            }
            #survey-tab .empty-input::placeholder {
                color: #adb5bd;
                font-style: italic;
            }
        `;
        document.head.appendChild(styleElement);
    }
    
    // 添加刷新按钮的点击事件
    $('#refresh-survey').on('click', function() {
        loadSurveyData();
    });
}

// 加载问卷数据
function loadSurveyData() {
    // 显示加载中
    $('#survey-loading').removeClass('d-none');
    $('#survey-data').addClass('d-none');
    $('#survey-empty').addClass('d-none');
    
    // 获取当前页面的用户ID
    const urlParams = new URLSearchParams(window.location.search);
    let customerId = urlParams.get('customerID');
    
    // 如果URL中没有customerID，尝试从隐藏字段获取
    if (!customerId && document.getElementById('customer-id-hidden')) {
        customerId = document.getElementById('customer-id-hidden').value;
        console.log('从隐藏字段获取的customerID:', customerId);
    }
    
    // 如果仍然没有找到，尝试从页面上的客户ID元素获取
    if (!customerId) {
        // 尝试从页面中找到客户ID
        const customerIdElement = document.getElementById('customer-id');
        if (customerIdElement) {
            // 获取页面上显示的客户ID (如身份证号)
            customerId = customerIdElement.textContent.trim();
            console.log('从页面customer-id元素获取的值:', customerId);
            
            // 如果获取到的是身份证号码，尝试通过API获取对应的主键ID
            if (customerId && customerId !== '-') {
                // 首先尝试直接使用身份证号作为ID查询问卷
                console.log('尝试使用身份证号码作为customerID:', customerId);
            }
        }
    }
    
    if (!customerId) {
        console.error('无法获取customerID，请确保URL中包含customerID参数、页面中有customer-id-hidden隐藏字段或customer-id元素');
        
        // 更新错误消息
        $('#survey-empty').html(`该用户尚未填写问卷`);
        
        showEmptyState();
        return;
    }
    
    console.log('正在加载问卷数据，客户ID:', customerId);
    
    // 调用后端接口获取问卷数据，直接使用客户ID
    fetch(`/survey-response/${customerId}`)
        .then(response => {
            console.log('问卷数据API响应状态:', response.status);
            
            if (!response.ok) {
                return response.json()
                    .then(errorData => {
                        console.error('API错误详情:', errorData);
                        throw new Error(errorData.message || `获取问卷数据失败，状态码: ${response.status}`);
                    })
                    .catch(e => {
                        // 如果解析JSON失败，返回原始错误
                        if (e.name === 'SyntaxError') {
                            throw new Error(`获取问卷数据失败，状态码: ${response.status}`);
                        }
                        throw e;
                    });
            }
            return response.json();
        })
        .then(data => {
            console.log('获取到的问卷数据:', data);
            
            // 隐藏加载中
            $('#survey-loading').addClass('d-none');
            
            // 显示问卷数据
            $('#survey-data').removeClass('d-none');
            renderSurveyData(data);
        })
        .catch(error => {
            console.error('获取问卷数据错误:', error);
            
            // 更新错误提示信息，显示简单的提示
            $('#survey-empty').html(`该用户尚未填写问卷`);
            
            showEmptyState();
        });
}

// 显示空状态
function showEmptyState() {
    // 隐藏加载中
    $('#survey-loading').addClass('d-none');
    
    // 显示空提示
    $('#survey-empty').removeClass('d-none');
}

// 渲染问卷数据
function renderSurveyData(data) {
    if (!data) {
        console.error('渲染失败：问卷数据为空');
        showEmptyState();
        return;
    }
    
    if (!data.questions || !data.answers) {
        console.error('渲染失败：问卷数据格式不正确，缺少questions或answers');
        showEmptyState();
        return;
    }
    
    if (!data.userInfo) {
        console.warn('警告：缺少userInfo数据，将使用默认值');
        data.userInfo = { name: '未知', phone: '未知' };
    }
    
    const { questions, answers, userInfo } = data;
    
    // 创建问卷内容HTML
    let surveyHtml = `
        <div class="card mb-4">
            <div class="card-header bg-light">
                <h5 class="mb-0">问卷基本信息</h5>
            </div>
            <div class="card-body">
                <div class="row">
                    <div class="col-md-6">
                        <p><strong>提交人：</strong>${userInfo.name || '未知'}</p>
                    </div>
                    <div class="col-md-6">
                        <p><strong>联系电话：</strong>${userInfo.phone || '未知'}</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 检查并渲染各部分
    try {
        // 计算Kupperman总分，如果有这部分数据
        if (questions.kuppermanScore && questions.kuppermanScore.length > 0) {
            let totalScore = 0;
            const weightMap = {
                'hot_flash_sweating': 4, // 潮热出汗权重4
                'sensory_disturbance': 2, // 感觉异常权重2
                'insomnia': 2, // 失眠权重2
                'irritability': 2, // 易怒权重2
                'depression_suspicion': 1, // 抑郁权重1
                'vertigo': 1, // 头晕权重1
                'fatigue': 1, // 疲劳权重1
                'bone_joint_pain': 1, // 关节疼痛权重1
                'headache': 1, // 头痛权重1
                'palpitation': 1, // 心悸权重1
                'skin_tingling': 1, // 皮肤刺痛权重1
            };
            
            questions.kuppermanScore.forEach(q => {
                const score = parseInt(answers[q.id]) || 0;
                const weight = weightMap[q.id] || 1;
                totalScore += score * weight;
            });
            
            // 添加Kupperman总分信息（简化版）
            let severityText = '无';
            
            if (totalScore >= 15 && totalScore <= 20) {
                severityText = '轻度';
            } else if (totalScore >= 21 && totalScore <= 35) {
                severityText = '中度';
            } else if (totalScore > 35) {
                severityText = '重度';
            }
            
            // 添加到问卷基本信息后面
            surveyHtml += `
                <div class="card mb-4">
                    <div class="card-header bg-light">
                        <h5 class="mb-0">Kupperman评分结果</h5>
                    </div>
                    <div class="card-body">
                        <form class="survey-form">
                            <div class="row align-items-center">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-bold">总分</label>
                                    <input type="text" class="form-control form-control-lg" value="${totalScore} 分" disabled>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-bold">评估结果</label>
                                    <input type="text" class="form-control form-control-lg" value="${severityText}更年期症状" disabled>
                                </div>
                                <div class="col-12">
                                    <div class="alert alert-info mb-0">
                                        <small>
                                            <strong>评分标准：</strong>
                                            0-14分：无症状， 
                                            15-20分：轻度， 
                                            21-35分：中度， 
                                            >35分：重度
                                        </small>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            `;
        }
        
        // 渲染所有问卷部分
        const sections = [
            { id: 'basicInfo', title: '基本信息' },
            { id: 'menstrualInfo', title: '月经情况' },
            { id: 'kuppermanScore', title: 'Kupperman评分' },
            { id: 'diseaseInfo', title: '疾病情况' },
            { id: 'otherInfo', title: '其他信息' },
            { id: 'lifestyleInfo', title: '生活方式' },
            { id: 'medicationInfo', title: '用药情况' }
        ];
        
        // 循环渲染各部分
        sections.forEach(section => {
            if (questions[section.id] && questions[section.id].length > 0) {
                surveyHtml += renderQuestionSection(section.title, questions[section.id], answers);
            }
        });
        
        // 如果没有任何问卷部分被渲染，显示提示
        if (!Object.keys(questions).some(key => questions[key] && questions[key].length > 0)) {
            surveyHtml += `
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    此问卷没有任何问题数据。
                </div>
            `;
        }
    } catch (error) {
        console.error('渲染问卷部分时出错:', error);
        surveyHtml += `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                渲染问卷数据时发生错误：${error.message}
            </div>
        `;
    }
    
    // 将HTML插入到页面
    $('#survey-data').html(surveyHtml);
}

// 渲染问卷部分
function renderQuestionSection(sectionTitle, questions, answers) {
    if (!questions || !questions.length) {
        console.debug(`跳过空问卷部分: ${sectionTitle}`);
        return '';
    }
    
    if (!answers) {
        console.warn(`警告：回答数据为空，部分 ${sectionTitle} 可能显示不正确`);
        answers = {}; // 提供一个空对象以避免错误
    }
    
    let sectionHtml = `
        <div class="card mb-4">
            <div class="card-header bg-light">
                <h5 class="mb-0">${sectionTitle}</h5>
            </div>
            <div class="card-body">
                <form class="survey-form">
    `;
    
    // 生成每个问题和答案
    questions.forEach((question, index) => {
        try {
            if (!question || !question.id) {
                console.warn('跳过无效问题:', question);
                return;
            }
            
            const { id, title, type, options } = question;
            const answer = answers[id];
            const questionNumber = String(index + 1).padStart(2, '0');
            
            // 创建问题标题
            sectionHtml += `
                <div class="mb-4 survey-question">
                    <label class="form-label fw-bold">
                        <span class="text-primary">${questionNumber}</span> ${title || id}
                    </label>
            `;
            
            // 根据问题类型生成不同的表单控件
            if (type === 'boolean') {
                // 布尔值展示为单选按钮
                const hasAnswer = answer !== undefined && answer !== null;
                sectionHtml += `
                    <div class="mt-2">
                        <div class="form-check form-check-inline">
                            <input class="form-check-input" type="radio" name="${id}" id="${id}_yes" value="1" ${answer == 1 ? 'checked' : ''} disabled>
                            <label class="form-check-label" for="${id}_yes">是</label>
                        </div>
                        <div class="form-check form-check-inline">
                            <input class="form-check-input" type="radio" name="${id}" id="${id}_no" value="0" ${answer == 0 ? 'checked' : ''} disabled>
                            <label class="form-check-label" for="${id}_no">否</label>
                        </div>
                        ${!hasAnswer ? '<span class="text-muted ms-3">(未选择)</span>' : ''}
                    </div>
                `;
            } else if (type === 'radio' || type === 'select') {
                // 单选题
                const hasAnswer = answer !== undefined && answer !== null;
                sectionHtml += `<div class="mt-2">`;
                
                if (options && Array.isArray(options)) {
                    options.forEach(option => {
                        const isChecked = option.value == answer;
                        sectionHtml += `
                            <div class="form-check">
                                <input class="form-check-input" type="radio" name="${id}" id="${id}_${option.value}" 
                                    value="${option.value}" ${isChecked ? 'checked' : ''} disabled>
                                <label class="form-check-label" for="${id}_${option.value}">
                                    ${option.label}
                                </label>
                            </div>
                        `;
                    });
                    
                    if (!hasAnswer) {
                        sectionHtml += `<span class="text-muted">(未选择)</span>`;
                    }
                } else if (answer !== undefined) {
                    // 如果没有提供选项但有答案
                    sectionHtml += `
                        <div class="form-check">
                            <input class="form-check-input" type="radio" checked disabled>
                            <label class="form-check-label">${answer}</label>
                        </div>
                    `;
                } else {
                    sectionHtml += `<span class="text-muted">(未选择)</span>`;
                }
                
                sectionHtml += `</div>`;
            } else if (type === 'checkbox' && Array.isArray(answer)) {
                // 多选题
                const hasAnswer = answer && answer.length > 0;
                sectionHtml += `<div class="mt-2">`;
                
                if (options && Array.isArray(options)) {
                    options.forEach(option => {
                        const isChecked = answer && answer.includes(option.value);
                        sectionHtml += `
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" name="${id}" id="${id}_${option.value}" 
                                    value="${option.value}" ${isChecked ? 'checked' : ''} disabled>
                                <label class="form-check-label" for="${id}_${option.value}">
                                    ${option.label}
                                </label>
                            </div>
                        `;
                    });
                    
                    if (!hasAnswer) {
                        sectionHtml += `<span class="text-muted">(未选择)</span>`;
                    }
                } else if (hasAnswer) {
                    // 如果没有提供选项但有答案
                    answer.forEach((val, i) => {
                        sectionHtml += `
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" checked disabled>
                                <label class="form-check-label">${val}</label>
                            </div>
                        `;
                    });
                } else {
                    sectionHtml += `<span class="text-muted">(未选择)</span>`;
                }
                
                sectionHtml += `</div>`;
            } else if (type === 'date') {
                // 日期输入框
                let dateValue = '';
                if (answer) {
                    try {
                        const date = new Date(answer);
                        if (!isNaN(date.getTime())) {
                            dateValue = date.toISOString().split('T')[0];
                        } else {
                            dateValue = answer;
                        }
                    } catch (e) {
                        dateValue = answer;
                    }
                }
                
                sectionHtml += `
                    <div class="mt-2">
                        <input type="date" class="form-control ${!dateValue ? 'empty-input' : ''}" 
                            value="${dateValue}" ${!dateValue ? 'placeholder="未填写"' : ''} disabled>
                    </div>
                `;
            } else if (type === 'score') {
                // 评分展示为单选按钮组
                const scoreValue = parseInt(answer) || 0;
                const hasAnswer = answer !== undefined && answer !== null;
                
                sectionHtml += `
                    <div class="mt-2 d-flex flex-wrap gap-3">
                `;
                
                // 根据评分题类型添加不同的选项标签
                const scoreLabels = [];
                if (id === 'hot_flash_sweating') {
                    scoreLabels.push({value: 0, text: '无'});
                    scoreLabels.push({value: 1, text: '<3次/日'});
                    scoreLabels.push({value: 2, text: '3-9次/日'});
                    scoreLabels.push({value: 3, text: '>10次/日'});
                } else {
                    scoreLabels.push({value: 0, text: '无症状'});
                    scoreLabels.push({value: 1, text: '轻度'});
                    scoreLabels.push({value: 2, text: '中度'});
                    scoreLabels.push({value: 3, text: '重度'});
                }
                
                scoreLabels.forEach(label => {
                    const isChecked = scoreValue === label.value;
                    let optionClass = '';
                    
                    if (isChecked) {
                        if (label.value === 0) optionClass = 'btn-outline-secondary';
                        else if (label.value === 1) optionClass = 'btn-outline-success';
                        else if (label.value === 2) optionClass = 'btn-outline-warning';
                        else if (label.value >= 3) optionClass = 'btn-outline-danger';
                    } else {
                        optionClass = 'btn-outline-light text-dark';
                    }
                    
                    sectionHtml += `
                        <div class="form-check form-option">
                            <input type="radio" class="btn-check" name="${id}" id="${id}_${label.value}" 
                                ${isChecked ? 'checked' : ''} disabled autocomplete="off">
                            <label class="btn ${optionClass}" for="${id}_${label.value}">
                                ${label.text}
                            </label>
                        </div>
                    `;
                });
                
                if (!hasAnswer) {
                    sectionHtml += `<span class="text-muted align-self-center ms-2">(未选择)</span>`;
                }
                
                sectionHtml += `</div>`;
            } else if (type === 'number') {
                // 数字输入框
                let displayValue = answer || '';
                let placeholder = '';
                
                // 根据ID添加适当的单位
                if (id.includes('height')) placeholder = '身高(cm)';
                else if (id.includes('weight')) placeholder = '体重(kg)';
                else if (id.includes('waist')) placeholder = '腰围(cm)';
                
                sectionHtml += `
                    <div class="mt-2">
                        <input type="number" class="form-control ${!displayValue ? 'empty-input' : ''}" 
                            value="${displayValue}" placeholder="${displayValue ? placeholder : '未填写'}" disabled>
                    </div>
                `;
            } else if (type === 'textarea' || type === 'long_text') {
                // 文本域
                const hasAnswer = answer && answer.trim() !== '';
                sectionHtml += `
                    <div class="mt-2">
                        <textarea class="form-control ${!hasAnswer ? 'empty-input' : ''}" 
                            rows="3" placeholder="${!hasAnswer ? '未填写' : ''}" disabled>${answer || ''}</textarea>
                    </div>
                `;
            } else if (type === 'text') {
                // 单行文本输入框
                const hasAnswer = answer && answer.trim() !== '';
                sectionHtml += `
                    <div class="mt-2">
                        <input type="text" class="form-control ${!hasAnswer ? 'empty-input' : ''}" 
                            value="${answer || ''}" placeholder="${!hasAnswer ? '未填写' : ''}" disabled>
                    </div>
                `;
            } else {
                // 其他类型
                sectionHtml += `
                    <div class="mt-2">
                        <p class="form-control-plaintext">${answer || '<span class="text-muted">未填写</span>'}</p>
                    </div>
                `;
            }
            
            sectionHtml += `</div>`;
        } catch (error) {
            console.error('处理问题时出错:', error, question);
            sectionHtml += `
                <div class="alert alert-danger">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    显示问题时发生错误: ${error.message}
                </div>
            `;
        }
    });
    
    sectionHtml += `
                </form>
            </div>
        </div>
    `;
    
    return sectionHtml;
} 
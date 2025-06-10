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
                <div id="survey-empty" class="alert alert-info d-none">
                    <i class="fas fa-info-circle me-2"></i>
                    该用户未填写问卷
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
            #survey-tab .question-answer-pair {
                border-bottom: 1px dashed #e0e0e0;
                padding-bottom: 0.5rem;
            }
            #survey-tab .form-control-plaintext {
                font-weight: 500;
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
            #survey-tab .list-group-item .badge {
                font-size: 0.75rem;
            }
            .score-badge {
                transition: background-color 0.2s ease;
                cursor: default;
            }
            .score-badge.bg-secondary.bg-opacity-10:hover {
                background-color: rgba(108, 117, 125, 0.25) !important;
            }
            .score-badge.bg-success.bg-opacity-25:hover {
                background-color: rgba(25, 135, 84, 0.35) !important;
            }
            .score-badge.bg-warning.bg-opacity-25:hover {
                background-color: rgba(255, 193, 7, 0.4) !important;
            }
            .score-badge.bg-danger.bg-opacity-25:hover {
                background-color: rgba(220, 53, 69, 0.35) !important;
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
        $('#survey-empty').html(`
            <div class="alert alert-warning">
                <i class="fas fa-exclamation-triangle me-2"></i>
                未能获取客户ID，无法加载问卷数据。请联系管理员或刷新页面重试。
            </div>
        `);
        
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
            
            // 更新错误提示信息，显示更友好的提示
            $('#survey-empty').html(`
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    ${error.message || '获取问卷数据失败'}
                    <div class="mt-2 text-muted small">您可以刷新页面重试，或联系管理员。</div>
                </div>
            `);
            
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
        <div class="row mb-3">
            <div class="col-12">
                <h4>问卷提交人: ${userInfo.name || '未知'}</h4>
                <p class="text-muted">联系电话: ${userInfo.phone || '未知'}</p>
            </div>
        </div>
    `;
    
    // 检查并渲染各部分
    try {
        // 渲染所有问卷部分
        const sections = [
            { id: 'basicInfo', title: '基本信息' },
            { id: 'menstrualInfo', title: '月经情况' },
            { id: 'kuppermanScore', title: 'Kupperman评分' },
            { id: 'diseaseInfo', title: '疾病情况' },
            { id: 'otherInfo', title: '其他信息' },
            // 添加其他可能存在的部分
            { id: 'lifestyleInfo', title: '生活方式' },
            { id: 'medicationInfo', title: '用药情况' }
        ];
        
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
            
            // 添加总分信息卡
            let severityClass = 'success';
            let severityText = '无';
            let textClass = 'text-secondary';
            
            if (totalScore >= 15 && totalScore <= 20) {
                severityClass = 'info';
                severityText = '轻度';
                textClass = 'text-success';
            } else if (totalScore >= 21 && totalScore <= 35) {
                severityClass = 'warning';
                severityText = '中度';
                textClass = 'text-warning';
            } else if (totalScore > 35) {
                severityClass = 'danger';
                severityText = '重度';
                textClass = 'text-danger';
            }
            
            surveyHtml += `
                <div class="card mb-4">
                    <div class="card-header">
                        <h5 class="mb-0">Kupperman总评分</h5>
                    </div>
                    <div class="card-body">
                        <div class="row align-items-center">
                            <div class="col-md-6">
                                <h2 class="${textClass}">${totalScore} 分</h2>
                                <p class="lead">评估结果: ${severityText}更年期症状</p>
                            </div>
                            <div class="col-md-6">
                                <ul class="list-group">
                                    <li class="list-group-item d-flex justify-content-between align-items-center">
                                        无症状
                                        <span class="badge bg-secondary bg-opacity-10 text-secondary rounded-pill score-badge">0-14分</span>
                                    </li>
                                    <li class="list-group-item d-flex justify-content-between align-items-center">
                                        轻度
                                        <span class="badge bg-success bg-opacity-25 text-success rounded-pill score-badge">15-20分</span>
                                    </li>
                                    <li class="list-group-item d-flex justify-content-between align-items-center">
                                        中度
                                        <span class="badge bg-warning bg-opacity-25 text-dark rounded-pill score-badge">21-35分</span>
                                    </li>
                                    <li class="list-group-item d-flex justify-content-between align-items-center">
                                        重度
                                        <span class="badge bg-danger bg-opacity-25 text-danger rounded-pill score-badge">>35分</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
        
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
                <div class="row">
    `;
    
    // 生成每个问题和答案
    questions.forEach(question => {
        try {
            if (!question || !question.id) {
                console.warn('跳过无效问题:', question);
                return;
            }
            
            const { id, title, type } = question;
            const answer = answers[id];
            
            // 格式化答案显示
            let displayValue = '';
            let displayClass = '';
            
            if (answer === undefined || answer === null) {
                displayValue = '<span class="text-muted">未填写</span>';
            } else if (type === 'boolean') {
                // 布尔值显示为是/否，使用普通黑色文本
                displayValue = answer ? '是' : '否';
            } else if (type === 'date' && answer) {
                // 日期格式化
                try {
                    const date = new Date(answer);
                    if (!isNaN(date.getTime())) {
                        // 有效日期，格式化为 YYYY-MM-DD
                        displayValue = date.toISOString().split('T')[0];
                    } else {
                        displayValue = answer; // 保留原始值
                    }
                } catch (e) {
                    displayValue = answer; // 解析出错时保留原始值
                }
            } else if (type === 'score') {
                // 评分类型展示
                const scoreValue = parseInt(answer) || 0;
                let badgeClass = 'bg-secondary bg-opacity-10 text-secondary score-badge';
                
                if (scoreValue === 1) {
                    badgeClass = 'bg-success bg-opacity-25 text-success score-badge';
                } else if (scoreValue === 2) {
                    badgeClass = 'bg-warning bg-opacity-25 text-dark score-badge';
                } else if (scoreValue >= 3) {
                    badgeClass = 'bg-danger bg-opacity-25 text-danger score-badge';
                }
                
                displayValue = `<span class="badge ${badgeClass}">${scoreValue}</span>`;
                if (scoreValue === 0) displayValue += ' <small class="text-muted">无症状</small>';
                if (scoreValue === 1) displayValue += ' <small class="text-muted">轻度</small>';
                if (scoreValue === 2) displayValue += ' <small class="text-muted">中度</small>';
                if (scoreValue === 3) displayValue += ' <small class="text-muted">重度</small>';
            } else if (type === 'number') {
                // 数字类型可能需要单位
                displayValue = answer;
                
                // 根据ID添加适当的单位
                if (id.includes('height')) displayValue += ' cm';
                else if (id.includes('weight')) displayValue += ' kg';
                else if (id.includes('waist')) displayValue += ' cm';
            } else {
                // 其他类型直接显示
                displayValue = String(answer);
            }
            
            // 根据部分问题特殊处理列宽
            let colClass = 'col-md-6'; // 默认两列
            if (type === 'long_text' || id.includes('_description')) {
                colClass = 'col-md-12'; // 长文本占据整行
            }
            
            sectionHtml += `
                <div class="${colClass} mb-3">
                    <div class="question-answer-pair">
                        <label class="form-label">${title || id}</label>
                        <div class="form-control-plaintext">${displayValue}</div>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('处理问题时出错:', error, question);
            sectionHtml += `
                <div class="col-md-6 mb-3">
                    <div class="question-answer-pair text-danger">
                        <label class="form-label">错误</label>
                        <div class="form-control-plaintext">显示问题时发生错误</div>
                    </div>
                </div>
            `;
        }
    });
    
    sectionHtml += `
                </div>
            </div>
        </div>
    `;
    
    return sectionHtml;
} 
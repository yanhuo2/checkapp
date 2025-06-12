// 问卷数据查询和展示功能
$(document).ready(function() {
    // 初始化问卷内容区域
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
    
    // 创建问卷内容区域（不再创建多余的问卷标签）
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
                padding-bottom: 0.4rem;
                margin-bottom: 0.4rem;
            }
            #survey-tab .survey-question:last-child {
                border-bottom: none;
                padding-bottom: 0;
                margin-bottom: 0;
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
            #survey-tab .toggle-survey-content {
                transition: all 0.3s ease;
            }
            #survey-tab .survey-content-wrapper {
                transition: all 0.5s ease;
            }
            #survey-tab .card-header .d-flex.align-items-center {
                gap: 10px;
            }
            #survey-tab .fw-medium {
                font-weight: 500;
                color: #4a5568;
            }
            #survey-tab .card-header h5 {
                color: #2d3748;
                font-size: 1.1rem;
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
    
    // 如果仍然没有找到，尝试从全局变量获取
    if (!customerId && window.currentCustomerId) {
        customerId = window.currentCustomerId;
        console.log('从全局变量获取的customerID:', customerId);
    }
    
    // 不再使用身份证号作为查询参数
    // 移除从customer-id元素获取身份证号的逻辑
    
    if (!customerId) {
        console.error('无法获取customerID，请确保URL中包含customerID参数或页面中有customer-id-hidden隐藏字段');
        
        // 更新错误消息
        $('#survey-empty').html(`无法获取客户ID，请刷新页面重试`);
        
        showEmptyState();
        return;
    }
    
    console.log('正在加载问卷数据，客户ID:', customerId);
    
    // 调用后端接口获取问卷数据，使用客户ID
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
            
            // 添加调试日志，特别关注月经状况相关字段
            if (data.answers) {
                console.log('月经状况(is_menopause)值:', data.answers.is_menopause, 
                          '类型:', typeof data.answers.is_menopause);
                console.log('最后一次月经日期:', data.answers.last_period_date);
            }
            
            // 查看问卷模板中月经状况的选项定义
            if (data.questions && data.questions.menstrualInfo) {
                const menstrualQuestion = data.questions.menstrualInfo.find(q => q.id === 'is_menopause');
                if (menstrualQuestion) {
                    console.log('月经状况问题定义:', menstrualQuestion);
                    console.log('月经状况选项:', menstrualQuestion.options);
                }
            }
            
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
    
    // 创建问卷内容HTML，将基本信息和用户信息全部放到顶部区域
    let surveyHtml = `
        <div class="card mb-4">
            <div class="card-header bg-light d-flex justify-content-between align-items-center">
                <h5 class="mb-0">围绝经期健康管理：症状评估与干预需求调查</h5>
                <div class="d-flex align-items-center">
                    <div class="me-3">
                        <span>提交人：${userInfo.name || '未知'}</span>
                        <span class="ms-3">提交日期：${formatDate(answers.created_at) || '未知'}</span>
                    </div>
                    <button class="btn btn-sm btn-outline-secondary toggle-survey-content" type="button">
                        <i class="fas fa-chevron-up"></i>
                    </button>
                </div>
            </div>
            <div class="card-body">
                <div class="basic-info-container">
    `;
    
    // 将基础信息问题直接放在顶部卡片中
    if (questions.basicInfo && questions.basicInfo.length > 0) {
        // 准备所有问题，将联系电话作为第一个问题
        const allQuestions = [
            {
                id: 'contact_phone',
                title: '联系电话',
                type: 'text',
                answer: userInfo.phone || '',
                questionNumber: '01'  // 从01开始编号
            }
        ];
        
        // 添加其他基础信息问题
        questions.basicInfo.forEach((question, index) => {
            if (!question || !question.id) {
                console.warn('跳过无效问题:', question);
                return;
            }
            
            allQuestions.push({
                ...question,
                answer: answers[question.id],
                questionNumber: String(index + 2).padStart(2, '0')  // 从02开始编号
            });
        });
        
        // 两两一组渲染问题
        for (let i = 0; i < allQuestions.length; i += 2) {
            surveyHtml += '<div class="basic-info-row d-flex w-100">';
            
            // 渲染第一个问题
            const q1 = allQuestions[i];
            surveyHtml += `
                <div class="basic-info-item mb-3 pe-2" style="width: 50%">
                    <div class="basic-info-title text-primary">${q1.questionNumber} ${q1.title || q1.id}</div>
                    <div class="basic-info-value">
            `;
            
            // 根据问题类型渲染第一个问题的内容
            surveyHtml += renderQuestionInput(q1);
            
            surveyHtml += `
                    </div>
                </div>
            `;
            
            // 如果有第二个问题，渲染它
            if (i + 1 < allQuestions.length) {
                const q2 = allQuestions[i + 1];
                surveyHtml += `
                    <div class="basic-info-item mb-3 ps-2" style="width: 50%">
                        <div class="basic-info-title text-primary">${q2.questionNumber} ${q2.title || q2.id}</div>
                        <div class="basic-info-value">
                `;
                
                // 根据问题类型渲染第二个问题的内容
                surveyHtml += renderQuestionInput(q2);
                
                surveyHtml += `
                        </div>
                    </div>
                `;
            } else {
                // 如果没有第二个问题，添加一个空的占位符，保持布局一致
                surveyHtml += `<div class="basic-info-item mb-3 ps-2" style="width: 50%"></div>`;
            }
            
            surveyHtml += '</div>';
        }
    }
    
    // 结束卡片内容
    surveyHtml += `
            </div>
        </div>
        <div class="survey-content-wrapper">
    `;
    
    // 检查并渲染其他部分（除了基础信息外的所有部分）
    try {
        // 定义需要渲染的部分（不包括基础信息）
        const sections = [
            { id: 'menstrualInfo', title: '月经状况调查表' },
            { id: 'kuppermanScore', title: '改良Kupperman评分表' },
            { id: 'uterusInfo', title: '子宫状况' },
            { id: 'ovaryInfo', title: '卵巢状况' },
            { id: 'breastInfo', title: '乳腺状况' },
            { id: 'otherDisease', title: '其他疾病史' },
            { id: 'urogenitalSymptoms', title: '泌尿生殖症状' }
        ];
        
        // 循环渲染各部分
        sections.forEach(section => {
            if (questions[section.id] && questions[section.id].length > 0) {
                surveyHtml += renderQuestionSection(section.title, questions[section.id], answers);
            }
        });
        
        // 如果没有任何问卷部分被渲染，显示提示
        if (!sections.some(section => questions[section.id] && questions[section.id].length > 0)) {
            surveyHtml += `
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    此问卷没有基础信息外的其他内容数据。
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
    
    // 结束问卷内容包装器
    surveyHtml += `</div>`;
    
    // 将HTML插入到页面
    $('#survey-data').html(surveyHtml);
    
    // 添加基础信息样式
    if (!document.getElementById('basic-info-styles')) {
        const styleElement = document.createElement('style');
        styleElement.id = 'basic-info-styles';
        styleElement.textContent = `
            .basic-info-container {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 15px;
            }
            
            @media (min-width: 768px) {
                .basic-info-container {
                    grid-template-columns: repeat(2, 1fr);
                }
            }
            
            .basic-info-item {
                display: flex;
                flex-direction: column;
            }
            
            .basic-info-title {
                font-weight: 500;
                margin-bottom: 5px;
            }
            
            .basic-info-value {
                margin-top: 5px;
            }
            
            .basic-info-value .form-control {
                background-color: #f8f9fa;
            }
            
            .survey-content-wrapper {
                border-top: 1px solid #e9ecef;
                padding-top: 20px;
                padding-left: 15px;
                padding-right: 15px;
            }

            .survey-section-card {
                margin-left: 15px;
                margin-right: 15px;
            }

            .toggle-survey-content {
                display: flex;
                justify-content: center;
                align-items: center;
                width: 32px;
                height: 32px;
                padding: 0;
                border-radius: 4px;
            }
            
            .toggle-survey-content i {
                font-size: 14px;
            }
            
            .survey-question {
                border-bottom: 1px solid #e9ecef;
                padding-bottom: 0.4rem;
                margin-bottom: 0.4rem;
            }
            
            .survey-question:last-child {
                border-bottom: none;
                padding-bottom: 0;
                margin-bottom: 0;
            }
        `;
        document.head.appendChild(styleElement);
    }
    
    // 添加折叠/展开功能
    $('.toggle-survey-content').on('click', function() {
        const $button = $(this);
        const $contentWrapper = $('.survey-content-wrapper');
        const $cardBody = $(this).closest('.card').find('.card-body');
        
        if ($contentWrapper.is(':visible')) {
            // 折叠内容
            $contentWrapper.slideUp();
            $cardBody.slideUp();
            $button.html('<i class="fas fa-chevron-down"></i>');
        } else {
            // 展开内容
            $contentWrapper.slideDown();
            $cardBody.slideDown();
            $button.html('<i class="fas fa-chevron-up"></i>');
        }
    });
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
        <div class="card mb-3 mt-3 survey-section-card">
            <div class="card-header bg-light">
                <h5 class="mb-0">${sectionTitle}</h5>
            </div>
            <div class="card-body py-2">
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
                <div class="mb-3 survey-question">
                    <label class="form-label fw-bold">
                        <span class="text-primary">${questionNumber}</span> ${title || id}
                    </label>
            `;
            
            // 根据问题类型生成不同的表单控件
            if (type === 'boolean' || id === 'is_moon_ring') {
                // 布尔值展示为单选按钮，始终显示"是"和"否"两个选项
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
            } else if (id === 'has_mirena') {
                // 是否放置曼月乐环特殊处理
                const hasAnswer = answer !== undefined && answer !== null;
                sectionHtml += `
                    <div class="mt-2">
                        <div class="form-check form-check-inline">
                            <input class="form-check-input" type="radio" name="${id}" id="${id}_yes" value="A" ${answer === 'A' ? 'checked' : ''} disabled>
                            <label class="form-check-label" for="${id}_yes">是</label>
                        </div>
                        <div class="form-check form-check-inline">
                            <input class="form-check-input" type="radio" name="${id}" id="${id}_no" value="B" ${answer === 'B' ? 'checked' : ''} disabled>
                            <label class="form-check-label" for="${id}_no">否</label>
                        </div>
                        ${!hasAnswer ? '<span class="text-muted ms-3">(未选择)</span>' : ''}
                    </div>
                `;
            } else if (type === 'radio' || type === 'select') {
                // 特殊处理is_menopause字段，将数值0/1转换为A/B
                if (id === 'is_menopause') {
                    console.log('处理月经状况字段:', id, '值:', answer);
                    const hasAnswer = answer !== undefined && answer !== null;
                    // 将数值转换为字母：1->A(已经停经)，0->B(还有月经)
                    const letterValue = answer == 1 ? 'A' : 'B';
                    
                    sectionHtml += `<div class="mt-2">`;
                    
                    if (options && Array.isArray(options)) {
                        options.forEach(option => {
                            // 使用转换后的字母值进行比较
                            const isChecked = option.value === letterValue;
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
                    } else {
                        sectionHtml += `<span class="text-muted">(未提供选项)</span>`;
                    }
                    
                    sectionHtml += `</div>`;
                } else if (id === 'has_mirena') {
                    // 这是一个备用处理，确保has_mirena能得到正确处理
                    const hasAnswer = answer !== undefined && answer !== null;
                    sectionHtml += `
                        <div class="mt-2">
                            <div class="form-check form-check-inline">
                                <input class="form-check-input" type="radio" name="${id}" id="${id}_yes" value="A" ${answer === 'A' ? 'checked' : ''} disabled>
                                <label class="form-check-label" for="${id}_yes">是</label>
                            </div>
                            <div class="form-check form-check-inline">
                                <input class="form-check-input" type="radio" name="${id}" id="${id}_no" value="B" ${answer === 'B' ? 'checked' : ''} disabled>
                                <label class="form-check-label" for="${id}_no">否</label>
                            </div>
                            ${!hasAnswer ? '<span class="text-muted ms-3">(未选择)</span>' : ''}
                        </div>
                    `;
                } else {
                    // 常规单选题处理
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
                }
            } else if (type === 'checkbox') {
                // 单个复选框，展示为"是"和"否"的选择
                const isChecked = answer == 1;
                sectionHtml += `
                    <div class="mt-2">
                        <div class="form-check form-check-inline">
                            <input class="form-check-input" type="radio" name="${id}" id="${id}_yes" value="1" ${isChecked ? 'checked' : ''} disabled>
                            <label class="form-check-label" for="${id}_yes">是</label>
                        </div>
                        <div class="form-check form-check-inline">
                            <input class="form-check-input" type="radio" name="${id}" id="${id}_no" value="0" ${!isChecked ? 'checked' : ''} disabled>
                            <label class="form-check-label" for="${id}_no">否</label>
                        </div>
                    </div>
                `;
            } else if (type === 'multicheckbox' && Array.isArray(options)) {
                // 多个复选框群组
                sectionHtml += `<div class="mt-2">`;
                
                // 处理答案，可能是数组或逗号分隔的字符串
                let selectedValues = [];
                if (answer) {
                    if (Array.isArray(answer)) {
                        selectedValues = answer;
                    } else if (typeof answer === 'string') {
                        selectedValues = answer.split(',').map(item => item.trim());
                    }
                }
                
                options.forEach(option => {
                    const isChecked = selectedValues.includes(option.value);
                    sectionHtml += `
                        <div class="form-check form-check-inline">
                            <input class="form-check-input" type="checkbox" id="${id}_${option.value}" 
                                value="${option.value}" ${isChecked ? 'checked' : ''} disabled>
                            <label class="form-check-label" for="${id}_${option.value}">
                                ${option.label}
                            </label>
                        </div>
                    `;
                });
                
                if (selectedValues.length === 0) {
                    sectionHtml += `<span class="text-muted ms-2">(未选择)</span>`;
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
                
                // 使用题目中提供的选项，如果有的话
                const scoreOptions = question.options || [];
                
                // 如果题目中没有提供选项，则使用默认选项
                if (scoreOptions.length === 0) {
                    // 根据评分题类型添加不同的选项标签
                    if (id === 'hot_flash_sweating') {
                        scoreOptions.push({value: 0, text: '无'});
                        scoreOptions.push({value: 1, text: '<3次/日'});
                        scoreOptions.push({value: 2, text: '3-9次/日'});
                        scoreOptions.push({value: 3, text: '>10次/日'});
                    } else {
                        scoreOptions.push({value: 0, text: '无症状'});
                        scoreOptions.push({value: 1, text: '轻度'});
                        scoreOptions.push({value: 2, text: '中度'});
                        scoreOptions.push({value: 3, text: '重度'});
                    }
                }
                
                scoreOptions.forEach(option => {
                    const isChecked = scoreValue === option.value;
                    let optionClass = '';
                    
                    if (isChecked) {
                        if (option.value === 0) optionClass = 'btn-outline-secondary';
                        else if (option.value === 1) optionClass = 'btn-outline-success';
                        else if (option.value === 2) optionClass = 'btn-outline-warning';
                        else if (option.value >= 3) optionClass = 'btn-outline-danger';
                    } else {
                        optionClass = 'btn-outline-light text-dark';
                    }
                    
                    sectionHtml += `
                        <div class="form-check form-option">
                            <input type="radio" class="btn-check" name="${id}" id="${id}_${option.value}" 
                                ${isChecked ? 'checked' : ''} disabled autocomplete="off">
                            <label class="btn ${optionClass}" for="${id}_${option.value}">
                                ${option.text}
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

// 添加一个辅助函数来渲染问题的输入控件
function renderQuestionInput(question) {
    const { id, type, answer } = question;
    let html = '';
    
    if (type === 'boolean' || id === 'is_moon_ring') {
        // 布尔值展示为"是"或"否"的单选按钮
        const hasAnswer = answer !== undefined && answer !== null;
        html += `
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
    } else if (id === 'has_mirena') {
        // 是否放置曼月乐环特殊处理
        const hasAnswer = answer !== undefined && answer !== null;
        html += `
            <div class="mt-2">
                <div class="form-check form-check-inline">
                    <input class="form-check-input" type="radio" name="${id}" id="${id}_yes" value="A" ${answer === 'A' ? 'checked' : ''} disabled>
                    <label class="form-check-label" for="${id}_yes">是</label>
                </div>
                <div class="form-check form-check-inline">
                    <input class="form-check-input" type="radio" name="${id}" id="${id}_no" value="B" ${answer === 'B' ? 'checked' : ''} disabled>
                    <label class="form-check-label" for="${id}_no">否</label>
                </div>
                ${!hasAnswer ? '<span class="text-muted ms-3">(未选择)</span>' : ''}
            </div>
        `;
    } else if (type === 'date') {
        // 日期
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
        
        html += `<input type="date" class="form-control ${!dateValue ? 'empty-input' : ''}" value="${dateValue}" disabled>`;
    } else if (type === 'number') {
        // 数字
        let displayValue = answer || '';
        let placeholder = '';
        
        // 根据ID添加适当的单位
        if (id.includes('height')) placeholder = '身高(cm)';
        else if (id.includes('weight')) placeholder = '体重(kg)';
        else if (id.includes('waist')) placeholder = '腰围(cm)';
        
        html += `<input type="number" class="form-control ${!displayValue ? 'empty-input' : ''}" value="${displayValue}" placeholder="${displayValue ? placeholder : '未填写'}" disabled>`;
    } else if (type === 'text' || id === 'contact_phone') {
        // 文本或联系电话
        const hasAnswer = answer && answer.trim !== '';
        html += `<input type="text" class="form-control ${!hasAnswer ? 'empty-input' : ''}" value="${answer || ''}" placeholder="${!hasAnswer ? '未填写' : ''}" disabled>`;
    } else {
        // 其他类型
        html += `<p class="form-control-plaintext">${answer || '<span class="text-muted">未填写</span>'}</p>`;
    }
    
    return html;
}

// 格式化日期显示
function formatDate(dateString) {
    if (!dateString) return '';
    
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        return `${year}-${month}-${day} ${hours}:${minutes}`;
    } catch (e) {
        console.error('日期格式化错误:', e);
        return dateString;
    }
} 
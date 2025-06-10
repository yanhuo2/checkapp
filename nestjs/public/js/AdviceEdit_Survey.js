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
            <div class="survey-container">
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
}

// 加载问卷数据
function loadSurveyData() {
    // 显示加载中
    $('#survey-loading').removeClass('d-none');
    $('#survey-data').addClass('d-none');
    $('#survey-empty').addClass('d-none');
    
    // 获取当前页面的用户ID
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = urlParams.get('customerID');
    
    if (!customerId) {
        console.error('未找到客户ID');
        showEmptyState();
        return;
    }
    
    // 调用后端接口获取问卷数据，现在直接使用客户ID
    fetch(`/survey-response/${customerId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('获取问卷数据失败');
            }
            return response.json();
        })
        .then(data => {
            // 隐藏加载中
            $('#survey-loading').addClass('d-none');
            
            // 显示问卷数据
            $('#survey-data').removeClass('d-none');
            renderSurveyData(data);
        })
        .catch(error => {
            console.error('获取问卷数据错误:', error);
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
    if (!data || !data.questions || !data.answers) {
        showEmptyState();
        return;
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
    
    // 基本信息
    surveyHtml += renderQuestionSection('基本信息', questions.basicInfo, answers);
    
    // 月经情况
    surveyHtml += renderQuestionSection('月经情况', questions.menstrualInfo, answers);
    
    // Kupperman评分
    surveyHtml += renderQuestionSection('Kupperman评分', questions.kuppermanScore, answers);
    
    // 疾病情况
    surveyHtml += renderQuestionSection('疾病情况', questions.diseaseInfo, answers);
    
    // 其他信息
    surveyHtml += renderQuestionSection('其他信息', questions.otherInfo, answers);
    
    // 将HTML插入到页面
    $('#survey-data').html(surveyHtml);
}

// 渲染问卷部分
function renderQuestionSection(sectionTitle, questions, answers) {
    if (!questions || !questions.length) return '';
    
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
        const { id, title, type } = question;
        const answer = answers[id];
        
        // 格式化答案显示
        let displayValue = '';
        
        if (answer === undefined || answer === null) {
            displayValue = '未填写';
        } else if (type === 'boolean') {
            // 布尔值显示为是/否
            displayValue = answer ? '是' : '否';
        } else if (type === 'date' && answer) {
            // 日期格式化
            displayValue = answer;
        } else {
            // 其他类型直接显示
            displayValue = answer;
        }
        
        sectionHtml += `
            <div class="col-md-6 mb-3">
                <div class="question-answer-pair">
                    <label class="form-label">${title}</label>
                    <div class="form-control-plaintext">${displayValue}</div>
                </div>
            </div>
        `;
    });
    
    sectionHtml += `
                </div>
            </div>
        </div>
    `;
    
    return sectionHtml;
} 
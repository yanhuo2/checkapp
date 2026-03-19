// 随访任务规则管理页面

const API_BASE = '/followup-task-rule';
let currentPage = 1;
let pageSize = 10;
let totalCount = 0;
let allRules = [];

$(document).ready(function () {
    initPage();
    bindEvents();
});

function initPage() {
    loadStatistics();
    loadRules();
}

function bindEvents() {
    $('#btn-search').on('click', () => {
        currentPage = 1;
        loadRules();
    });

    $('#search-keyword').on('keypress', (e) => {
        if (e.which === 13) {
            currentPage = 1;
            loadRules();
        }
    });

    $('#btn-refresh').on('click', () => {
        loadStatistics();
        loadRules();
    });

    $('#btn-create').on('click', () => {
        window.location.href = '/followup-task-rules/create';
    });

    $('#btn-test-all').on('click', testAllRules);
}

function loadStatistics() {
    $.ajax({
        url: API_BASE,
        method: 'GET',
        success: (response) => {
            const rules = response.data || [];
            const enabled = rules.filter(r => r.enabled).length;
            $('#total-rules').text(rules.length);
            $('#enabled-rules').text(enabled);
            $('#disabled-rules').text(rules.length - enabled);
        }
    });
}

function loadRules() {
    const triggerType = $('#filter-trigger-type').val();
    const enabled = $('#filter-enabled').val();
    const keyword = $('#search-keyword').val();

    $.ajax({
        url: API_BASE,
        method: 'GET',
        beforeSend: () => {
            $('#rules-container').html('<div class="col-12 text-center py-5"><div class="spinner-border"></div></div>');
        },
        success: (response) => {
            allRules = response.data || [];
            let filtered = allRules;

            if (triggerType) filtered = filtered.filter(r => r.trigger_type === triggerType);
            if (enabled) filtered = filtered.filter(r => r.enabled.toString() === enabled);
            if (keyword) filtered = filtered.filter(r => r.description.includes(keyword));

            totalCount = filtered.length;
            renderRules(filtered);
            renderPagination();
        }
    });
}

function renderRules(rules) {
    if (rules.length === 0) {
        $('#rules-container').html('<div class="col-12 text-center py-5"><p class="text-muted">暂无规则</p></div>');
        return;
    }

    const start = (currentPage - 1) * pageSize;
    const end = Math.min(start + pageSize, rules.length);
    const pageRules = rules.slice(start, end);

    let html = '';
    pageRules.forEach(rule => {
        html += createRuleCard(rule);
    });

    $('#rules-container').html(html);
    bindRuleEvents();

    $('#page-start').text(start + 1);
    $('#page-end').text(end);
    $('#page-total').text(totalCount);
}

function createRuleCard(rule) {
    const statusClass = rule.enabled ? 'enabled' : 'disabled';
    const statusBadge = rule.enabled ? '<span class="badge bg-success">已启用</span>' : '<span class="badge bg-secondary">已禁用</span>';
    
    let triggerBadge = '';
    if (rule.trigger_type === 'ORDER_SYNC') {
        triggerBadge = '<span class="badge bg-primary trigger-badge">订单同步</span>';
    } else if (rule.trigger_type === 'SCHEDULED') {
        triggerBadge = '<span class="badge bg-info trigger-badge">定时任务</span>';
    } else if (rule.trigger_type === 'MANUAL') {
        triggerBadge = '<span class="badge bg-warning trigger-badge">手动触发</span>';
    }

    const taskTypeName = rule.taskDict ? rule.taskDict.name : `任务类型${rule.task_dict_id}`;

    // 手动触发类型显示执行按钮
    const manualExecuteBtn = rule.trigger_type === 'MANUAL' ? 
        `<button class="btn btn-outline-success btn-execute-manual" data-id="${rule.id}" title="手动执行">
            <i class="fas fa-play"></i>
        </button>` : '';

    return `
        <div class="col-md-6 col-lg-4 mb-3">
            <div class="card rule-card ${statusClass}" data-rule-id="${rule.id}">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h6 class="card-title">${rule.description}</h6>
                        ${statusBadge}
                    </div>
                    <div class="mb-2">
                        ${triggerBadge}
                        <span class="badge bg-warning priority-badge ms-1">优先级: ${rule.priority}</span>
                    </div>
                    <div class="mb-2">
                        <small class="text-muted"><i class="fas fa-tasks me-1"></i>任务类型: ${taskTypeName}</small>
                    </div>
                    ${rule.last_executed_at ? `<div class="mb-2"><small class="text-muted"><i class="fas fa-clock me-1"></i>最后执行: ${new Date(rule.last_executed_at).toLocaleString('zh-CN')}</small></div>` : ''}
                    <div class="code-preview mb-2" title="点击查看完整脚本">
                        <small>${rule.script.substring(0, 100)}...</small>
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <small class="text-muted">ID: ${rule.id}</small>
                        <div class="btn-group btn-group-sm">
                            ${manualExecuteBtn}
                            <button class="btn btn-outline-primary btn-view" data-id="${rule.id}">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-outline-warning btn-edit" data-id="${rule.id}">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-outline-${rule.enabled ? 'secondary' : 'success'} btn-toggle" data-id="${rule.id}" data-enabled="${rule.enabled}">
                                <i class="fas fa-power-off"></i>
                            </button>
                            <button class="btn btn-outline-danger btn-delete" data-id="${rule.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function bindRuleEvents() {
    $('.btn-view').on('click', function () {
        const id = $(this).data('id');
        viewRule(id);
    });

    $('.btn-edit').on('click', function () {
        const id = $(this).data('id');
        window.location.href = `/followup-task-rules/edit/${id}`;
    });

    $('.btn-toggle').on('click', function () {
        const id = $(this).data('id');
        toggleRule(id);
    });

    $('.btn-delete').on('click', function () {
        const id = $(this).data('id');
        deleteRule(id);
    });

    $('.btn-execute-manual').on('click', function () {
        const id = $(this).data('id');
        executeManualRule(id);
    });
}

// 手动执行规则
function executeManualRule(id) {
    console.log('手动执行规则:', id);

    // 询问是否使用测试时间
    const useTestTime = confirm(
        '是否使用测试时间？\n\n' +
        '点击"确定"：输入测试时间（用于模拟特定时间点的任务生成）\n' +
        '点击"取消"：使用当前时间'
    );

    let testTime = null;

    if (useTestTime) {
        const now = new Date();
        const defaultTime = now.toISOString().slice(0, 16);

        testTime = prompt(
            '请输入测试时间（格式：YYYY-MM-DD HH:mm:ss）\n\n例如：2024-11-17 10:00:00',
            defaultTime.replace('T', ' ') + ':00'
        );

        if (testTime === null) {
            console.log('用户取消输入测试时间');
            return;
        }

        if (testTime && !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(testTime)) {
            alert('时间格式错误，请使用格式：YYYY-MM-DD HH:mm:ss');
            return;
        }
    }

    console.log('执行时间:', testTime || '当前时间');

    // 显示加载提示
    const loadingHtml = `
        <div class="text-center py-5">
            <div class="spinner-border text-primary" style="width: 3rem; height: 3rem;" role="status">
                <span class="visually-hidden">执行中...</span>
            </div>
            <p class="mt-3 text-muted">正在执行规则，请稍候...</p>
        </div>
    `;

    const modalHtml = `
        <div class="modal fade" id="executeResultModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-play-circle me-2"></i>手动执行结果
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body" id="execute-result-content">
                        ${loadingHtml}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    $('#executeResultModal').remove();
    $('body').append(modalHtml);
    $('#executeResultModal').modal('show');

    $.ajax({
        url: `${API_BASE}/${id}/execute-manual`,
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({
            username: 'manual-user',
            testTime: testTime
        }),
        success: (response) => {
            console.log('执行响应:', response);
            if (response.success) {
                displayExecuteResult(response.data);
                // 刷新规则列表以更新最后执行时间
                loadRules();
            } else {
                showExecuteError('执行失败', response.message || '未知错误');
            }
        },
        error: (xhr) => {
            console.error('执行失败:', xhr);
            const error = xhr.responseJSON?.message || '执行失败';
            showExecuteError('执行失败', error);
        }
    });
}

// 显示执行结果
function displayExecuteResult(result) {
    const matchedClass = result.matched ? 'success' : 'warning';
    const matchedIcon = result.matched ? 'check-circle' : 'times-circle';
    const matchedText = result.matched ? '匹配成功' : '不匹配';

    let html = `
        <div class="alert alert-${matchedClass} d-flex align-items-center mb-3">
            <i class="fas fa-${matchedIcon} me-2 fa-2x"></i>
            <div>
                <strong>${matchedText}</strong>
                ${result.dataCount !== undefined ? `<div class="mt-1"><small>查询到 ${result.dataCount} 条数据</small></div>` : ''}
            </div>
        </div>

        <table class="table table-sm table-bordered">
            <tr><th width="150">规则ID</th><td>${result.ruleId}</td></tr>
            ${result.description ? `<tr><th>描述</th><td>${result.description}</td></tr>` : ''}
            ${result.taskDictName ? `<tr><th>任务类型</th><td>${result.taskDictName}</td></tr>` : ''}
            <tr><th>执行时间</th><td>${result.executionTime}ms</td></tr>
            <tr><th>生成任务数</th><td><span class="badge bg-primary">${result.tasksGenerated}</span></td></tr>
        </table>
    `;

    // 任务详情
    if (result.tasks && result.tasks.length > 0) {
        html += '<h6 class="mt-3"><i class="fas fa-tasks me-2"></i>生成的任务详情</h6>';
        result.tasks.forEach((task, idx) => {
            html += `
                <div class="card mb-2">
                    <div class="card-header bg-light">
                        <i class="fas fa-tag me-1"></i>任务 ${idx + 1}
                    </div>
                    <div class="card-body">
                        <pre style="font-size: 12px; margin: 0;">${JSON.stringify(task, null, 2)}</pre>
                    </div>
                </div>
            `;
        });
    } else if (result.matched) {
        html += `
            <div class="alert alert-info mt-3">
                <i class="fas fa-info-circle me-2"></i>
                规则匹配成功，但未生成任务（可能数据不符合条件或已存在相同任务）
            </div>
        `;
    }

    // 错误信息
    if (result.error) {
        html += `
            <div class="alert alert-danger mt-3">
                <i class="fas fa-exclamation-triangle me-2"></i>
                <strong>错误：</strong> ${result.error}
            </div>
        `;
    }

    $('#execute-result-content').html(html);
}

// 显示执行错误
function showExecuteError(title, message) {
    const html = `
        <div class="alert alert-danger" role="alert">
            <i class="fas fa-exclamation-triangle me-2"></i>
            <strong>${title}</strong>
            <p class="mb-0 mt-2">${message}</p>
        </div>
    `;
    $('#execute-result-content').html(html);
}

function viewRule(id) {
    $.ajax({
        url: `${API_BASE}/${id}`,
        method: 'GET',
        success: (response) => {
            if (response.success) {
                showRuleDetail(response.data);
            }
        }
    });
}

function showRuleDetail(rule) {
    const taskTypeName = rule.taskDict ? rule.taskDict.name : `任务类型${rule.task_dict_id}`;
    let triggerTypeText = '';
    if (rule.trigger_type === 'ORDER_SYNC') {
        triggerTypeText = '订单同步';
    } else if (rule.trigger_type === 'SCHEDULED') {
        triggerTypeText = '定时任务';
    } else if (rule.trigger_type === 'MANUAL') {
        triggerTypeText = '手动触发';
    }

    const dataSourceTypeText = rule.data_source_type === 'SQL' ? '原生SQL查询' : '配置式查询';

    const html = `
        <div class="row">
            <div class="col-12">
                <h6>基本信息</h6>
                <table class="table table-sm">
                    <tr><th width="150">规则ID</th><td>${rule.id}</td></tr>
                    <tr><th>描述</th><td>${rule.description}</td></tr>
                    <tr><th>触发类型</th><td>${triggerTypeText}</td></tr>
                    <tr><th>任务类型</th><td>${taskTypeName} (ID: ${rule.task_dict_id})</td></tr>
                    <tr><th>优先级</th><td>${rule.priority}</td></tr>
                    <tr><th>状态</th><td>${rule.enabled ? '已启用' : '已禁用'}</td></tr>
                    <tr><th>去重策略</th><td>${rule.deduplication_strategy}</td></tr>
                    <tr><th>匹配后停止</th><td>${rule.stop_on_match ? '是' : '否'}</td></tr>
                    <tr><th>数据源类型</th><td>${dataSourceTypeText}</td></tr>
                    ${rule.last_executed_at ? `<tr><th>最后执行时间</th><td>${new Date(rule.last_executed_at).toLocaleString('zh-CN')}</td></tr>` : ''}
                </table>
                <h6 class="mt-3">数据源配置</h6>
                ${rule.data_source_type === 'SQL' && rule.raw_sql ? 
                    `<pre class="code-preview" style="max-height: 300px;">${rule.raw_sql}</pre>` :
                    `<pre class="code-preview" style="max-height: 200px;">${JSON.stringify(rule.data_source_config, null, 2)}</pre>`
                }
                <h6 class="mt-3">脚本代码</h6>
                <pre class="code-preview" style="max-height: 300px;">${rule.script}</pre>
            </div>
        </div>
    `;
    $('#rule-detail-content').html(html);
    $('#ruleDetailModal').modal('show');

    $('#btn-edit-rule').off('click').on('click', () => {
        window.location.href = `/followup-task-rules/edit/${rule.id}`;
    });

    // 绑定测试按钮
    $('#btn-test-rule').off('click').on('click', () => {
        testRule(rule);
    });
}

// 测试规则
function testRule(rule) {
    console.log('测试规则:', rule);

    // 根据触发类型决定测试方式
    if (rule.trigger_type === 'ORDER_SYNC') {
        // 订单同步类型：需要输入订单ID
        const orderId = prompt('请输入订单ID进行测试：');
        if (!orderId) {
            console.warn('用户取消输入或订单ID为空');
            return;
        }

        console.log('订单ID:', orderId);

        $.ajax({
            url: `${API_BASE}/${rule.id}/execute`,
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                orderId: parseInt(orderId)
            }),
            success: (response) => {
                console.log('测试响应:', response);
                if (response.success) {
                    showTestResult(response.data);
                } else {
                    alert('测试失败：' + (response.message || '未知错误'));
                }
            },
            error: (xhr) => {
                console.error('测试失败:', xhr);
                const error = xhr.responseJSON?.message || '测试失败';
                alert('测试失败：' + error);
            }
        });
    } else {
        // SCHEDULED 类型暂不支持
        alert('定时任务类型暂不支持在此测试，请到编辑页面使用"测试规则"功能');
    }
}

// 显示测试结果
function showTestResult(result) {
    const matchedClass = result.matched ? 'success' : 'warning';
    const matchedIcon = result.matched ? 'check-circle' : 'times-circle';
    const matchedText = result.matched ? '匹配成功' : '不匹配';
    const titleText = result.taskDictName || result.description || `规则 #${result.ruleId}`;
    const subText = result.taskDictName ? `规则ID: ${result.ruleId}` : '';

    let html = `
        <div class="alert alert-info mb-3">
            <h6 class="mb-0 d-flex align-items-center">
                <i class="fas fa-file-code me-2"></i>${titleText}
                ${subText ? `<span class="small opacity-75 ms-2">(${subText})</span>` : ''}
            </h6>
            ${result.description && result.description !== titleText ? `<div class="mt-1 small">${result.description}</div>` : ''}
        </div>

        <div class="alert alert-${matchedClass} d-flex align-items-center mb-3">
            <i class="fas fa-${matchedIcon} me-2"></i>
            <div>
                <strong>${matchedText}</strong>
    `;

    // 如果不匹配，显示原因
    if (!result.matched && result.reason) {
        html += `
                <div class="mt-2" style="font-size: 14px;">
                    <i class="fas fa-info-circle me-1"></i>原因：${result.reason}
                </div>
        `;
    }

    html += `
            </div>
        </div>
        <table class="table table-sm table-bordered">
            <tr><th width="150">规则ID</th><td>${result.ruleId}</td></tr>
            ${result.taskDictName ? `<tr><th>任务类型</th><td>${result.taskDictName}</td></tr>` : ''}
            <tr><th>执行时间</th><td>${result.executionTime}ms</td></tr>
            <tr><th>生成任务数</th><td>${result.tasksGenerated}</td></tr>
        </table>
    `;

    // 任务详情
    if (result.tasks && result.tasks.length > 0) {
        html += '<h6 class="mt-3"><i class="fas fa-tasks me-2"></i>任务详情</h6>';
        result.tasks.forEach((task, idx) => {
            html += `
                <div class="card mb-2">
                    <div class="card-header">任务 ${idx + 1}</div>
                    <div class="card-body">
                        <pre style="font-size: 12px; margin: 0;">${JSON.stringify(task, null, 2)}</pre>
                    </div>
                </div>
            `;
        });
    }

    // 错误信息
    if (result.error) {
        html += `
            <div class="alert alert-danger mt-3">
                <i class="fas fa-exclamation-triangle me-2"></i><strong>错误：</strong> ${result.error}
            </div>
        `;
    }

    // 显示在模态框中
    const modalHtml = `
        <div class="modal fade" id="testResultModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-vial me-2"></i>测试结果
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        ${html}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // 移除旧的测试结果模态框
    $('#testResultModal').remove();
    // 添加新的测试结果模态框
    $('body').append(modalHtml);
    // 显示模态框
    $('#testResultModal').modal('show');
}

// 测试所有规则
function testAllRules() {
    console.log('测试所有规则');

    // 选择测试类型
    const testType = prompt('请选择测试类型：\n1 - 订单同步（需要输入订单ID）\n2 - 定时任务\n\n请输入数字 1 或 2：');

    if (!testType) {
        console.warn('用户取消');
        return;
    }

    if (testType === '1') {
        // 订单同步类型测试
        const orderId = prompt('请输入订单ID进行测试：');
        if (!orderId) {
            console.warn('用户取消输入或订单ID为空');
            return;
        }

        console.log('测试订单同步规则，订单ID:', orderId);

        $.ajax({
            url: `${API_BASE}/test-all`,
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                orderId: parseInt(orderId)
            }),
            success: (response) => {
                console.log('测试响应:', response);
                if (response.success) {
                    showAllTestResults(response.data, 'ORDER_SYNC');
                } else {
                    alert('测试失败：' + (response.message || '未知错误'));
                }
            },
            error: (xhr) => {
                console.error('测试失败:', xhr);
                const error = xhr.responseJSON?.message || '测试所有规则失败';
                alert('测试失败：' + error);
            }
        });
    } else if (testType === '2') {
        // 定时任务类型测试
        console.log('执行定时任务测试');

        // 询问是否指定测试时间
        const useTestTime = confirm('是否指定测试时间？\n\n点击"确定"输入测试时间\n点击"取消"使用当前时间');
        let testTime = null;

        if (useTestTime) {
            // 获取当前时间作为默认值
            const now = new Date();
            const defaultTime = now.toISOString().slice(0, 16); // 格式：YYYY-MM-DDTHH:mm

            testTime = prompt('请输入测试时间（格式：YYYY-MM-DD HH:mm:ss）\n\n例如：2024-11-17 10:00:00', defaultTime.replace('T', ' ') + ':00');

            if (!testTime) {
                alert('已取消测试');
                return;
            }

            // 验证时间格式
            if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(testTime)) {
                alert('时间格式错误，请使用格式：YYYY-MM-DD HH:mm:ss');
                return;
            }
        }

        console.log('测试时间:', testTime || '当前时间');

        $.ajax({
            url: '/followup-task-rule/test-scheduled',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                username: 'test-user',
                testTime: testTime
            }),
            success: (response) => {
                console.log('定时任务测试成功:', response);
                if (response.success && response.data) {
                    showAllTestResults(response.data, 'SCHEDULED');
                } else {
                    alert('测试失败：未返回有效数据');
                }
            },
            error: (xhr) => {
                console.error('定时任务测试失败:', xhr);
                const error = xhr.responseJSON?.message || '测试定时任务失败';
                alert('测试失败：' + error);
            }
        });
    } else {
        alert('无效的选择，请输入 1 或 2');
    }
}

// 显示所有规则的测试结果
function showAllTestResults(results, triggerType) {
    console.log('显示所有规则测试结果:', results);

    if (!results || results.length === 0) {
        alert('未返回测试结果');
        return;
    }

    let html = '';
    const totalMatched = results.filter(r => r.matched).length;
    // 实际生成的任务数
    const totalTasks = results.reduce((sum, r) => sum + r.tasksGenerated, 0);
    // 被跳过的任务数（从 reason 中提取不太准确，这里主要展示生成的）
    const totalTime = results.reduce((sum, r) => sum + r.executionTime, 0);

    // 美化的汇总卡片
    html += `
        <style>
            .summary-card {
                border: none;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            }
            .summary-card-body {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 1.5rem;
            }
            .summary-stats {
                display: flex;
                gap: 2rem;
                margin-top: 1rem;
            }
            .summary-stat-item {
                flex: 1;
                text-align: center;
                padding: 1rem;
                background: rgba(255,255,255,0.2);
                border-radius: 8px;
                backdrop-filter: blur(10px);
            }
            .summary-stat-value {
                font-size: 2rem;
                font-weight: bold;
                margin-bottom: 0.25rem;
            }
            .summary-stat-label {
                font-size: 0.875rem;
                opacity: 0.9;
            }
            .rule-result-card {
                border: none;
                border-radius: 10px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.08);
                transition: all 0.3s ease;
                margin-bottom: 1rem;
            }
            .rule-result-card:hover {
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                transform: translateY(-2px);
            }
            .rule-header {
                background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
                padding: 1rem 1.25rem;
                border-bottom: 2px solid #e9ecef;
            }
            .rule-header.matched {
                background: linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%);
            }
            .rule-header.partial-skipped {
                background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
            }
            .rule-header.skipped {
                background: linear-gradient(135deg, #f6d365 0%, #fda085 100%);
            }
            .rule-header.not-matched {
                background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
            }
            .rule-header.error {
                background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%);
            }
            .status-badge {
                padding: 0.5rem 1rem;
                border-radius: 20px;
                font-weight: 600;
                font-size: 0.875rem;
                display: inline-flex;
                align-items: center;
                gap: 0.5rem;
            }
            .status-badge.success {
                background: #d4edda;
                color: #155724;
            }
            .status-badge.warning {
                background: #fff3cd;
                color: #856404;
            }
            .task-detail-card {
                background: #f8f9fa;
                border-left: 4px solid #667eea;
                border-radius: 6px;
                padding: 1rem;
                margin-bottom: 0.75rem;
            }
            .metric-row {
                display: flex;
                gap: 1rem;
                margin: 1rem 0;
            }
            .metric-item {
                flex: 1;
                background: #f8f9fa;
                padding: 0.75rem;
                border-radius: 6px;
                text-align: center;
            }
            .metric-value {
                font-size: 1.25rem;
                font-weight: bold;
                color: #667eea;
            }
            .metric-label {
                font-size: 0.75rem;
                color: #6c757d;
                margin-top: 0.25rem;
            }
        </style>
        
        <div class="summary-card mb-4">
            <div class="summary-card-body">
                <h5 class="mb-0">
                    <i class="fas fa-chart-line me-2"></i>
                    测试汇总报告
                    <span class="badge bg-light text-dark ms-2" style="font-size: 0.75rem;">
                        ${triggerType === 'ORDER_SYNC' ? '订单同步' : '定时任务'}
                    </span>
                </h5>
                <div class="summary-stats">
                    <div class="summary-stat-item">
                        <div class="summary-stat-value">${results.length}</div>
                        <div class="summary-stat-label">执行规则数</div>
                    </div>
                    <div class="summary-stat-item">
                        <div class="summary-stat-value">${totalMatched}</div>
                        <div class="summary-stat-label">匹配成功数</div>
                    </div>
                    <div class="summary-stat-item">
                        <div class="summary-stat-value">${totalTasks}</div>
                        <div class="summary-stat-label">生成任务数</div>
                    </div>
                    <div class="summary-stat-item">
                        <div class="summary-stat-value">${totalTime}ms</div>
                        <div class="summary-stat-label">总执行时间</div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // 每个规则的结果
    results.forEach((result, index) => {
        // 调试每个规则的数据
        console.log(`规则 ${result.ruleId} 数据:`, {
            matched: result.matched,
            tasksGenerated: result.tasksGenerated,
            type: typeof result.tasksGenerated,
            reason: result.reason
        });

        let matchedClass = 'not-matched';
        let matchedIcon = 'times-circle';
        let matchedText = '不匹配';
        let statusBadgeClass = 'secondary';

        // 确保是数字
        const tasksGen = result.tasksGenerated !== undefined ? Number(result.tasksGenerated) : 0;

        // 判断状态
        if (result.error) {
            matchedClass = 'error';
            matchedIcon = 'exclamation-triangle';
            matchedText = '执行错误';
            statusBadgeClass = 'danger';
        } else if (result.matched) {
            if (tasksGen > 0) {
                // 有任务生成
                if (result.reason && result.reason.includes('部分任务被跳过')) {
                    // 部分跳过
                    matchedClass = 'partial-skipped';
                    matchedIcon = 'check-circle'; // 还是算匹配成功
                    matchedText = '部分生成';
                    statusBadgeClass = 'info';
                } else {
                    // 全部成功
                    matchedClass = 'matched';
                    matchedIcon = 'check-circle';
                    matchedText = '匹配成功';
                    statusBadgeClass = 'success';
                }
            } else {
                // 匹配但无任务（全部跳过或脚本未返回）
                matchedClass = 'skipped';
                matchedIcon = 'minus-circle';
                matchedText = '全部跳过';
                statusBadgeClass = 'warning';
            }
        }

        const displayName = result.taskDictName || result.description || `规则 #${result.ruleId}`;
        const idInfo = result.ruleId ? ` <span class="small opacity-75 ms-2">(ID: ${result.ruleId})</span>` : '';

        html += `
            <div class="rule-result-card">
                <div class="rule-header ${matchedClass}">
                    <div class="d-flex justify-content-between align-items-center">
                        <h6 class="mb-0 d-flex align-items-center">
                            <i class="fas fa-file-code me-2"></i>${displayName}${idInfo}
                        </h6>
                        <span class="status-badge ${statusBadgeClass}">
                            <i class="fas fa-${matchedIcon}"></i>
                            ${matchedText}
                        </span>
                    </div>
                    ${result.description && result.description !== displayName ? `<div class="small mt-1 opacity-75">${result.description}</div>` : ''}
        `;

        // 显示原因（如果不匹配、跳过或有特殊说明）
        if (result.reason) {
            let reasonIcon = 'info-circle';
            let reasonClass = 'text-muted';

            if (!result.matched) reasonClass = 'text-warning';
            else if (result.tasksGenerated === 0) {
                reasonIcon = 'exclamation-circle';
                reasonClass = 'text-danger'; // 跳过原因用红色强调
            }
            else if (result.reason.includes('部分任务被跳过')) {
                reasonIcon = 'exclamation-circle';
                reasonClass = 'text-primary';
            }

            html += `
                    <div class="mt-2 p-2 bg-white bg-opacity-75 rounded" style="font-size: 0.875rem;">
                        <i class="fas fa-${reasonIcon} me-1 ${reasonClass}"></i>
                        <strong>说明：</strong>${result.reason}
                    </div>
            `;
        }

        html += `
                </div>
                <div class="card-body">
                    <div class="metric-row">
                        <div class="metric-item">
                            <div class="metric-value">${result.executionTime}ms</div>
                            <div class="metric-label">执行时间</div>
                        </div>
                        <div class="metric-item">
                            <div class="metric-value">${result.tasksGenerated}</div>
                            <div class="metric-label">生成任务数</div>
                        </div>
                    </div>
        `;

        // 任务详情
        if (result.tasks && result.tasks.length > 0) {
            html += `
                    <div class="mt-3">
                        <h6 style="color: #667eea; font-weight: 600;">
                            <i class="fas fa-tasks me-2"></i>生成的任务 (${result.tasks.length})
                        </h6>
            `;
            result.tasks.forEach((task, idx) => {
                html += `
                        <div class="task-detail-card">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span style="font-weight: 600; color: #667eea;">
                                    <i class="fas fa-tag me-1"></i>任务 ${idx + 1}
                                </span>
                                <span class="badge bg-primary">${task.priority || 'normal'}</span>
                            </div>
                            <pre style="font-size: 0.8rem; margin: 0; background: white; padding: 0.75rem; border-radius: 4px; overflow-x: auto;">${JSON.stringify(task, null, 2)}</pre>
                        </div>
                `;
            });
            html += `</div>`;
        }

        // 错误信息
        if (result.error) {
            html += `
                    <div class="alert alert-danger mt-3 mb-0 d-flex align-items-start">
                        <i class="fas fa-exclamation-triangle me-2 mt-1" style="font-size: 1.2rem;"></i>
                        <div>
                            <strong>执行错误</strong>
                            <p class="mb-0 mt-1">${result.error}</p>
                        </div>
                    </div>
            `;
        }

        html += `
                </div>
            </div>
        `;
    });

    // 显示在模态框中
    const modalHtml = `
        <div class="modal fade" id="allTestResultModal" tabindex="-1">
            <div class="modal-dialog modal-xl modal-dialog-scrollable">
                <div class="modal-content" style="border: none; border-radius: 12px; overflow: hidden;">
                    <div class="modal-header" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none;">
                        <h5 class="modal-title">
                            <i class="fas fa-chart-bar me-2"></i>规则测试报告
                            <span class="badge bg-light text-dark ms-2" style="font-size: 0.75rem;">
                                ${triggerType === 'ORDER_SYNC' ? '订单同步' : '定时任务'}
                            </span>
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body" style="background: #f8f9fa; padding: 1.5rem;">
                        ${html}
                    </div>
                    <div class="modal-footer" style="background: white; border-top: 2px solid #e9ecef;">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="fas fa-times me-1"></i>关闭
                        </button>
                        <button type="button" class="btn btn-primary" onclick="$('#allTestResultModal').modal('hide'); testAllRules();">
                            <i class="fas fa-redo me-1"></i>继续测试
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // 移除旧的模态框
    $('#allTestResultModal').remove();
    // 添加新的模态框
    $('body').append(modalHtml);
    // 显示模态框
    $('#allTestResultModal').modal('show');
}

function toggleRule(id) {
    const currentEnabled = $(`.btn-toggle[data-id="${id}"]`).data('enabled');
    const actionText = currentEnabled ? '禁用' : '启用';
    if (!confirm(`确定要${actionText}此规则吗？`)) return;

    $.ajax({
        url: `${API_BASE}/${id}/toggle`,
        method: 'PUT',
        success: (response) => {
            alert(`规则已${response.data?.enabled ? '启用' : '禁用'}`);
            loadRules();
            loadStatistics();
        },
        error: (xhr) => {
            const error = xhr.responseJSON?.message || '操作失败';
            alert(`操作失败：${error}`);
        }
    });
}

function deleteRule(id) {
    if (!confirm('确定要删除此规则吗？此操作不可恢复！')) return;

    $.ajax({
        url: `${API_BASE}/${id}`,
        method: 'DELETE',
        success: () => {
            alert('规则已删除');
            loadRules();
            loadStatistics();
        }
    });
}

function renderPagination() {
    const totalPages = Math.ceil(totalCount / pageSize);
    let html = '';

    if (totalPages <= 1) {
        $('#pagination').html('');
        return;
    }

    html += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
        <a class="page-link" href="#" data-page="${currentPage - 1}">上一页</a>
    </li>`;

    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            html += `<li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link" href="#" data-page="${i}">${i}</a>
            </li>`;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
        }
    }

    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
        <a class="page-link" href="#" data-page="${currentPage + 1}">下一页</a>
    </li>`;

    $('#pagination').html(html);

    $('.page-link').on('click', function (e) {
        e.preventDefault();
        const page = parseInt($(this).data('page'));
        if (page && page !== currentPage) {
            currentPage = page;
            renderRules(allRules);
            renderPagination();
        }
    });
}

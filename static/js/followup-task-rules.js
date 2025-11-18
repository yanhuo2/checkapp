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

    $('#btn-docs').on('click', () => {
        window.open('/docs', '_blank');
    });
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
    const triggerBadge = rule.trigger_type === 'ORDER_SYNC' ?
        '<span class="badge bg-primary trigger-badge">订单同步</span>' :
        '<span class="badge bg-info trigger-badge">定时任务</span>';

    const taskTypeName = rule.taskDict ? rule.taskDict.name : `任务类型${rule.task_dict_id}`;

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
                    <div class="code-preview mb-2" title="点击查看完整脚本">
                        <small>${rule.script.substring(0, 100)}...</small>
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <small class="text-muted">ID: ${rule.id}</small>
                        <div class="btn-group btn-group-sm">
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
        const enabled = $(this).data('enabled');
        toggleRule(id, !enabled);
    });

    $('.btn-delete').on('click', function () {
        const id = $(this).data('id');
        deleteRule(id);
    });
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
    const triggerTypeText = rule.trigger_type === 'ORDER_SYNC' ? '订单同步' : '定时任务';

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
                </table>
                <h6 class="mt-3">数据源配置</h6>
                <pre class="code-preview" style="max-height: 200px;">${JSON.stringify(rule.data_source_config, null, 2)}</pre>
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
}

function toggleRule(id, enabled) {
    if (!confirm(`确定要${enabled ? '启用' : '禁用'}此规则吗？`)) return;

    $.ajax({
        url: `${API_BASE}/${id}/${enabled ? 'enable' : 'disable'}`,
        method: 'PUT',
        success: () => {
            alert(`规则已${enabled ? '启用' : '禁用'}`);
            loadRules();
            loadStatistics();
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

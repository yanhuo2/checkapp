// 规则编辑页面
const API_BASE = '/followup-task-rule';
let scriptEditor, dataSourceEditor, sqlEditor;
let ruleId = null;

const DEFAULT_SCRIPT = `const { order, customer, summaries } = context;

// 在这里编写规则逻辑
// 返回格式：{ matched: boolean, tasks: Array }
// 注意：tasks 中不需要 taskTypeCode，任务类型已在规则配置中指定

return {
  matched: false,
  tasks: []
};`;

// 默认数据源配置
const DEFAULT_DATASOURCE = {
    baseEntity: "Order",
    alias: "o",
    relations: [
        {
            entity: "Customer",
            alias: "c",
            joinType: "LEFT",
            condition: "o.Customer_ID = c.ID"
        }
    ],
    fields: ["o.*", "c.ID as customerId"]
};

// 默认SQL查询
const DEFAULT_SQL = `SELECT DISTINCT
    c.ID AS Customer_ID,
    c.name AS Customer_Name,
    c.gender AS Gender,
    c.birthday AS Birthday,
    o.ID AS Order_ID,
    o.Order_Code,
    o.Order_Time
FROM 
    Customer c
INNER JOIN 
    Orders o ON c.ID = o.Customer_ID
WHERE 
    o.Order_Time >= '2024-01-01 00:00:00' 
    AND o.Order_Time < NOW()
ORDER BY 
    o.Order_Time DESC;`;

$(document).ready(function () {
    ruleId = $('#rule-id').val();
    initMonacoEditor();
    initCustomMultiselect();
    bindEvents();

    if (ruleId) {
        loadRule(ruleId);
    } else {
        setDefaultValues();
    }
});

function initCustomMultiselect() {
    const $container = $('#custom-check-task-codes');
    const $input = $container.find('.custom-multiselect-input');
    const $select = $('#check-task-codes');

    // 点击输入框，切换下拉菜单
    $input.on('click', function (e) {
        e.stopPropagation();
        $container.toggleClass('open');
    });

    // 点击选项
    $container.on('click', '.custom-multiselect-option', function (e) {
        e.stopPropagation();
        const $option = $(this);
        const $checkbox = $option.find('input[type="checkbox"]');
        const value = $option.data('value');
        const name = $option.data('name');

        // 切换复选框状态
        $checkbox.prop('checked', !$checkbox.prop('checked'));
        $option.toggleClass('selected');

        // 更新原始select的值
        const selectedValues = [];
        $container.find('.custom-multiselect-option.selected').each(function () {
            selectedValues.push($(this).data('value'));
        });
        $select.val(selectedValues);

        // 更新显示文本
        updateDisplayText();
    });

    // 点击复选框时阻止冒泡
    $container.on('click', 'input[type="checkbox"]', function (e) {
        e.stopPropagation();
    });

    // 点击外部关闭下拉菜单
    $(document).on('click', function () {
        $container.removeClass('open');
    });

    // 更新显示文本
    function updateDisplayText() {
        const selectedNames = [];
        $container.find('.custom-multiselect-option.selected').each(function () {
            selectedNames.push($(this).data('name'));
        });

        if (selectedNames.length > 0) {
            $input.html(selectedNames.join('、'));
        } else {
            $input.html('<span class="custom-multiselect-placeholder">请选择任务代码...</span>');
        }
    }

    // 公开更新显示的方法，供外部调用
    window.updateCustomMultiselectDisplay = updateDisplayText;
}

function initMonacoEditor() {
    require.config({
        paths: {
            'vs': '/static/vendor/monaco-editor/vs'
        }
    });

    require(['vs/editor/editor.main'], function () {
        // JavaScript脚本编辑器
        scriptEditor = monaco.editor.create(document.getElementById('script-editor'), {
            value: DEFAULT_SCRIPT,
            language: 'javascript',
            theme: 'vs',
            automaticLayout: true,
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: false,
            readOnly: false,
            tabSize: 2
        });

        // JSON数据源编辑器
        dataSourceEditor = monaco.editor.create(document.getElementById('data-source-editor'), {
            value: JSON.stringify(DEFAULT_DATASOURCE, null, 2),
            language: 'json',
            theme: 'vs',
            automaticLayout: true,
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: false,
            readOnly: false,
            tabSize: 2
        });

        // SQL编辑器
        sqlEditor = monaco.editor.create(document.getElementById('sql-editor'), {
            value: DEFAULT_SQL,
            language: 'sql',
            theme: 'vs',
            automaticLayout: true,
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: false,
            readOnly: false,
            tabSize: 2
        });

        console.log('Monaco Editor initialized');

        // 如果有待处理的数据，填充到编辑器
        if (window.pendingRuleData) {
            console.log('Populating pending data to editors');
            if (scriptEditor && window.pendingRuleData.script) {
                scriptEditor.setValue(window.pendingRuleData.script);
            }
            if (dataSourceEditor && window.pendingRuleData.data_source_config) {
                dataSourceEditor.setValue(JSON.stringify(window.pendingRuleData.data_source_config, null, 2));
            }
            if (sqlEditor && window.pendingRuleData.raw_sql) {
                sqlEditor.setValue(window.pendingRuleData.raw_sql);
            }
            // 设置数据源类型
            if (window.pendingRuleData.data_source_type) {
                $('#data-source-type').val(window.pendingRuleData.data_source_type).trigger('change');
            }
            window.pendingRuleData = null;
        }
    });
}

function bindEvents() {
    // 表单提交
    $('#rule-form').on('submit', function (e) {
        e.preventDefault();
        saveRule();
    });

    // 验证脚本
    $('#btn-validate-script').on('click', validateScript);

    // 预览数据结构
    $('#btn-preview-data').on('click', previewDataStructure);

    // 测试当前规则
    $('#btn-test').on('click', testRule);

    // 测试所有规则
    $('#btn-test-all').on('click', testAllRules);

    // 复制测试结果
    $('#btn-copy-result').on('click', function () {
        const resultText = $('#test-result-content').text();
        navigator.clipboard.writeText(resultText).then(() => {
            console.log('测试结果已复制到剪贴板');
            $(this).html('<i class="fas fa-check me-1"></i>已复制');
            setTimeout(() => {
                $(this).html('<i class="fas fa-copy me-1"></i>复制结果');
            }, 2000);
        }).catch(err => {
            console.error('复制失败:', err);
            alert('复制失败，请手动选择复制');
        });
    });

    // 复制数据结构
    $('#btn-copy-data-structure').on('click', function () {
        const dataText = $('#data-preview-content').text();
        navigator.clipboard.writeText(dataText).then(() => {
            console.log('数据结构已复制到剪贴板');
            $(this).html('<i class="fas fa-check me-1"></i>已复制');
            setTimeout(() => {
                $(this).html('<i class="fas fa-copy me-1"></i>复制数据结构');
            }, 2000);
        }).catch(err => {
            console.error('复制失败:', err);
            alert('复制失败，请手动选择复制');
        });
    });

    // 显示示例
    $('#btn-show-script-example').on('click', function () {
        $('#script-examples').collapse('toggle');
    });

    $('#btn-show-datasource-example').on('click', function () {
        $('#datasource-examples').collapse('toggle');
    });

    $('#btn-show-sql-example').on('click', function () {
        $('#sql-examples').collapse('toggle');
    });

    // 数据源类型切换
    $('#data-source-type').on('change', function () {
        const type = $(this).val();
        if (type === 'SQL') {
            $('#config-data-source-section').hide();
            $('#sql-data-source-section').show();
        } else {
            $('#config-data-source-section').show();
            $('#sql-data-source-section').hide();
        }
    });
}

function setDefaultValues() {
    $('#description').val('');
    $('#trigger-type').val('ORDER_SYNC');
    $('#task-dict-id').val('');
    $('#priority').val(100);
    $('#deduplication-strategy').val('NONE');
    $('#enabled').prop('checked', true);
    $('#stop-on-match').prop('checked', false);
    $('#merge-strategy').val('SKIP');
    $('#merge-note-template').val('');
    $('#data-source-type').val('CONFIG');
    $('#config-data-source-section').show();
    $('#sql-data-source-section').hide();
}

function loadRule(id) {
    $.ajax({
        url: `${API_BASE}/${id}`,
        method: 'GET',
        success: (response) => {
            if (response.success) {
                fillForm(response.data);
            }
        },
        error: () => {
            alert('加载规则失败');
            history.back();
        }
    });
}

function fillForm(rule) {
    $('#description').val(rule.description);
    $('#trigger-type').val(rule.trigger_type);
    $('#task-dict-id').val(rule.task_dict_id);
    $('#priority').val(rule.priority);
    $('#deduplication-strategy').val(rule.deduplication_strategy);
    $('#enabled').prop('checked', rule.enabled);
    $('#stop-on-match').prop('checked', rule.stop_on_match);

    // 数据源类型
    const dataSourceType = rule.data_source_type || 'CONFIG';
    $('#data-source-type').val(dataSourceType);
    if (dataSourceType === 'SQL') {
        $('#config-data-source-section').hide();
        $('#sql-data-source-section').show();
    } else {
        $('#config-data-source-section').show();
        $('#sql-data-source-section').hide();
    }

    // 合并策略
    if (rule.merge_config) {
        $('#merge-strategy').val(rule.merge_config.strategy || 'SKIP');
        $('#merge-note-template').val(rule.merge_config.note_template || '');
    } else {
        $('#merge-strategy').val('SKIP');
        $('#merge-note-template').val('');
    }

    // 设置多选框的选中状态
    if (rule.check_task_codes && Array.isArray(rule.check_task_codes)) {
        $('#check-task-codes').val(rule.check_task_codes);

        // 同步更新自定义多选框
        const $container = $('#custom-check-task-codes');
        rule.check_task_codes.forEach(function (code) {
            const $option = $container.find('.custom-multiselect-option[data-value="' + code + '"]');
            $option.addClass('selected');
            $option.find('input[type="checkbox"]').prop('checked', true);
        });

        // 更新显示文本
        if (window.updateCustomMultiselectDisplay) {
            window.updateCustomMultiselectDisplay();
        }
    }

    if (scriptEditor && dataSourceEditor && sqlEditor) {
        if (rule.script) {
            scriptEditor.setValue(rule.script);
        }
        if (rule.data_source_config) {
            dataSourceEditor.setValue(JSON.stringify(rule.data_source_config, null, 2));
        }
        if (rule.raw_sql) {
            sqlEditor.setValue(rule.raw_sql);
        }
    } else {
        console.log('Editors not ready, queuing data');
        window.pendingRuleData = rule;
    }
}

function validateScript() {
    const script = scriptEditor.getValue();

    if (!script.trim()) {
        showValidationResult(false, '脚本不能为空');
        return;
    }

    $.ajax({
        url: `${API_BASE}/validate-script`,
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ script }),
        success: (response) => {
            if (response.success) {
                showValidationResult(true, '脚本语法正确！');
            } else {
                showValidationResult(false, response.message || '脚本验证失败');
            }
        },
        error: (xhr) => {
            const error = xhr.responseJSON?.message || '验证请求失败';
            showValidationResult(false, error);
        }
    });
}

function showValidationResult(success, message) {
    const resultDiv = $('#validation-result');
    resultDiv.removeClass('success error').addClass(success ? 'success' : 'error');
    resultDiv.html(`
        <i class="fas fa-${success ? 'check-circle' : 'exclamation-circle'} me-2"></i>
        ${message}
    `).addClass('validation-result').show();
}

// 预览数据结构
function previewDataStructure() {
    console.log('=== 预览数据结构 ===');
    
    const triggerType = $('#trigger-type').val();
    const dataSourceType = $('#data-source-type').val();
    
    console.log('触发类型:', triggerType);
    console.log('数据源类型:', dataSourceType);

    if (!triggerType) {
        alert('请先选择触发类型');
        return;
    }

    // 显示加载提示
    $('#data-preview-content').html(`
        <div class="text-center py-5">
            <div class="spinner-border text-primary" style="width: 3rem; height: 3rem;"></div>
            <p class="mt-3 text-muted">正在加载数据结构...</p>
        </div>
    `);
    $('#dataPreviewModal').modal('show');

    // 根据触发类型和数据源类型显示不同的数据结构
    if (triggerType === 'ORDER_SYNC') {
        showOrderSyncDataStructure(dataSourceType);
    } else if (triggerType === 'SCHEDULED' || triggerType === 'MANUAL') {
        showScheduledDataStructure(dataSourceType);
    }
}

// 显示订单同步的数据结构
function showOrderSyncDataStructure(dataSourceType) {
    let html = `
        <div class="alert alert-info">
            <i class="fas fa-info-circle me-2"></i>
            <strong>触发类型：订单同步</strong>
            <p class="mb-0 mt-2">当订单同步时，系统会为每个订单执行规则。</p>
        </div>
    `;

    if (dataSourceType === 'SQL') {
        html += `
            <h6 class="mt-3"><i class="fas fa-database me-2"></i>SQL 查询模式</h6>
            <p class="text-muted">使用原生 SQL 查询时，context 包含以下结构：</p>
            
            <div class="card mb-3">
                <div class="card-header bg-light">
                    <strong>context 对象结构</strong>
                </div>
                <div class="card-body">
                    <pre style="background: #f8f9fa; padding: 1rem; border-radius: 4px; font-size: 0.9rem;"><code>{
  // 从 SQL 第一条记录提取的订单信息
  order: {
    ID: 123,                    // 订单ID
    orderCode: "ORD20240101",   // 订单编号
    orderTime: "2024-01-01",    // 订单时间
    charge: 1500.00             // 订单金额
  },
  
  // 从 SQL 第一条记录提取的客户信息
  customer: {
    ID: 456,                    // 客户ID
    name: "张三",               // 客户姓名
    gender: "男",               // 性别
    birthday: "1990-01-01",     // 生日
    email: "zhang@example.com", // 邮箱
    address: "北京市朝阳区"      // 地址
  },
  
  // 完整的 SQL 查询结果（数组）
  queryResults: [
    {
      Customer_ID: 456,
      Customer_Name: "张三",
      Order_ID: 123,
      Order_Code: "ORD20240101",
      Risk_Items: "血糖偏高; 血压偏高",
      // ... SQL 查询返回的所有字段
    },
    // ... 更多记录（如果 SQL 返回多条）
  ]
}</code></pre>
                </div>
            </div>

            <div class="alert alert-warning">
                <i class="fas fa-lightbulb me-2"></i>
                <strong>提示：</strong>
                <ul class="mb-0 mt-2">
                    <li>SQL 字段名会自动映射到 context 中（如 <code>Customer_ID</code> → <code>customer.ID</code>）</li>
                    <li>如果 SQL 返回多条记录，使用 <code>queryResults</code> 数组访问所有数据</li>
                    <li>通常为单个客户生成一个任务，使用 <code>customer.ID</code> 作为 <code>customerId</code></li>
                </ul>
            </div>

            <h6 class="mt-4"><i class="fas fa-code me-2"></i>脚本示例</h6>
            <pre style="background: #f8f9fa; padding: 1rem; border-radius: 4px; font-size: 0.9rem;"><code>const { order, customer, queryResults } = context;

// 检查是否有查询结果
if (!queryResults || queryResults.length === 0) {
  return { matched: false, tasks: [] };
}

// 提取所有阳性指标
const allRiskItems = queryResults
  .map(row => row.Risk_Items)
  .filter(item => item)
  .join('; ');

return {
  matched: true,
  tasks: [{
    customerId: customer.ID,
    priority: 'high',
    notes: \`发现 \${queryResults.length} 条阳性记录：\${allRiskItems}\`
  }]
};</code></pre>
        `;
    } else {
        // CONFIG 模式
        html += `
            <h6 class="mt-3"><i class="fas fa-cog me-2"></i>配置式查询模式</h6>
            <p class="text-muted">使用配置式查询时，context 包含以下结构：</p>
            
            <div class="card mb-3">
                <div class="card-header bg-light">
                    <strong>context 对象结构</strong>
                </div>
                <div class="card-body">
                    <pre style="background: #f8f9fa; padding: 1rem; border-radius: 4px; font-size: 0.9rem;"><code>{
  // 订单信息
  order: {
    ID: 123,
    userId: 456,
    orderTime: "2024-01-01T10:00:00",
    // ... 其他订单字段
  },
  
  // 客户信息
  customer: {
    ID: 456,
    name: "张三",
    gender: "男",
    // ... 其他客户字段
  },
  
  // 小结数据（如果配置了 Summary 关联）
  summaries: [
    {
      ID: 789,
      diagnosisName: "血糖偏高",
      isCritical: 1,
      // ... 其他小结字段
    }
  ],
  
  // 任务字典信息
  taskDict: {
    id: 1,
    code: "FOLLOWUP_001",
    name: "重大阳性随访",
    // ... 其他字典字段
  }
}</code></pre>
                </div>
            </div>

            <h6 class="mt-4"><i class="fas fa-code me-2"></i>脚本示例</h6>
            <pre style="background: #f8f9fa; padding: 1rem; border-radius: 4px; font-size: 0.9rem;"><code>const { order, customer, summaries } = context;

// 检查是否有重大阳性
const criticalSummaries = summaries.filter(s => s.isCritical === 1);

if (criticalSummaries.length > 0) {
  const diagnosisNames = criticalSummaries
    .map(s => s.diagnosisName)
    .join('、');
  
  return {
    matched: true,
    tasks: [{
      customerId: customer.ID,
      priority: 'high',
      notes: \`重大阳性发现：\${diagnosisNames}\`
    }]
  };
}

return { matched: false, tasks: [] };</code></pre>
        `;
    }

    $('#data-preview-content').html(html);
}

// 显示定时任务/手动触发的数据结构
function showScheduledDataStructure(dataSourceType) {
    const triggerType = $('#trigger-type').val();
    const triggerTypeName = triggerType === 'MANUAL' ? '手动触发' : '定时任务';
    
    let html = `
        <div class="alert alert-info">
            <i class="fas fa-info-circle me-2"></i>
            <strong>触发类型：${triggerTypeName}</strong>
            <p class="mb-0 mt-2">系统会执行查询获取批量数据，然后为每条数据生成任务。</p>
        </div>
    `;

    if (dataSourceType === 'SQL') {
        html += `
            <h6 class="mt-3"><i class="fas fa-database me-2"></i>SQL 查询模式</h6>
            <p class="text-muted">使用原生 SQL 查询时，context 包含以下结构：</p>
            
            <div class="card mb-3">
                <div class="card-header bg-light">
                    <strong>context 对象结构</strong>
                </div>
                <div class="card-body">
                    <pre style="background: #f8f9fa; padding: 1rem; border-radius: 4px; font-size: 0.9rem;"><code>{
  // SQL 查询结果数组
  items: [
    {
      Customer_ID: 456,
      Customer_Name: "张三",
      Gender: "男",
      Birthday: "1990-01-01",
      Order_ID: 123,
      Order_Code: "ORD20240101",
      Order_Time: "2024-01-01",
      Risk_Items: "血糖偏高; 血压偏高",
      // ... SQL 查询返回的所有字段
    },
    {
      Customer_ID: 789,
      Customer_Name: "李四",
      // ... 第二条记录
    },
    // ... 更多记录
  ]
}</code></pre>
                </div>
            </div>

            <div class="alert alert-success">
                <i class="fas fa-check-circle me-2"></i>
                <strong>批量处理：</strong>
                <ul class="mb-0 mt-2">
                    <li><code>items</code> 是一个数组，包含所有 SQL 查询结果</li>
                    <li>可以使用 <code>map()</code>、<code>filter()</code> 等方法处理数据</li>
                    <li>返回的 <code>tasks</code> 数组可以包含多个任务（为多个客户生成）</li>
                    <li>每个任务必须包含 <code>customerId</code> 字段</li>
                </ul>
            </div>

            <h6 class="mt-4"><i class="fas fa-code me-2"></i>脚本示例</h6>
            <pre style="background: #f8f9fa; padding: 1rem; border-radius: 4px; font-size: 0.9rem;"><code>const { items } = context;

// 检查是否有数据
if (!items || items.length === 0) {
  return { matched: false, tasks: [] };
}

console.log(\`查询到 \${items.length} 条记录\`);

// 为每个客户生成一个任务
const tasks = items.map(row => ({
  customerId: row.Customer_ID,
  priority: 'high',
  notes: \`客户：\${row.Customer_Name}<br>\` +
         \`订单号：\${row.Order_Code}<br>\` +
         \`阳性指标：\${row.Risk_Items}<br>\` +
         \`建议尽快复查\`,
  // 可选：指定任务时间
  startDateTime: utils.getDayStart(new Date()),
  endDateTime: utils.getDayEnd(new Date())
}));

return {
  matched: true,
  tasks: tasks
};</code></pre>

            <h6 class="mt-4"><i class="fas fa-filter me-2"></i>条件筛选示例</h6>
            <pre style="background: #f8f9fa; padding: 1rem; border-radius: 4px; font-size: 0.9rem;"><code>const { items } = context;

if (!items || items.length === 0) {
  return { matched: false, tasks: [] };
}

// 只为高风险客户生成任务（阳性指标 >= 3 个）
const tasks = items
  .filter(row => {
    const riskCount = row.Risk_Items ? 
      row.Risk_Items.split(';').length : 0;
    return riskCount >= 3;
  })
  .map(row => ({
    customerId: row.Customer_ID,
    priority: 'urgent',
    notes: \`⚠️ 高风险客户：\${row.Customer_Name}<br>\` +
           \`检出 \${row.Risk_Items.split(';').length} 项阳性指标\`
  }));

return {
  matched: tasks.length > 0,
  tasks: tasks
};</code></pre>

            <h6 class="mt-4"><i class="fas fa-object-group me-2"></i>按客户分组示例</h6>
            <pre style="background: #f8f9fa; padding: 1rem; border-radius: 4px; font-size: 0.9rem;"><code>const { items } = context;

if (!items || items.length === 0) {
  return { matched: false, tasks: [] };
}

// 按客户ID分组（去重）
const customerMap = new Map();

items.forEach(row => {
  const customerId = row.Customer_ID;
  
  if (!customerMap.has(customerId)) {
    customerMap.set(customerId, {
      customerId: customerId,
      customerName: row.Customer_Name,
      orders: [],
      allRiskItems: []
    });
  }
  
  const customer = customerMap.get(customerId);
  customer.orders.push(row.Order_Code);
  customer.allRiskItems.push(row.Risk_Items);
});

// 为每个客户生成一个任务
const tasks = Array.from(customerMap.values()).map(customer => ({
  customerId: customer.customerId,
  priority: 'high',
  notes: \`客户：\${customer.customerName}<br>\` +
         \`相关订单：\${customer.orders.join(', ')}<br>\` +
         \`阳性指标：\${customer.allRiskItems.join('; ')}\`
}));

return {
  matched: true,
  tasks: tasks
};</code></pre>
        `;
    } else {
        // CONFIG 模式
        html += `
            <h6 class="mt-3"><i class="fas fa-cog me-2"></i>配置式查询模式</h6>
            <p class="text-muted">使用配置式查询时，context 包含以下结构：</p>
            
            <div class="card mb-3">
                <div class="card-header bg-light">
                    <strong>context 对象结构</strong>
                </div>
                <div class="card-body">
                    <pre style="background: #f8f9fa; padding: 1rem; border-radius: 4px; font-size: 0.9rem;"><code>{
  // 查询结果数组
  items: [
    {
      // 根据数据源配置返回的字段
      ID: 123,
      name: "张三",
      // ... 其他配置的字段
    },
    // ... 更多记录
  ]
}</code></pre>
                </div>
            </div>

            <h6 class="mt-4"><i class="fas fa-code me-2"></i>脚本示例</h6>
            <pre style="background: #f8f9fa; padding: 1rem; border-radius: 4px; font-size: 0.9rem;"><code>const { items } = context;

if (!items || items.length === 0) {
  return { matched: false, tasks: [] };
}

// 为每条记录生成任务
const tasks = items.map(item => ({
  customerId: item.customerId,  // 确保数据源配置中包含 customerId
  priority: 'normal',
  notes: \`定时任务提醒\`
}));

return {
  matched: true,
  tasks: tasks
};</code></pre>
        `;
    }

    // 添加工具函数说明
    html += `
        <h6 class="mt-4"><i class="fas fa-tools me-2"></i>可用的工具函数（utils）</h6>
        <div class="card">
            <div class="card-body">
                <pre style="background: #f8f9fa; padding: 1rem; border-radius: 4px; font-size: 0.9rem;"><code>// 日期工具
utils.now()                          // 获取当前时间
utils.addDays(date, days)            // 日期加天数
utils.addMonths(date, months)        // 日期加月数
utils.daysBetween(date1, date2)      // 计算两个日期间隔天数
utils.formatDate(date, 'YYYY-MM-DD') // 格式化日期
utils.getDayStart(date)              // 获取当天开始时间 00:00:00
utils.getDayEnd(date)                // 获取当天结束时间 23:59:59
utils.getNextDayStart(date)          // 获取下一天开始时间
utils.getNextDayEnd(date)            // 获取下一天结束时间

// 数据处理工具
utils.sum(array, 'fieldName')        // 求和
utils.avg(array, 'fieldName')        // 求平均值
utils.max(array, 'fieldName')        // 求最大值
utils.min(array, 'fieldName')        // 求最小值
utils.count(array)                   // 计数

// 字符串工具
utils.contains(str, keyword)         // 检查是否包含关键字
utils.isEmpty(str)                   // 检查是否为空</code></pre>
            </div>
        </div>
    `;

    $('#data-preview-content').html(html);
}

function saveRule(callback) {
    const script = scriptEditor.getValue();
    const dataSourceType = $('#data-source-type').val();
    
    let dataSourceConfig = null;
    let rawSql = null;

    // 根据数据源类型获取相应的配置
    if (dataSourceType === 'SQL') {
        rawSql = sqlEditor.getValue();
        if (!rawSql || !rawSql.trim()) {
            alert('SQL查询语句不能为空');
            return;
        }
    } else {
        const dataSourceText = dataSourceEditor.getValue();
        // 验证数据源配置JSON
        try {
            dataSourceConfig = JSON.parse(dataSourceText);
        } catch (e) {
            alert('数据源配置JSON格式错误：' + e.message);
            return;
        }
    }

    // 获取多选框选中的值
    const checkTaskCodes = $('#check-task-codes').val() || [];

    const ruleData = {
        description: $('#description').val(),
        trigger_type: $('#trigger-type').val(),
        task_dict_id: parseInt($('#task-dict-id').val()),
        priority: parseInt($('#priority').val()),
        stop_on_match: $('#stop-on-match').is(':checked'),
        enabled: $('#enabled').is(':checked'),
        deduplication_strategy: $('#deduplication-strategy').val(),
        check_task_codes: checkTaskCodes,
        merge_config: {
            strategy: $('#merge-strategy').val(),
            note_template: $('#merge-note-template').val()
        },
        data_source_type: dataSourceType,
        data_source_config: dataSourceConfig,
        raw_sql: rawSql,
        script: script,
        security_config: {
            timeout: 5000
        }
    };

    const method = ruleId ? 'PUT' : 'POST';
    const url = ruleId ? `${API_BASE}/${ruleId}` : API_BASE;

    $.ajax({
        url: url,
        method: method,
        contentType: 'application/json',
        data: JSON.stringify(ruleData),
        success: (response) => {
            if (response.success) {
                // 如果是创建新规则，更新全局ruleId
                if (!ruleId && response.data && response.data.id) {
                    ruleId = response.data.id;
                }

                if (callback && typeof callback === 'function') {
                    // 有回调函数，不显示alert和跳转
                    callback();
                } else {
                    alert(ruleId ? '规则更新成功！' : '规则创建成功！');
                    window.location.href = '/followup-task-rules';
                }
            } else {
                alert('保存失败：' + (response.message || '未知错误'));
            }
        },
        error: (xhr) => {
            const error = xhr.responseJSON?.message || '保存失败';
            alert('保存失败：' + error);
        }
    });
}

function testRule() {
    console.log('=== 开始测试规则 ===');
    const triggerType = $('#trigger-type').val();
    console.log('触发类型:', triggerType);

    if (triggerType === 'ORDER_SYNC') {
        console.log('执行订单同步规则测试');
        testOrderSyncRule();
    } else if (triggerType === 'SCHEDULED') {
        console.log('执行定时任务规则测试');
        testScheduledRule();
    } else if (triggerType === 'MANUAL') {
        console.log('执行手动触发规则测试');
        testManualRule();
    } else {
        console.warn('未选择触发类型');
        alert('请先选择触发类型');
    }
}

function testOrderSyncRule() {
    console.log('=== 订单同步规则测试 ===');
    // 订单同步类型：需要输入orderId
    const orderId = prompt('请输入要测试的订单ID：', '');

    if (!orderId) {
        console.log('用户取消输入订单ID');
        return;
    }

    console.log('输入的订单ID:', orderId);
    const orderIdNum = parseInt(orderId);
    if (isNaN(orderIdNum)) {
        console.error('订单ID格式错误:', orderId);
        alert('订单ID必须是数字');
        return;
    }

    console.log('解析后的订单ID:', orderIdNum);
    console.log('当前规则ID:', ruleId);

    // 如果是新建规则，需要先保存
    if (!ruleId) {
        console.log('新规则需要先保存');
        if (!confirm('测试前需要先保存规则，是否继续？')) {
            console.log('用户取消保存');
            return;
        }
        console.log('开始保存规则...');
        saveRule(() => {
            console.log('规则保存成功，新规则ID:', ruleId);
            executeOrderSyncTest(ruleId, orderIdNum);
        });
    } else {
        executeOrderSyncTest(ruleId, orderIdNum);
    }
}

function executeOrderSyncTest(id, orderId) {
    console.log('=== 执行订单同步测试API ===');
    console.log('规则ID:', id);
    console.log('订单ID:', orderId);

    const requestData = {
        orderId: orderId,
        username: 'test-user'
    };
    console.log('请求数据:', JSON.stringify(requestData, null, 2));

    const apiUrl = `${API_BASE}/${id}/execute`;
    console.log('API地址:', apiUrl);

    $.ajax({
        url: apiUrl,
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(requestData),
        success: (response) => {
            console.log('API响应成功');
            console.log('响应数据:', JSON.stringify(response, null, 2));
            if (response.success) {
                console.log('测试结果:', response.data);
                displayTestResults([response.data], 'ORDER_SYNC');
            } else {
                console.error('API返回失败:', response.message);
                showErrorModal('测试失败', response.message || '未知错误');
            }
        },
        error: (xhr) => {
            console.error('API调用失败');
            console.error('状态码:', xhr.status);
            console.error('响应:', xhr.responseText);
            const error = xhr.responseJSON?.message || '测试失败';
            showErrorModal('测试失败', error);
        }
    });
}

function testScheduledRule() {
    console.log('=== 定时任务规则测试 ===');

    // 如果是新建规则，需要先保存
    if (!ruleId) {
        console.log('新规则需要先保存');
        if (!confirm('测试前需要先保存规则，是否继续？')) {
            console.log('用户取消保存');
            return;
        }
        console.log('开始保存规则...');
        saveRule(() => {
            console.log('规则保存成功，新规则ID:', ruleId);
            executeScheduledTest(ruleId);
        });
    } else {
        executeScheduledTest(ruleId);
    }
}

function executeScheduledTest(id) {
    console.log('=== 执行定时任务测试 ===');
    console.log('规则ID:', id);

    // 询问是否使用测试时间
    const useTestTime = confirm(
        '是否使用测试时间？\n\n' +
        '点击"确定"：输入测试时间（用于模拟特定时间点的任务生成）\n' +
        '点击"取消"：使用当前时间'
    );

    let testTime = null;

    if (useTestTime) {
        // 获取当前时间作为默认值
        const now = new Date();
        const defaultTime = now.toISOString().slice(0, 16); // 格式：YYYY-MM-DDTHH:mm

        testTime = prompt(
            '请输入测试时间（格式：YYYY-MM-DD HH:mm:ss）\n\n例如：2024-11-17 10:00:00',
            defaultTime.replace('T', ' ') + ':00'
        );

        if (!testTime) {
            console.log('用户取消输入测试时间');
            return;
        }

        // 验证时间格式
        if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(testTime)) {
            alert('时间格式错误，请使用格式：YYYY-MM-DD HH:mm:ss');
            return;
        }
    }

    console.log('测试时间:', testTime || '当前时间');

    const requestData = {
        ruleId: id,
        username: 'test-user',
        testTime: testTime
    };
    console.log('请求数据:', JSON.stringify(requestData, null, 2));

    const apiUrl = `${API_BASE}/${id}/test-scheduled`;
    console.log('API地址:', apiUrl);

    // 显示加载提示
    $('#test-result-content').html(
        '<div class="text-center"><i class="fas fa-spinner fa-spin fa-2x"></i><p class="mt-2">正在执行规则测试...</p></div>'
    );
    $('#testResultModal').modal('show');

    $.ajax({
        url: apiUrl,
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(requestData),
        success: (response) => {
            console.log('API响应成功');
            console.log('响应数据:', JSON.stringify(response, null, 2));
            if (response.success) {
                console.log('测试结果:', response.data);
                displayTestResults([response.data], 'SCHEDULED');
            } else {
                console.error('API返回失败:', response.message);
                showErrorModal('测试失败', response.message || '未知错误');
            }
        },
        error: (xhr) => {
            console.error('API调用失败');
            console.error('状态码:', xhr.status);
            console.error('响应:', xhr.responseText);
            const error = xhr.responseJSON?.message || '测试失败';
            showErrorModal('测试失败', error);
        }
    });
}

function testManualRule() {
    console.log('=== 手动触发规则测试 ===');

    // 如果是新建规则，需要先保存
    if (!ruleId) {
        console.log('新规则需要先保存');
        if (!confirm('测试前需要先保存规则，是否继续？')) {
            console.log('用户取消保存');
            return;
        }
        console.log('开始保存规则...');
        saveRule(() => {
            console.log('规则保存成功，新规则ID:', ruleId);
            executeManualTest(ruleId);
        });
    } else {
        executeManualTest(ruleId);
    }
}

function executeManualTest(id) {
    console.log('=== 执行手动触发测试 ===');
    console.log('规则ID:', id);

    // 询问是否使用测试时间
    const useTestTime = confirm(
        '是否使用测试时间？\n\n' +
        '点击"确定"：输入测试时间（用于模拟特定时间点的任务生成）\n' +
        '点击"取消"：使用当前时间'
    );

    let testTime = null;

    if (useTestTime) {
        // 获取当前时间作为默认值
        const now = new Date();
        const defaultTime = now.toISOString().slice(0, 16); // 格式：YYYY-MM-DDTHH:mm

        testTime = prompt(
            '请输入测试时间（格式：YYYY-MM-DD HH:mm:ss）\n\n例如：2024-11-17 10:00:00',
            defaultTime.replace('T', ' ') + ':00'
        );

        if (testTime === null) {
            console.log('用户取消输入测试时间');
            return;
        }

        // 验证时间格式
        if (testTime && !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(testTime)) {
            alert('时间格式错误，请使用格式：YYYY-MM-DD HH:mm:ss');
            return;
        }
    }

    console.log('测试时间:', testTime || '当前时间');

    const requestData = {
        username: 'test-user',
        testTime: testTime
    };
    console.log('请求数据:', JSON.stringify(requestData, null, 2));

    const apiUrl = `${API_BASE}/${id}/execute-manual`;
    console.log('API地址:', apiUrl);

    // 显示加载提示
    $('#test-result-content').html(
        '<div class="text-center"><i class="fas fa-spinner fa-spin fa-2x"></i><p class="mt-2">正在执行规则测试...</p></div>'
    );
    $('#testResultModal').modal('show');

    $.ajax({
        url: apiUrl,
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(requestData),
        success: (response) => {
            console.log('API响应成功');
            console.log('响应数据:', JSON.stringify(response, null, 2));
            if (response.success) {
                console.log('测试结果:', response.data);
                displayTestResults([response.data], 'MANUAL');
            } else {
                console.error('API返回失败:', response.message);
                showErrorModal('测试失败', response.message || '未知错误');
            }
        },
        error: (xhr) => {
            console.error('API调用失败');
            console.error('状态码:', xhr.status);
            console.error('响应:', xhr.responseText);
            const error = xhr.responseJSON?.message || '测试失败';
            showErrorModal('测试失败', error);
        }
    });
}

// 测试所有规则
function testAllRules() {
    console.log('=== 开始测试所有规则 ===');

    // 获取订单ID
    const orderId = prompt('请输入订单ID：');

    if (!orderId) {
        console.warn('用户取消输入或订单ID为空');
        return;
    }

    console.log('订单ID:', orderId);

    // 显示加载提示
    $('#test-result-content').html('<div class="text-center"><i class="fas fa-spinner fa-spin fa-2x"></i><p class="mt-2">正在测试所有规则...</p></div>');
    $('#testResultModal').modal('show');

    // 调用测试所有规则的API
    $.ajax({
        url: `${API_BASE}/test-all`,
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({
            orderId: parseInt(orderId)
        }),
        success: (response) => {
            console.log('API响应成功');
            console.log('响应数据:', JSON.stringify(response, null, 2));
            if (response.success) {
                console.log('测试结果:', response.data);
                // response.data 是一个数组，包含所有规则的执行结果
                displayTestResults(response.data, 'ORDER_SYNC');
            } else {
                console.error('API返回失败:', response.message);
                showErrorModal('测试失败', response.message || '未知错误');
            }
        },
        error: (xhr) => {
            console.error('API调用失败');
            console.error('状态码:', xhr.status);
            console.error('响应:', xhr.responseText);
            const error = xhr.responseJSON?.message || '测试所有规则失败';
            showErrorModal('测试失败', error);
        }
    });
}

function displayTestResults(results, triggerType) {
    console.log('=== 显示测试结果 ===');
    console.log('结果数量:', results ? results.length : 0);
    console.log('触发类型:', triggerType);

    if (!results || results.length === 0) {
        console.warn('无测试结果');
        showErrorModal('测试结果', '未返回测试结果');
        return;
    }

    let html = '';

    results.forEach((result, index) => {
        console.log(`处理结果 ${index + 1}:`, result);

        if (results.length > 1) {
            const displayName = result.taskDictName || result.description || (result.ruleId ? `规则 #${result.ruleId}` : `规则 ${index + 1}`);
            const idInfo = result.ruleId ? ` <span class="small opacity-75 ms-2">#${result.ruleId}</span>` : '';

            html += `<div class="alert alert-info mb-3">`;
            html += `<h6 class="mb-0 d-flex align-items-center"><i class="fas fa-file-code me-2"></i>${displayName}${idInfo}</h6>`;

            if (result.description && result.description !== displayName) {
                html += `<div class="mt-1 small text-muted">${result.description}</div>`;
            }
            html += `</div>`;
        }

        // 匹配状态
        const matchedClass = result.matched ? 'success' : 'warning';
        const matchedIcon = result.matched ? 'check-circle' : 'times-circle';
        const matchedText = result.matched ? '匹配成功' : '不匹配';

        html += `<div class="alert alert-${matchedClass} d-flex align-items-center mb-3" role="alert">`;
        html += `<i class="fas fa-${matchedIcon} me-2"></i>`;
        html += `<div>`;
        html += `<strong>${matchedText}</strong>`;

        // 如果不匹配或被跳过，显示原因
        if (!result.matched && result.reason) {
            html += `<div class="mt-2" style="font-size: 14px;">`;
            html += `<i class="fas fa-info-circle me-1"></i>原因：${result.reason}`;
            html += `</div>`;
        }

        html += `</div>`;
        html += `</div>`;

        // 基本信息
        html += '<div class="table-responsive mb-3">';
        html += '<table class="table table-sm table-bordered">';
        html += '<tbody>';

        if (result.ruleId) {
            html += `<tr><th width="150">规则ID</th><td>${result.ruleId}</td></tr>`;
        }

        if (result.taskDictName) {
            html += `<tr><th>任务类型</th><td>${result.taskDictName}</td></tr>`;
        }

        if (result.description && results.length === 1) {
            html += `<tr><th>描述</th><td>${result.description}</td></tr>`;
        }

        if (result.executionTime !== undefined) {
            html += `<tr><th>执行时间</th><td>${result.executionTime}ms</td></tr>`;
        }

        const taskCount = result.tasksGenerated || (result.tasks ? result.tasks.length : 0);
        html += `<tr><th>生成任务数</th><td>${taskCount}</td></tr>`;

        html += '</tbody></table></div>';

        // 任务详情
        const tasks = result.tasks || [];
        if (tasks.length > 0) {
            html += '<h6 class="mt-3"><i class="fas fa-tasks me-2"></i>任务详情</h6>';
            tasks.forEach((task, idx) => {
                html += `<div class="card mb-2">`;
                html += `<div class="card-header">任务 ${idx + 1}</div>`;
                html += `<div class="card-body"><pre class="mb-0" style="font-size: 12px;">${JSON.stringify(task, null, 2)}</pre></div>`;
                html += `</div>`;
            });
        }

        // 控制台输出
        if (result.logs && result.logs.length > 0) {
            html += '<h6 class="mt-3"><i class="fas fa-terminal me-2"></i>控制台输出</h6>';
            html += '<div class="alert alert-secondary">';
            html += '<pre class="mb-0" style="font-size: 12px;">';
            result.logs.forEach(log => {
                html += log + '\n';
            });
            html += '</pre></div>';
        }

        // 错误信息
        if (result.error) {
            html += '<div class="alert alert-danger mt-3">';
            html += `<i class="fas fa-exclamation-triangle me-2"></i><strong>错误：</strong> ${result.error}`;
            html += '</div>';
        }

        if (results.length > 1 && index < results.length - 1) {
            html += '<hr>';
        }
    });

    // 显示模态框
    $('#test-result-content').html(html);
    $('#testResultModal').modal('show');

    console.log('测试结果模态框已显示');
}

function showErrorModal(title, message) {
    console.error('显示错误:', title, message);
    const html = `
        <div class="alert alert-danger" role="alert">
            <i class="fas fa-exclamation-triangle me-2"></i>
            <strong>${title}</strong>
            <p class="mb-0 mt-2">${message}</p>
        </div>
    `;
    $('#test-result-content').html(html);
    $('#testResultModal').modal('show');
}

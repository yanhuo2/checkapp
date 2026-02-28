// 任务管理相关函数

// ================================
// AB类任务配置（从系统配置动态加载）
// ================================
window.abTaskDictCode = window.abTaskDictCode || 'critical_abnormal_followup';

(async function loadAbTaskDictCode() {
    try {
        const resp = await fetch('/system-config/value/followup.ab_task_dict_code');
        if (resp.ok) {
            const data = await resp.json();
            if (data && data.value) {
                window.abTaskDictCode = data.value;
            }
        }
    } catch (e) {
        console.warn('加载 AB 类任务配置失败，使用默认值:', window.abTaskDictCode);
    }
})();

// ================================
// 常量定义
// ================================

// 任务状态映射
const TASK_STATUS_MAP = {
    'pending': { text: '待处理', class: 'status-pending', bgClass: 'bg-warning' },
    'processing': { text: '处理中', class: 'status-processing', bgClass: 'bg-info' },
    'completed': { text: '已完成', class: 'status-completed', bgClass: 'bg-success' },
    'cancelled': { text: '已取消', class: 'status-cancelled', bgClass: 'bg-secondary' }
};

/**
 * 格式化通话时长
 */
function formatCallDuration(seconds) {
    if (!seconds || seconds <= 0) return '-';

    seconds = parseInt(seconds);
    if (isNaN(seconds)) return '-';

    if (seconds < 60) {
        return `${seconds}秒`;
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    if (minutes < 60) {
        return remainingSeconds > 0 ? `${minutes}分${remainingSeconds}秒` : `${minutes}分`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    let result = `${hours}小时`;
    if (remainingMinutes > 0) result += `${remainingMinutes}分`;
    if (remainingSeconds > 0) result += `${remainingSeconds}秒`;

    return result;
}

/**
 * 根据通话状态获取CSS类
 */
function getCallStatusClass(status) {
    if (!status) return '';

    const statusText = status.toString().toLowerCase();

    if (statusText.includes('接通') || statusText.includes('成功')) {
        return 'connected';
    } else if (statusText.includes('未接') || statusText.includes('无应答')) {
        return 'no-answer';
    } else if (statusText.includes('忙线') || statusText.includes('占线')) {
        return 'busy';
    } else if (statusText.includes('关机') || statusText.includes('停机') || statusText.includes('空号')) {
        return 'unreachable';
    }

    return '';
}

/**
 * 获取客户信息
 */
function getCustomerInfo(task) {
    const customer = task.customer || {};
    return {
        name: customer.name || `客户${task.customer_id}`,
        phone: customer.phone || '未知电话',
        groupName: customer.groupName || customer.group_name || task.recent_group_name || '-'
    };
}

/**
 * 格式化日期为 YYYY-MM-DD 格式
 * 支持 Date 对象和日期字符串
 * @param {Date|string} date - 日期对象或日期字符串
 * @returns {string} 格式化的日期字符串
 */
function formatDate(date) {
    if (!date) {
        return '';
    }

    // 如果传入的是字符串，先转换为 Date 对象
    let dateObj;
    if (typeof date === 'string') {
        dateObj = new Date(date);
    } else if (date instanceof Date) {
        dateObj = date;
    } else {
        return '';
    }

    // 检查日期是否有效
    if (isNaN(dateObj.getTime())) {
        return '';
    }

    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * 获取任务的日期键（只保留日期部分，忽略时间）
 */
function getTaskDateKey(task) {
    if (task.startDateTime) {
        const taskDate = new Date(task.startDateTime);
        if (isNaN(taskDate.getTime())) {
            // 如果日期无效，使用今天
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            return formatDate(today);
        }
        taskDate.setHours(0, 0, 0, 0);
        return formatDate(taskDate);
    } else {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return formatDate(today);
    }
}

// 在 DOM 完成加载后确保多选下拉被初始化（作为兜底）
document.addEventListener('DOMContentLoaded', function () {
    try {
        if (typeof initFilterMultiselect === 'function') {
            initFilterMultiselect();
        }
    } catch (e) {
        console.warn('initFilterMultiselect 初始化失败（兜底）', e);
    }
});

// 全局工具：关闭所有自定义多选下拉（用于在点击筛选输入等时自动关闭）
function closeAllFilterDropdowns() {
    const dropdowns = document.querySelectorAll('.custom-multiselect-dropdown[data-parent-id]');
    dropdowns.forEach(dd => {
        const parentId = dd.dataset.parentId;
        const container = parentId ? document.getElementById(parentId) : dd.parentElement;
        if (!container) return;
        // move back if appended to body
        if (dd.parentElement !== container) {
            try {
                container.appendChild(dd);
            } catch (e) {
                // ignore
            }
        }
        dd.style.position = '';
        dd.style.left = '';
        dd.style.top = '';
        dd.style.width = '';
        dd.style.display = '';
        container.classList.remove('open');
    });
}

// 绑定点击/聚焦到筛选表单输入时关闭下拉
document.addEventListener('DOMContentLoaded', function () {
    try {
        const selectors = [
            '#filter-start-time',
            '#filter-end-time',
            '#filter-customer-name',
            '#filter-customer-phone',
            '#filter-biz-type',
            '#filter-sub-biz-type',
            '#filter-check-group-name',
            '#filter-staff',
            '#filter-task-type',
            '#filter-status'
        ];
        selectors.forEach(sel => {
            const el = document.querySelector(sel);
            if (el) {
                el.addEventListener('focus', closeAllFilterDropdowns);
                el.addEventListener('click', closeAllFilterDropdowns);
            }
        });
        // 另外对整个卡片内的输入做捕获
        const filterCard = document.querySelector('.filter-card');
        if (filterCard) {
            filterCard.addEventListener('click', function (e) {
                const target = e.target;
                if (target && (target.matches('input') || target.matches('select') || target.matches('textarea'))) {
                    closeAllFilterDropdowns();
                }
            }, true);
        }
    } catch (e) {
        console.warn('绑定关闭下拉事件失败', e);
    }
});

// ================================
// 本地API功能
// ================================

// API 相关全局变量
let taskCategories = {}; // 任务分类数据
let currentSelectedTaskId = null; // 当前选中的任务分类ID
window.useLocalAPI = false; // 本地API数据源标志

// 分页相关全局变量
let taskCurrentPage = 1; // 当前页码
let taskPageSize = 10; // 每页显示条数
let taskTotalRecords = 0; // 总记录数
let taskTotalPages = 0; // 总页数

// ================================
// 状态管理 - 保存和恢复
// ================================

/**
 * 保存当前页面状态到 sessionStorage
 */
function savePageState() {
    try {
        const state = {
            // 筛选条件
            filters: {
                startDateTime: currentFilters.startDateTime ? (currentFilters.startDateTime instanceof Date ? currentFilters.startDateTime.toISOString() : currentFilters.startDateTime) : null,
                endDateTime: currentFilters.endDateTime ? (currentFilters.endDateTime instanceof Date ? currentFilters.endDateTime.toISOString() : currentFilters.endDateTime) : null,
                status: Array.isArray(currentFilters.status) ? currentFilters.status : (currentFilters.status ? [currentFilters.status] : []),
                taskType: Array.isArray(currentFilters.taskType) ? currentFilters.taskType : (currentFilters.taskType ? [currentFilters.taskType] : []),
                abnormalClass: Array.isArray(currentFilters.abnormalClass) ? currentFilters.abnormalClass : (currentFilters.abnormalClass ? [currentFilters.abnormalClass] : []),
                customerName: currentFilters.customerName || '',
                customerPhone: currentFilters.customerPhone || '',
                staffId: currentFilters.staffId || '',
                bizType: currentFilters.bizType || '',
                subBizType: currentFilters.subBizType || '',
                groupId: currentFilters.groupId || ''
            },
            // 卡片筛选条件（用于分页时保持卡片的日期范围）
            categoryFilters: currentCategoryFilters ? {
                startDateTime: currentCategoryFilters.startDateTime ? (currentCategoryFilters.startDateTime instanceof Date ? currentCategoryFilters.startDateTime.toISOString() : currentCategoryFilters.startDateTime) : null,
                endDateTime: currentCategoryFilters.endDateTime ? (currentCategoryFilters.endDateTime instanceof Date ? currentCategoryFilters.endDateTime.toISOString() : currentCategoryFilters.endDateTime) : null,
                taskType: currentCategoryFilters.taskType || ''
            } : null,
            // 分页信息
            pagination: {
                currentPage: taskCurrentPage,
                pageSize: taskPageSize
            },
            // 当前选中的任务分类
            currentTaskId: currentSelectedTaskId,
            // 是否处于筛选模式
            isFilterMode: window.originalTaskCategories !== undefined && window.originalTaskCategories !== null,
            // 时间戳
            timestamp: Date.now()
        };

        sessionStorage.setItem('followupTaskState', JSON.stringify(state));
        console.log('✅ 页面状态已保存:', state);
    } catch (error) {
        console.error('保存页面状态失败:', error);
    }
}

/**
 * 从 sessionStorage 恢复页面状态
 * @returns {Object|null} 恢复的状态对象，如果没有保存的状态则返回 null
 */
function restorePageState() {
    try {
        const stateJson = sessionStorage.getItem('followupTaskState');
        if (!stateJson) {
            console.log('没有找到保存的页面状态');
            return null;
        }

        const state = JSON.parse(stateJson);

        // 检查状态是否过期（超过1小时）
        const now = Date.now();
        const oneHour = 60 * 60 * 1000;
        if (state.timestamp && (now - state.timestamp > oneHour)) {
            console.log('保存的状态已过期，清除状态');
            sessionStorage.removeItem('followupTaskState');
            return null;
        }

        console.log('✅ 恢复页面状态:', state);
        return state;
    } catch (error) {
        console.error('恢复页面状态失败:', error);
        return null;
    }
}

/**
 * 清除保存的页面状态
 */
function clearPageState() {
    try {
        sessionStorage.removeItem('followupTaskState');
        console.log('✅ 页面状态已清除');
    } catch (error) {
        console.error('清除页面状态失败:', error);
    }
}

function getCustomerId(customerId, idNumber, jobId, customerName) {
    fetch(`/by-customer-number/${idNumber}`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`API请求失败: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log(data, 'res.data.ID')
            if (!data.ID) {
                showMessage(customerName + '客户数据未同步', 'error')
            } else {
                openCustomerHealth(data.ID, 'customers', customerId, jobId)
            }
        }).catch(e => {
            console.log(e, 'eee')
            // 如果是会话过期，已经在上面处理了
            if (e.message !== 'SESSION_EXPIRED') {
                showMessage('获取客户数据失败', 'error');
            }
        });
}


/**
 * 生成客户配合度星级评分HTML（兼容性函数）
 * @param {number} level - 配合度等级 (0-5)
 */
function generateCooperationStars(level) {
    const maxStars = 5;
    let starsHtml = '';

    for (let i = 1; i <= maxStars; i++) {
        if (i <= level) {
            starsHtml += '<i class="fas fa-star text-warning"></i>';
        } else {
            starsHtml += '<i class="far fa-star text-muted"></i>';
        }
    }

    return `<div class="star-rating" title="配合度: ${level}/5">${starsHtml}</div>`;
}

/**
 * 处理日期范围变化 - 统一入口
 */
function handleDateRangeChange() {
    // 调用新的筛选功能
    if (typeof applyFilters === 'function') {
        applyFilters();
    }
}




/**
 * 获取默认日期范围（从今天往前数一个月，包括今天）
 * 例如：如果今天是 2024-01-15，则返回 2023-12-15 00:00:00 到 2024-01-15 23:59:59
 * @returns {Object} 包含 startDateTime 和 endDateTime 的对象
 */
function getDefaultDateRange() {
    const today = new Date();
    today.setHours(23, 59, 59, 999); // 设置为今天的结束时间（包括今天）

    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1); // 从今天往前数一个月
    oneMonthAgo.setHours(0, 0, 0, 0); // 设置为一个月前的开始时间

    return {
        startDateTime: oneMonthAgo,
        endDateTime: today
    };
}

/**
 * 初始化头部筛选的自定义多选下拉（任务状态和任务类型）
 * - 基于页面上隐藏的 <select multiple> 渲染复选下拉
 * - 勾选会同步到隐藏 select，并保存到 localStorage
 * - 恢复优先使用 sessionStorage 中的页面状态，其次使用 localStorage
 */
function initFilterMultiselect() {
    try {
        const multiselects = [
            { selectId: 'filter-status', containerId: 'filter-status-container', storageKey: 'followup_filter_status', placeholder: '全部状态', allLabel: '全部状态' },
            { selectId: 'filter-task-type', containerId: 'filter-task-type-container', storageKey: 'followup_filter_task_type', placeholder: '全部类型', allLabel: '全部类型' },
            { selectId: 'filter-abnormal-class', containerId: 'filter-abnormal-class-container', storageKey: 'followup_filter_abnormal_class', placeholder: '全部', allLabel: '全部' }
        ];

        multiselects.forEach(cfg => {
            const selectEl = document.getElementById(cfg.selectId);
            const container = document.getElementById(cfg.containerId);
            if (!selectEl || !container) return;

            const input = container.querySelector('.custom-multiselect-input');
            const dropdown = container.querySelector('.custom-multiselect-dropdown');
            // 记录父容器 id，便于将 dropdown 从 body 移回容器
            try { dropdown.dataset.parentId = cfg.containerId; } catch (e) { }
            const placeholderEl = container.querySelector('.custom-multiselect-placeholder');

            // 渲染下拉选项
            function renderOptions() {
                dropdown.innerHTML = '';
                // Render "全部" placeholder first if exists
                const optionsArray = Array.from(selectEl.options);
                const placeholderOpt = optionsArray.find(o => o.value === '');
                if (placeholderOpt) {
                    const optionDiv = document.createElement('div');
                    optionDiv.className = 'custom-multiselect-option select-all';
                    optionDiv.dataset.value = placeholderOpt.value;
                    optionDiv.dataset.name = placeholderOpt.textContent || '';
                    optionDiv.innerHTML = `
                        <label style="display:flex;align-items:center;gap:8px;margin:6px 10px;">
                            <input type="checkbox" style="margin:0; pointer-events:none;" ${placeholderOpt.selected ? 'checked' : ''}>
                            <span style="flex:1">${placeholderOpt.textContent}</span>
                        </label>
                    `;
                    if (placeholderOpt.selected) optionDiv.classList.add('selected');
                    dropdown.appendChild(optionDiv);
                }
                // Render other options
                optionsArray.filter(o => o.value !== '').forEach(opt => {
                    const value = opt.value;
                    const name = opt.textContent || opt.label || value;
                    const optionDiv = document.createElement('div');
                    optionDiv.className = 'custom-multiselect-option';
                    optionDiv.dataset.value = value;
                    optionDiv.dataset.name = name;
                    optionDiv.innerHTML = `
                        <label style="display:flex;align-items:center;gap:8px;margin:6px 10px;">
                            <input type="checkbox" style="margin:0; pointer-events:none;" ${opt.selected ? 'checked' : ''}>
                            <span style="flex:1">${name}</span>
                        </label>
                    `;
                    if (opt.selected) optionDiv.classList.add('selected');
                    // add click handler on the whole optionDiv/label so clicking anywhere toggles
                    dropdown.appendChild(optionDiv);
                    // 点击由下方的委托处理，不在此单独绑定 label 事件（避免重复触发）
                });
            }

            function updateDisplayText() {
                const allOptionDivs = Array.from(dropdown.querySelectorAll('.custom-multiselect-option')).filter(d => d.dataset.value !== '');
                const selectedOptionDivs = allOptionDivs.filter(d => d.classList.contains('selected'));
                const selectedNames = selectedOptionDivs.map(o => o.dataset.name).filter(Boolean);
                if (selectedNames.length === 0) {
                    placeholderEl.textContent = cfg.placeholder;
                } else if (selectedNames.length === allOptionDivs.length) {
                    // all selected -> show placeholder text (全部)
                    placeholderEl.textContent = cfg.placeholder;
                } else if (selectedNames.length > 3) {
                    placeholderEl.textContent = `已选择 ${selectedNames.length} 项`;
                } else {
                    placeholderEl.textContent = selectedNames.join('、');
                }
            }

            function syncSelectionToSelectAndStorage(arrValues) {
                // 过滤掉占位的空值（value === ''），只保留真实选项
                const rawValues = Array.isArray(arrValues)
                    ? arrValues
                    : Array.from(dropdown.querySelectorAll('.custom-multiselect-option.selected')).map(o => o.dataset.value);
                const selectedValues = rawValues.filter(v => v !== '' && v !== null && v !== undefined);

                // 更新原始 select 的选中状态
                Array.from(selectEl.options).forEach(opt => {
                    opt.selected = selectedValues.includes(opt.value);
                });

                // 更新全局 currentFilters
                if (cfg.selectId === 'filter-status') {
                    currentFilters.status = selectedValues;
                } else if (cfg.selectId === 'filter-task-type') {
                    currentFilters.taskType = selectedValues;
                } else if (cfg.selectId === 'filter-abnormal-class') {
                    currentFilters.abnormalClass = selectedValues;
                }

                // 保存到 localStorage
                try {
                    localStorage.setItem(cfg.storageKey, JSON.stringify(selectedValues));
                } catch (e) {
                    console.warn('保存筛选到 localStorage 失败', e);
                }
            }

            // 下拉定位与打开/关闭（将 dropdown 临时放到 body 以避免被父容器裁剪）
            let isDropdownAppendedToBody = false;
            function repositionDropdown() {
                try {
                    const rect = container.getBoundingClientRect();
                    dropdown.style.left = rect.left + 'px';
                    dropdown.style.top = (rect.bottom + 6) + 'px';
                    dropdown.style.width = Math.max(rect.width, 240) + 'px';
                } catch (e) {
                    // ignore
                }
            }

            function openDropdown() {
                container.classList.add('open');
                // append to body to avoid clipping
                if (!isDropdownAppendedToBody) {
                    document.body.appendChild(dropdown);
                    dropdown.style.position = 'absolute';
                    // ensure dropdown is above other UI elements and accepts pointer events
                    dropdown.style.zIndex = '9999';
                    dropdown.style.pointerEvents = 'auto';
                    dropdown.style.display = 'block';
                    isDropdownAppendedToBody = true;
                    repositionDropdown();
                    window.addEventListener('resize', repositionDropdown);
                    window.addEventListener('scroll', repositionDropdown, true);
                }
            }

            function closeDropdown() {
                container.classList.remove('open');
                if (isDropdownAppendedToBody) {
                    // move back into container to keep DOM stable
                    container.appendChild(dropdown);
                    dropdown.style.position = '';
                    dropdown.style.left = '';
                    dropdown.style.top = '';
                    dropdown.style.width = '';
                    dropdown.style.display = '';
                    // reset zIndex and pointer events we set when appended to body
                    dropdown.style.zIndex = '';
                    dropdown.style.pointerEvents = '';
                    isDropdownAppendedToBody = false;
                    window.removeEventListener('resize', repositionDropdown);
                    window.removeEventListener('scroll', repositionDropdown, true);
                }
            }

            // 点击输入框切换下拉（使用 open/close 以处理定位）
            input.addEventListener('click', function (e) {
                e.stopPropagation();
                if (container.classList.contains('open')) {
                    closeDropdown();
                } else {
                    openDropdown();
                }
            });

            // 事件委托：选项点击（忽略直接点击 input，由 change 事件处理）
            // 使用捕获阶段监听，确保在页面中其他可能阻止冒泡的处理之前响应点击
            dropdown.addEventListener('click', function (e) {
                e.stopPropagation();
                const optDiv = e.target.closest('.custom-multiselect-option');
                if (!optDiv) return;
                const checkbox = optDiv.querySelector('input[type="checkbox"]');
                // 切换 checkbox（触发原生 change）
                checkbox.checked = !checkbox.checked;
                // 手动触发 change 事件以便统一处理
                const evt = new Event('change', { bubbles: true });
                checkbox.dispatchEvent(evt);
            }, true);

            // 监听复选框 change 事件，统一处理选中状态
            dropdown.addEventListener('change', function (e) {
                if (e.target.tagName !== 'INPUT' || e.target.type !== 'checkbox') return;
                const checkbox = e.target;
                const optDiv = checkbox.closest('.custom-multiselect-option');
                if (!optDiv) return;
                const value = optDiv.dataset.value;
                const isChecked = checkbox.checked;
                // 如果是占位的“全部”项，执行全选/全不选逻辑（但不将空值发送给后端）
                if (value === '') {
                    // select / deselect all real options
                    Array.from(dropdown.querySelectorAll('.custom-multiselect-option')).forEach(div => {
                        const cb = div.querySelector('input[type="checkbox"]');
                        if (!cb) return;
                        // for placeholder itself, set its checked state already set
                        if (div.dataset.value === '') {
                            div.classList.toggle('selected', isChecked);
                            cb.checked = isChecked;
                        } else {
                            div.classList.toggle('selected', isChecked);
                            cb.checked = isChecked;
                        }
                    });
                    updateDisplayText();
                    syncSelectionToSelectAndStorage();
                } else {
                    // 普通选项切换
                    optDiv.classList.toggle('selected', isChecked);
                    // 如果取消了任意非空选项，则取消“全部”项的选中
                    if (!isChecked) {
                        const allDiv = dropdown.querySelector('.custom-multiselect-option.select-all');
                        if (allDiv) {
                            const allCb = allDiv.querySelector('input[type="checkbox"]');
                            if (allCb && allCb.checked) {
                                allCb.checked = false;
                                allDiv.classList.remove('selected');
                            }
                        }
                    } else {
                        // 如果所有非空选项都被选中，则自动选中“全部”
                        const nonEmpty = Array.from(dropdown.querySelectorAll('.custom-multiselect-option')).filter(d => d.dataset.value !== '');
                        const allChecked = nonEmpty.length > 0 && nonEmpty.every(d => (d.querySelector('input[type="checkbox"]') || {}).checked);
                        const allDiv = dropdown.querySelector('.custom-multiselect-option.select-all');
                        if (allDiv) {
                            const allCb = allDiv.querySelector('input[type="checkbox"]');
                            if (allCb) {
                                allCb.checked = allChecked;
                                allDiv.classList.toggle('selected', allChecked);
                            }
                        }
                    }
                    updateDisplayText();
                    syncSelectionToSelectAndStorage();
                }
            }, true);

            // 点击外部关闭下拉（考虑 dropdown 可能被移动到 body）
            document.addEventListener('click', function (e) {
                try {
                    // 当 dropdown 被移动到 body 时，点击 dropdown 本身也应视为内部点击
                    if (!(container.contains(e.target) || dropdown.contains(e.target))) {
                        closeDropdown();
                    }
                } catch (ignore) {
                    closeDropdown();
                }
            });

            // 恢复历史选择：优先使用 session 保存的页面状态，其次使用 localStorage
            try {
                let restored = null;
                try {
                    const pageState = restorePageState();
                    if (pageState && pageState.filters) {
                        let arr = null;
                        if (cfg.selectId === 'filter-status') arr = pageState.filters.status;
                        else if (cfg.selectId === 'filter-task-type') arr = pageState.filters.taskType;
                        else if (cfg.selectId === 'filter-abnormal-class') arr = pageState.filters.abnormalClass;
                        if (Array.isArray(arr) && arr.length > 0) {
                            // 过滤空值
                            restored = arr.filter(v => v !== '' && v !== null && v !== undefined);
                        }
                    }
                } catch (e) {
                    // ignore
                }

                if (!restored) {
                    const saved = localStorage.getItem(cfg.storageKey);
                    if (saved) {
                        const arr = JSON.parse(saved);
                        if (Array.isArray(arr)) restored = arr.filter(v => v !== '' && v !== null && v !== undefined);
                    }
                }

                if (Array.isArray(restored)) {
                    // 标记原始 select 的选中状态
                    Array.from(selectEl.options).forEach(opt => {
                        opt.selected = restored.includes(opt.value);
                    });
                }
            } catch (e) {
                console.warn('读取本地筛选历史失败', e);
            }

            // 渲染并更新显示文本（第一次）
            renderOptions();
            updateDisplayText();
        });
    } catch (err) {
        console.error('初始化自定义多选下拉失败:', err);
    }
}

/**
 * 切换数据源
 */
async function switchDataSource(useLocalAPI = true) {
    try {
        console.log(`正在切换数据源，使用本地API: ${useLocalAPI}`);
        window.useLocalAPI = useLocalAPI;

        // 尝试恢复保存的状态
        const savedState = restorePageState();

        if (savedState && savedState.filters) {
            // 恢复筛选条件（兼容字符串或数组）
            const restoredStartDateTime = savedState.filters.startDateTime ? new Date(savedState.filters.startDateTime) : null;
            const restoredEndDateTime = savedState.filters.endDateTime ? new Date(savedState.filters.endDateTime) : null;

            let restoredStatus = savedState.filters.status || [];
            if (!Array.isArray(restoredStatus)) {
                restoredStatus = restoredStatus ? [restoredStatus] : [];
            }

            let restoredTaskType = savedState.filters.taskType || [];
            if (!Array.isArray(restoredTaskType)) {
                restoredTaskType = restoredTaskType ? [restoredTaskType] : [];
            }

            let restoredAbnormalClass = savedState.filters.abnormalClass || [];
            if (!Array.isArray(restoredAbnormalClass)) {
                restoredAbnormalClass = restoredAbnormalClass ? [restoredAbnormalClass] : [];
            }

            currentFilters = {
                startDateTime: restoredStartDateTime,
                endDateTime: restoredEndDateTime,
                status: restoredStatus,
                taskType: restoredTaskType,
                abnormalClass: restoredAbnormalClass,
                customerName: savedState.filters.customerName || '',
                customerPhone: savedState.filters.customerPhone || '',
                staffId: savedState.filters.staffId || '',
                bizType: savedState.filters.bizType || '',
                subBizType: savedState.filters.subBizType || '',
                groupId: savedState.filters.groupId || '',
                groupName: savedState.filters.groupName || ''
            };
            // 同步到表单输入（如果元素已存在）
            try {
                const startInput = document.getElementById('filter-start-time');
                const endInput = document.getElementById('filter-end-time');
                if (startInput && restoredStartDateTime) startInput.value = restoredStartDateTime.toISOString().slice(0, 16);
                if (endInput && restoredEndDateTime) endInput.value = restoredEndDateTime.toISOString().slice(0, 16);

                // 如果自定义多选下拉函数存在，调用以渲染并恢复 UI（该函数会优先使用 session 状态）
                if (typeof initFilterMultiselect === 'function') {
                    initFilterMultiselect();
                } else {
                    // 否则手动标记原始 select 的选中状态（以保证后续查询使用）
                    const statusSelect = document.getElementById('filter-status');
                    const taskTypeSelect = document.getElementById('filter-task-type');
                    const abnormalClassSelect = document.getElementById('filter-abnormal-class');
                    if (statusSelect && Array.isArray(restoredStatus)) {
                        Array.from(statusSelect.options).forEach(opt => { opt.selected = restoredStatus.includes(opt.value); });
                    }
                    if (taskTypeSelect && Array.isArray(restoredTaskType)) {
                        Array.from(taskTypeSelect.options).forEach(opt => { opt.selected = restoredTaskType.includes(opt.value); });
                    }
                    if (abnormalClassSelect && Array.isArray(restoredAbnormalClass)) {
                        Array.from(abnormalClassSelect.options).forEach(opt => { opt.selected = restoredAbnormalClass.includes(opt.value); });
                    }
                }
            } catch (e) {
                console.warn('恢复表单值失败', e);
            }

            // 恢复卡片筛选条件
            if (savedState.categoryFilters) {
                const restoredCategoryStartDateTime = savedState.categoryFilters.startDateTime ? new Date(savedState.categoryFilters.startDateTime) : null;
                const restoredCategoryEndDateTime = savedState.categoryFilters.endDateTime ? new Date(savedState.categoryFilters.endDateTime) : null;
                currentCategoryFilters = {
                    startDateTime: restoredCategoryStartDateTime,
                    endDateTime: restoredCategoryEndDateTime,
                    taskType: savedState.categoryFilters.taskType || ''
                };
                console.log('✅ 已恢复卡片筛选条件:', currentCategoryFilters);
            } else {
                currentCategoryFilters = null;
            }

            // 恢复分页信息
            if (savedState.pagination) {
                taskCurrentPage = savedState.pagination.currentPage || 1;
                taskPageSize = savedState.pagination.pageSize || 10;
            }

            // 恢复当前选中的任务分类
            if (savedState.currentTaskId) {
                currentSelectedTaskId = savedState.currentTaskId;
            }

            console.log('✅ 已恢复页面状态 - 筛选条件和分页信息');
        } else {
            // 如果没有保存的状态，使用默认日期范围（最近1个月）
            const defaultRange = getDefaultDateRange();
            currentFilters = {
                startDateTime: defaultRange.startDateTime,
                endDateTime: defaultRange.endDateTime,
                status: '',
                taskType: '',
                customerName: '',
                customerPhone: '',
                staffId: '',
                bizType: '',
                subBizType: '',
                groupId: '',
                groupName: ''
            };
        }

        // 如果恢复的是筛选模式，需要重新应用筛选
        if (savedState && savedState.isFilterMode) {
            console.log('✅ 检测到筛选模式，准备恢复筛选状态');

            // 先加载任务分类
            const taskDicts = await loadTaskCategoriesFromAPI();

            if (taskDicts && taskDicts.length > 0) {
                console.log(`成功加载 ${taskDicts.length} 个任务字典`);

                // 恢复筛选表单的值
                restoreFilterFormValues(savedState.filters);

                // 如果有保存的任务分类ID，设置标志跳过自动选择
                if (savedState.currentTaskId) {
                    window.skipAutoSelectInRender = true;
                    console.log('⚠️ 设置标志：跳过自动选择第一个任务分类');
                }

                // 重新应用筛选（不重置页码）
                await loadAndProcessFilteredTasks();

                // 如果有保存的任务分类ID，尝试恢复选中状态
                if (savedState.currentTaskId) {
                    console.log('✅ 恢复选中的任务分类:', savedState.currentTaskId);
                    console.log('📋 当前可用的任务分类:', Object.keys(taskCategories));
                    // 延迟执行，确保DOM已渲染和分类数据已更新
                    setTimeout(() => {
                        // savedState.currentTaskId 是 dateKey_dictId 格式（例如：2025-11-04_10）
                        // 直接在 taskCategories 中查找
                        if (taskCategories[savedState.currentTaskId]) {
                            // 找到了，直接使用 uniqueId
                            console.log('✅ 在 taskCategories 中找到了保存的分类（筛选模式）');
                            console.log(`🔄 调用 selectFilteredTaskCategory(${savedState.currentTaskId})`);
                            selectFilteredTaskCategory(savedState.currentTaskId);
                        } else {
                            // 没找到该日期的分类，可能日期已变化，尝试找同一个 dictId 的其他日期
                            console.warn('⚠️ 未找到保存的任务分类（筛选模式），尝试查找同类型的其他日期:', savedState.currentTaskId);
                            const parts = savedState.currentTaskId.split('_');
                            const savedDictId = parts.length > 1 ? parts[1] : parts[0];

                            // 查找相同 dictId 的第一个分类
                            const fallbackCategory = Object.values(taskCategories).find(cat => String(cat.dictId) === savedDictId);
                            if (fallbackCategory) {
                                console.log(`✅ 找到备选分类: ${fallbackCategory.id}`);
                                selectFilteredTaskCategory(fallbackCategory.id);
                            } else {
                                console.warn('⚠️ 未找到任何匹配的分类，将自动选择第一个');
                            }
                        }
                    }, 250);
                }

                return true;
            }
        } else {
            // 正常模式：只使用本地API数据源
            const taskDicts = await loadTaskCategoriesFromAPI();

            if (taskDicts && taskDicts.length > 0) {
                console.log(`成功加载 ${taskDicts.length} 个任务字典`);

                // 如果有保存的任务分类ID，设置标志跳过自动选择
                if (savedState && savedState.currentTaskId) {
                    window.skipAutoSelectInRender = true;
                    console.log('⚠️ 设置标志：跳过自动选择第一个任务分类');
                }

                // 渲染任务分类
                renderTaskCategories();

                // 如果有保存的任务分类ID，尝试恢复选中状态
                if (savedState && savedState.currentTaskId) {
                    console.log('✅ 恢复选中的任务分类:', savedState.currentTaskId);
                    console.log('📋 当前可用的任务分类:', Object.keys(taskCategories));
                    // 延迟执行，确保DOM已渲染
                    setTimeout(() => {
                        // savedState.currentTaskId 是 dateKey_dictId 格式
                        // 首先尝试在 taskCategories 中查找
                        if (taskCategories[savedState.currentTaskId]) {
                            // 找到了，获取分类信息
                            console.log('✅ 在 taskCategories 中找到了保存的分类');
                            const category = taskCategories[savedState.currentTaskId];
                            const parts = savedState.currentTaskId.split('_');
                            const dateKey = parts.length > 1 ? parts[0] : null;
                            const dictId = parts.length > 1 ? parts[1] : parts[0];
                            console.log(`🔄 调用 selectTaskCategory(${dictId}, ${dateKey})`);
                            selectTaskCategory(dictId, dateKey);
                        } else {
                            // 没找到，尝试提取信息并查找
                            console.warn('⚠️ 未找到保存的任务分类，尝试解析ID:', savedState.currentTaskId);
                            const parts = savedState.currentTaskId.split('_');
                            const dictId = parts[1] || parts[0];
                            const dateKey = parts.length > 1 ? parts[0] : null;
                            console.log(`🔄 尝试调用 selectTaskCategory(${dictId}, ${dateKey})`);
                            selectTaskCategory(dictId, dateKey);
                        }
                    }, 250);
                }

                return true; // 成功
            } else {
                throw new Error('未获取到任务数据');
            }
        }
    } catch (error) {
        // 如果是会话过期，重新抛出特殊错误
        if (error.message === 'SESSION_EXPIRED') {
            throw new Error('SESSION_EXPIRED');
        }
        // 其他错误正常抛出
        throw error;
    }
}

/**
 * 恢复筛选表单的值
 */
function restoreFilterFormValues(filters) {
    try {
        if (filters.startDateTime) {
            const startTimeInput = document.getElementById('filter-start-time');
            if (startTimeInput) {
                const date = new Date(filters.startDateTime);
                startTimeInput.value = date.toISOString().slice(0, 16);
            }
        }

        if (filters.endDateTime) {
            const endTimeInput = document.getElementById('filter-end-time');
            if (endTimeInput) {
                const date = new Date(filters.endDateTime);
                endTimeInput.value = date.toISOString().slice(0, 16);
            }
        }

        if (filters.status) {
            const statusSelect = document.getElementById('filter-status');
            if (statusSelect) {
                statusSelect.value = filters.status;
            }
        }

        if (filters.taskType) {
            const taskTypeSelect = document.getElementById('filter-task-type');
            if (taskTypeSelect) {
                taskTypeSelect.value = filters.taskType;
            }
        }

        if (filters.customerName) {
            const customerNameInput = document.getElementById('filter-customer-name');
            if (customerNameInput) {
                customerNameInput.value = filters.customerName;
            }
        }

        if (filters.customerPhone) {
            const customerPhoneInput = document.getElementById('filter-customer-phone');
            if (customerPhoneInput) {
                customerPhoneInput.value = filters.customerPhone;
            }
        }

        if (filters.staffId) {
            const staffSelect = document.getElementById('filter-staff');
            if (staffSelect) {
                staffSelect.value = filters.staffId;
            }
        }

        const bizTypeInput = document.getElementById('filter-biz-type');
        if (bizTypeInput) {
            bizTypeInput.value = filters.bizType || '';
        }

        const subBizTypeInput = document.getElementById('filter-sub-biz-type');
        if (subBizTypeInput) {
            subBizTypeInput.value = filters.subBizType || '';
        }

        console.log('✅ 筛选表单值已恢复');
    } catch (error) {
        console.error('恢复筛选表单值失败:', error);
    }
}



// ================================
// 本地API功能
// ================================

/**
 * 从本地API加载任务分类
 */
async function loadTaskCategoriesFromAPI() {
    try {
        console.log('从本地API加载任务分类...');

        // 从followup-task-dict获取任务字典
        const response = await fetch('/api/followup-task-dict');
        if (!response.ok) {
            // 检查是否是会话过期
            if (response.status === 401) {
                throw new Error('SESSION_EXPIRED');
            }
            throw new Error(`API请求失败: ${response.status}`);
        }

        const taskDicts = await response.json();
        console.log(`从API获取到 ${taskDicts.length} 个任务字典记录`);

        // 处理任务字典数据
        await processTaskCategories(taskDicts);

        return taskDicts;
    } catch (error) {
        console.error('从本地API加载任务分类失败:', error);

        // 显示无数据时的友好提示
        const noCategoriesMessage = document.getElementById('no-categories-message');
        const noTasksMessage = document.getElementById('no-tasks-message');

        if (noCategoriesMessage) {
            noCategoriesMessage.style.display = 'block';
        }
        if (noTasksMessage) {
            noTasksMessage.style.display = 'block';
        }

        // 清空任务分类容器
        const container = document.getElementById('task-categories');
        if (container) {
            container.innerHTML = '';
        }

        window.useLocalAPI = false;
        return null;
    }
}

/**
 * 处理本地API任务分类（使用后端统计）
 */
async function processTaskCategories(taskDicts) {
    taskCategories = {};

    if (!taskDicts || taskDicts.length === 0) {
        console.warn('任务字典数据为空');
        // 显示无数据时的友好提示
        const noCategoriesMessage = document.getElementById('no-categories-message');
        const noTasksMessage = document.getElementById('no-tasks-message');

        if (noCategoriesMessage) {
            noCategoriesMessage.style.display = 'block';
        }
        if (noTasksMessage) {
            noTasksMessage.style.display = 'block';
        }

        // 清空任务分类容器
        const container = document.getElementById('task-categories');
        if (container) {
            container.innerHTML = '';
        }

        return;
    }

    try {
        // 判断是否处于筛选模式：使用 window.originalTaskCategories 标志
        const isFilterMode = window.originalTaskCategories !== undefined && window.originalTaskCategories !== null;

        // 根据模式决定使用的筛选条件
        let filters;
        if (isFilterMode) {
            // 筛选模式：使用完整的 currentFilters（包括所有筛选条件）
            filters = currentFilters;
        } else {
            // 正常模式：传递空的筛选条件
            // startDateTime 和 endDateTime 设置为 null，让后端的 useDefaultDateRange 自动处理
            filters = {
                startDateTime: null,
                endDateTime: null,
                status: '',
                taskType: '',
                customerName: '',
                customerPhone: '',
                staffId: '',
                bizType: '',
                subBizType: '',
                groupId: ''
            };
        }

        console.log(`📊 调用统计API - 模式: ${isFilterMode ? '筛选' : '正常'}, 参数:`, filters);

        // 调用后端API获取分类统计数据
        const statisticsResult = await fetchCategoriesStatistics(filters);

        // 构建任务分类映射
        const taskDictMap = {};
        taskDicts.forEach(dict => {
            taskDictMap[dict.id] = dict;
        });

        // 处理统计结果
        statisticsResult.categories.forEach(category => {
            const dict = taskDictMap[category.dictId];
            if (!dict) return;

            const dateKey = category.date; // YYYY-MM-DD格式
            const uniqueId = `${dateKey}_${category.dictId}`;

            // 检查是否缺少关键字段
            if (!category.startDateTime || !category.endDateTime) {
                console.warn('⚠️ [processTaskCategories] 卡片缺少日期范围:', {
                    uniqueId,
                    name: category.dictName,
                    startDateTime: category.startDateTime,
                    endDateTime: category.endDateTime,
                    原始分类数据: category
                });
            }

            taskCategories[uniqueId] = {
                id: uniqueId,
                name: category.dictName,
                code: category.dictCode,
                category: category.dictCategory,
                icon: category.dictIcon,
                color: category.dictColor,
                sortOrder: category.dictSortOrder,
                totalCount: category.totalCount,
                completedCount: category.completedCount,
                completionPercentage: category.completionPercentage,
                dateKey: dateKey,
                dictId: category.dictId,
                startDateTime: category.startDateTime,  // 用于查询
                endDateTime: category.endDateTime      // 用于查询
            };
        });

        console.log('✅ [processTaskCategories] 任务分类处理完成:', Object.keys(taskCategories).length, '个分类');
    } catch (error) {
        console.error('处理任务分类失败:', error);
        // 显示无数据时的友好提示
        const noCategoriesMessage = document.getElementById('no-categories-message');
        const noTasksMessage = document.getElementById('no-tasks-message');

        if (noCategoriesMessage) {
            noCategoriesMessage.style.display = 'block';
        }
        if (noTasksMessage) {
            noTasksMessage.style.display = 'block';
        }

        // 清空任务分类容器
        const container = document.getElementById('task-categories');
        if (container) {
            container.innerHTML = '';
        }
        throw error;
    }
}

/**
 * 从后端API获取分类统计数据
 * @param {Object} filters - 筛选条件（可选）
 * @returns {Promise<Object>} 分类统计数据
 */
async function fetchCategoriesStatistics(filters = {}) {
    try {
        const queryParams = buildStatisticsQueryParams(filters);
        const url = `/followup-task/categories/statistics${queryParams ? '?' + queryParams : ''}`;

        const response = await fetch(url);
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('SESSION_EXPIRED');
            }
            throw new Error(`API请求失败: ${response.status}`);
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('获取分类统计数据失败:', error);
        throw error;
    }
}

/**
 * 统一构建查询参数
 * @param {Object} options - 参数选项
 * @param {Date|string} options.startDateTime - 开始时间
 * @param {Date|string} options.endDateTime - 结束时间
 * @param {string} options.status - 任务状态
 * @param {string} options.taskType - 任务类型ID
 * @param {string} options.customerName - 客户姓名
 * @param {string} options.customerPhone - 客户手机号
 * @param {string} options.bizType - 体检类型
 * @param {string} options.subBizType - 体检类别
 * @param {string} options.staffId - 健管师ID
 * @param {string} options.groupId - 分组ID
 * @param {number} options.page - 页码
 * @param {number} options.pageSize - 每页大小
 * @param {boolean} options.useDefaultDateRange - 当没有日期时是否使用默认日期范围
 * @returns {string} 查询参数字符串
 */
function buildQueryParams(options = {}) {
    const params = new URLSearchParams();

    // 处理日期范围
    let startDateTime = options.startDateTime;
    let endDateTime = options.endDateTime;

    console.log('🔍 buildQueryParams - 原始日期:', { startDateTime, endDateTime, useDefaultDateRange: options.useDefaultDateRange });

    // 如果没有设置日期范围且需要使用默认日期范围
    if (options.useDefaultDateRange && !startDateTime && !endDateTime) {
        const defaultRange = getDefaultDateRange();
        startDateTime = defaultRange.startDateTime;
        endDateTime = defaultRange.endDateTime;
        console.log('✅ buildQueryParams - 使用默认日期范围:', { startDateTime, endDateTime });
    }

    // 添加开始时间
    if (startDateTime) {
        const startDate = startDateTime instanceof Date
            ? startDateTime
            : new Date(startDateTime);
        params.append('startDateTime', startDate.toISOString());
    }

    // 添加结束时间
    if (endDateTime) {
        const endDate = endDateTime instanceof Date
            ? endDateTime
            : new Date(endDateTime);
        params.append('endDateTime', endDate.toISOString());
    }

    // 添加任务状态（支持数组或单值）
    if (options.status) {
        if (Array.isArray(options.status)) {
            options.status.forEach(s => {
                if (s !== '' && s !== null && s !== undefined) {
                    params.append('status', s);
                }
            });
        } else {
            params.append('status', options.status);
        }
    }

    // 添加任务类型（支持数组或单值）
    if (options.taskType) {
        if (Array.isArray(options.taskType)) {
            options.taskType.forEach(tt => {
                if (tt !== '' && tt !== null && tt !== undefined) {
                    params.append('taskType', tt.toString());
                }
            });
        } else {
            params.append('taskType', options.taskType.toString());
        }
    }

    // 添加客户姓名
    if (options.customerName) {
        params.append('customerName', options.customerName);
    }

    // 添加客户手机号
    if (options.customerPhone) {
        params.append('customerPhone', options.customerPhone);
    }

    // 添加体检类型
    if (options.bizType) {
        params.append('bizType', options.bizType);
    }

    // 添加体检类别
    if (options.subBizType) {
        params.append('subBizType', options.subBizType);
    }

    // 添加健管师ID
    if (options.staffId) {
        params.append('staffId', options.staffId.toString());
    }

    // 添加分组ID
    if (options.groupId) {
        params.append('groupId', options.groupId.toString());
    }

    // 添加团检单位名称（模糊搜索）
    if (options.groupName) {
        params.append('groupName', options.groupName);
    }

    // 添加AB类筛选（支持数组）
    if (options.abnormalClass && options.abnormalClass.length > 0) {
        if (Array.isArray(options.abnormalClass)) {
            options.abnormalClass.forEach(ac => {
                if (ac === 'A' || ac === 'B') params.append('abnormalClass', ac);
            });
        } else {
            params.append('abnormalClass', options.abnormalClass);
        }
    }

    // 添加分页参数
    if (options.page !== undefined && options.page !== null) {
        params.append('page', options.page.toString());
    }

    if (options.pageSize !== undefined && options.pageSize !== null) {
        params.append('pageSize', options.pageSize.toString());
    }

    return params.toString();
}

/**
 * 统一的任务列表接口调用函数
 * 
 * 查询逻辑说明：
 * 1. 自动应用全局筛选条件（currentFilters）：状态、客户姓名、手机号、健管师等
 * 2. 使用 options 参数覆盖特定字段（如卡片的日期范围和任务类型）
 * 3. 最终查询 = 全局条件 + 局部条件（局部条件优先级更高）
 * 
 * 使用场景：
 * - 点击卡片：传入卡片的日期范围和任务类型，保留全局的状态、客户姓名等条件
 * - 头部筛选：传入所有筛选条件，覆盖全局条件
 * - 分页切换：传入分页参数，保持当前的所有筛选条件
 * 
 * @param {Object} options - 查询选项，会覆盖 currentFilters 中的对应字段
 * @param {string} [options.startDateTime] - 开始时间（覆盖 currentFilters）
 * @param {string} [options.endDateTime] - 结束时间（覆盖 currentFilters）
 * @param {string} [options.taskType] - 任务类型（覆盖 currentFilters）
 * @param {string} [options.status] - 状态（覆盖 currentFilters）
 * @param {string} [options.customerName] - 客户名称（覆盖 currentFilters）
 * @param {string} [options.customerPhone] - 客户电话（覆盖 currentFilters）
 * @param {string} [options.staffId] - 员工ID（覆盖 currentFilters）
 * @param {string} [options.groupId] - 分组ID（覆盖 currentFilters）
 * @param {number} [options.page] - 页码
 * @param {number} [options.pageSize] - 每页大小
 * @returns {Promise<Object>} 返回 API 响应结果 {data, total, page, pageSize, totalPages}
 */
async function fetchTaskList(options = {}) {
    try {
        // 合并全局筛选条件和传入的选项（options 优先级更高）
        // 这样可以实现：卡片的局部条件（日期+任务类型）+ 全局条件（状态、客户姓名等）
        const queryOptions = {
            startDateTime: currentFilters.startDateTime,
            endDateTime: currentFilters.endDateTime,
            status: currentFilters.status,
            taskType: currentFilters.taskType,
            abnormalClass: currentFilters.abnormalClass,
            customerName: currentFilters.customerName,
            customerPhone: currentFilters.customerPhone,
            staffId: currentFilters.staffId,
            bizType: currentFilters.bizType,
            subBizType: currentFilters.subBizType,
            groupId: currentFilters.groupId,
            groupName: currentFilters.groupName,
            ...options  // 传入的 options 会覆盖上面的默认值
        };

        const queryParams = buildQueryParams(queryOptions);
        const url = `/followup-task/with-customer/filtered?${queryParams}`;

        console.log('📡 fetchTaskList 调用 API:', url);
        console.log('📡 fetchTaskList 合并后的查询参数:', queryOptions);

        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('SESSION_EXPIRED');
            }
            throw new Error(`API请求失败: ${response.status}`);
        }

        const result = await response.json();
        console.log('📡 fetchTaskList API 响应:', result);

        return result;
    } catch (error) {
        console.error('📡 fetchTaskList 请求失败:', error);
        throw error;
    }
}

/**
 * 构建统计查询参数（保持向后兼容）
 */
function buildStatisticsQueryParams(filters = {}) {
    console.log('🔧 buildStatisticsQueryParams 输入:', filters);
    const queryString = buildQueryParams({
        startDateTime: filters.startDateTime,
        endDateTime: filters.endDateTime,
        status: filters.status,
        taskType: filters.taskType,
        abnormalClass: filters.abnormalClass,
        staffId: filters.staffId,
        groupId: filters.groupId,
        groupName: filters.groupName, // 包含团检单位名称以便统计接口也能按该字段筛选
        customerName: filters.customerName,
        customerPhone: filters.customerPhone,
        bizType: filters.bizType,
        subBizType: filters.subBizType,
        useDefaultDateRange: true  // 统计接口需要默认日期范围
    });
    console.log('🔧 buildStatisticsQueryParams 输出:', queryString);
    return queryString;
}

/**
 * 统一的卡片点击事件处理（事件委托）
 */
function handleCategoryClick(event) {
    // 查找最近的 task-category-item 元素
    const categoryItem = event.target.closest('.task-category-item');
    if (!categoryItem) return;

    // 获取数据属性
    const dictId = categoryItem.dataset.dictId;
    const dateKey = categoryItem.dataset.dateKey;
    const uniqueId = categoryItem.dataset.uniqueId;
    const isFiltered = categoryItem.dataset.isFiltered === 'true';

    console.log('🖱️ handleCategoryClick - 卡片点击:', {
        dictId,
        dateKey,
        uniqueId,
        isFiltered
    });

    // 根据模式调用不同的选择函数
    if (isFiltered) {
        // 筛选模式：传递 uniqueId（格式：dateKey_dictId）
        console.log('📊 筛选模式 - 调用 selectFilteredTaskCategory');
        if (uniqueId) {
            selectFilteredTaskCategory(uniqueId);
        } else {
            console.error('❌ 筛选模式下缺少 uniqueId');
        }
    } else {
        // 正常模式
        console.log('📅 正常模式 - 调用 selectTaskCategory');
        if (dictId) {
            selectTaskCategory(dictId, dateKey);
        } else {
            console.error('❌ 正常模式下缺少 dictId');
        }
    }
}

/**
 * 统一的任务分类渲染函数
 * @param {Object} options - 配置选项
 * @param {boolean} options.isFiltered - 是否是筛选模式
 * @param {string} options.previousSelectedTaskId - 上次选中的任务ID（用于保持选中状态）
 * @param {boolean} options.skipAutoSelect - 是否跳过自动选择（用于恢复状态时）
 */
function renderTaskCategories(options = {}) {
    const {
        isFiltered = false,
        previousSelectedTaskId = null,
        skipAutoSelect = false
    } = options;

    const container = document.getElementById('task-categories');
    if (!container) return;

    // 隐藏无数据提示信息
    const noCategoriesMessage = document.getElementById('no-categories-message');
    const noTasksMessage = document.getElementById('no-tasks-message');

    if (noCategoriesMessage) {
        noCategoriesMessage.style.display = 'none';
    }
    if (noTasksMessage) {
        noTasksMessage.style.display = 'none';
    }

    // 检查是否有任务分类数据
    if (!taskCategories || Object.keys(taskCategories).length === 0) {
        // 显示无数据时的友好提示
        if (noCategoriesMessage) {
            noCategoriesMessage.style.display = 'block';
        }
        if (noTasksMessage) {
            noTasksMessage.style.display = 'block';
        }

        container.innerHTML = isFiltered
            ? '<div class="alert alert-info m-3">当前筛选条件下无相关任务分类</div>'
            : '';
        return;
    }

    // 从分类统计数据中提取日期维度（后端已按日期分组）
    const categoriesByDate = {};

    // 按日期分组分类数据
    Object.values(taskCategories).forEach(category => {
        const dateKey = category.dateKey || '未知日期';
        if (!categoriesByDate[dateKey]) {
            categoriesByDate[dateKey] = {
                dateKey: dateKey,
                displayText: getDateDisplayText(dateKey),
                categories: []
            };
        }
        categoriesByDate[dateKey].categories.push(category);
    });

    // 将日期对象转换为数组并按日期排序（时间大的在上）
    const dateDimensions = Object.values(categoriesByDate).sort((a, b) => {
        if (a.dateKey === '未知日期') return 1;
        if (b.dateKey === '未知日期') return -1;
        const dateA = new Date(a.dateKey);
        const dateB = new Date(b.dateKey);
        return dateB - dateA;
    });

    // 检查上次选中的卡片是否还存在（仅在筛选模式下）
    let shouldKeepPreviousSelection = false;
    if (isFiltered && previousSelectedTaskId && taskCategories[previousSelectedTaskId]) {
        shouldKeepPreviousSelection = true;
        currentSelectedTaskId = previousSelectedTaskId;
        console.log('✅ 保持选中上次的卡片:', previousSelectedTaskId);
    } else if (isFiltered && previousSelectedTaskId) {
        console.log('⚠️ 上次选中的卡片不在筛选结果中，将选中第一个卡片');
        currentSelectedTaskId = null;
    }

    // 生成按时间维度和类型维度嵌套分组的HTML
    let html = '';
    // 如果已经有选中的任务ID（例如从恢复状态中），则标记为已选中
    let hasSelectedDefault = shouldKeepPreviousSelection || !!currentSelectedTaskId;
    // 如果已经有选中的ID，将它作为firstTaskId用于自动加载
    let firstTaskId = currentSelectedTaskId || null;

    console.log('🔍 [renderTaskCategories] 渲染前状态:', {
        isFiltered,
        previousSelectedTaskId,
        shouldKeepPreviousSelection,
        currentSelectedTaskId,
        hasSelectedDefault,
        firstTaskId,
        categoriesCount: Object.keys(taskCategories).length
    });

    // 按日期分组
    dateDimensions.forEach(dateDimension => {
        const dateKey = dateDimension.dateKey;
        const categories = dateDimension.categories || [];

        // 只有当这个日期下有分类时才显示日期组
        if (categories.length > 0) {
            html += `<div class="date-group">`;
            html += `<div class="date-header">${dateDimension.displayText}</div>`;

            // 按sort_order排序
            const sortedCategories = categories.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

            sortedCategories.forEach(category => {
                const totalCount = category.totalCount || 0;
                const completedCount = category.completedCount || 0;
                const completionPercentage = category.completionPercentage || 0;

                // 如果数量为0，跳过显示
                if (totalCount === 0) {
                    return;
                }

                // 使用日期+字典ID的组合作为唯一标识
                const uniqueId = `${dateKey}_${category.dictId}`;
                let isActive = currentSelectedTaskId === uniqueId ? 'active' : '';

                // 如果还没有选中默认项，记录第一个任务字典
                if (!hasSelectedDefault) {
                    firstTaskId = uniqueId;
                    currentSelectedTaskId = uniqueId;
                    hasSelectedDefault = true;
                    isActive = 'active'; // 确保第一个任务被标记为活跃状态

                    console.log('🎯 [renderTaskCategories] 选中第一个卡片:', {
                        uniqueId,
                        name: category.name,
                        isFiltered
                    });

                    // 更新标题显示
                    setTimeout(() => {
                        const currentDateDisplay = document.getElementById('current-date-display');
                        if (currentDateDisplay) {
                            currentDateDisplay.textContent = `${dateDimension.displayText} - ${category.name}`;
                        }
                    }, 100);
                }

                // 检查是否是"重要异常结果随访任务"（dict_id = 15）
                const isCriticalAbnormal = category.code === (window.abTaskDictCode || 'critical_abnormal_followup');
                const criticalClass = isCriticalAbnormal ? 'critical-abnormal-task' : '';
                
                html += `
                    <div class="task-category-item ${isActive} ${criticalClass}" 
                         data-unique-id="${uniqueId}" 
                         data-dict-id="${category.dictId}" 
                         data-date-key="${dateKey}"
                         data-is-filtered="${isFiltered}">
                        <div class="category-header">
                            <div class="category-icon">
                                <i class="${category.icon}"></i>
                            </div>
                            <div class="category-content">
                                <h6 class="category-title">${category.name}${isCriticalAbnormal ? ' <span class="badge bg-danger ms-1" style="font-size:0.7rem;">紧急</span>' : ''}</h6>
                                <div class="category-stats">
                                    <span class="task-progress">${completedCount}/${totalCount} (${completionPercentage}%)</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            html += '</div>'; // 结束date-group
        }
    });

    // 添加样式以支持新的层级结构和重要异常任务高亮
    if (!document.getElementById('task-categories-styles')) {
        const style = document.createElement('style');
        style.id = 'task-categories-styles';
        style.textContent = `
            .category-group {
                margin-left: 8px;
                padding-left: 12px;
                border-left: 2px solid rgba(102, 126, 234, 0.2);
                margin-bottom: 0.5rem;
                overflow: hidden;
            }
            .category-subheader {
                font-size: 0.85rem;
                color: #64748b;
                padding: 0.5rem 0.75rem;
                margin-top: 0.5rem;
                margin-bottom: 0.25rem;
                background: rgba(102, 126, 234, 0.05);
                border-left: 3px solid #667eea;
                border-radius: 0 4px 4px 0;
                font-weight: 500;
                position: static !important; /* 覆盖date-header的sticky定位 */
                top: auto !important;
                z-index: auto !important;
            }
            /* 重要异常结果随访任务的特殊样式 - 简化版，只改图标颜色和动画 */
            .task-category-item.critical-abnormal-task .category-icon {
                color: #dc2626;
                font-size: 1.2em;
                animation: pulse-red 2s infinite;
            }
            .task-category-item.critical-abnormal-task.active .category-icon {
                color: white;
            }
            @keyframes pulse-red {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.15); opacity: 0.85; }
            }
        `;
        document.head.appendChild(style);
    }

    // 🔥 调试：检查生成的HTML
    console.log('🔄 renderLocalTaskCategories: 生成的HTML长度:', html.length, '日期维度数:', dateDimensions.length);
    if (html.length === 0) {
        console.warn('⚠️ 生成的HTML为空，检查数据:');
        console.log('  - localTaskCategories数量:', Object.keys(localTaskCategories).length);
        console.log('  - dateDimensions数量:', dateDimensions.length);
        Object.keys(localTaskCategories).forEach(key => {
            const cat = localTaskCategories[key];
            console.log(`  - 分类 ${cat.name}: tasks=${cat.tasks?.length || 0}, totalCount=${cat.totalCount || 0}`);
        });
    }

    container.innerHTML = html;

    // 添加事件委托处理卡片点击
    container.removeEventListener('click', handleCategoryClick);
    container.addEventListener('click', handleCategoryClick);

    // 处理自动选择逻辑
    const shouldSkipAutoSelect = skipAutoSelect || window.skipAutoSelectInRender;

    console.log('🎯 [renderTaskCategories] 自动选择逻辑判断:', {
        shouldSkipAutoSelect,
        hasSelectedDefault,
        firstTaskId,
        categoriesCount: Object.keys(taskCategories).length,
        isFiltered
    });

    // 滚动逻辑：无论是否跳过自动选择，只要有选中的卡片就应该滚动到可见区域
    if (hasSelectedDefault && firstTaskId) {
        setTimeout(() => {
            const selectedCard = container.querySelector(`[data-unique-id="${firstTaskId}"]`);
            console.log('🔍 查找选中的卡片（准备滚动）:', {
                firstTaskId,
                foundCard: !!selectedCard,
                containerHasCards: container.querySelectorAll('[data-unique-id]').length
            });
            if (selectedCard) {
                selectedCard.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                    inline: 'nearest'
                });
                console.log('📜 已滚动到选中的卡片:', firstTaskId);
            } else {
                console.warn('⚠️ 未找到选中的卡片元素，无法滚动');
            }
        }, 200);
    }

    if (!shouldSkipAutoSelect) {
        if (hasSelectedDefault && firstTaskId) {
            // 有默认选中的任务
            console.log('📌 [renderTaskCategories] 准备自动加载默认卡片...');
            setTimeout(async () => {
                try {
                    if (isFiltered) {
                        // 筛选模式：使用完整的 uniqueId 加载筛选后的任务
                        console.log('✅ 自动加载筛选模式卡片:', firstTaskId);
                        await selectFilteredTaskCategory(firstTaskId);
                    } else {
                        // 正常模式
                        const parts = firstTaskId.split('_');
                        const dictId = parts[1] || parts[0];
                        const dateKey = parts.length > 1 ? parts[0] : null;
                        await selectTaskCategory(dictId, dateKey);
                    }
                } catch (error) {
                    console.error('❌ 自动加载卡片失败:', error);
                }
            }, 200);
        } else if (!hasSelectedDefault && Object.keys(taskCategories).length > 0) {
            // 没有默认选中，尝试选择第一个有任务的项目
            console.log('📌 [renderTaskCategories] 准备自动加载第一个有任务的卡片...');
            setTimeout(async () => {
                try {
                    const firstCategoryWithTasks = Object.values(taskCategories).find(category =>
                        category.totalCount > 0
                    );

                    if (firstCategoryWithTasks) {
                        const dateKey = firstCategoryWithTasks.dateKey;
                        const cardUniqueId = firstCategoryWithTasks.id;

                        // 滚动选中的卡片到可见区域
                        const selectedCard = container.querySelector(`[data-unique-id="${cardUniqueId}"]`);
                        console.log('🔍 查找第一个卡片（准备滚动）:', {
                            cardUniqueId,
                            foundCard: !!selectedCard,
                            containerHasCards: container.querySelectorAll('[data-unique-id]').length
                        });
                        if (selectedCard) {
                            selectedCard.scrollIntoView({
                                behavior: 'smooth',
                                block: 'nearest',
                                inline: 'nearest'
                            });
                            console.log('📜 已滚动到选中的卡片:', cardUniqueId);
                        } else {
                            console.warn('⚠️ 未找到第一个卡片元素，无法滚动');
                        }

                        if (isFiltered) {
                            // 筛选模式：使用完整的 uniqueId（dateKey_dictId）
                            console.log('✅ 自动加载第一个有任务的卡片:', cardUniqueId);
                            await selectFilteredTaskCategory(cardUniqueId);
                        } else {
                            await selectTaskCategory(firstCategoryWithTasks.dictId, dateKey);
                        }
                    } else {
                        console.warn('⚠️ 没有找到有任务的卡片');
                    }
                } catch (error) {
                    console.error('❌ 自动加载第一个有任务的卡片失败:', error);
                }
            }, 300);
        } else {
            console.warn('⚠️ 不满足自动选择条件');
        }
    } else {
        console.log('⏭️ 跳过自动选择第一个任务分类（恢复状态时使用）');
    }

    // 清除标志
    if (window.skipAutoSelectInRender) {
        window.skipAutoSelectInRender = false;
    }
}

/**
 * 强制渲染本地任务分类（即使没有任务数据也显示分类）
 */
function renderLocalTaskCategoriesForce() {
    const container = document.getElementById('task-categories');
    if (!container) return;

    console.log('🔄 强制渲染任务分类（显示所有分类，即使任务数为0）');

    // 隐藏无数据提示信息
    const noCategoriesMessage = document.getElementById('no-categories-message');
    const noTasksMessage = document.getElementById('no-tasks-message');

    if (noCategoriesMessage) {
        noCategoriesMessage.style.display = 'none';
    }
    if (noTasksMessage) {
        noTasksMessage.style.display = 'none';
    }

    // 检查是否有任务分类数据
    if (!localTaskCategories || Object.keys(localTaskCategories).length === 0) {
        console.warn('⚠️ 强制渲染：没有任务分类数据');
        if (noCategoriesMessage) {
            noCategoriesMessage.style.display = 'block';
        }
        container.innerHTML = '';
        return;
    }

    // 获取今天的日期
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = formatDate(today);
    const todayDisplay = '今天';

    // 按sortOrder排序分类
    const sortedCategories = Object.values(localTaskCategories).sort((a, b) => {
        return (a.sortOrder || 0) - (b.sortOrder || 0);
    });

    let html = '';
    html += `<div class="date-group">`;
    html += `<div class="date-header">${todayDisplay}</div>`;

    sortedCategories.forEach(category => {
        // 计算该分类的任务数量（如果有任务数据）
        const tasksForToday = category.tasks ? category.tasks.filter(task => {
            const taskDateKey = getTaskDateKey(task);
            return taskDateKey === todayKey;
        }) : [];
        const totalCount = tasksForToday.length || category.totalCount || 0;
        const completedCount = tasksForToday.filter(task => task.status === 'completed').length || category.completedCount || 0;
        const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

        // 使用日期+字典ID的组合作为唯一标识
        const uniqueId = `${todayKey}_${category.id}`;
        let isActive = localCurrentTaskId === uniqueId ? 'active' : '';

        html += `
            <div class="task-category-item ${isActive}" data-unique-id="${uniqueId}" onclick="selectLocalTaskCategory('${category.id}', '${todayKey}')">
                <div class="category-header">
                    <div class="category-icon">
                        <i class="${category.icon || 'fas fa-tasks'}"></i>
                    </div>
                    <div class="category-content">
                        <h6 class="category-title">${category.name}</h6>
                        <div class="category-stats">
                            <span class="task-progress">${completedCount}/${totalCount} (${completionPercentage}%)</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    html += '</div>'; // 结束date-group

    container.innerHTML = html;
    console.log('✅ 强制渲染完成，共', sortedCategories.length, '个分类');
}

/**
 * 选择本地任务分类
 * 点击卡片时，使用卡片的局部条件（日期+任务类型）+ 全局筛选条件（状态、客户姓名等）
 */
async function selectTaskCategory(taskId, dateKey = null) {
    console.log(`选择本地任务分类: ${taskId}, 日期: ${dateKey}, 当前任务ID: ${currentSelectedTaskId}`);

    // 使用日期+字典ID的组合作为唯一标识
    const uniqueId = dateKey ? `${dateKey}_${taskId}` : taskId;

    // 如果切换到不同的任务类别，重置分页到第1页
    if (currentSelectedTaskId !== uniqueId) {
        taskCurrentPage = 1;
        console.log('切换到新任务类别，重置分页到第1页');
    }

    currentSelectedTaskId = uniqueId;

    // 获取任务分类信息
    const taskCategory = taskCategories[uniqueId] || taskCategories[taskId];

    if (!taskCategory) {
        console.error('任务分类不存在:', uniqueId);
        return;
    }

    // 更新UI选中状态
    document.querySelectorAll('.task-category-item').forEach(item => {
        item.classList.remove('active');
    });

    // 使用data-unique-id属性来选择正确的元素
    const selectedItem = document.querySelector(`.task-category-item[data-unique-id="${uniqueId}"]`);
    if (selectedItem) {
        selectedItem.classList.add('active');
    }

    // 更新标题显示
    if (taskCategory) {
        const currentDateDisplay = document.getElementById('current-date-display');
        if (currentDateDisplay) {
            // 显示日期+任务名称（去掉父级分类）
            const dateDisplay = dateKey ? getDateDisplayText(dateKey) : '';
            currentDateDisplay.textContent = `${dateDisplay} - ${taskCategory.name}`;
        }
    }

    // 加载任务列表 - 传递字典ID和当前选中的日期
    // 点击卡片时重置为第1页，避免使用之前浏览过的页码
    await loadTaskList(taskId, dateKey, 1, taskPageSize);

    // 保存状态
    savePageState();
}

/**
 * 获取日期显示文本
 */
function getDateDisplayText(dateKey) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const taskDate = new Date(dateKey);
    if (isNaN(taskDate.getTime())) {
        return '无效日期'; // 无效日期返回错误信息
    }

    const daysDiff = Math.round((taskDate - today) / (1000 * 60 * 60 * 24));

    if (daysDiff === 0) {
        return '今天';
    } else if (daysDiff === 1) {
        return '明天';
    } else if (daysDiff === -1) {
        return '昨天';
    } else {
        const year = taskDate.getFullYear();
        const month = taskDate.getMonth() + 1;
        const date = taskDate.getDate();
        const weekDay = ['日', '一', '二', '三', '四', '五', '六'][taskDate.getDay()];
        return `${year}年${month}月${date}日 周${weekDay}`;
    }
}

/**
 * 加载本地任务列表（使用后端分页）
 * 合并卡片的局部条件（日期+任务类型）和全局筛选条件（状态、客户姓名等）
 * @param {number} dictId - 任务类型ID
 * @param {string} dateKey - 日期键（YYYY-MM-DD格式）
 * @param {number} page - 页码（可选，默认使用全局taskCurrentPage）
 * @param {number} pageSize - 每页大小（可选，默认使用全局taskPageSize）
 */
async function loadTaskList(dictId, dateKey = null, page = null, pageSize = null) {
    console.log('🎯 loadTaskList 被调用！参数:', { dictId, dateKey, page, pageSize });

    // 使用传入的分页参数或全局变量
    const currentPage = page !== null ? page : taskCurrentPage;
    const currentPageSize = pageSize !== null ? pageSize : taskPageSize;
    console.log('🎯 实际使用的分页参数:', { currentPage, currentPageSize });

    try {
        const container = document.getElementById('task-list');
        if (!container) {
            console.error('找不到task-list容器');
            return;
        }

        // 显示加载状态
        showLoadingOverlay(container, '正在加载任务列表...');

        // 查找对应的分类信息（使用uniqueId格式：dateKey_dictId）
        const uniqueId = dateKey ? `${dateKey}_${dictId}` : dictId;
        const taskCategory = taskCategories[uniqueId] || taskCategories[dictId];

        if (!taskCategory) {
            console.error('任务分类不存在:', uniqueId);
            removeLoadingOverlay(container);
            container.innerHTML = '<div class="alert alert-danger m-3">任务分类不存在</div>';
            return;
        }

        // 保存当前查看卡片的局部条件（用于刷新时重新查询）
        currentCategoryFilters = {
            startDateTime: taskCategory.startDateTime,
            endDateTime: taskCategory.endDateTime,
            taskType: taskCategory.dictId
        };
        console.log('✅ [loadTaskList] 已保存卡片局部条件:', currentCategoryFilters);
        console.log('📋 [loadTaskList] 卡片信息:', {
            uniqueId,
            name: taskCategory.name,
            dateKey: taskCategory.dateKey,
            dictId: taskCategory.dictId,
            startDateTime: taskCategory.startDateTime,
            endDateTime: taskCategory.endDateTime
        });

        // 使用统一的接口函数获取任务列表
        // 卡片的局部条件（日期+任务类型）+ 全局筛选条件（状态、客户姓名、手机号、健管师等）
        const fetchOptions = {
            // 局部条件：卡片的日期范围和任务类型（覆盖全局筛选的日期和任务类型）
            startDateTime: taskCategory.startDateTime,
            endDateTime: taskCategory.endDateTime,
            taskType: taskCategory.dictId,
            // 分页参数
            page: currentPage,
            pageSize: currentPageSize
            // 全局筛选条件（状态、客户姓名、手机号、健管师等）会自动从 currentFilters 中获取
        };
        console.log('📡 [loadTaskList] 调用 fetchTaskList，参数:', fetchOptions);
        const result = await fetchTaskList(fetchOptions);

        console.log('📊 查询结果:', {
            total: result.total,
            cardTotal: taskCategory.totalCount,
            page: result.page,
            pageSize: result.pageSize
        });

        // 更新全局分页信息 - 使用API返回的实际值
        taskTotalRecords = result.total;
        taskTotalPages = result.totalPages;
        taskCurrentPage = result.page;
        taskPageSize = result.pageSize;

        // 检查数据一致性：如果API返回的总数和卡片显示的总数不一致，更新卡片
        if (result.total !== taskCategory.totalCount) {
            console.warn('⚠️ 检测到数量不一致，需要更新左侧卡片');
            console.warn('  API返回:', result.total);
            console.warn('  卡片显示:', taskCategory.totalCount);

            await updateCategoryCardCount(uniqueId, result.total, taskCategory);
        }

        // 更新统计信息显示
        const taskCountInfo = document.getElementById('task-count-info');
        if (taskCountInfo) {
            const dateDisplay = dateKey ? getDateDisplayText(dateKey) : '';
            const completedCount = taskCategory.completedCount || 0;
            taskCountInfo.textContent = `${dateDisplay} 共 ${result.total} 个任务，已完成 ${completedCount} 个`;
        }

        // 渲染任务列表
        await renderTaskList(result.data, taskCategory);

        // 更新分页UI
        updateTaskPagination();

    } catch (error) {
        console.error('加载任务列表失败:', error);
        const container = document.getElementById('task-list');
        if (container) {
            // 移除loading状态
            removeLoadingOverlay(container);
            container.innerHTML = `<div class="alert alert-danger m-3">
                加载任务列表失败: ${error.message}<br>
                <button class="btn btn-sm btn-outline-primary mt-2" onclick="loadTaskList('${dictId}', '${dateKey}', 1)">
                    <i class="fas fa-redo"></i> 重试
                </button>
            </div>`;
        }
    }
}

/**
 * 更新左侧卡片的数量显示
 * @param {string} uniqueId - 卡片唯一ID（dateKey_dictId格式）
 * @param {number} newTotal - 新的总数
 * @param {Object} taskCategory - 任务分类对象
 */
/**
 * 更新分类卡片的数量和进度
 * @param {string} uniqueId - 卡片的唯一标识
 * @param {number} newTotal - 新的总数
 * @param {Object} taskCategory - 任务分类对象
 * @param {number} [newCompleted] - 新的已完成数（可选）
 */
async function updateCategoryCardCount(uniqueId, newTotal, taskCategory, newCompleted = null) {
    console.log('🔄 更新卡片数量:', { uniqueId, newTotal, oldTotal: taskCategory.totalCount, newCompleted, oldCompleted: taskCategory.completedCount });

    // 更新内存中的数据
    taskCategory.totalCount = newTotal;
    if (newCompleted !== null) {
        taskCategory.completedCount = newCompleted;
        // 重新计算完成百分比
        taskCategory.completionPercentage = newTotal > 0 ? Math.round((newCompleted / newTotal) * 100) : 0;
    }

    // 更新DOM显示
    const cardElement = document.querySelector(`[data-unique-id="${uniqueId}"]`);
    if (cardElement) {
        const progressElement = cardElement.querySelector('.task-progress');
        if (progressElement) {
            const completedCount = taskCategory.completedCount || 0;
            const completionPercentage = newTotal > 0 ? Math.round((completedCount / newTotal) * 100) : 0;
            progressElement.textContent = `${completedCount}/${newTotal} (${completionPercentage}%)`;
            console.log('✅ 已更新卡片显示');
        }
    }
}

// 注：calculateCustomerTaskCounts 函数已移除，任务数量现在由后端API在查询时直接返回

/**
 * 刷新所有分类的统计数据（更新 completedCount）
 * 用于在任务状态更新后，同步更新左侧分类栏的进度显示
 */
async function refreshAllCategoryStatistics() {
    try {
        console.log('🔄 开始刷新所有分类的统计数据...');

        // 判断是否处于筛选模式
        const isFilterMode = window.originalTaskCategories !== undefined && window.originalTaskCategories !== null;

        // 根据模式决定使用的筛选条件
        let filters;
        if (isFilterMode) {
            // 筛选模式：使用完整的 currentFilters
            filters = currentFilters;
        } else {
            // 正常模式：传递空的筛选条件，让后端使用默认日期范围
            filters = {
                startDateTime: null,
                endDateTime: null,
                status: '',
                taskType: '',
                customerName: '',
                customerPhone: '',
                staffId: '',
                groupId: ''
            };
        }

        // 调用后端API获取最新的统计数据
        const statisticsResult = await fetchCategoriesStatistics(filters);

        // 更新所有相关卡片的 completedCount
        if (statisticsResult && statisticsResult.categories) {
            statisticsResult.categories.forEach(category => {
                const dateKey = category.date;
                const uniqueId = `${dateKey}_${category.dictId}`;
                const taskCategory = taskCategories[uniqueId];

                if (taskCategory) {
                    // 更新 completedCount 和 totalCount（如果总数也变化了）
                    const oldTotal = taskCategory.totalCount;
                    const oldCompleted = taskCategory.completedCount;

                    if (category.totalCount !== oldTotal || category.completedCount !== oldCompleted) {
                        console.log(`📊 更新卡片统计: ${uniqueId}`, {
                            oldTotal,
                            newTotal: category.totalCount,
                            oldCompleted,
                            newCompleted: category.completedCount
                        });

                        // 使用增强的 updateCategoryCardCount 函数同时更新总数和已完成数
                        updateCategoryCardCount(
                            uniqueId,
                            category.totalCount,
                            taskCategory,
                            category.completedCount
                        );
                    }
                }
            });

            console.log('✅ 所有分类统计数据刷新完成');
        }
    } catch (error) {
        console.error('❌ 刷新分类统计数据失败:', error);
        // 不抛出错误，避免影响主流程
    }
}

/**
 * 获取审核状态徽章HTML
 * @param {Object} task - 任务对象
 * @returns {string} 审核状态徽章HTML
 */
function getAuditStatusBadge(task) {
    // 如果没有审核记录，显示未审批
    if (task.last_audit_approved === null || task.last_audit_approved === undefined) {
        return '<span class="badge bg-secondary"><i class="fas fa-clock me-1"></i>未审批</span>';
    }

    // 检查是否需要重新审批
    // 逻辑：如果存在 script_updated_at 且晚于 last_audit_time，说明话术被修改了
    if (task.script_updated_at && task.last_audit_time) {
        const scriptUpdateTime = new Date(task.script_updated_at).getTime();
        const auditTime = new Date(task.last_audit_time).getTime();

        if (scriptUpdateTime > auditTime) {
            return '<span class="badge bg-warning text-dark"><i class="fas fa-exclamation-triangle me-1"></i>需重新审批</span>';
        }
    }

    // 根据审核结果显示
    if (task.last_audit_approved === 1 || task.last_audit_approved === true) {
        return '<span class="badge bg-success"><i class="fas fa-check me-1"></i>通过</span>';
    } else {
        return '<span class="badge bg-danger"><i class="fas fa-times me-1"></i>不通过</span>';
    }
}

/**
 * 渲染任务列表（统一函数，支持正常模式和筛选模式）
 * @param {Array} tasks - 任务数组
 * @param {Object|null} taskCategory - 任务类别信息（可选）
 *   如果为 null，则设置为筛选结果模式
 */
async function renderTaskList(tasks, taskCategory = null) {
    console.log('开始渲染任务列表，数据量:', tasks.length, '类别:', taskCategory?.name || '筛选结果');

    // 注意：分页信息（taskTotalRecords、taskTotalPages等）应该在调用此函数之前
    // 从后端API响应的result中正确设置，不应在此处重新计算，因为tasks只包含当前页的数据

    // 🔥 关键修复：如果恢复了分页信息，确保分页不会超出范围
    // 如果超出范围且有数据，跳到最后一页（保持用户最后停留的位置，而不是第一页）
    if (window.savedPaginationState && taskTotalPages > 0) {
        if (taskCurrentPage > taskTotalPages) {
            console.log(`⚠️ 恢复的分页 ${taskCurrentPage} 超出总页数 ${taskTotalPages}，调整为最后一页`);
            taskCurrentPage = taskTotalPages;
        }
    }
    // 确保分页至少为1
    if (taskCurrentPage < 1 || taskTotalPages === 0) {
        taskCurrentPage = 1;
    }

    // 保存当前任务列表和类别信息到window对象，供批量分配功能使用
    window.currentTasks = tasks;
    // 如果没有传入 taskCategory，则设置为筛选结果模式
    window.currentTaskCategory = taskCategory || {
        name: '筛选结果',
        id: null,
        dict_id: null
    };

    const container = document.getElementById('task-list');
    if (!container) {
        console.error('找不到task-list容器');
        return;
    }

    // 隐藏无数据提示信息
    const noTasksMessage = document.getElementById('no-tasks-message');
    if (noTasksMessage) {
        noTasksMessage.style.display = 'none';
    }

    if (tasks.length === 0) {
        console.warn('没有任务数据');
        // 移除loading状态
        removeLoadingOverlay(container);
        // 显示无数据时的友好提示
        const noTasksMessage = document.getElementById('no-tasks-message');
        if (noTasksMessage) {
            noTasksMessage.style.display = 'block';
        }
        container.innerHTML = '';
        // 重置分页信息
        updateTaskPagination();
        return;
    }

    try {
        // 从任务数据中提取客户信息（任务数据已包含客户信息）
        let customerMap = {};
        try {
            tasks.forEach(task => {
                if (task.customer) {
                    const customerInfo = getCustomerInfo(task);
                    customerMap[task.customer_id] = customerInfo;
                } else {
                    customerMap[task.customer_id] = {
                        name: `客户${task.customer_id}`,
                        phone: '未知电话'
                    };
                }
            });
        } catch (error) {
            console.warn('处理客户信息失败:', error);
        }

        // 直接使用传入的任务数据（后端已分页）
        // 计算序号起始值（考虑分页）
        const startIndex = (taskCurrentPage - 1) * taskPageSize;

        // 可见列设置（从 localStorage 中读取）
        const DEFAULT_VISIBLE_COLUMNS = [
            'serialNumber',
            'customerName',
            'phone',
            // bizType / subBizType 默认不显示（用户可选）
            'status',
            'abnormalClass',
            'lastCallTime',
            'callDuration',
            'staff',
            'lastAuditor',
            'lastAuditStatus',
            'contactResult',
            'cooperation',
            'actions'
        ];

        function getVisibleColumns() {
            try {
                const saved = localStorage.getItem('followup_task_visible_columns');
                if (saved) {
                    const parsed = JSON.parse(saved);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        // 自动迁移：如果保存的配置不包含abnormalClass，自动添加它
                        if (!parsed.includes('abnormalClass')) {
                            console.log('🔄 自动迁移：添加abnormalClass列到可见列配置');
                            // 在status之后插入abnormalClass
                            const statusIndex = parsed.indexOf('status');
                            if (statusIndex >= 0) {
                                parsed.splice(statusIndex + 1, 0, 'abnormalClass');
                            } else {
                                parsed.push('abnormalClass');
                            }
                            // 保存更新后的配置
                            localStorage.setItem('followup_task_visible_columns', JSON.stringify(parsed));
                        }
                        return parsed;
                    }
                }
            } catch (e) {
                console.warn('读取可见列配置失败，使用默认值', e);
            }
            return DEFAULT_VISIBLE_COLUMNS;
        }

        const visibleColumns = getVisibleColumns();
        console.log('📊 当前可见列:', visibleColumns);

        // 创建任务列表表格 - 根据可见列动态生成行
        const tableRows = tasks.map((task, index) => {
            try {
                const status = TASK_STATUS_MAP[task.status] || { text: '未知', class: 'status-unknown', bgClass: 'bg-secondary' };
                const cooperationLevel = task.latest_customer_cooperation || 0;
                const cooperationStars = generateCooperationStars(cooperationLevel);
                const customer = getCustomerInfo(task);
                const taskCount = task.customer_task_count || 1;
                const customerNameDisplay = taskCount > 1 ? `${customer.name} (${taskCount})` : customer.name;
                const rowNumber = startIndex + index + 1;

                // 调试：检查AB类数据（兼容 snake_case / camelCase）
                const debugAbnormalACount = Number(task.abnormal_a_count ?? task.abnormalACount ?? 0);
                const debugAbnormalBCount = Number(task.abnormal_b_count ?? task.abnormalBCount ?? 0);
                if (index === 0 && (debugAbnormalACount > 0 || debugAbnormalBCount > 0)) {
                    console.log('第一条任务的AB类数据:', {
                        task_id: task.id,
                        abnormal_a_count: task.abnormal_a_count,
                        abnormal_b_count: task.abnormal_b_count,
                        abnormalACount: task.abnormalACount,
                        abnormalBCount: task.abnormalBCount
                    });
                }

                const cells = [];

                if (visibleColumns.includes('serialNumber')) {
                    cells.push(`<td class="text-center"><strong>${rowNumber}</strong></td>`);
                }
                if (visibleColumns.includes('customerName')) {
                    cells.push(`<td><strong style="color: ${taskCount > 1 ? 'red' : ''}">${customerNameDisplay}</strong></td>`);
                }
                if (visibleColumns.includes('phone')) {
                    cells.push(`<td><span class="task-phone-display">${customer.phone}</span></td>`);
                }
                if (visibleColumns.includes('groupName')) {
                    cells.push(`<td><span class="task-group-display">${customer.groupName || '-'}</span></td>`);
                }
                if (visibleColumns.includes('bizType')) {
                    const biz = task.bizType || (task.order && task.order.bizType) || '-';
                    cells.push(`<td><span class="task-biz-type">${biz || '-'}</span></td>`);
                }
                if (visibleColumns.includes('subBizType')) {
                    const subBiz = task.subBizType || (task.order && task.order.subBizType) || '-';
                    cells.push(`<td><span class="task-sub-biz-type">${subBiz || '-'}</span></td>`);
                }
                if (visibleColumns.includes('status')) {
                    cells.push(`<td><span class="status-badge ${status.class}"><i class="fas fa-circle"></i> ${status.text}</span></td>`);
                }
                if (visibleColumns.includes('abnormalClass')) {
                    const aCount = Number(task.abnormal_a_count ?? task.abnormalACount ?? 0);
                    const bCount = Number(task.abnormal_b_count ?? task.abnormalBCount ?? 0);
                    const orderId = task.order_id || task.orderId;
                    let abnormalBadges = '';
                    if (aCount > 0) {
                        abnormalBadges += `<span class="ab-badge ab-badge-a" data-order-id="${orderId}" data-type="A" tabindex="0">A&nbsp;<em>${aCount}</em></span>`;
                    }
                    if (bCount > 0) {
                        abnormalBadges += `<span class="ab-badge ab-badge-b" data-order-id="${orderId}" data-type="B" tabindex="0">B&nbsp;<em>${bCount}</em></span>`;
                    }
                    cells.push(`<td>${abnormalBadges || '<span class="text-muted small">-</span>'}</td>`);
                }
                if (visibleColumns.includes('lastCallTime')) {
                    cells.push(`<td>${formatDateTime(task.last_call_time)}</td>`);
                }
                if (visibleColumns.includes('callDuration')) {
                    cells.push(`<td>${formatCallDuration(task.latest_call_duration)}</td>`);
                }
                if (visibleColumns.includes('staff')) {
                    cells.push(`<td>${task.staff_name || '未分配'}</td>`);
                }
                if (visibleColumns.includes('lastAuditor')) {
                    let auditorDisplay = '-';
                    if (task.last_auditor_name) {
                        auditorDisplay = `<span class="fw-bold">${task.last_auditor_name}</span>`;
                    }
                    cells.push(`<td>${auditorDisplay}</td>`);
                }
                if (visibleColumns.includes('lastAuditStatus')) {
                    const statusBadge = getAuditStatusBadge(task);
                    cells.push(`<td>${statusBadge}</td>`);
                }
                if (visibleColumns.includes('contactResult')) {
                    const contactHtml = task.latest_contact_result ? `<span class="call-status ${getCallStatusClass(task.latest_contact_result)}">${task.latest_contact_result}</span>` : '未记录';
                    cells.push(`<td>${contactHtml}</td>`);
                }
                if (visibleColumns.includes('cooperation')) {
                    // 修改：客户配合度改为数字显示
                    const cooperationText = cooperationLevel > 0 ? cooperationLevel : '-';
                    cells.push(`<td><div class="cooperation-level text-center"><strong>${cooperationText}</strong></div></td>`);
                }
                if (visibleColumns.includes('actions')) {
                    cells.push(`<td class="actions"><button class="btn btn-primary btn-sm" onclick="openCustomerHealth(${task.customer_id}, 'customers', '${task.id}')"><i class="fas fa-user-md"></i> 健康管理</button></td>`);
                }

                return `<tr class="task-row">${cells.join('')}</tr>`;
            } catch (rowError) {
                console.error(`处理第 ${index + 1} 个任务记录时出错:`, rowError, task);
                return `
                    <tr class="task-row">
                        <td colspan="12" class="text-danger">
                            <i class="fas fa-exclamation-triangle"></i> 
                            处理任务数据时出错: ${rowError.message}
                        </td>
                    </tr>
                `;
            }
        }).join('');

        const COLUMN_TITLES = {
            serialNumber: '序号',
            customerName: '客户',
            phone: '手机',
            groupName: '团检单位',
            bizType: '体检类型',
            subBizType: '体检类别',
            status: '任务状态',
            abnormalClass: 'AB类',
            lastCallTime: '上次拨打时间',
            callDuration: '通话时长',
            staff: '健管师',
            lastAuditor: '最后审批人',
            lastAuditStatus: '最后审批状态',
            contactResult: '上次接入状态',
            cooperation: '配合度',
            actions: '操作'
        };

        const headerCols = visibleColumns.map(key => {
            const title = COLUMN_TITLES[key] || key;
            if (key === 'serialNumber') {
                return `<th width="60">${title}</th>`;
            }
            return `<th>${title}</th>`;
        }).join('');

        const tableHtml = `
            <div class="table-responsive">
                <table class="table table-hover task-table">
                    <thead>
                        <tr>${headerCols}</tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
            </div>
        `;

        console.log('设置表格HTML到容器');
        smoothUpdateContent(container, tableHtml);
        console.log('任务列表渲染完成');

        // 渲染完成后初始化 AB 类徽章 popover
        initABBadgePopovers(container);

        // 更新分页信息
        updateTaskPagination();

        // 🔥 关键修复：渲染完成后，如果还有保存的分页状态，说明已经使用过了，清理它
        // 这样可以避免下次非刷新操作时误用这个状态
        if (window.savedPaginationState) {
            console.log('✅ 任务列表渲染完成，清理保存的分页状态');
            delete window.savedPaginationState;
        }

    } catch (error) {
        console.error('渲染任务列表时出错:', error);
        // 移除loading状态
        removeLoadingOverlay(container);
        container.innerHTML = `<div class="alert alert-danger m-3">
            渲染任务列表失败: ${error.message}<br>
            <small>请查看控制台了解详细错误信息</small>
        </div>`;
    }
}



// API相关全局变量
// (其他变量已删除，只保留API模式需要的变量)

/**
 * 筛选CallCenter任务
 */


// 加载任务分类
async function loadTaskCategories() {
    const container = document.getElementById('task-categories');
    if (!container) {
        console.warn('任务分类容器不存在，ID: task-categories');
        return;
    }

    // 显示加载状态
    container.innerHTML = '<div class="text-center p-3"><i class="fas fa-spinner fa-spin"></i> 正在加载任务分类...</div>';

    try {
        // 只使用本地API数据源
        console.log('使用本地API数据源加载任务分类');
        const taskDicts = await loadTaskCategoriesFromAPI();
        if (taskDicts && taskDicts.length > 0) {
            // 渲染本地任务分类
            renderTaskCategories();
        } else {
            throw new Error('本地API返回空数据');
        }
    } catch (error) {
        console.error('加载任务分类失败:', error);
        // 显示无数据时的友好提示
        const noCategoriesMessage = document.getElementById('no-categories-message');
        const noTasksMessage = document.getElementById('no-tasks-message');

        if (noCategoriesMessage) {
            noCategoriesMessage.style.display = 'block';
        }
        if (noTasksMessage) {
            noTasksMessage.style.display = 'block';
        }

        container.innerHTML = '';
    }
}

/**
 * 刷新任务列表
 * 优化策略：只刷新右侧列表数据，如果数据不一致再更新左侧卡片
 */
async function refreshTasks(evt) {
    // 支持无事件调用的安全处理
    const sourceEvent = evt || (typeof event !== 'undefined' ? event : null);
    const btn = sourceEvent && sourceEvent.target ? sourceEvent.target.closest('button') : null;
    const originalHtml = btn ? btn.innerHTML : null;

    if (btn) {
        btn.innerHTML = '<div class="loading me-2"></div>刷新中...';
        btn.disabled = true;
    }

    try {
        // 判断是否处于筛选模式
        const isFilterMode = window.originalTaskCategories !== undefined && window.originalTaskCategories !== null;

        console.log(`🔄 刷新任务 - 模式: ${isFilterMode ? '筛选' : '正常'}`);
        console.log('🔄 当前选中任务ID:', currentSelectedTaskId);
        console.log('🔄 当前卡片筛选条件:', currentCategoryFilters);

        // 如果没有选中任何卡片，则重新加载整个页面
        if (!currentSelectedTaskId) {
            console.log('⚠️ 未选中任何卡片，重新加载任务分类');
            await loadTaskCategories();
            showMessage('任务列表已刷新', 'success');
            return;
        }

        // 根据当前数据源刷新任务
        if (window.useLocalAPI) {
            if (isFilterMode) {
                // 筛选模式：只刷新右侧列表
                console.log('📊 筛选模式刷新 - 仅刷新列表数据');

                if (currentCategoryFilters) {
                    // 使用当前卡片的筛选条件重新查询
                    const result = await fetchTaskList({
                        startDateTime: currentCategoryFilters.startDateTime,
                        endDateTime: currentCategoryFilters.endDateTime,
                        taskType: currentCategoryFilters.taskType,
                        page: taskCurrentPage,
                        pageSize: taskPageSize
                    });

                    // 更新分页信息
                    taskTotalRecords = result.total;
                    taskTotalPages = result.totalPages;
                    taskCurrentPage = result.page;
                    taskPageSize = result.pageSize;

                    // 检查数据一致性
                    const category = Object.values(taskCategories).find(cat =>
                        cat.dictId === currentCategoryFilters.taskType
                    );
                    if (category && result.total !== category.totalCount) {
                        console.warn('⚠️ 数据不一致，更新左侧卡片');
                        await updateCategoryCardCount(category.id, result.total, category);
                    }

                    // 🔥 关键修复：重新获取统计数据，更新所有卡片的 completedCount
                    await refreshAllCategoryStatistics();

                    // 获取对应的 taskCategory 信息用于渲染
                    const taskCategory = currentSelectedTaskId ? taskCategories[currentSelectedTaskId] : null;

                    // 渲染任务列表（点击了卡片，使用卡片信息）
                    await renderTaskList(result.data, taskCategory);
                } else {
                    // 没有卡片筛选条件，使用全局筛选
                    const result = await fetchFilteredTasks();

                    // 🔥 关键修复：重新获取统计数据，更新所有卡片的 completedCount
                    await refreshAllCategoryStatistics();

                    // 渲染任务列表（全局筛选，taskCategory 为 null）
                    await renderTaskList(result.data);
                }
            } else {
                // 正常模式：只刷新右侧列表
                console.log('📋 正常模式刷新 - 仅刷新列表数据');

                // 从currentSelectedTaskId中提取dictId和dateKey
                const parts = currentSelectedTaskId.split('_');
                const dictId = parts.length > 1 ? parts[1] : parts[0];
                const dateKey = parts.length > 1 ? parts[0] : null;

                console.log('🎯 刷新参数:', { dictId, dateKey });

                // 查找对应的分类
                const category = taskCategories[currentSelectedTaskId];
                if (category) {
                    // 重新查询当前卡片的数据
                    const result = await fetchTaskList({
                        startDateTime: category.startDateTime,
                        endDateTime: category.endDateTime,
                        taskType: category.dictId,
                        page: taskCurrentPage,
                        pageSize: taskPageSize
                    });

                    console.log('📊 刷新查询结果:', {
                        total: result.total,
                        cardTotal: category.totalCount,
                        consistent: result.total === category.totalCount
                    });

                    // 更新分页信息
                    taskTotalRecords = result.total;
                    taskTotalPages = result.totalPages;
                    taskCurrentPage = result.page;
                    taskPageSize = result.pageSize;

                    // 检查数据一致性，如果不一致则更新卡片
                    if (result.total !== category.totalCount) {
                        console.warn('⚠️ 数据不一致，更新左侧卡片');
                        await updateCategoryCardCount(currentSelectedTaskId, result.total, category);
                    }

                    // 🔥 关键修复：重新获取统计数据，更新所有卡片的 completedCount
                    await refreshAllCategoryStatistics();

                    // 更新统计信息显示（使用更新后的 completedCount）
                    const taskCountInfo = document.getElementById('task-count-info');
                    if (taskCountInfo) {
                        const dateDisplay = dateKey ? getDateDisplayText(dateKey) : '';
                        const updatedCategory = taskCategories[currentSelectedTaskId];
                        const completedCount = updatedCategory ? updatedCategory.completedCount || 0 : 0;
                        taskCountInfo.textContent = `${dateDisplay} 共 ${result.total} 个任务，已完成 ${completedCount} 个`;
                    }

                    // 渲染任务列表
                    await renderTaskList(result.data, category);

                    // 更新分页UI
                    updateTaskPagination();
                } else {
                    console.warn('⚠️ 找不到当前选中的分类，重新加载任务分类');
                    await loadTaskCategories();
                }
            }
        } else {
            // 如果未设置数据源，重新加载任务分类
            await loadTaskCategories();
        }

        showMessage('任务列表已刷新', 'success');
    } catch (error) {
        console.error('刷新任务失败:', error);
        showMessage('刷新任务失败，请重试', 'error');
    } finally {
        if (btn) {
            btn.innerHTML = originalHtml;
            btn.disabled = false;
        }
    }
}

// ================================
// 平滑渲染辅助函数
// ================================

/**
 * 显示加载覆盖层，避免内容闪烁
 */
function showLoadingOverlay(container, message = '正在加载...') {
    if (!container) return;

    // 如果容器已有内容，添加loading overlay而不是替换内容
    const existingContent = container.innerHTML;
    if (existingContent && existingContent.trim() && !existingContent.includes('fas fa-spinner')) {
        // 添加loading overlay到现有内容上方
        const overlay = document.createElement('div');
        overlay.className = 'loading-overlay';
        overlay.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(255, 255, 255, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10;
            transition: opacity 0.2s ease;
        `;
        overlay.innerHTML = `<div class="text-center"><i class="fas fa-spinner fa-spin me-2"></i>${message}</div>`;

        // 确保容器有相对定位
        if (container.style.position !== 'relative' && container.style.position !== 'absolute') {
            container.style.position = 'relative';
        }

        container.appendChild(overlay);
    } else {
        // 如果容器为空或已经是loading状态，直接设置内容
        container.innerHTML = `<div class="text-center p-3"><i class="fas fa-spinner fa-spin me-2"></i>${message}</div>`;
    }
}

/**
 * 移除加载覆盖层
 */
function removeLoadingOverlay(container) {
    if (!container) return;

    // 查找并移除loading overlay
    const overlay = container.querySelector('.loading-overlay');
    if (overlay) {
        overlay.style.opacity = '0';
        setTimeout(() => {
            if (overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
        }, 200);
    } else {
        // 如果没有找到overlay，检查是否整个容器都是loading内容
        const content = container.innerHTML.trim();
        if (content.includes('fas fa-spinner') && content.includes('正在加载')) {
            // 清空容器内容
            container.innerHTML = '';
        }
    }
}

/**
 * 平滑更新容器内容
 */
function smoothUpdateContent(container, newContent) {
    if (!container) return;

    // 移除可能存在的loading overlay
    removeLoadingOverlay(container);

    // 如果内容相同，不进行更新
    if (container.innerHTML === newContent) return;

    // 添加淡入淡出效果
    container.style.transition = 'opacity 0.2s ease';
    container.style.opacity = '0.7';

    setTimeout(() => {
        container.innerHTML = newContent;
        container.style.opacity = '1';

        // 清理样式
        setTimeout(() => {
            container.style.transition = '';
        }, 200);
    }, 100);
}

// ================================
// 筛选功能
// ================================

/**
 * 筛选逻辑说明：
 * 
 * 1. 全局筛选（头部筛选框）：
 *    - 保存在 currentFilters 中
 *    - 包含：日期范围、状态、任务类型、客户姓名、手机号、健管师等
 *    - 点击"筛选"按钮时，会重新加载左侧卡片统计，显示符合条件的任务分组
 *    - 影响范围：左侧卡片统计 + 右侧列表数据
 * 
 * 2. 局部筛选（点击左侧卡片）：
 *    - 保存在 currentCategoryFilters 中
 *    - 包含：卡片的日期范围 + 任务类型
 *    - 点击卡片时，使用卡片的局部条件（日期+任务类型）覆盖全局筛选的对应字段
 *    - 同时保留全局筛选的其他条件（状态、客户姓名、手机号、健管师等）
 *    - 影响范围：仅右侧列表数据
 * 
 * 3. 查询优先级：
 *    - 点击卡片：局部条件（日期+任务类型）+ 全局条件（状态、客户姓名等）
 *    - 刷新列表：重新查询当前卡片的数据（局部+全局）
 *    - 数据一致性：刷新后检查列表总数与卡片总数，不一致时更新卡片显示
 */

// 全局筛选条件（头部筛选框设置）
// status 和 taskType 使用数组以支持多选
let currentFilters = {
    startDateTime: null,
    endDateTime: null,
    status: [],
    taskType: [],
    customerName: '',
    customerPhone: '',
    staffId: '',
    bizType: '',
    subBizType: '',
    groupId: ''
};

// 局部筛选条件（当前查看的卡片）
// 用于刷新和分页时保持当前卡片的筛选条件
let currentCategoryFilters = null;

/**
 * 加载任务类型筛选选项
 */
async function loadTaskTypeFilterOptions() {
    try {
        const response = await fetch('/api/followup-task-dict');
        if (!response.ok) {
            throw new Error(`API请求失败: ${response.status}`);
        }

        const taskDicts = await response.json();
        const filterSelect = document.getElementById('filter-task-type');

        if (filterSelect) {
            // 清空现有选项（保留"全部类型"）
            filterSelect.innerHTML = '<option value="">全部类型</option>';

            // 添加任务类型选项
            taskDicts.forEach(dict => {
                const option = document.createElement('option');
                option.value = dict.id;
                option.textContent = dict.name;
                filterSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('加载任务类型筛选选项失败:', error);
    }
    // 同步加载体检类型和体检类别选项
    if (typeof loadBizTypeOptions === 'function') {
        loadBizTypeOptions();
    }
    if (typeof loadSubBizTypeOptions === 'function') {
        loadSubBizTypeOptions();
    }
    if (typeof loadCheckGroupOptions === 'function') {
        loadCheckGroupOptions();
    }
    // 初始化多选下拉（如果定义）
    try {
        if (typeof initFilterMultiselect === 'function') {
            initFilterMultiselect();
        }
    } catch (e) {
        console.warn('调用 initFilterMultiselect 失败', e);
    }
}

/**
 * 加载体检类型（bizType）去重值到下拉框
 */
async function loadBizTypeOptions() {
    try {
        const response = await fetch('/api/orders/biz-types');
        if (!response.ok) {
            throw new Error(`加载体检类型失败: ${response.status}`);
        }
        const bizTypes = await response.json();
        console.log('loadBizTypeOptions returned:', bizTypes);
        const input = document.getElementById('filter-biz-type');
        const datalist = document.getElementById('datalist-biz-type');
        if (datalist) {
            datalist.innerHTML = '';
            bizTypes.forEach(bt => {
                const option = document.createElement('option');
                option.value = bt || '';
                datalist.appendChild(option);
            });
        }
        if (input && !input.value) {
            // 不自动设置值，保留用户输入
        }
    } catch (error) {
        console.error('加载体检类型失败:', error);
    }
}

/**
 * 加载体检类别（subBizType）去重值到下拉框
 */
async function loadSubBizTypeOptions(bizType) {
    try {
        let url = '/api/orders/sub-biz-types';
        if (bizType) {
            url += `?bizType=${encodeURIComponent(bizType)}`;
        }
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`加载体检类别失败: ${response.status}`);
        }
        const subBizTypes = await response.json();
        console.log('loadSubBizTypeOptions for', bizType, 'returned:', subBizTypes);
        const datalist = document.getElementById('datalist-sub-biz-type');
        const input = document.getElementById('filter-sub-biz-type');
        if (datalist) {
            datalist.innerHTML = '';
            subBizTypes.forEach(sbt => {
                const option = document.createElement('option');
                option.value = sbt || '';
                datalist.appendChild(option);
            });
        }
        if (input) {
            // 清空当前已选择的子类（如果父类变化且当前子类不在新列表中，保留用户输入但不自动修改）
        }
    } catch (error) {
        console.error('加载体检类别失败:', error);
    }
}

/**
 * 加载去重的团检单位名称到下拉建议
 */
async function loadCheckGroupOptions() {
    try {
        const response = await fetch('/api/orders/check-groups');
        if (!response.ok) {
            throw new Error(`加载团检单位失败: ${response.status}`);
        }
        const groups = await response.json();
        const datalist = document.getElementById('datalist-check-group-name');
        const input = document.getElementById('filter-check-group-name');
        if (datalist) {
            datalist.innerHTML = '';
            groups.forEach(g => {
                const option = document.createElement('option');
                option.value = g || '';
                datalist.appendChild(option);
            });
        }
        if (input && !input.value) {
            // 保留用户输入，不自动覆盖
        }
    } catch (error) {
        console.error('加载团检单位名称失败:', error);
    }
}

// 绑定父项变化以实现联动（在页面初始化时调用）
document.addEventListener('DOMContentLoaded', function () {
    const bizInput = document.getElementById('filter-biz-type');
    if (bizInput) {
        bizInput.addEventListener('change', function (e) {
            const val = e.target.value;
            // 根据选中或输入的父类刷新子类建议
            loadSubBizTypeOptions(val);
        });
        bizInput.addEventListener('input', function (e) {
            // 在用户输入时也可以即时联动（可选节流）
        });
    }
    // 创建可点击显示所有建议的下拉（用于 datalist 在部分浏览器上不明显的问题）
    function createSuggestionDropdown(inputId, datalistId) {
        const input = document.getElementById(inputId);
        const datalist = document.getElementById(datalistId);
        if (!input || !datalist) return;
        // 禁用浏览器原生的 datalist 下拉和自动完成，使用自定义下拉避免重叠问题
        try {
            input.removeAttribute('list');
            input.setAttribute('autocomplete', 'off');
            input.setAttribute('autocorrect', 'off');
            input.setAttribute('spellcheck', 'false');
        } catch (e) {
            // ignore
        }

        // 包裹 input （确保样式不被破坏）
        const wrapper = document.createElement('div');
        wrapper.style.position = 'relative';
        wrapper.className = 'suggestion-wrapper';
        input.parentNode.insertBefore(wrapper, input);
        wrapper.appendChild(input);

        // 创建下拉容器（挂到 body，避免被父容器 overflow/stacking context 遮挡）
        const container = document.createElement('div');
        container.className = 'suggestion-container';
        container.style.position = 'fixed';
        container.style.maxHeight = '240px';
        container.style.overflow = 'auto';
        container.style.border = '1px solid #ddd';
        container.style.background = '#fff';
        container.style.display = 'none';
        container.style.zIndex = '20000';
        container.style.boxShadow = '0 6px 18px rgba(0,0,0,0.08)';
        document.body.appendChild(container);

        function renderOptions(filter = '') {
            const options = Array.from(datalist.options).map(o => o.value).filter(v => v);
            container.innerHTML = '';
            const filtered = filter
                ? options.filter(v => v.toLowerCase().includes(filter.toLowerCase()))
                : options;
            if (filtered.length === 0) {
                const empty = document.createElement('div');
                empty.className = 'p-2 text-muted';
                empty.textContent = '无建议';
                container.appendChild(empty);
                return;
            }
            filtered.forEach(v => {
                const item = document.createElement('div');
                item.className = 'suggestion-item';
                item.style.padding = '6px 8px';
                item.style.cursor = 'pointer';
                item.textContent = v;
                item.addEventListener('click', function () {
                    input.value = v;
                    container.style.display = 'none';
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                });
                container.appendChild(item);
            });
        }

        // 定位 container 到 input 底部并显示（挂到 body，避免被遮挡）
        function updateContainerPosition() {
            const rect = input.getBoundingClientRect();
            container.style.left = `${rect.left}px`;
            container.style.top = `${rect.bottom}px`;
            container.style.width = `${rect.width}px`;
        }

        function showSuggestionContainer() {
            // Hide any other suggestion containers (so only one is visible at a time)
            document.querySelectorAll('.suggestion-container').forEach(function (other) {
                if (other !== container) {
                    other.style.display = 'none';
                }
            });
            if (container.style.display === 'none' || container.style.display === '') {
                if (datalist.querySelectorAll('option').length === 0) {
                    if (inputId === 'filter-biz-type' && typeof loadBizTypeOptions === 'function') {
                        loadBizTypeOptions().then(() => { renderOptions(); updateContainerPosition(); }).catch(() => { renderOptions(); updateContainerPosition(); });
                    } else if (inputId === 'filter-sub-biz-type' && typeof loadSubBizTypeOptions === 'function') {
                        const parent = document.getElementById('filter-biz-type');
                        const parentVal = parent ? parent.value : '';
                        loadSubBizTypeOptions(parentVal).then(() => { renderOptions(); updateContainerPosition(); }).catch(() => { renderOptions(); updateContainerPosition(); });
                    } else if (inputId === 'filter-check-group-name' && typeof loadCheckGroupOptions === 'function') {
                        loadCheckGroupOptions().then(() => { renderOptions(); updateContainerPosition(); }).catch(() => { renderOptions(); updateContainerPosition(); });
                    } else {
                        renderOptions();
                        updateContainerPosition();
                    }
                } else {
                    renderOptions(input.value || '');
                    updateContainerPosition();
                }
                container.style.display = 'block';
            } else {
                updateContainerPosition();
                container.style.display = 'block';
            }
        }

        input.addEventListener('focus', function (e) {
            showSuggestionContainer();
        });
        input.addEventListener('click', function (e) {
            e.stopPropagation();
            showSuggestionContainer();
        });
        // 当页面滚动或调整大小时，更新位置或隐藏
        window.addEventListener('scroll', updateContainerPosition, true);
        window.addEventListener('resize', updateContainerPosition);

        // 根据输入过滤建议
        input.addEventListener('input', function () {
            if (container.style.display !== 'none') {
                renderOptions(input.value || '');
            }
        });

        // 点击外部关闭
        document.addEventListener('click', function (e) {
            if (!wrapper.contains(e.target)) {
                container.style.display = 'none';
            }
        });
    }

    // 为输入创建建议下拉
    createSuggestionDropdown('filter-biz-type', 'datalist-biz-type');
    createSuggestionDropdown('filter-sub-biz-type', 'datalist-sub-biz-type');
    createSuggestionDropdown('filter-check-group-name', 'datalist-check-group-name');
});

/**
 * 应用筛选条件（头部筛选框）
 * 这是全局筛选，会查询所有符合条件的数据并更新左侧卡片统计
 */
async function applyFilters() {
    console.log('📋 应用全局筛选条件...');

    // 重置分页到第一页
    taskCurrentPage = 1;

    // 保存上次选中的卡片ID（如果有的话）
    const previousSelectedTaskId = currentSelectedTaskId;
    console.log('💾 保存上次选中的卡片ID:', previousSelectedTaskId);

    // 清除卡片筛选条件
    currentCategoryFilters = null;

    // 先清除卡片选中状态（UI）- 稍后会重新选中
    document.querySelectorAll('.task-category-item.active').forEach(item => {
        item.classList.remove('active');
    });

    // 清空右侧任务列表，显示加载状态
    const taskListContainer = document.getElementById('task-list');
    if (taskListContainer) {
        showLoadingOverlay(taskListContainer, '正在应用筛选条件...');
    }

    // 获取筛选条件
    const startTimeInput = document.getElementById('filter-start-time');
    const endTimeInput = document.getElementById('filter-end-time');
    const statusSelect = document.getElementById('filter-status');
    const taskTypeSelect = document.getElementById('filter-task-type');
    const customerNameInput = document.getElementById('filter-customer-name');
    const customerPhoneInput = document.getElementById('filter-customer-phone');
    const staffSelect = document.getElementById('filter-staff');
    const bizTypeInput = document.getElementById('filter-biz-type');
    const subBizTypeInput = document.getElementById('filter-sub-biz-type');
    const checkGroupInput = document.getElementById('filter-check-group-name');

    // 解析日期时间
    let startDateTime = startTimeInput.value ? new Date(startTimeInput.value) : null;
    let endDateTime = endTimeInput.value ? new Date(endTimeInput.value) : null;

    // 验证开始时间不能超过结束时间
    if (startDateTime && endDateTime && startDateTime > endDateTime) {
        console.warn('⚠️ 开始时间超过结束时间，自动调整为结束时间');
        startDateTime = new Date(endDateTime);

        // 同步更新表单输入框
        const formattedStartTime = startDateTime.toISOString().slice(0, 16);
        startTimeInput.value = formattedStartTime;
        console.log('✅ 已自动调整开始时间为结束时间:', formattedStartTime);
        showMessage('开始时间不能超过结束时间，已自动调整', 'warning');
    }

    // 更新全局筛选条件（任务状态与任务类型支持多选）
    const statusValues = statusSelect
        ? Array.from(statusSelect.selectedOptions).map(o => o.value).filter(v => v !== '' && v !== null && v !== undefined)
        : [];
    const taskTypeValues = taskTypeSelect
        ? Array.from(taskTypeSelect.selectedOptions).map(o => o.value).filter(v => v !== '' && v !== null && v !== undefined)
        : [];

    const abnormalClassSelect = document.getElementById('filter-abnormal-class');
    const abnormalClassValues = abnormalClassSelect
        ? Array.from(abnormalClassSelect.selectedOptions).map(o => o.value).filter(v => v !== '' && v !== null && v !== undefined)
        : [];

    currentFilters = {
        startDateTime: startDateTime,
        endDateTime: endDateTime,
        status: statusValues,
        taskType: taskTypeValues,
        abnormalClass: abnormalClassValues,
        customerName: customerNameInput ? customerNameInput.value.trim() : '',
        customerPhone: customerPhoneInput ? customerPhoneInput.value.trim() : '',
        staffId: staffSelect ? staffSelect.value : '',
        bizType: bizTypeInput ? bizTypeInput.value.trim() : '',
        subBizType: subBizTypeInput ? subBizTypeInput.value.trim() : '',
        groupId: currentFilters.groupId || '',
        groupName: checkGroupInput ? checkGroupInput.value.trim() : ''
    };

    console.log('✅ 全局筛选条件:', currentFilters);

    // 检查是否有筛选条件
    const hasFilters = currentFilters.startDateTime || currentFilters.endDateTime ||
        currentFilters.status || currentFilters.taskType || currentFilters.abnormalClass?.length ||
        currentFilters.customerName || currentFilters.customerPhone || currentFilters.staffId ||
        currentFilters.bizType || currentFilters.subBizType;

    if (!hasFilters) {
        showMessage('请设置至少一个筛选条件', 'warning');
        return;
    }

    try {
        // 重新加载任务分类统计（使用全局筛选条件）
        // 这会更新左侧卡片，显示符合筛选条件的任务分组
        await loadAndProcessFilteredTasks(previousSelectedTaskId);

        // 保存当前状态（筛选模式）
        savePageState();

        showMessage('筛选条件已应用', 'success');
    } catch (error) {
        console.error('应用筛选条件失败:', error);
        showMessage('应用筛选条件失败，请重试', 'error');
    }
}

/**
 * 清除筛选条件
 * 保留默认时间筛选条件（近一个月，包括今天）
 */
function clearFilters() {
    console.log('清除筛选条件...');

    // 获取默认日期范围（近一个月，包括今天）
    const defaultRange = getDefaultDateRange();

    // 设置默认时间到表单输入框
    const startTimeInput = document.getElementById('filter-start-time');
    const endTimeInput = document.getElementById('filter-end-time');

    if (startTimeInput) {
        // 格式化为 datetime-local 格式：YYYY-MM-DDTHH:mm
        const formattedStartTime = defaultRange.startDateTime.toISOString().slice(0, 16);
        startTimeInput.value = formattedStartTime;
    }

    if (endTimeInput) {
        // 格式化为 datetime-local 格式：YYYY-MM-DDTHH:mm
        const formattedEndTime = defaultRange.endDateTime.toISOString().slice(0, 16);
        endTimeInput.value = formattedEndTime;
    }

    // 更新开始时间和结束时间的动态限制（如果函数存在）
    if (typeof updateStartTimeMaxDate === 'function') {
        updateStartTimeMaxDate();
    }
    if (typeof updateEndTimeMinDate === 'function') {
        updateEndTimeMinDate();
    }

    // 清空其他筛选输入（兼容 hidden multiple select + 自定义 multiselect UI）
    // 重置原始 hidden <select multiple>
    const statusSelectEl = document.getElementById('filter-status');
    if (statusSelectEl) {
        Array.from(statusSelectEl.options).forEach(opt => { opt.selected = false; });
    }
    const taskTypeSelectEl = document.getElementById('filter-task-type');
    if (taskTypeSelectEl) {
        Array.from(taskTypeSelectEl.options).forEach(opt => { opt.selected = false; });
    }
    const abnormalClassSelectEl = document.getElementById('filter-abnormal-class');
    if (abnormalClassSelectEl) {
        Array.from(abnormalClassSelectEl.options).forEach(opt => { opt.selected = false; });
    }

    // 重置自定义 multi-select 的显示（占位文本、checkbox、selected class）
    function clearCustomMultiselect(containerId, placeholderText) {
        const container = document.getElementById(containerId);
        const dropdownSelector = `.custom-multiselect-dropdown[data-parent-id="${containerId}"]`;
        let dropdown = container ? container.querySelector('.custom-multiselect-dropdown') : null;
        if (!dropdown) {
            // 如果下拉已被移动到 body（appendChild），通过 data-parent-id 查找
            dropdown = document.querySelector(dropdownSelector);
        }
        if (container) {
            const placeholder = container.querySelector('.custom-multiselect-placeholder');
            if (placeholder) placeholder.textContent = placeholderText;
        }
        if (dropdown) {
            Array.from(dropdown.querySelectorAll('.custom-multiselect-option')).forEach(div => {
                div.classList.remove('selected');
                const cb = div.querySelector('input[type="checkbox"]');
                if (cb) cb.checked = false;
            });
        }
    }
    clearCustomMultiselect('filter-status-container', '全部状态');
    clearCustomMultiselect('filter-task-type-container', '全部类型');
    clearCustomMultiselect('filter-abnormal-class-container', '全部');

    // 清除与筛选相关的本地存储（避免恢复已清空的筛选）
    try {
        localStorage.removeItem('followup_filter_status');
        localStorage.removeItem('followup_filter_task_type');
        localStorage.removeItem('followup_filter_abnormal_class');
    } catch (e) {
        console.warn('清除 localStorage 失败', e);
    }

    const customerNameInput = document.getElementById('filter-customer-name');
    const customerPhoneInput = document.getElementById('filter-customer-phone');
    const staffSelect = document.getElementById('filter-staff');
    const bizTypeInput = document.getElementById('filter-biz-type');
    const subBizTypeInput = document.getElementById('filter-sub-biz-type');

    if (customerNameInput) customerNameInput.value = '';
    if (customerPhoneInput) customerPhoneInput.value = '';
    if (staffSelect) staffSelect.value = '';
    if (bizTypeInput) bizTypeInput.value = '';
    if (subBizTypeInput) subBizTypeInput.value = '';
    const checkGroupInput = document.getElementById('filter-check-group-name');
    if (checkGroupInput) checkGroupInput.value = '';

    // 重置日期范围快捷按钮的状态
    document.querySelectorAll('.btn-outline-primary').forEach(btn => {
        btn.classList.remove('active');
    });

    // 重置筛选条件（使用默认日期范围：近一个月，包括今天）
    currentFilters = {
        startDateTime: defaultRange.startDateTime,
        endDateTime: defaultRange.endDateTime,
        // 使用空字符串以保持与 hasFilters 检查逻辑兼容（空字符串为 falsy）
        status: '',
        taskType: '',
        customerName: '',
        customerPhone: '',
        staffId: '',
        bizType: '',
        subBizType: '',
        groupId: '',
        groupName: ''
    };

    // 清除卡片筛选条件
    currentCategoryFilters = null;

    // 清除保存的页面状态
    clearPageState();

    // 恢复原始任务分类显示
    if (window.originalTaskCategories) {
        taskCategories = { ...window.originalTaskCategories };
        window.originalTaskCategories = null;
    }

    // 重新加载并渲染任务分类（使用默认日期范围）
    loadTaskCategoriesFromAPI().then(() => {
        renderTaskCategories();

        // 恢复到正常的分类显示模式
        if (currentSelectedTaskId && !currentSelectedTaskId.startsWith('filtered_')) {
            const parts = currentSelectedTaskId.split('_');
            const dictId = parts[1] || parts[0];
            const dateKey = parts.length > 1 ? parts[0] : null;

            selectTaskCategory(dictId, dateKey);
        } else {
            // 如果没有选中的任务分类，尝试选中第一个分类
            const firstCategoryId = Object.keys(taskCategories)[0];
            if (firstCategoryId) {
                const parts = firstCategoryId.split('_');
                const dictId = parts[1] || parts[0];
                const dateKey = parts.length > 1 ? parts[0] : null;
                selectTaskCategory(dictId, dateKey);
            }
        }
    });

    showMessage('筛选条件已清除', 'success');
}

/**
 * 加载并处理筛选后的任务数据（避免重复API调用）
 */
async function loadAndProcessFilteredTasks(previousSelectedTaskId = null) {
    console.log('加载并处理筛选后的任务数据...', previousSelectedTaskId ? `尝试保持选中卡片: ${previousSelectedTaskId}` : '选中第一个卡片');

    try {
        // 先获取任务字典数据（只获取一次）
        console.log('获取任务字典数据...');
        const taskDictsResponse = await fetch('/api/followup-task-dict');
        if (!taskDictsResponse.ok) {
            // 检查是否是会话过期
            if (taskDictsResponse.status === 401) {
                throw new Error('SESSION_EXPIRED');
            }
            throw new Error(`获取任务字典失败: ${taskDictsResponse.status}`);
        }
        const taskDicts = await taskDictsResponse.json();
        console.log('任务字典数据获取成功');

        // 使用后端统计API获取分类统计数据
        console.log('使用后端统计API获取分类统计数据...');
        const statisticsResult = await fetchCategoriesStatistics(currentFilters);

        // 处理统计结果并更新分类显示（传递上次选中的卡片ID）
        // renderFilteredTaskCategories() 会自动选中一个卡片并加载其任务列表
        await updateTaskCategoriesWithStatistics(statisticsResult, taskDicts, previousSelectedTaskId);

    } catch (error) {
        console.error('渲染筛选任务失败:', error);
        const container = document.getElementById('task-list');
        if (container) {
            container.innerHTML = `<div class="alert alert-danger m-3">
                渲染筛选任务失败: ${error.message}<br>
                <small>请查看控制台了解详细错误信息</small>
            </div>`;
        }
    }
}

/**
 * 使用已获取的数据渲染筛选后的任务列表
 */
async function loadFilteredTasksWithData(result) {
    console.log('使用已获取的数据渲染筛选后的任务列表...');

    const filteredTasks = result.data || result; // 兼容旧格式

    try {
        const container = document.getElementById('task-list');
        if (!container) {
            console.error('找不到task-list容器');
            return;
        }

        // 显示加载状态，使用平滑过渡
        showLoadingOverlay(container, '正在渲染筛选数据...');

        // 计算统计信息（使用总数，而不是当前页数据）
        const totalCount = result.total !== undefined ? result.total : filteredTasks.length;
        const completedCount = filteredTasks.filter(task => task.status === 'completed').length;

        // 更新统计信息显示
        const taskCountInfo = document.getElementById('task-count-info');
        if (taskCountInfo) {
            const filterInfo = getFilterInfo();
            taskCountInfo.textContent = `筛选结果: 共 ${totalCount} 个任务，已完成 ${completedCount} 个${filterInfo}`;
        }

        // 更新标题显示
        const currentDateDisplay = document.getElementById('current-date-display');
        if (currentDateDisplay) {
            currentDateDisplay.textContent = '筛选结果';
        }

        // 渲染筛选后的任务列表（taskCategory 为 null 表示筛选模式）
        await renderTaskList(filteredTasks);

    } catch (error) {
        console.error('加载筛选任务失败:', error);
        const container = document.getElementById('task-list');
        if (container) {
            // 移除loading状态
            removeLoadingOverlay(container);
            container.innerHTML = `<div class="alert alert-danger m-3">
                加载筛选任务失败: ${error.message}<br>
                <button class="btn btn-sm btn-outline-primary mt-2" onclick="loadAndProcessFilteredTasks()">
                    <i class="fas fa-redo"></i> 重试
                </button>
            </div>`;
        }
    }
}

// 注：filterTasks 客户端筛选函数已移除，所有筛选现在都通过后端API完成

/**
 * 从后端API获取筛选后的任务数据（使用统一的接口函数）
 * @param {number} customPage - 自定义页码（可选，用于获取全部数据时）
 * @param {number} customPageSize - 自定义每页大小（可选，用于获取全部数据时）
 * @param {boolean} skipPaginationUpdate - 是否跳过更新全局分页信息（默认false）
 */
async function fetchFilteredTasks(customPage = null, customPageSize = null, skipPaginationUpdate = false) {
    try {
        // 使用统一的接口函数获取任务列表
        // fetchTaskList 会自动应用 currentFilters，这里只传递分页参数
        const result = await fetchTaskList({
            page: customPage !== null ? customPage : taskCurrentPage,
            pageSize: customPageSize !== null ? customPageSize : taskPageSize
        });

        // 只有在不跳过更新时才更新全局分页信息（用于显示任务列表时）
        if (!skipPaginationUpdate && result.total !== undefined) {
            taskTotalRecords = result.total;
            taskTotalPages = result.totalPages || Math.ceil(result.total / result.pageSize);
            taskCurrentPage = result.page || taskCurrentPage;
            taskPageSize = result.pageSize || taskPageSize;
        }

        return result;
    } catch (error) {
        console.error('获取筛选任务数据失败:', error);
        throw error;
    }
}

/**
 * 获取筛选信息文本
 */
function getFilterInfo() {
    const filterParts = [];

    if (currentFilters.startDateTime) {
        filterParts.push(`开始时间: ${formatDate(currentFilters.startDateTime)}`);
    }

    if (currentFilters.endDateTime) {
        filterParts.push(`结束时间: ${formatDate(currentFilters.endDateTime)}`);
    }

    if (currentFilters.status) {
        const statuses = Array.isArray(currentFilters.status) ? currentFilters.status : [currentFilters.status];
        const statusNames = statuses.map(s => TASK_STATUS_MAP[s]?.text || s).filter(Boolean);
        filterParts.push(`状态: ${statusNames.join('、')}`);
    }

    if (currentFilters.taskType) {
        const types = Array.isArray(currentFilters.taskType) ? currentFilters.taskType : [currentFilters.taskType];
        const taskTypeSelect = document.getElementById('filter-task-type');
        const names = types.map(t => {
            if (taskTypeSelect) {
                for (let option of taskTypeSelect.options) {
                    if (option.value === String(t)) return option.textContent;
                }
            }
            return String(t);
        }).filter(Boolean);
        if (names.length > 3) {
            filterParts.push(`类型: 已选择 ${names.length} 项`);
        } else {
            filterParts.push(`类型: ${names.join('、')}`);
        }
    }

    if (currentFilters.abnormalClass && currentFilters.abnormalClass.length > 0) {
        const abNames = currentFilters.abnormalClass.map(ac => ac === 'A' ? 'A类' : ac === 'B' ? 'B类' : ac);
        filterParts.push(`AB类: ${abNames.join('、')}`);
    }

    if (filterParts.length > 0) {
        return ` (筛选: ${filterParts.join(', ')})`;
    }

    return '';
}

/**
 * 获取任务类型名称
 */
function getTaskTypeName(dictId) {
    if (!dictId) return '未知类型';

    // 从本地任务分类中查找
    if (taskCategories[dictId]) {
        return taskCategories[dictId].name;
    }

    // 如果本地没有，尝试从筛选选项中查找
    const taskTypeSelect = document.getElementById('filter-task-type');
    if (taskTypeSelect) {
        for (let option of taskTypeSelect.options) {
            if (option.value === dictId.toString()) {
                return option.textContent;
            }
        }
    }

    return `类型${dictId}`;
}

/**
 * 获取状态样式类
 */
function getStatusClass(status) {
    return TASK_STATUS_MAP[status]?.bgClass || 'bg-secondary';
}

/**
 * 获取状态文本
 */
function getStatusText(status) {
    return TASK_STATUS_MAP[status]?.text || '未知状态';
}

/**
 * 格式化日期时间
 * 支持 Date 对象和日期字符串
 */
function formatDateTime(date) {
    if (!date) {
        return '';
    }

    // 如果传入的是字符串，先转换为 Date 对象
    let dateObj;
    if (typeof date === 'string') {
        dateObj = new Date(date);
    } else if (date instanceof Date) {
        dateObj = date;
    } else {
        return '';
    }

    // 检查日期是否有效
    if (isNaN(dateObj.getTime())) {
        return '';
    }

    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const hours = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * 使用统计API结果更新任务分类显示（筛选模式）
 */
async function updateTaskCategoriesWithStatistics(statisticsResult, taskDicts, previousSelectedTaskId = null) {
    console.log('使用统计API结果更新任务分类显示...');

    try {
        // 备份原始任务分类
        if (!window.originalTaskCategories) {
            window.originalTaskCategories = { ...taskCategories };
        }

        // 重置本地任务分类
        taskCategories = {};

        // 如果统计结果为空，清空右侧任务列表并渲染空的分类列表
        if (!statisticsResult.categories || statisticsResult.categories.length === 0) {
            console.log('⚠️ 统计结果为空，清空任务列表');
            const taskListContainer = document.getElementById('task-list');
            if (taskListContainer) {
                taskListContainer.innerHTML = '<div class="alert alert-info m-3">当前筛选条件下无相关任务</div>';
            }
            // 渲染空的分类列表
            renderTaskCategories({
                isFiltered: true,
                previousSelectedTaskId: previousSelectedTaskId
            });
            return; // 提前返回，不继续处理
        }

        // 构建任务分类映射
        const taskDictMap = {};
        taskDicts.forEach(dict => {
            taskDictMap[dict.id] = dict;
        });

        // 🎯 直接使用后端统计结果构建任务分类
        // 后端统计API已经应用了所有筛选条件（包括tag、status、customerName等），无需二次验证
        statisticsResult.categories.forEach(category => {
            const dict = taskDictMap[category.dictId];
            if (!dict) return;
            const dateKey = category.date; // YYYY-MM-DD格式
            const uniqueId = `${dateKey}_${category.dictId}`;
            taskCategories[uniqueId] = {
                id: uniqueId,
                name: category.dictName,
                code: category.dictCode,
                category: category.dictCategory,
                icon: category.dictIcon,
                color: category.dictColor,
                sortOrder: category.dictSortOrder,
                totalCount: category.totalCount,
                completedCount: category.completedCount,
                completionPercentage: category.completionPercentage,
                dateKey: dateKey,
                dictId: category.dictId,
                startDateTime: category.startDateTime,  // 用于查询
                endDateTime: category.endDateTime      // 用于查询
            };
        });

        console.log('✅ [updateTaskCategoriesWithStatistics] 筛选后的任务分类处理完成:', Object.keys(taskCategories).length, '个分类');

        // 重新渲染任务分类（使用统一的渲染函数，开启筛选模式）
        // 传递上次选中的卡片ID，以便尝试保持选中状态
        renderTaskCategories({
            isFiltered: true,
            previousSelectedTaskId: previousSelectedTaskId
        });

    } catch (error) {
        console.error('更新任务分类失败:', error);
    }
}

// 注：旧版本的函数已移除，现在统一使用以下函数：
// - renderTaskCategories(): 统一的渲染函数，支持正常和筛选模式
// - handleCategoryClick(): 统一的点击事件处理
// - updateTaskCategoriesWithStatistics(): 统一的统计数据处理

/**
 * 选择筛选后的任务分类
 * @param {string} uniqueId - 任务分类的唯一ID（格式：dateKey_dictId，例如：2025-11-04_10）
 */
async function selectFilteredTaskCategory(uniqueId) {
    console.log(`选择筛选后的任务分类: ${uniqueId}`);

    // 直接使用 uniqueId 从 taskCategories 中获取分类
    const category = taskCategories[uniqueId];
    if (!category) {
        console.error('❌ 找不到对应的分类:', uniqueId);
        console.error('当前可用的分类:', Object.keys(taskCategories));
        return;
    }

    // 🔍 调试：打印找到的category对象
    console.log('🔍 [selectFilteredTaskCategory] 找到的分类:', {
        id: category.id,
        name: category.name,
        dateKey: category.dateKey,
        dictId: category.dictId,
        startDateTime: category.startDateTime,
        endDateTime: category.endDateTime
    });

    // 如果切换到不同的任务类别，重置分页到第1页
    if (currentSelectedTaskId !== uniqueId) {
        taskCurrentPage = 1;
        console.log('切换到新任务类别（筛选模式），重置分页到第1页');
    }

    currentSelectedTaskId = uniqueId;

    // 更新UI选中状态
    document.querySelectorAll('.task-category-item').forEach(item => {
        item.classList.remove('active');
    });

    const selectedItem = document.querySelector(`.task-category-item[data-unique-id="${uniqueId}"]`);
    if (selectedItem) {
        selectedItem.classList.add('active');
    }

    // 更新标题显示
    const currentDateDisplay = document.getElementById('current-date-display');
    if (currentDateDisplay) {
        const dateText = category.dateKey ? getDateDisplayText(category.dateKey) : '筛选结果';
        currentDateDisplay.textContent = `${dateText} - ${category.name}`;
    }

    // 显示这个分类下的所有筛选后的任务（使用uniqueId）
    await loadFilteredTasksByCategory(uniqueId);

    // 保存状态
    savePageState();
}

/**
 * 加载特定分类下的筛选后任务（使用后端分页）
 */
async function loadFilteredTasksByCategory(dictId) {
    console.log('🔍 [loadFilteredTasksByCategory] 开始加载，参数:', dictId);
    console.log('🔍 [loadFilteredTasksByCategory] 当前 taskCategories 键:', Object.keys(taskCategories));

    // 设置当前选中的任务分类ID
    const uniqueId = dictId; // dictId 可能已经是 dateKey_dictId 格式

    // 注意：分页重置逻辑已移至 selectFilteredTaskCategory 函数中
    // 避免在此处重复判断，因为 currentSelectedTaskId 已在上层函数中设置

    console.log('✅ 当前选中的 currentSelectedTaskId:', currentSelectedTaskId);
    console.log('🔢 当前分页状态:', { taskCurrentPage, taskPageSize });

    try {
        const container = document.getElementById('task-list');
        if (!container) {
            console.error('找不到task-list容器');
            return;
        }

        // 显示加载状态
        showLoadingOverlay(container, '正在加载任务列表...');

        // 获取任务分类信息（dictId可能是uniqueId格式：dateKey_dictId）
        let taskCategory = taskCategories[dictId];
        console.log('🔍 [loadFilteredTasksByCategory] 查找结果 taskCategories[dictId]:', taskCategory);

        // 如果没找到，尝试按dictId查找（筛选模式下可能需要查找）
        if (!taskCategory) {
            // 尝试从uniqueId中提取信息
            if (dictId.includes('_')) {
                const parts = dictId.split('_');
                const dateKey = parts[0];
                const actualDictId = parts[1];
                // 尝试查找
                taskCategory = Object.values(taskCategories).find(cat =>
                    cat.dictId === parseInt(actualDictId) && cat.dateKey === dateKey
                );
            } else {
                // 如果只是数字，尝试查找匹配的dictId
                taskCategory = Object.values(taskCategories).find(cat =>
                    cat.dictId === parseInt(dictId)
                );
            }
        }

        if (!taskCategory) {
            console.error('任务分类不存在:', dictId);
            removeLoadingOverlay(container);
            container.innerHTML = '<div class="alert alert-danger m-3">任务分类不存在</div>';
            return;
        }

        // ⚠️ 注意：这里不应该修改全局的 currentFilters
        // currentFilters 应该只保存头部筛选框的筛选条件（全局筛选）
        // 卡片的局部筛选条件（taskCategory.startDateTime/endDateTime）保存到 currentCategoryFilters
        // 这样分页时可以保持卡片的筛选条件，同时不会影响左侧卡片的统计

        // 保存当前卡片的筛选条件，用于分页
        currentCategoryFilters = {
            startDateTime: taskCategory.startDateTime,
            endDateTime: taskCategory.endDateTime,
            taskType: taskCategory.dictId
        };
        console.log('✅ [loadFilteredTasksByCategory] 已保存卡片筛选条件:', currentCategoryFilters);
        console.log('📋 [loadFilteredTasksByCategory] 卡片信息:', {
            dictId: uniqueId,
            name: taskCategory.name,
            dateKey: taskCategory.dateKey,
            dictId: taskCategory.dictId,
            startDateTime: taskCategory.startDateTime,
            endDateTime: taskCategory.endDateTime
        });
        console.log('🌐 [loadFilteredTasksByCategory] 当前全局筛选条件:', currentFilters);

        // 使用统一的接口函数获取任务列表
        // 🔧 修复：合并全局筛选条件（tag、status、customerName等）和卡片的局部筛选条件（日期范围和任务类型）
        const fetchOptions = {
            ...currentFilters,  // 包含所有全局筛选条件（tag、status、customerName等）
            startDateTime: taskCategory.startDateTime,  // 覆盖为该分类的时间范围
            endDateTime: taskCategory.endDateTime,
            taskType: taskCategory.dictId,
            page: taskCurrentPage,
            pageSize: taskPageSize
        };
        console.log('📡 [loadFilteredTasksByCategory] 调用 fetchTaskList，参数:', fetchOptions);
        const result = await fetchTaskList(fetchOptions);

        // 更新全局分页信息
        taskTotalRecords = result.total;
        taskTotalPages = result.totalPages;
        taskCurrentPage = result.page;
        taskPageSize = result.pageSize;

        // 更新统计信息显示
        const taskCountInfo = document.getElementById('task-count-info');
        if (taskCountInfo) {
            const dateDisplay = taskCategory.dateKey ? getDateDisplayText(taskCategory.dateKey) : '';
            taskCountInfo.textContent = `筛选结果 ${dateDisplay} 共 ${result.total} 个任务，已完成 ${taskCategory.completedCount || 0} 个`;
        }

        // 渲染任务列表
        await renderTaskList(result.data, taskCategory);

        // 更新分页UI
        updateTaskPagination();

    } catch (error) {
        console.error('加载筛选后任务列表失败:', error);
        const container = document.getElementById('task-list');
        if (container) {
            removeLoadingOverlay(container);
            container.innerHTML = `<div class="alert alert-danger m-3">
                加载任务列表失败: ${error.message}<br>
                <button class="btn btn-sm btn-outline-primary mt-2" onclick="loadFilteredTasksByCategory('${dictId}')">
                    <i class="fas fa-redo"></i> 重试
                </button>
            </div>`;
        }
    }
}

// ================================
// 分页功能函数
// ================================

/**
 * 更新任务列表分页信息和按钮
 */
function updateTaskPagination() {
    // 更新信息显示
    const start = (taskCurrentPage - 1) * taskPageSize + 1;
    const end = Math.min(taskCurrentPage * taskPageSize, taskTotalRecords);
    const infoElement = document.getElementById('task-info');
    if (infoElement) {
        infoElement.textContent = `显示第 ${start} 到 ${end} 条记录，共 ${taskTotalRecords} 条记录`;
    }

    // 更新分页按钮
    const paginationElement = document.getElementById('task-pagination');
    if (!paginationElement) return;

    // 确保分页显示
    paginationElement.style.display = 'block';

    let paginationHTML = '';

    // 上一页按钮
    const prevDisabled = taskCurrentPage <= 1;
    paginationHTML += `
        <li class="page-item ${prevDisabled ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changeTaskPage(${prevDisabled ? '' : (taskCurrentPage - 1)}); return false;">
                <i class="fas fa-chevron-left"></i>
            </a>
        </li>
    `;

    // 页码按钮
    const maxVisiblePages = 5;
    let startPage = Math.max(1, taskCurrentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(taskTotalPages, startPage + maxVisiblePages - 1);

    // 调整开始页
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // 如果不是从第1页开始，显示第1页和省略号
    if (startPage > 1) {
        paginationHTML += `
            <li class="page-item">
                <a class="page-link" href="#" onclick="changeTaskPage(1); return false;">1</a>
            </li>
        `;
        if (startPage > 2) {
            paginationHTML += `
                <li class="page-item disabled">
                    <span class="page-link">...</span>
                </li>
            `;
        }
    }

    // 显示页码
    for (let i = startPage; i <= endPage; i++) {
        const isActive = i === taskCurrentPage;
        paginationHTML += `
            <li class="page-item ${isActive ? 'active' : ''}">
                <a class="page-link" href="#" onclick="${isActive ? 'return false;' : 'changeTaskPage(' + i + '); return false;'}">${i}</a>
            </li>
        `;
    }

    // 如果不是到最后一页，显示省略号和最后一页
    if (endPage < taskTotalPages) {
        if (endPage < taskTotalPages - 1) {
            paginationHTML += `
                <li class="page-item disabled">
                    <span class="page-link">...</span>
                </li>
            `;
        }
        paginationHTML += `
            <li class="page-item">
                <a class="page-link" href="#" onclick="changeTaskPage(${taskTotalPages}); return false;">${taskTotalPages}</a>
            </li>
        `;
    }

    // 下一页按钮
    const nextDisabled = taskCurrentPage >= taskTotalPages;
    paginationHTML += `
        <li class="page-item ${nextDisabled ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changeTaskPage(${nextDisabled ? '' : (taskCurrentPage + 1)}); return false;">
                <i class="fas fa-chevron-right"></i>
            </a>
        </li>
    `;

    paginationElement.innerHTML = paginationHTML;
}

/**
 * 改变任务列表页面大小
 */
async function changeTaskPageSize() {
    const pageSizeSelector = document.getElementById('task-page-size-selector');
    const newPageSize = parseInt(pageSizeSelector.value);

    if (newPageSize !== taskPageSize) {
        taskPageSize = newPageSize;
        taskCurrentPage = 1; // 重置到第一页

        // 检查是否处于筛选模式：使用 window.originalTaskCategories 标志
        const isFilterMode = window.originalTaskCategories !== undefined && window.originalTaskCategories !== null;

        // 如果是筛选模式，重新从后端获取数据
        if (isFilterMode) {
            try {
                const container = document.getElementById('task-list');
                if (container) {
                    container.innerHTML = '<div class="text-center p-3"><i class="fas fa-spinner fa-spin"></i> 正在加载任务列表...</div>';
                }

                let result;

                // 如果当前正在查看某个卡片的任务（currentCategoryFilters 存在）
                // 使用卡片的筛选条件，而不是全局筛选条件
                if (currentCategoryFilters) {
                    console.log('⚠️ 筛选模式下查看卡片任务 - 使用 currentCategoryFilters 改变页面大小:', currentCategoryFilters);
                    result = await fetchTaskList({
                        startDateTime: currentCategoryFilters.startDateTime,
                        endDateTime: currentCategoryFilters.endDateTime,
                        taskType: currentCategoryFilters.taskType,
                        page: taskCurrentPage,
                        pageSize: taskPageSize
                    });

                    // 更新分页信息
                    if (result.total !== undefined) {
                        taskTotalRecords = result.total;
                        taskTotalPages = result.totalPages || Math.ceil(result.total / result.pageSize);
                        taskCurrentPage = result.page || taskCurrentPage;
                        taskPageSize = result.pageSize || taskPageSize;
                    }

                    // 获取对应的 taskCategory 信息用于渲染
                    const taskCategory = currentSelectedTaskId ? taskCategories[currentSelectedTaskId] : null;
                    await renderTaskList(result.data, taskCategory);
                } else {
                    console.log('⚠️ 筛选模式全局查看 - 使用 currentFilters 改变页面大小');
                    result = await fetchFilteredTasks();
                    // 全局筛选模式，taskCategory 为 null
                    await renderTaskList(result.data);
                }

                // 保存状态
                savePageState();
            } catch (error) {
                console.error('改变页面大小失败:', error);
                showMessage('改变页面大小失败，请重试', 'error');
            }
        } else {
            // 使用后端分页，调用loadTaskList
            const currentCategory = getCurrentSelectedCategory();
            if (currentCategory) {
                const dictId = currentCategory.dictId;
                const dateKey = currentCategory.dateKey;
                await loadTaskList(dictId, dateKey, 1, newPageSize);

                // 保存状态
                savePageState();
            }
        }
    }
}

/**
 * 获取当前选中的分类信息
 */
function getCurrentSelectedCategory() {
    if (!currentSelectedTaskId) return null;

    // 尝试从taskCategories中查找
    const category = taskCategories[currentSelectedTaskId];
    if (category) return category;

    // 如果没找到，尝试从currentTaskCategory中获取
    if (window.currentTaskCategory) {
        return window.currentTaskCategory;
    }

    return null;
}

/**
 * 切换任务列表页码
 */
async function changeTaskPage(page) {
    console.log('🎯 changeTaskPage 函数开始 - page:', page);
    console.log('🎯 进入时 currentFilters:', JSON.stringify(currentFilters, null, 2));

    if (page < 1 || page > taskTotalPages || page === taskCurrentPage) {
        return false;
    }

    taskCurrentPage = page;

    // 检查是否处于筛选模式：使用 window.originalTaskCategories 标志
    // 这个标志在点击"应用筛选"时被设置，在"清除筛选"时被清除
    const isFilterMode = window.originalTaskCategories !== undefined && window.originalTaskCategories !== null;

    console.log('📄 changeTaskPage - 页码:', page, '筛选模式:', isFilterMode);

    // 如果是筛选模式，从后端获取新页数据
    if (isFilterMode) {
        try {
            const container = document.getElementById('task-list');
            if (container) {
                container.innerHTML = '<div class="text-center p-3"><i class="fas fa-spinner fa-spin"></i> 正在加载任务列表...</div>';
            }

            let result;

            // 如果当前正在查看某个卡片的任务（currentCategoryFilters 存在）
            // 使用卡片的筛选条件进行分页，而不是全局筛选条件
            if (currentCategoryFilters) {
                console.log('⚠️ 筛选模式下查看卡片任务 - 使用 currentCategoryFilters 进行分页:', currentCategoryFilters);
                result = await fetchTaskList({
                    startDateTime: currentCategoryFilters.startDateTime,
                    endDateTime: currentCategoryFilters.endDateTime,
                    taskType: currentCategoryFilters.taskType,
                    page: taskCurrentPage,
                    pageSize: taskPageSize
                });

                // 更新分页信息
                if (result.total !== undefined) {
                    taskTotalRecords = result.total;
                    taskTotalPages = result.totalPages || Math.ceil(result.total / result.pageSize);
                    taskCurrentPage = result.page || taskCurrentPage;
                    taskPageSize = result.pageSize || taskPageSize;
                }

                // 从 taskCategories 获取对应的 taskCategory 信息
                // 使用当前选中的任务分类ID（currentSelectedTaskId）
                const taskCategory = currentSelectedTaskId ? taskCategories[currentSelectedTaskId] : null;

                // 渲染任务列表（使用与切换卡片相同的样式）
                await renderTaskList(result.data, taskCategory);
            } else {
                console.log('⚠️ 筛选模式全局查看 - 使用 currentFilters 进行分页');
                result = await fetchFilteredTasks();

                // 全局筛选视图，taskCategory 为 null
                await renderTaskList(result.data);
            }

            // 保存状态
            savePageState();
        } catch (error) {
            console.error('切换页码失败:', error);
            showMessage('切换页码失败，请重试', 'error');
        }
    } else {
        console.log('✅ 走正常分类模式分支 - 调用 loadTaskList()');
        // 使用后端分页，调用loadTaskList
        const currentCategory = getCurrentSelectedCategory();
        if (currentCategory) {
            const dictId = currentCategory.dictId;
            const dateKey = currentCategory.dateKey;
            console.log('📄 调用loadTaskList，参数:', { dictId, dateKey, page, pageSize: taskPageSize });
            await loadTaskList(dictId, dateKey, page, taskPageSize);

            // 保存状态
            savePageState();
        }
    }

    return false;
}

// ================================
// 事件监听器初始化
// ================================

/**
 * 初始化任务更新事件监听器
 * 监听 localStorage 中的 followup_task_update_event，实现跨页面同步更新
 */
function initializeTaskUpdateListener() {
    console.log('🔔 初始化任务更新事件监听器...');

    // 防止重复处理的标志
    let isProcessingTaskUpdate = false;

    // 监听 localStorage 变化事件
    window.addEventListener('storage', function (event) {
        // 监听随访任务更新事件
        if (event.key === 'followup_task_update_event' && event.newValue) {
            try {
                const taskEvent = JSON.parse(event.newValue);
                console.log('📢 收到随访任务更新事件:', taskEvent);

                if (taskEvent.type === 'followup_task_updated' || taskEvent.type === 'followup_task_deleted') {
                    handleTaskUpdateEvent(taskEvent);
                }
            } catch (error) {
                console.error('解析随访任务更新事件失败:', error);
            }
        }
    });

    /**
     * 处理任务更新事件
     * @param {Object} taskEvent - 任务更新事件对象
     */
    async function handleTaskUpdateEvent(taskEvent) {
        console.log('🔄 处理任务更新事件:', taskEvent);

        // 防止重复处理
        if (isProcessingTaskUpdate) {
            console.log('⚠️ 正在处理任务更新，跳过重复请求');
            return;
        }

        isProcessingTaskUpdate = true;

        // 记录操作日志
        const operationText = taskEvent.type === 'followup_task_updated' ? '修改' : '删除';
        console.log(`检测到随访任务${operationText}操作，正在刷新数据...`);

        // 延迟执行刷新操作，确保后端数据已更新
        setTimeout(async () => {
            try {
                console.log('🔄 开始刷新随访任务数据...');

                // 调用刷新函数（后台刷新，不显示按钮状态）
                await refreshTasks();

                // 刷新所有分类的统计数据，更新 completedCount
                await refreshAllCategoryStatistics();

                console.log('✅ 随访任务数据刷新完成');
            } catch (error) {
                console.error('❌ 刷新随访任务数据失败:', error);
            } finally {
                // 重置处理标志
                setTimeout(() => {
                    isProcessingTaskUpdate = false;
                }, 2000);
            }
        }, 1000);
    }

    console.log('✅ 任务更新事件监听器初始化完成');
}

/**
 * 加载历史标签到datalist
 */
async function loadHistoricalTagsToDatalist() {
    try {
        const response = await fetch('/followup-task/tags/historical');
        if (!response.ok) {
            console.error('获取历史标签失败');
            return;
        }

        const tags = await response.json();
        const datalist = document.getElementById('datalist-tags');

        if (!datalist) return;

        // 清空现有选项
        datalist.innerHTML = '';

        // 添加历史标签选项
        tags.forEach(item => {
            const option = document.createElement('option');
            option.value = item.tag;
            option.textContent = `${item.tag} (已使用 ${item.count} 次)`;
            datalist.appendChild(option);
        });

        console.log(`✅ 已加载 ${tags.length} 个历史标签到筛选列表`);
    } catch (error) {
        console.error('加载历史标签失败:', error);
    }
}

// 页面加载完成后自动初始化事件监听器
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            initializeTaskUpdateListener();
            loadHistoricalTagsToDatalist();
            injectABBadgeStyles();
        });
    } else {
        // DOM 已经加载完成，直接初始化
        initializeTaskUpdateListener();
        loadHistoricalTagsToDatalist();
        injectABBadgeStyles();
    }
}

// ================================
// AB 类徽章样式注入 & popover
// ================================

/**
 * 注入 AB 类徽章的 CSS 样式（只注入一次）
 */
function injectABBadgeStyles() {
    if (document.getElementById('ab-badge-style')) return;
    const style = document.createElement('style');
    style.id = 'ab-badge-style';
    style.textContent = `
        .ab-badge {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-size: 0.72rem;
            font-weight: 700;
            line-height: 1;
            padding: 3px 7px;
            border-radius: 20px;
            cursor: pointer;
            user-select: none;
            vertical-align: middle;
            margin-right: 4px;
            transition: opacity .15s;
        }
        .ab-badge em {
            font-style: normal;
            font-size: 0.75rem;
            font-weight: 600;
            background: rgba(255,255,255,0.35);
            border-radius: 10px;
            padding: 0 5px;
        }
        .ab-badge-a {
            background: #ef4444;
            color: #fff;
            border: 1px solid #dc2626;
        }
        .ab-badge-a:hover { opacity: 0.85; }
        .ab-badge-b {
            background: #f59e0b;
            color: #fff;
            border: 1px solid #d97706;
        }
        .ab-badge-b:hover { opacity: 0.85; }

        /* popover 内容样式 */
        .ab-popover-content { min-width: 260px; max-width: 360px; font-size: 0.82rem; }
        .ab-popover-content .ab-pop-item { padding: 4px 0; border-bottom: 1px solid #f0f0f0; }
        .ab-popover-content .ab-pop-item:last-child { border-bottom: none; }
        .ab-popover-content .ab-pop-name { font-weight: 600; color: #1e293b; }
        .ab-popover-content .ab-pop-result { color: #475569; margin: 1px 0; }
        .ab-popover-content .ab-pop-reason { color: #64748b; font-size: 0.78rem; }
        .ab-popover-content .ab-pop-empty { color: #94a3b8; text-align: center; padding: 8px 0; }
        .ab-popover-content .ab-pop-loading { color: #94a3b8; text-align: center; padding: 8px 0; }
    `;
    document.head.appendChild(style);
}

/** 全局 popover 元素（复用单例） */
let _abPopoverEl = null;
let _abPopoverHideTimer = null;
/** 已加载的订单 AB 详情缓存：orderId -> { A: items, B: items } */
const _abDetailCache = {};

/**
 * 初始化 AB 类徽章的 hover popover（事件委托到 container）
 * @param {HTMLElement} container
 */
function initABBadgePopovers(container) {
    if (!container) return;

    container.addEventListener('mouseenter', handleABBadgeHover, true);
    container.addEventListener('mouseleave', handleABBadgeLeave, true);
}

function ensureABPopoverEl() {
    if (!_abPopoverEl) {
        _abPopoverEl = document.createElement('div');
        _abPopoverEl.id = 'ab-global-popover';
        _abPopoverEl.style.cssText = `
            position: fixed; z-index: 9999;
            background: #fff; border: 1px solid #e2e8f0;
            border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,.12);
            padding: 10px 14px; display: none; cursor: text; user-select: text;
        `;
        _abPopoverEl.addEventListener('mouseenter', () => {
            clearTimeout(_abPopoverHideTimer);
        });
        _abPopoverEl.addEventListener('mouseleave', () => {
            _abPopoverHideTimer = setTimeout(() => {
                _abPopoverEl.style.display = 'none';
            }, 150);
        });
        document.body.appendChild(_abPopoverEl);
    }
    return _abPopoverEl;
}

async function handleABBadgeHover(e) {
    const badge = e.target.closest('.ab-badge');
    if (!badge) return;

    clearTimeout(_abPopoverHideTimer);

    const orderId = badge.dataset.orderId;
    const type = badge.dataset.type; // 'A' or 'B'

    const popover = ensureABPopoverEl();
    popover.innerHTML = `<div class="ab-popover-content"><div class="ab-pop-loading"><i class="fas fa-spinner fa-spin me-1"></i>加载中...</div></div>`;
    positionABPopover(popover, badge);
    popover.style.display = 'block';

    try {
        if (!_abDetailCache[orderId]) {
            const resp = await fetch(`/api/abnormal-statistics/order/${orderId}/details`);
            if (resp.ok) {
                const json = await resp.json();
                const byType = { A: [], B: [] };
                if (json.success && Array.isArray(json.data)) {
                    json.data.forEach(batch => {
                        const t = (batch.classificationType || '').toUpperCase();
                        if (byType[t] !== undefined && Array.isArray(batch.items)) {
                            byType[t].push(...batch.items);
                        }
                    });
                }
                _abDetailCache[orderId] = byType;
            } else {
                _abDetailCache[orderId] = { A: [], B: [] };
            }
        }

        const items = (_abDetailCache[orderId] || {})[type] || [];
        let html = `<div class="ab-popover-content">`;
        html += `<div style="font-weight:700;color:${type==='A'?'#dc2626':'#d97706'};margin-bottom:6px;">${type}类重要异常依据</div>`;
        if (items.length === 0) {
            html += `<div class="ab-pop-empty">暂无明细数据</div>`;
        } else {
            items.forEach(item => {
                html += `<div class="ab-pop-item">
                    <div class="ab-pop-name">${item.itemName || '-'}</div>
                    <div class="ab-pop-result">检查结果：${item.result || '-'}</div>
                    <div class="ab-pop-reason">判断依据：${item.reason || '-'}</div>
                </div>`;
            });
        }
        html += `</div>`;
        popover.innerHTML = html;
        positionABPopover(popover, badge);
    } catch (err) {
        popover.innerHTML = `<div class="ab-popover-content"><div class="ab-pop-empty">加载失败</div></div>`;
    }
}

function handleABBadgeLeave(e) {
    const badge = e.target.closest('.ab-badge');
    if (!badge) return;
    _abPopoverHideTimer = setTimeout(() => {
        if (_abPopoverEl) _abPopoverEl.style.display = 'none';
    }, 150);
}

function positionABPopover(popover, anchor) {
    const rect = anchor.getBoundingClientRect();
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    let top = rect.bottom + 6;
    let left = rect.left;

    // 如果下方空间不足，显示在上方
    if (top + 200 > winH) top = rect.top - 220;
    // 右侧边界
    if (left + 370 > winW) left = winW - 380;
    if (left < 8) left = 8;

    popover.style.top = top + 'px';
    popover.style.left = left + 'px';
}
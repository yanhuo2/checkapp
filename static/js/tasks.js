// 任务管理相关函数

// ================================
// 常量定义
// ================================

// 任务状态映射
const TASK_STATUS_MAP = {
    'pending': { text: '待处理', class: 'status-pending', bgClass: 'bg-warning' },
    'processing': { text: '处理中', class: 'status-processing', bgClass: 'bg-info' },
    'in_progress': { text: '进行中', class: 'status-processing', bgClass: 'bg-info' },
    'completed': { text: '已完成', class: 'status-completed', bgClass: 'bg-success' },
    'cancelled': { text: '已取消', class: 'status-cancelled', bgClass: 'bg-secondary' }
};

/**
 * 格式化通话时长
 */
function formatCallDuration(seconds) {
    if (!seconds) return '';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return [hours, minutes, secs].map(v => v.toString().padStart(2, '0')).join(':');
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
        phone: customer.phone || '未知电话'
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

// ================================
// 本地API功能
// ================================

// API 相关全局变量
let localTaskCategories = {}; // 本地API任务分类
let localCurrentTaskId = null; // 本地API当前选中任务ID
window.useLocalAPI = false; // 本地API数据源标志

// 分页相关全局变量
let taskCurrentPage = 1; // 当前页码
let taskPageSize = 10; // 每页显示条数
let taskTotalRecords = 0; // 总记录数
let taskTotalPages = 0; // 总页数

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
 * 获取默认日期范围（最近1个月到今天）
 */
function getDefaultDateRange() {
    const today = new Date();
    today.setHours(23, 59, 59, 999); // 设置为今天的结束时间
    
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    oneMonthAgo.setHours(0, 0, 0, 0); // 设置为1个月前的开始时间
    
    return {
        startDateTime: oneMonthAgo,
        endDateTime: today
    };
}

/**
 * 切换数据源
 */
async function switchDataSource(useLocalAPI = true) {
    try {
        console.log(`正在切换数据源，使用本地API: ${useLocalAPI}`);
        window.useLocalAPI = useLocalAPI;

        // 初始化时设置默认日期范围（最近3个月）
        const defaultRange = getDefaultDateRange();
        currentFilters = {
            startDateTime: defaultRange.startDateTime,
            endDateTime: defaultRange.endDateTime,
            status: '',
            taskType: ''
        };

        // 只使用本地API数据源
        const taskDicts = await loadLocalTaskCategories();

        if (taskDicts && taskDicts.length > 0) {
            console.log(`成功加载 ${taskDicts.length} 个任务字典`);

            // 渲染任务分类
            renderLocalTaskCategories();

            return true; // 成功
        } else {
            throw new Error('未获取到任务数据');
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



// ================================
// 本地API功能
// ================================

/**
 * 从本地API加载任务分类
 */
async function loadLocalTaskCategories() {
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
        await processLocalTaskCategories(taskDicts);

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
async function processLocalTaskCategories(taskDicts) {
    localTaskCategories = {};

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
        // 调用后端API获取分类统计数据
        const statisticsResult = await fetchCategoriesStatistics(currentFilters);
        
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
            
            localTaskCategories[uniqueId] = {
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
        
        console.log('任务分类处理完成:', Object.keys(localTaskCategories).length, '个分类');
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
 * 构建统计查询参数
 */
function buildStatisticsQueryParams(filters = {}) {
    const params = new URLSearchParams();
    
    // 如果没有设置日期范围，使用默认日期范围（最近1个月）
    let startDateTime = filters.startDateTime;
    let endDateTime = filters.endDateTime;
    
    if (!startDateTime && !endDateTime) {
        const defaultRange = getDefaultDateRange();
        startDateTime = defaultRange.startDateTime;
        endDateTime = defaultRange.endDateTime;
    }
    
    if (startDateTime) {
        const startDate = startDateTime instanceof Date
            ? startDateTime
            : new Date(startDateTime);
        params.append('startDateTime', startDate.toISOString());
    }
    
    if (endDateTime) {
        const endDate = endDateTime instanceof Date
            ? endDateTime
            : new Date(endDateTime);
        params.append('endDateTime', endDate.toISOString());
    }
    
    if (filters.status) {
        params.append('status', filters.status);
    }
    
    if (filters.staffId) {
        params.append('staffId', filters.staffId.toString());
    }
    
    if (filters.groupId) {
        params.append('groupId', filters.groupId.toString());
    }
    
    return params.toString();
}

/**
 * 渲染本地任务分类
 */
function renderLocalTaskCategories() {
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
    if (!localTaskCategories || Object.keys(localTaskCategories).length === 0) {
        // 显示无数据时的友好提示
        if (noCategoriesMessage) {
            noCategoriesMessage.style.display = 'block';
        }
        if (noTasksMessage) {
            noTasksMessage.style.display = 'block';
        }

        container.innerHTML = '';
        return;
    }

    // 从分类统计数据中提取日期维度（后端已按日期分组）
    const categoriesByDate = {};
    
    // 按日期分组分类数据
    Object.values(localTaskCategories).forEach(category => {
        const dateKey = category.dateKey;
        if (!dateKey) return;
        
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
        const dateA = new Date(a.dateKey);
        const dateB = new Date(b.dateKey);
        return dateB - dateA;
    });

    // 生成按时间维度和类型维度嵌套分组的HTML
    let html = '';
    let hasSelectedDefault = false;
    let firstTaskId = null;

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
                let isActive = localCurrentTaskId === uniqueId ? 'active' : '';

                // 如果还没有选中默认项，记录第一个任务字典
                if (!hasSelectedDefault) {
                    firstTaskId = uniqueId;
                    localCurrentTaskId = uniqueId;
                    hasSelectedDefault = true;
                    isActive = 'active'; // 确保第一个任务被标记为活跃状态

                    // 更新标题显示
                    setTimeout(() => {
                        const currentDateDisplay = document.getElementById('current-date-display');
                        if (currentDateDisplay) {
                            currentDateDisplay.textContent = `${dateDimension.displayText} - ${category.name}`;
                        }
                    }, 100);
                }

                html += `
                    <div class="task-category-item ${isActive}" data-unique-id="${uniqueId}" onclick="selectLocalTaskCategory('${category.dictId}', '${dateKey}')">
                        <div class="category-header">
                            <div class="category-icon">
                                <i class="${category.icon}"></i>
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
        }
    });

    // 添加样式以支持新的层级结构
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
        `;
        document.head.appendChild(style);
    }

    container.innerHTML = html;

    // 如果有默认选中的任务，且未设置跳过标志，才自动加载任务列表
    if (hasSelectedDefault && firstTaskId && !window.skipAutoSelectInRender) {
        setTimeout(() => {
            // 从firstTaskId中提取字典ID和日期信息
            const parts = firstTaskId.split('_');
            const dictId = parts[1] || parts[0]; // 如果没有下划线，说明只有字典ID
            const dateKey = parts.length > 1 ? parts[0] : null;

            selectLocalTaskCategory(dictId, dateKey);
        }, 200);
    } else if (!window.skipAutoSelectInRender) {
        // 如果没有默认选中，且未设置跳过标志，尝试选择第一个有任务的项目
        setTimeout(async () => {
            if (Object.keys(localTaskCategories).length > 0) {
                // 找到第一个有任务的任务分类
                const firstCategoryWithTasks = Object.values(localTaskCategories).find(category =>
                    category.totalCount > 0
                );

                if (firstCategoryWithTasks) {
                    // 使用分类中的日期键
                    const dateKey = firstCategoryWithTasks.dateKey;

                    // 手动触发选择第一个任务
                    await selectLocalTaskCategory(firstCategoryWithTasks.dictId, dateKey);
                }
            }
        }, 300);
    }
}

/**
 * 选择本地任务分类
 */
async function selectLocalTaskCategory(taskId, dateKey = null) {
    console.log(`选择本地任务分类: ${taskId}, 日期: ${dateKey}, 当前任务ID: ${localCurrentTaskId}`);

    // 使用日期+字典ID的组合作为唯一标识
    const uniqueId = dateKey ? `${dateKey}_${taskId}` : taskId;
    
    // 如果切换到不同的任务类别，重置分页到第1页
    if (localCurrentTaskId !== uniqueId) {
        taskCurrentPage = 1;
        console.log('切换到新任务类别，重置分页到第1页');
    }
    
    localCurrentTaskId = uniqueId;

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
    const selectedTask = localTaskCategories[taskId];
    if (selectedTask) {
        const currentDateDisplay = document.getElementById('current-date-display');
        if (currentDateDisplay) {
            // 显示日期+任务名称（去掉父级分类）
            const dateDisplay = dateKey ? getDateDisplayText(dateKey) : '';
            currentDateDisplay.textContent = `${dateDisplay} - ${selectedTask.name}`;
        }
    }

    // 加载任务列表 - 传递字典ID和当前选中的日期
    await loadLocalTaskList(taskId, dateKey);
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
 * @param {number} dictId - 任务类型ID
 * @param {string} dateKey - 日期键（YYYY-MM-DD格式）
 * @param {number} page - 页码（可选，默认使用全局taskCurrentPage）
 * @param {number} pageSize - 每页大小（可选，默认使用全局taskPageSize）
 */
async function loadLocalTaskList(dictId, dateKey = null, page = null, pageSize = null) {
    console.log('开始加载任务列表，任务字典ID:', dictId, '日期:', dateKey);
    
    // 使用传入的分页参数或全局变量
    const currentPage = page !== null ? page : taskCurrentPage;
    const currentPageSize = pageSize !== null ? pageSize : taskPageSize;
    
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
        const taskCategory = localTaskCategories[uniqueId] || localTaskCategories[dictId];
        
        if (!taskCategory) {
            console.error('任务分类不存在:', uniqueId);
            removeLoadingOverlay(container);
            container.innerHTML = '<div class="alert alert-danger m-3">任务分类不存在</div>';
            return;
        }
        
        // 构建查询参数
        const queryParams = new URLSearchParams();
        
        // 使用分类中保存的开始和结束时间（精确到秒）
        if (taskCategory.startDateTime) {
            queryParams.append('startDateTime', taskCategory.startDateTime);
        }
        if (taskCategory.endDateTime) {
            queryParams.append('endDateTime', taskCategory.endDateTime);
        }
        
        // 添加任务类型ID
        queryParams.append('taskType', taskCategory.dictId.toString());
        
        // 添加分页参数
        queryParams.append('page', currentPage.toString());
        queryParams.append('pageSize', currentPageSize.toString());
        
        // 调用后端API获取分页数据
        const url = `/followup-task/with-customer/filtered?${queryParams.toString()}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('SESSION_EXPIRED');
            }
            throw new Error(`API请求失败: ${response.status}`);
        }
        
        const result = await response.json();
        
        // 更新全局分页信息
        taskTotalRecords = result.total;
        taskTotalPages = result.totalPages;
        taskCurrentPage = result.page;
        taskPageSize = result.pageSize;
        
        // 更新统计信息显示
        const taskCountInfo = document.getElementById('task-count-info');
        if (taskCountInfo) {
            const dateDisplay = dateKey ? getDateDisplayText(dateKey) : '';
            taskCountInfo.textContent = `${dateDisplay} 共 ${result.total} 个任务，已完成 ${taskCategory.completedCount || 0} 个`;
        }
        
        // 渲染任务列表
        await renderLocalTaskList(result.data, taskCategory);
        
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
                <button class="btn btn-sm btn-outline-primary mt-2" onclick="loadLocalTaskList('${dictId}', '${dateKey}')">
                    <i class="fas fa-redo"></i> 重试
                </button>
            </div>`;
        }
    }
}

/**
 * 计算同一天中每个客户的任务数量
 * @param {Array} tasks - 任务数组
 * @returns {Object} 客户任务数量映射 {customerId: count}
 */
function calculateCustomerTaskCounts(tasks) {
    const customerCounts = {};

    tasks.forEach(task => {
        const customerId = task.customer_id;
        if (customerId) {
            customerCounts[customerId] = (customerCounts[customerId] || 0) + 1;
        }
    });

    return customerCounts;
}

/**
 * 渲染本地任务列表
 */
async function renderLocalTaskList(tasks, taskCategory) {
    console.log('开始渲染本地任务列表，数据量:', tasks.length);

    // 注意：分页信息（taskTotalRecords、taskTotalPages等）应该在调用此函数之前
    // 从后端API响应的result中正确设置，不应在此处重新计算，因为tasks只包含当前页的数据

    // 保存当前任务列表和类别信息到window对象，供批量分配功能使用
    window.currentTasks = tasks;
    window.currentTaskCategory = taskCategory;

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
        // 计算同一天中每个客户的任务数量
        const customerTaskCounts = calculateCustomerTaskCounts(tasks);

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

        // 创建任务列表表格 - 与CallCenter API表格保持一致的格式
        const tableRows = tasks.map((task, index) => {
            try {
                // 处理任务状态
                const status = TASK_STATUS_MAP[task.status] || { text: '未知', class: 'status-unknown', bgClass: 'bg-secondary' };

                // 处理客户配合度
                const cooperationLevel = task.latest_customer_cooperation || 0;
                const cooperationStars = generateCooperationStars(cooperationLevel);

                // 格式化时间

                // 格式化通话时长

                // 获取客户信息
                const customer = getCustomerInfo(task);

                // 获取该客户的任务数量，如果大于1则显示数量
                const taskCount = customerTaskCounts[task.customer_id] || 1;
                const customerNameDisplay = taskCount > 1 ? `${customer.name} (${taskCount})` : customer.name;

                // 计算正确的序号（考虑分页）
                const rowNumber = startIndex + index + 1;

                return `
                    <tr class="task-row">
                        <td class="text-center"><strong>${rowNumber}</strong></td>
                        <td><strong style="color: ${taskCount > 1 ? 'red' : ''}">${customerNameDisplay}</strong></td>
                        <td>
                            <span class="task-phone-display">
                                ${customer.phone}
                            </span>
                        </td>
                        <td>
                            <span class="status-badge ${status.class}">
                                <i class="fas fa-circle"></i>
                                ${status.text}
                            </span>
                        </td>
                        <td>${formatDateTime(task.last_call_time)}</td>
                        <td>${formatCallDuration(task.latest_call_duration)}</td>
                        <td>${task.staff_name || '未分配'}</td>
                        <td>
                            ${task.latest_contact_result ? `<span class="call-status ${getCallStatusClass(task.latest_contact_result)}">
                                ${task.latest_contact_result}
                            </span>` : '未记录'
                    }
                        </td>
                        <td>
                            <div class="cooperation-level">
                                ${cooperationStars}
                            </div>
                        </td>
                        <td class="actions">
                            <button class="btn btn-primary btn-sm" onclick="openCustomerHealth(${task.customer_id}, 'customers', '${task.id}')">
                                <i class="fas fa-user-md"></i> 健康管理
                            </button>
                        </td>
                    </tr>
                `;
            } catch (rowError) {
                console.error(`处理第 ${index + 1} 个任务记录时出错:`, rowError, task);
                return `
                    <tr class="task-row">
                        <td colspan="10" class="text-danger">
                            <i class="fas fa-exclamation-triangle"></i> 
                            处理任务数据时出错: ${rowError.message}
                        </td>
                    </tr>
                `;
            }
        }).join('');

        const tableHtml = `
            <div class="table-responsive">
                <table class="table table-hover task-table">
                    <thead>
                        <tr>
                            <th width="60">序号</th>
                            <th>客户姓名</th>
                            <th>手机号码</th>
                            <th>任务状态</th>
                            <th>上次拨打时间</th>
                            <th>通话时长</th>
                            <th>健管师</th>
                            <th>上次接入状态</th>
                            <th>客户配合度</th>
                            <th>操作</th>
                        </tr>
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

        // 更新分页信息
        updateTaskPagination();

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
        const taskDicts = await loadLocalTaskCategories();
        if (taskDicts && taskDicts.length > 0) {
            // 渲染本地任务分类
            renderLocalTaskCategories();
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
        // 根据当前数据源刷新任务
        if (window.useLocalAPI) {
            // 保存当前选中的本地任务ID
            const savedTaskId = localCurrentTaskId;

            // 设置标志，避免自动触发任务列表加载
            window.skipAutoSelectInRender = true;

            // 重新加载任务分类
            await loadLocalTaskCategories();

            // 渲染任务分类列表，但不自动加载任务
            renderLocalTaskCategories();

            // 清除标志
            window.skipAutoSelectInRender = false;

            // 只调用一次selectLocalTaskCategory加载任务列表
            if (savedTaskId) {
                // 从savedTaskId中提取字典ID和日期信息
                const parts = savedTaskId.split('_');
                const dictId = parts[1] || parts[0]; // 如果没有下划线，说明只有字典ID
                const dateKey = parts.length > 1 ? parts[0] : null;

                // 查找对应的分类（使用uniqueId格式）
                const category = localTaskCategories[savedTaskId] || localTaskCategories[dictId];
                if (category) {
                    await selectLocalTaskCategory(dictId, dateKey);
                }
            } else if (Object.keys(localTaskCategories).length > 0) {
                // 获取第一个分类
                const firstCategory = Object.values(localTaskCategories)[0];
                if (firstCategory) {
                    await selectLocalTaskCategory(firstCategory.dictId, firstCategory.dateKey);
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

// 筛选功能相关变量
let currentFilters = {
    startDateTime: null,
    endDateTime: null,
    status: '',
    taskType: '',
    customerName: '',
    customerPhone: '',
    staffId: ''
};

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
}

/**
 * 应用筛选条件
 */
async function applyFilters() {
    console.log('应用筛选条件...');

    // 重置分页到第一页
    taskCurrentPage = 1;

    // 获取筛选条件
    const startTimeInput = document.getElementById('filter-start-time');
    const endTimeInput = document.getElementById('filter-end-time');
    const statusSelect = document.getElementById('filter-status');
    const taskTypeSelect = document.getElementById('filter-task-type');
    const customerNameInput = document.getElementById('filter-customer-name');
    const customerPhoneInput = document.getElementById('filter-customer-phone');
    const staffSelect = document.getElementById('filter-staff');

    currentFilters = {
        startDateTime: startTimeInput.value ? new Date(startTimeInput.value) : null,
        endDateTime: endTimeInput.value || null,
        status: statusSelect.value,
        taskType: taskTypeSelect.value,
        customerName: customerNameInput ? customerNameInput.value.trim() : '',
        customerPhone: customerPhoneInput ? customerPhoneInput.value.trim() : '',
        staffId: staffSelect ? staffSelect.value : ''
    };

    console.log('当前筛选条件:', currentFilters);

    // 检查是否有筛选条件
    const hasFilters = currentFilters.startDateTime || currentFilters.endDateTime ||
        currentFilters.status || currentFilters.taskType || currentFilters.customerName ||
        currentFilters.customerPhone || currentFilters.staffId;

    if (!hasFilters) {
        showMessage('请设置至少一个筛选条件', 'warning');
        return;
    }

    try {
        // 只调用一次API获取数据，然后传递给两个处理函数
        await loadAndProcessFilteredTasks();

        showMessage('筛选条件已应用', 'success');
    } catch (error) {
        console.error('应用筛选条件失败:', error);

        // 其他错误显示通用错误信息
        showMessage('应用筛选条件失败，请重试', 'error');
    }
}

/**
 * 清除筛选条件
 */
function clearFilters() {
    console.log('清除筛选条件...');

    // 清空筛选输入
    document.getElementById('filter-start-time').value = '';
    document.getElementById('filter-end-time').value = '';
    document.getElementById('filter-status').value = '';
    document.getElementById('filter-task-type').value = '';

    const customerNameInput = document.getElementById('filter-customer-name');
    const customerPhoneInput = document.getElementById('filter-customer-phone');
    const staffSelect = document.getElementById('filter-staff');

    if (customerNameInput) customerNameInput.value = '';
    if (customerPhoneInput) customerPhoneInput.value = '';
    if (staffSelect) staffSelect.value = '';

    // 重置日期范围快捷按钮的状态
    document.querySelectorAll('.btn-outline-primary').forEach(btn => {
        btn.classList.remove('active');
    });

    // 重置筛选条件（使用默认日期范围：最近3个月）
    const defaultRange = getDefaultDateRange();
    currentFilters = {
        startDateTime: defaultRange.startDateTime,
        endDateTime: defaultRange.endDateTime,
        status: '',
        taskType: '',
        customerName: '',
        customerPhone: '',
        staffId: ''
    };

    // 恢复原始任务分类显示
    if (window.originalTaskCategories) {
        localTaskCategories = { ...window.originalTaskCategories };
        window.originalTaskCategories = null;
    }

    // 重新加载并渲染任务分类（使用默认日期范围）
    loadLocalTaskCategories().then(() => {
        renderLocalTaskCategories();
        
        // 恢复到正常的分类显示模式
        if (localCurrentTaskId && !localCurrentTaskId.startsWith('filtered_')) {
            const parts = localCurrentTaskId.split('_');
            const dictId = parts[1] || parts[0];
            const dateKey = parts.length > 1 ? parts[0] : null;

            selectLocalTaskCategory(dictId, dateKey);
        } else {
            // 如果没有选中的任务分类，尝试选中第一个分类
            const firstCategoryId = Object.keys(localTaskCategories)[0];
            if (firstCategoryId) {
                const parts = firstCategoryId.split('_');
                const dictId = parts[1] || parts[0];
                const dateKey = parts.length > 1 ? parts[0] : null;
                selectLocalTaskCategory(dictId, dateKey);
            }
        }
    });

    showMessage('筛选条件已清除', 'success');
}

/**
 * 加载并处理筛选后的任务数据（避免重复API调用）
 */
async function loadAndProcessFilteredTasks() {
    console.log('加载并处理筛选后的任务数据...');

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
        
        // 处理统计结果并更新分类显示
        await updateTaskCategoriesWithStatistics(statisticsResult, taskDicts);
        
        // 获取分页数据用于显示任务列表
        console.log('获取分页数据用于显示任务列表...');
        const paginatedResult = await fetchFilteredTasks(); // 使用默认分页参数
        console.log(`从API获取分页筛选后的任务数据: ${paginatedResult.data?.length || 0} 个任务`);

        // 加载任务列表
        await loadFilteredTasksWithData(paginatedResult);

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

        // 渲染筛选后的任务列表（传递完整结果对象）
        await renderFilteredTaskList(result);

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

/**
 * 筛选任务列表
 */
function filterTasks(tasks) {
    if (!tasks || tasks.length === 0) {
        return tasks;
    }

    let filteredTasks = [...tasks];

    // 按开始时间筛选
    if (currentFilters.startDateTime) {
        filteredTasks = filteredTasks.filter(task => {
            if (!task.startDateTime) return false;
            const taskDate = new Date(task.startDateTime);
            return taskDate >= currentFilters.startDateTime;
        });
    }

    // 按结束时间筛选
    if (currentFilters.endDateTime) {
        filteredTasks = filteredTasks.filter(task => {
            if (!task.startDateTime) return false;
            const taskDate = new Date(task.startDateTime);
            return taskDate <= currentFilters.endDateTime;
        });
    }

    // 按状态筛选
    if (currentFilters.status) {
        filteredTasks = filteredTasks.filter(task =>
            task.status === currentFilters.status
        );
    }

    // 按任务类型筛选
    if (currentFilters.taskType) {
        filteredTasks = filteredTasks.filter(task =>
            task.dict_id.toString() === currentFilters.taskType
        );
    }

    // 按客户姓名筛选
    if (currentFilters.customerName) {
        filteredTasks = filteredTasks.filter(task => {
            const customerName = task.customer?.name || '';
            return customerName.toLowerCase().includes(currentFilters.customerName.toLowerCase());
        });
    }

    // 按客户手机号筛选
    if (currentFilters.customerPhone) {
        filteredTasks = filteredTasks.filter(task => {
            const customerPhone = task.customer?.phone || '';
            return customerPhone.includes(currentFilters.customerPhone);
        });
    }

    // 按健管师筛选
    if (currentFilters.staffId) {
        filteredTasks = filteredTasks.filter(task => {
            // 确保task.staff_id存在且不为null/undefined
            if (task.staff_id == null) return false;
            return task.staff_id.toString() === currentFilters.staffId;
        });
    }

    console.log(`筛选前: ${tasks.length} 个任务，筛选后: ${filteredTasks.length} 个任务`);
    return filteredTasks;
}

/**
 * 构建筛选查询参数
 * @param {number} customPage - 自定义页码（可选）
 * @param {number} customPageSize - 自定义每页大小（可选）
 */
function buildFilterQueryParams(customPage = null, customPageSize = null) {
    const params = new URLSearchParams();
    console.log(currentFilters, 'currentFilters')
    if (currentFilters.startDateTime) {
        // 确保是Date对象，如果是字符串则转换为Date
        const startDate = currentFilters.startDateTime instanceof Date
            ? currentFilters.startDateTime
            : new Date(currentFilters.startDateTime);
        params.append('startDateTime', startDate.toISOString());
    }

    if (currentFilters.endDateTime) {
        // 确保是Date对象，如果是字符串则转换为Date
        const endDate = currentFilters.endDateTime instanceof Date
            ? currentFilters.endDateTime
            : new Date(currentFilters.endDateTime);
        params.append('endDateTime', endDate.toISOString());
    }

    if (currentFilters.status) {
        params.append('status', currentFilters.status);
    }

    if (currentFilters.taskType) {
        params.append('taskType', currentFilters.taskType);
    }

    if (currentFilters.customerName) {
        params.append('customerName', currentFilters.customerName);
    }

    if (currentFilters.customerPhone) {
        params.append('customerPhone', currentFilters.customerPhone);
    }

    if (currentFilters.staffId) {
        params.append('staffId', currentFilters.staffId);
    }

    // 添加分页参数（如果提供了自定义值则使用，否则使用全局值）
    const page = customPage !== null ? customPage : taskCurrentPage;
    const pageSize = customPageSize !== null ? customPageSize : taskPageSize;
    params.append('page', page.toString());
    params.append('pageSize', pageSize.toString());

    return params.toString();
}

/**
 * 从后端API获取筛选后的任务数据
 * @param {number} customPage - 自定义页码（可选，用于获取全部数据时）
 * @param {number} customPageSize - 自定义每页大小（可选，用于获取全部数据时）
 * @param {boolean} skipPaginationUpdate - 是否跳过更新全局分页信息（默认false）
 */
async function fetchFilteredTasks(customPage = null, customPageSize = null, skipPaginationUpdate = false) {
    try {
        const queryParams = buildFilterQueryParams(customPage, customPageSize);
        console.log(queryParams, 'queryParams')
        const url = `/followup-task/with-customer/filtered${queryParams ? '?' + queryParams : ''}`;

        console.log('调用筛选API:', url);

        const response = await fetch(url);
        if (!response.ok) {
            // 检查是否是会话过期
            if (response.status === 401) {
                throw new Error('SESSION_EXPIRED');
            }
            throw new Error(`API请求失败: ${response.status}`);
        }

        const result = await response.json();
        console.log(`从API获取筛选后的任务数据:`, result);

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
 * 渲染筛选后的任务列表
 */
async function renderFilteredTaskList(result) {
    const tasks = result.data || result; // 兼容旧格式
    console.log('开始渲染筛选后的任务列表，数据量:', tasks.length);

    // 保存当前任务列表到window对象
    window.currentTasks = tasks;
    // 筛选模式下，类别信息为筛选条件（与loadLocalTaskList保持一致的结构）
    window.currentTaskCategory = {
        name: '筛选结果',  // 使用name而不是dict_name
        id: null,
        dict_id: null
    };

    const container = document.getElementById('task-list');
    if (!container) {
        console.error('找不到task-list容器');
        return;
    }

    if (tasks.length === 0) {
        console.warn('没有筛选结果');
        // 移除loading状态
        removeLoadingOverlay(container);
        container.innerHTML = '<div class="alert alert-info m-3">没有找到符合条件的任务</div>';
        return;
    }

    try {
        // 计算同一天中每个客户的任务数量
        const customerTaskCounts = calculateCustomerTaskCounts(tasks);

        // 创建任务列表表格
                // 计算序号起始值（考虑分页）
                const startIndex = (taskCurrentPage - 1) * taskPageSize;
                const tableRows = tasks.map((task, index) => {
            try {
                const customer = getCustomerInfo(task);
                const customerName = customer.name;
                const customerPhone = customer.phone;

                // 获取该客户的任务数量，如果大于1则显示数量
                const taskCount = customerTaskCounts[task.customer_id] || 1;
                const customerNameDisplay = taskCount > 1 ? `${customerName} (${taskCount})` : customerName;

                // 获取任务类型名称
                const taskTypeName = getTaskTypeName(task.dict_id);

                // 格式化时间
                const scheduledTime = task.startDateTime ? formatDateTime(new Date(task.startDateTime)) : '未设置';
                const completedTime = task.completed_time ? formatDateTime(new Date(task.completed_time)) : '';

                // 状态样式
                const statusClass = getStatusClass(task.status);
                const statusText = getStatusText(task.status);

                // 计算正确的序号（考虑分页）
                const rowNumber = startIndex + index + 1;

                return `
                    <tr class="task-row">
                        <td class="text-center"><strong>${rowNumber}</strong></td>
                        <td><strong style="color: ${taskCount > 1 ? '' : 'red'}">${customerNameDisplay}</strong></td>
                        <td>
                            <span class="task-phone-display">
                                ${customerPhone}
                            </span>
                        </td>
                        <td>
                            <span class="badge ${statusClass}">
                                ${statusText}
                            </span>
                        </td>
                        <td>${taskTypeName}</td>
                        <td>${scheduledTime}</td>
                        <td>${completedTime}</td>
                        <td class="actions">
                            <button class="btn btn-primary btn-sm" onclick="openCustomerHealth(${task.customer_id}, 'customers', '${task.id}')">
                                <i class="fas fa-user-md"></i> 健康管理
                            </button>
                        </td>
                    </tr>
                `;
            } catch (rowError) {
                console.error(`处理第 ${index + 1} 个任务记录时出错:`, rowError, task);
                return `
                    <tr class="task-row">
                        <td colspan="8" class="text-danger">
                            <i class="fas fa-exclamation-triangle"></i> 
                            处理任务数据时出错: ${rowError.message}
                        </td>
                    </tr>
                `;
            }
        }).join('');

        const tableHtml = `
            <div class="table-responsive">
                <table class="table table-hover task-table">
                    <thead>
                        <tr>
                            <th width="60">序号</th>
                            <th>客户姓名</th>
                            <th>手机号码</th>
                            <th>任务状态</th>
                            <th>任务类型</th>
                            <th>计划时间</th>
                            <th>完成时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
            </div>
        `;

        console.log('设置表格HTML到容器');
        smoothUpdateContent(container, tableHtml);
        console.log('筛选任务列表渲染完成');

        // 更新分页信息
        updateTaskPagination();

    } catch (error) {
        console.error('渲染筛选任务列表时出错:', error);
        // 移除loading状态
        removeLoadingOverlay(container);
        container.innerHTML = `<div class="alert alert-danger m-3">
            渲染筛选任务列表失败: ${error.message}<br>
            <small>请查看控制台了解详细错误信息</small>
        </div>`;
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
        const statusText = TASK_STATUS_MAP[currentFilters.status]?.text || currentFilters.status;
        filterParts.push(`状态: ${statusText}`);
    }

    if (currentFilters.taskType) {
        const taskTypeSelect = document.getElementById('filter-task-type');
        const selectedOption = taskTypeSelect ? taskTypeSelect.options[taskTypeSelect.selectedIndex] : null;
        const taskTypeName = selectedOption ? selectedOption.textContent : currentFilters.taskType;
        filterParts.push(`类型: ${taskTypeName}`);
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
    if (localTaskCategories[dictId]) {
        return localTaskCategories[dictId].name;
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
async function updateTaskCategoriesWithStatistics(statisticsResult, taskDicts) {
    console.log('使用统计API结果更新任务分类显示...');

    try {
        // 备份原始任务分类
        if (!window.originalTaskCategories) {
            window.originalTaskCategories = { ...localTaskCategories };
        }

        // 重置本地任务分类
        localTaskCategories = {};
        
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
            
            localTaskCategories[uniqueId] = {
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
        
        console.log('筛选后的任务分类处理完成:', Object.keys(localTaskCategories).length, '个分类');
        
        // 重新渲染任务分类（筛选模式使用renderFilteredTaskCategories以保持原有逻辑）
        renderFilteredTaskCategories();

    } catch (error) {
        console.error('更新任务分类失败:', error);
    }
}

/**
 * 使用已获取的数据更新任务分类显示（保留用于兼容）
 */
async function updateTaskCategoriesWithFilteredData(filteredTasks, taskDicts = null) {
    console.log('使用已获取的数据更新任务分类显示...');

    try {
        console.log(`处理筛选后的任务数据: ${filteredTasks.length} 个任务`);

        // 重新处理任务分类，只显示有筛选结果的分类
        await processFilteredTaskCategories(filteredTasks, taskDicts);

        // 重新渲染任务分类
        renderFilteredTaskCategories();

    } catch (error) {
        console.error('更新任务分类失败:', error);
    }
}

/**
 * 处理筛选后的任务分类（保持按日期分组）
 */
async function processFilteredTaskCategories(filteredTasks, taskDicts = null) {
    // 如果没有提供任务字典，则获取
    if (!taskDicts) {
        const taskDictsResponse = await fetch('/api/followup-task-dict');
        if (!taskDictsResponse.ok) {
            // 检查是否是会话过期
            if (taskDictsResponse.status === 401) {
                throw new Error('SESSION_EXPIRED');
            }
            throw new Error(`获取任务字典失败: ${taskDictsResponse.status}`);
        }
        taskDicts = await taskDictsResponse.json();
    }

    // 备份原始任务分类
    if (!window.originalTaskCategories) {
        window.originalTaskCategories = { ...localTaskCategories };
    }

    // 重置本地任务分类
    localTaskCategories = {};

    // 按日期和任务类型分组筛选后的任务
    const tasksByDateAndType = {};

    filteredTasks.forEach(task => {
        if (!task.startDateTime) return;

        const dateKey = getTaskDateKey(task);
        const dictId = task.dict_id;

        const key = `${dateKey}_${dictId}`;

        if (!tasksByDateAndType[key]) {
            tasksByDateAndType[key] = {
                dateKey: dateKey,
                dictId: dictId,
                tasks: []
            };
        }

        tasksByDateAndType[key].tasks.push(task);
    });

    // 为每个日期+任务类型组合创建分类项
    Object.values(tasksByDateAndType).forEach(group => {
        const dict = taskDicts.find(d => d.id === group.dictId);
        if (!dict) return;

        const taskId = `${group.dateKey}_${group.dictId}`;
        const totalCount = group.tasks.length;
        const completedCount = group.tasks.filter(task => task.status === 'completed').length;

        localTaskCategories[taskId] = {
            id: taskId,
            name: dict.name,
            code: dict.code,
            category: dict.category,
            icon: dict.icon || 'fas fa-tasks',
            color: dict.color || '#007bff',
            totalCount: totalCount,
            completedCount: completedCount,
            weight: dict.weight || 1,
            sortOrder: dict.sort_order || dict.sortOrder || 0, // 保存排序字段
            tasks: group.tasks,
            dateKey: group.dateKey,
            dictId: group.dictId
        };
    });

    console.log('筛选后的任务分类处理完成:', Object.keys(localTaskCategories).length, '个分类');
}

/**
 * 渲染筛选后的任务分类（按日期分组）
 */
function renderFilteredTaskCategories() {
    const container = document.getElementById('task-categories');
    if (!container) return;

    // 隐藏无数据提示信息
    const noCategoriesMessage = document.getElementById('no-categories-message');
    if (noCategoriesMessage) {
        noCategoriesMessage.style.display = 'none';
    }

    // 检查是否有任务分类数据
    if (!localTaskCategories || Object.keys(localTaskCategories).length === 0) {
        // 显示无数据时的友好提示
        if (noCategoriesMessage) {
            noCategoriesMessage.style.display = 'block';
        }
        container.innerHTML = '<div class="alert alert-info m-3">当前筛选条件下无相关任务分类</div>';
        return;
    }

    // 按日期分组任务分类
    const categoriesByDate = {};
    Object.values(localTaskCategories).forEach(category => {
        const dateKey = category.dateKey || '未知日期';
        if (!categoriesByDate[dateKey]) {
            categoriesByDate[dateKey] = [];
        }
        categoriesByDate[dateKey].push(category);
    });

    // 按日期排序（最新日期在前）
    const sortedDates = Object.keys(categoriesByDate).sort((a, b) => {
        if (a === '未知日期') return 1;
        if (b === '未知日期') return -1;
        return new Date(b) - new Date(a);
    });

    // 生成HTML
    let html = '';
    let hasSelectedDefault = false;
    let firstTaskId = null;

    // 按日期分组显示
    sortedDates.forEach(dateKey => {
        const categories = categoriesByDate[dateKey];

        if (categories.length > 0) {
            html += `<div class="date-group">`;
            html += `<div class="date-header">${getDateDisplayText(dateKey)}</div>`;

            // 按sort_order排序
            const sortedCategories = categories.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

            sortedCategories.forEach(dict => {
                const totalCount = dict.totalCount;
                const completedCount = dict.completedCount;
                const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

                const uniqueId = `${dateKey}_${dict.dictId}`;
                let isActive = localCurrentTaskId === uniqueId ? 'active' : '';

                // 如果还没有选中默认项，记录第一个任务字典
                if (!hasSelectedDefault) {
                    firstTaskId = uniqueId;
                    localCurrentTaskId = uniqueId;
                    hasSelectedDefault = true;
                    isActive = 'active';
                }

                html += `
                    <div class="task-category-item ${isActive}" data-unique-id="${uniqueId}" onclick="selectLocalTaskCategory('${dict.dictId}', '${dateKey}')">
                        <div class="category-header">
                            <div class="category-icon">
                                <i class="${dict.icon}"></i>
                            </div>
                            <div class="category-content">
                                <h6 class="category-title">${dict.name}</h6>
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

    container.innerHTML = html;

    // 如果有默认选中的任务，自动加载任务列表
    if (hasSelectedDefault && firstTaskId) {
        setTimeout(() => {
            // firstTaskId格式为dateKey_dictId，需要提取dictId和dateKey
            const parts = firstTaskId.split('_');
            const dateKey = parts[0];
            const dictId = parts.length > 1 ? parts[1] : parts[0];
            selectLocalTaskCategory(dictId, dateKey);
        }, 200);
    }
}

/**
 * 选择筛选后的任务分类
 */
async function selectFilteredTaskCategory(taskId) {
    console.log(`选择筛选后的任务分类: ${taskId}`);

    // 查找对应的分类（筛选模式下，uniqueId格式为dateKey_dictId）
    // 需要找到包含该dictId的分类
    const category = Object.values(localTaskCategories).find(cat => cat.dictId === parseInt(taskId));
    if (!category) {
        console.error('找不到对应的分类:', taskId);
        return;
    }

    const uniqueId = category.id; // 使用实际的uniqueId（dateKey_dictId格式）
    localCurrentTaskId = uniqueId;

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
}

/**
 * 加载特定分类下的筛选后任务（使用后端分页）
 */
async function loadFilteredTasksByCategory(dictId) {
    console.log('加载特定分类下的筛选后任务，任务字典ID:', dictId);

    // 重置分页到第一页
    taskCurrentPage = 1;

    try {
        const container = document.getElementById('task-list');
        if (!container) {
            console.error('找不到task-list容器');
            return;
        }

        // 显示加载状态
        showLoadingOverlay(container, '正在加载任务列表...');

        // 获取任务分类信息（dictId可能是uniqueId格式：dateKey_dictId）
        let taskCategory = localTaskCategories[dictId];
        
        // 如果没找到，尝试按dictId查找（筛选模式下可能需要查找）
        if (!taskCategory) {
            // 尝试从uniqueId中提取信息
            if (dictId.includes('_')) {
                const parts = dictId.split('_');
                const dateKey = parts[0];
                const actualDictId = parts[1];
                // 尝试查找
                taskCategory = Object.values(localTaskCategories).find(cat => 
                    cat.dictId === parseInt(actualDictId) && cat.dateKey === dateKey
                );
            } else {
                // 如果只是数字，尝试查找匹配的dictId
                taskCategory = Object.values(localTaskCategories).find(cat => 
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

        // 构建查询参数
        // 筛选模式下的分类已经包含了筛选条件，所以直接使用分类的日期范围和任务类型
        // 同时应用其他筛选条件（如status、customerName等）
        const queryParams = new URLSearchParams();
        
        // 使用分类的日期范围（已经包含了筛选条件）
        if (taskCategory.startDateTime) {
            queryParams.append('startDateTime', taskCategory.startDateTime);
        }
        if (taskCategory.endDateTime) {
            queryParams.append('endDateTime', taskCategory.endDateTime);
        }
        
        // 添加任务类型
        queryParams.append('taskType', taskCategory.dictId.toString());
        
        // 添加其他筛选条件（不包括日期范围，因为已经使用分类的日期范围）
        if (currentFilters.status) {
            queryParams.append('status', currentFilters.status);
        }
        
        if (currentFilters.customerName) {
            queryParams.append('customerName', currentFilters.customerName);
        }
        
        if (currentFilters.customerPhone) {
            queryParams.append('customerPhone', currentFilters.customerPhone);
        }
        
        if (currentFilters.staffId) {
            queryParams.append('staffId', currentFilters.staffId.toString());
        }
        
        if (currentFilters.groupId) {
            queryParams.append('groupId', currentFilters.groupId.toString());
        }
        
        // 添加分页参数
        queryParams.append('page', taskCurrentPage.toString());
        queryParams.append('pageSize', taskPageSize.toString());
        
        // 调用后端API获取分页数据
        const url = `/followup-task/with-customer/filtered?${queryParams.toString()}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('SESSION_EXPIRED');
            }
            throw new Error(`API请求失败: ${response.status}`);
        }
        
        const result = await response.json();
        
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
        await renderLocalTaskList(result.data, taskCategory);
        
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
        
        // 如果是筛选模式，重新从后端获取数据
        if (window.currentTaskCategory && window.currentTaskCategory.name === '筛选结果') {
            try {
                const container = document.getElementById('task-list');
                if (container) {
                    container.innerHTML = '<div class="text-center p-3"><i class="fas fa-spinner fa-spin"></i> 正在加载任务列表...</div>';
                }
                
                const result = await fetchFilteredTasks();
                await renderFilteredTaskList(result);
            } catch (error) {
                console.error('改变页面大小失败:', error);
                showMessage('改变页面大小失败，请重试', 'error');
            }
        } else {
            // 使用后端分页，调用loadLocalTaskList
            const currentCategory = getCurrentSelectedCategory();
            if (currentCategory) {
                const dictId = currentCategory.dictId;
                const dateKey = currentCategory.dateKey;
                await loadLocalTaskList(dictId, dateKey, 1, newPageSize);
            }
        }
    }
}

/**
 * 获取当前选中的分类信息
 */
function getCurrentSelectedCategory() {
    if (!localCurrentTaskId) return null;
    
    // 尝试从localTaskCategories中查找
    const category = localTaskCategories[localCurrentTaskId];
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
    if (page < 1 || page > taskTotalPages || page === taskCurrentPage) {
        return false;
    }
    
    taskCurrentPage = page;
    
    // 如果是筛选模式，从后端获取新页数据
    if (window.currentTaskCategory && window.currentTaskCategory.name === '筛选结果') {
        try {
            const container = document.getElementById('task-list');
            if (container) {
                container.innerHTML = '<div class="text-center p-3"><i class="fas fa-spinner fa-spin"></i> 正在加载任务列表...</div>';
            }
            
            const result = await fetchFilteredTasks();
            await renderFilteredTaskList(result);
        } catch (error) {
            console.error('切换页码失败:', error);
            showMessage('切换页码失败，请重试', 'error');
        }
    } else {
        // 使用后端分页，调用loadLocalTaskList
        const currentCategory = getCurrentSelectedCategory();
        if (currentCategory) {
            const dictId = currentCategory.dictId;
            const dateKey = currentCategory.dateKey;
            await loadLocalTaskList(dictId, dateKey, page, taskPageSize);
        }
    }
    
    return false;
}
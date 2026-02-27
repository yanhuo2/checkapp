/**
 * 随访任务管理模块
 * 负责随访任务的加载、显示、操作和详情管理
 */

// 全局任务数据缓存
let currentTasksData = [];

/**
 * 加载随访任务数据
 */
async function loadFollowupTasks() {
    try {
        const customerId = getCustomerIdFromUrl();
        console.log('🔍 加载随访任务，客户ID:', customerId);
        if (!customerId) {
            console.warn('没有客户ID，无法加载随访任务');
            return;
        }

        // 获取客户的随访任务
        console.log('📡 正在请求API:', `/followup-task/by-customer?customerId=${customerId}`);
        const response = await fetch(`/followup-task/by-customer?customerId=${customerId}`);
        if (!response.ok) {
            throw new Error(`获取任务失败: ${response.status}`);
        }

        const tasks = await response.json();
        console.log('✅ 获取到的任务数据:', tasks.length, '个任务:', tasks);

        // 缓存任务数据
        currentTasksData = tasks;

        // 按状态和时间分类任务
        const now = new Date();
        const recentTasks = []; // 待办任务
        const futureTasks = []; // 未来任务
        const completedTasks = []; // 已完成任务

        tasks.forEach(task => {
            const startTime = new Date(task.startDateTime);

            // 根据任务状态优先分类
            if (task.status === 'completed' || task.status === 'cancelled') {
                completedTasks.push(task);
            }
            // 未来任务：任务开始时间晚于当前时间
            else if (startTime > now) {
                futureTasks.push(task);
            }
            // 待办任务：包括未开始的、进行中的、逾期的
            else {
                recentTasks.push(task);
            }
        });

        // 排序
        recentTasks.sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime));
        futureTasks.sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime));
        completedTasks.sort((a, b) => new Date(b.update_time) - new Date(a.update_time));

        // 渲染任务列表
        console.log('🎨 开始渲染任务列表:');
        console.log('  - 待办任务:', recentTasks.length, '个 -> recent-tasks-list');
        console.log('  - 未来任务:', futureTasks.length, '个 -> future-tasks-list');
        console.log('  - 已完成任务:', completedTasks.length, '个 -> call-records-list');

        renderTaskList(recentTasks, 'recent-tasks-list', 'recent');
        renderTaskList(futureTasks, 'future-tasks-list', 'future');
        renderTaskList(completedTasks, 'call-records-list', 'completed');

        // 更新导航计数
        updateTaskNavigationCounts(recentTasks.length, futureTasks.length, completedTasks.length);
        console.log('✅ 任务列表渲染完成');

        // 检查多条随访任务提醒
        if (typeof window.checkMultipleTasksAlert === 'function') {
            window.checkMultipleTasksAlert(tasks);
        }

        // 加载随访统计数据
        await loadFollowupStatistics(customerId);

    } catch (error) {
        console.error('加载随访任务失败:', error);
        showTaskError('recent-tasks-list', '加载待办任务失败');
        showTaskError('future-tasks-list', '加载未来任务失败');
        showTaskError('call-records-list', '加载已完成任务失败');
    }
}

/**
 * 查看任务详情
 */
async function viewTaskDetails(taskId) {
    try {
        // 确保有缓存数据
        if (!currentTasksData || currentTasksData.length === 0) {
            await loadFollowupTasks();
        }

        // 确保taskId是数字类型
        const numericTaskId = parseInt(taskId);
        if (!numericTaskId || isNaN(numericTaskId)) {
            throw new Error(`无效的任务ID: ${taskId}`);
        }

        // 从缓存中查找任务
        let task = currentTasksData.find(t => t.id === numericTaskId);

        if (!task) {
            // 类型转换相等
            task = currentTasksData.find(t => parseInt(t.id) === numericTaskId);
        }

        if (!task) {
            // 字符串比较
            task = currentTasksData.find(t => t.id.toString() === taskId.toString());
        }

        if (!task) {
            // 如果缓存中没有，从API获取
            const response = await fetch(`/followup-task/${numericTaskId}`);
            if (!response.ok) {
                throw new Error(`获取任务详情失败: ${response.status} ${response.statusText}`);
            }
            task = await response.json();
        }

        if (!task) {
            throw new Error('任务不存在或数据为空');
        }

        // 显示任务详情模态框
        showTaskDetailModal(task, true);

    } catch (error) {
        console.error('查看任务详情失败:', error);
        if (typeof showMessage === 'function') {
            showMessage('获取任务详情失败：' + error.message, 'error');
        } else {
            alert('获取任务详情失败：' + error.message);
        }
    }
}

/**
 * 执行任务
 */
async function executeTaskInPlace(taskId) {
    try {
        // 从缓存中查找任务
        let task = currentTasksData.find(t => t.id == taskId);
        if (!task) {
            // 如果缓存中没有，从API获取
            const response = await fetch(`/followup-task/${taskId}`);
            if (!response.ok) {
                throw new Error('获取任务详情失败');
            }
            task = await response.json();
        }

        // 显示随访方式选择模态框
        showFollowupExecutionModal(task);

    } catch (error) {
        console.error('执行任务失败:', error);
        showMessage('执行任务失败：' + error.message, 'error');
    }
}

/**
 * 显示随访执行模态框
 */
function showFollowupExecutionModal(task) {
    // 确保模态框HTML存在，如果不存在则创建
    let modal = document.getElementById('followupExecutionModal');
    if (!modal) {
        createFollowupExecutionModal();
        modal = document.getElementById('followupExecutionModal');
    }

    // 填充任务信息
    document.getElementById('execution-task-type').textContent = task.followup_type_name || '随访任务';
    document.getElementById('execution-task-notes').textContent = task.notes || '无';
    document.getElementById('execution-task-start-time').textContent = task.startDateTime ? formatDateTime(task.startDateTime) : '未设置';
    document.getElementById('execution-task-end-time').textContent = task.endDateTime ? formatDateTime(task.endDateTime) : '未设置';

    // 存储当前任务ID
    modal.setAttribute('data-task-id', task.id);

    // 显示模态框
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
}

/**
 * 获取客户ID的辅助函数
 */
function getCustomerIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return parseInt(urlParams.get('customerId')) || window.currentCustomerId;
}

/**
 * 加载随访统计数据
 */
async function loadFollowupStatistics(customerId) {
    try {
        console.log('🔍 加载随访统计数据，客户ID:', customerId);

        const response = await fetch(`/api/followup-record/statistics/customer/${customerId}`);
        if (!response.ok) {
            throw new Error(`获取统计数据失败: ${response.status}`);
        }

        const result = await response.json();
        if (result.code === 200) {
            console.log('✅ 获取到的统计数据:', result.data);
            updateStatisticsDisplay(result.data);
        } else {
            throw new Error(result.message || '获取统计数据失败');
        }
    } catch (error) {
        console.error('加载随访统计数据失败:', error);
        // 显示默认值
        updateStatisticsDisplay({
            totalCallCount: 0,
            totalDurationMinutes: 0,
            successRate: 0
        });
        showMessage('统计数据加载失败，显示默认数据', 'warning');
    }
}

/**
 * 更新统计数据显示
 */
function updateStatisticsDisplay(statistics) {
    // 更新总通话次数
    const totalCallsElement = document.getElementById('total-calls');
    if (totalCallsElement) {
        totalCallsElement.textContent = statistics.totalCallCount;
    }

    // 更新总随访时长（分钟）
    const totalDurationElement = document.getElementById('total-duration');
    if (totalDurationElement) {
        const hours = Math.floor(statistics.totalDurationMinutes / 60);
        const minutes = Math.round(statistics.totalDurationMinutes % 60);

        if (hours > 0) {
            totalDurationElement.textContent = `${hours}h${minutes}m`;
        } else {
            totalDurationElement.textContent = `${minutes}m`;
        }
    }

    // 更新接通成功率
    const successRateElement = document.getElementById('success-rate');
    if (successRateElement) {
        successRateElement.textContent = `${statistics.successRate}%`;
    }

    console.log('✅ 统计数据更新完成:', {
        totalCalls: statistics.totalCallCount,
        totalDuration: `${statistics.totalDurationMinutes}分钟`,
        successRate: `${statistics.successRate}%`
    });
}

/**
 * 更新任务导航计数
 */
function updateTaskNavigationCounts(recentCount, futureCount, completedCount) {
    const recentCountElement = document.getElementById('recent-nav-count');
    const futureCountElement = document.getElementById('future-nav-count');
    const completedCountElement = document.getElementById('completed-nav-count');

    if (recentCountElement) recentCountElement.textContent = recentCount;
    if (futureCountElement) futureCountElement.textContent = futureCount;
    if (completedCountElement) completedCountElement.textContent = completedCount;
}

/**
 * 渲染任务列表
 */
function renderTaskList(tasks, containerId, type) {
    console.log(`🎯 渲染 ${type} 任务到容器 ${containerId}:`, tasks.length, '个任务');
    const container = document.getElementById(containerId);
    if (!container) {
        console.error(`❌ 容器 ${containerId} 未找到`);
        return;
    }
    console.log(`✅ 找到容器 ${containerId}:`, container);

    if (tasks.length === 0) {
        console.log(`📝 ${type} 任务为空，显示空状态`);
        container.innerHTML = getEmptyTasksHTML(type);
        return;
    }

    const html = tasks.map(task => generateTaskCard(task, type)).join('');
    console.log(`📄 生成的HTML长度:`, html.length, '字符');
    container.innerHTML = html;
    console.log(`✅ ${type} 任务渲染完成，容器内容:`, container.innerHTML.length, '字符');

    // 异步填充重要异常结果任务的 AB 类明细（不阻塞渲染）
    loadABDetailsForCriticalCards(container).catch(e => console.warn('加载AB明细失败', e));
}

/**
 * 生成任务卡片HTML
 */
function generateTaskCard(task, type) {
    const now = new Date();
    const startTime = new Date(task.startDateTime);
    const endTime = task.endDateTime ? new Date(task.endDateTime) : null;
    const isCriticalAbnormal = task.dict_id === 15 || task.dict_id === '15';

    // 计算时间状态
    let timeStatus = '';
    let timeClass = '';

    if (type === 'completed') {
        timeClass = 'text-success';
        timeStatus = '已完成';
    } else if (startTime > now) {
        timeClass = 'text-primary';
        const diffHours = Math.ceil((startTime - now) / (1000 * 60 * 60));
        timeStatus = `${diffHours}小时后开始`;
    } else {
        timeClass = 'text-danger';
        const diffHours = Math.ceil((now - startTime) / (1000 * 60 * 60));
        timeStatus = `已逾期 ${diffHours}小时`;
    }

    // 结束时间展示
    const endTimeHtml = endTime
        ? `<div class="task-end-time text-muted" style="font-size:0.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;padding-top:2px;">截止：${formatTime(endTime)}</div>`
        : '';

    // 重要异常结果任务：注入 AB 类展示占位符，数据异步填充
    const orderId = task.order_id || task.orderId;
    const abSectionHtml = isCriticalAbnormal && orderId
        ? `<div class="ab-detail-section" id="ab-detail-task-${task.id}" data-order-id="${orderId}" style="margin-top:6px;font-size:0.8rem;"></div>`
        : '';

    return `
        <div class="task-card ${type}-task${isCriticalAbnormal ? ' critical-abnormal-card' : ''}" data-task-id="${task.id}">
            <div class="task-header" style="display:flex;align-items:flex-start;gap:4px;">
                <div class="task-type" style="flex:1;min-width:0;">
                    <i class="fas ${isCriticalAbnormal ? 'fa-exclamation-triangle' : 'fa-calendar-check'}"></i>
                    ${task.followup_type_name || '随访任务'}
                    ${isCriticalAbnormal ? '<span style="font-size:0.7rem;background:#ef4444;color:#fff;border-radius:4px;padding:1px 5px;margin-left:4px;vertical-align:middle;">紧急</span>' : ''}
                </div>
                <div class="task-time-block" style="text-align:right;min-width:0;flex-shrink:0;">
                    <div class="task-time ${timeClass}" style="white-space:nowrap;">${formatTime(startTime)}</div>
                    ${endTimeHtml}
                </div>
            </div>
            <div class="task-info">
                <div class="task-status ${timeClass}">
                    ${timeStatus}
                </div>
                <div class="task-staff">
                    ${task.staff_name || '未分配'}
                </div>
                <div class="task-priority priority-${task.priority || 'normal'}">
                    ${getPriorityText(task.priority)}
                </div>
                <div class="task-status-field">
                    <label class="status-label">状态:</label>
                    <select class="form-select form-select-sm task-status-select" data-task-id="${task.id}" onchange="updateTaskStatus(${task.id}, this.value)">
                        <option value="pending" ${task.status === 'pending' ? 'selected' : ''}>待处理</option>
                        <option value="processing" ${task.status === 'processing' ? 'selected' : ''}>处理中</option>
                        <option value="completed" ${task.status === 'completed' ? 'selected' : ''}>已完成</option>
                        <option value="cancelled" ${task.status === 'cancelled' ? 'selected' : ''}>已取消</option>
                    </select>
                </div>
            </div>
            ${task.notes ? `<div class="task-notes">"${task.notes}"</div>` : ''}
            ${abSectionHtml}
            <div class="task-actions">
                ${generateTaskActionButtons(task, type)}
            </div>
        </div>
    `;
}

/**
 * 异步填充重要异常结果任务卡片中的 AB 类明细
 * 在 renderTaskItems 之后调用
 */
async function loadABDetailsForCriticalCards(container) {
    const sections = (container || document).querySelectorAll('.ab-detail-section[data-order-id]');
    if (!sections.length) return;

    const fetchCache = {};
    const fetchOrder = async (orderId) => {
        if (fetchCache[orderId]) return fetchCache[orderId];
        try {
            const resp = await fetch(`/api/abnormal-statistics/order/${orderId}/details`);
            if (!resp.ok) { fetchCache[orderId] = []; return []; }
            const json = await resp.json();
            fetchCache[orderId] = (json.success && Array.isArray(json.data)) ? json.data : [];
        } catch (e) {
            fetchCache[orderId] = [];
        }
        return fetchCache[orderId];
    };

    for (const section of sections) {
        const orderId = section.dataset.orderId;
        const batches = await fetchOrder(orderId);
        if (!batches.length) {
            section.remove();
            continue;
        }
        let html = `<div style="border-top:1px dashed #fca5a5;padding-top:6px;margin-top:4px;">`;
        batches.forEach(batch => {
            const isA = (batch.classificationType || '').toUpperCase() === 'A';
            const color = isA ? '#ef4444' : '#f59e0b';
            const label = isA ? 'A类' : 'B类';
            html += `<div style="margin-bottom:4px;">
                <span style="font-weight:700;color:${color};margin-right:4px;">${label}</span>
                <span style="color:#64748b;">${batch.examCategoryName || ''}</span>`;
            if (Array.isArray(batch.items) && batch.items.length) {
                html += `<ul style="margin:2px 0 0 12px;padding:0;list-style:disc;color:#374151;">`;
                batch.items.forEach(item => {
                    html += `<li style="margin-bottom:2px;">
                        <span style="font-weight:600;">${item.itemName || ''}</span>
                        ${item.result ? `<span style="color:#6b7280;"> - ${item.result}</span>` : ''}
                        ${item.reason ? `<div style="color:#9ca3af;font-size:0.75rem;margin-left:2px;">依据：${item.reason}</div>` : ''}
                    </li>`;
                });
                html += `</ul>`;
            }
            html += `</div>`;
        });
        html += `</div>`;
        section.innerHTML = html;
    }
}

/**
 * 生成任务操作按钮
 */
function generateTaskActionButtons(task, type) {
    const taskId = task.id;

    if (type === 'completed') {
        return `
            <button class="btn btn-outline-info btn-sm task-view-details-btn" data-task-id="${taskId}" data-action="view-details">
                <i class="fas fa-eye"></i> 查看详情
            </button>
            <button class="btn btn-outline-secondary btn-sm task-export-btn" data-task-id="${taskId}" data-action="export">
                <i class="fas fa-download"></i> 导出
            </button>
        `;
    } else {
        return `
            <button class="btn btn-primary btn-sm task-execute-btn" data-task-id="${taskId}" data-action="execute">
                <i class="fas fa-play"></i> 执行任务
            </button>
            <button class="btn btn-outline-secondary btn-sm task-view-details-btn" data-task-id="${taskId}" data-action="view-details">
                <i class="fas fa-eye"></i> 查看详情
            </button>
        `;
    }
}

/**
 * 显示错误状态
 */
function showTaskError(containerId, message) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `
            <div class="empty-tasks-state">
                <i class="fas fa-exclamation-triangle text-danger"></i>
                <h5>加载失败</h5>
                <p>${message}</p>
            </div>
        `;
    }
}

/**
 * 获取空任务列表HTML
 */
function getEmptyTasksHTML(type) {
    const messages = {
        recent: { icon: 'fas fa-tasks', title: '暂无待办任务', desc: '当前没有需要处理的随访任务' },
        future: { icon: 'fas fa-clock', title: '暂无未来任务', desc: '当前没有计划中的随访任务' },
        completed: { icon: 'fas fa-check-circle', title: '暂无已完成任务', desc: '当前没有已完成的随访任务' }
    };

    const msg = messages[type];
    return `
        <div class="empty-tasks-state">
            <i class="${msg.icon} text-muted"></i>
            <h5>${msg.title}</h5>
            <p>${msg.desc}</p>
        </div>
    `;
}

// 工具函数
function formatTime(date) {
    return new Date(date).toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDateTime(date) {
    return new Date(date).toLocaleString('zh-CN');
}

function getPriorityText(priority) {
    const priorities = {
        high: '高优先级',
        normal: '普通',
        low: '低优先级'
    };
    return priorities[priority] || '普通';
}

// 调试函数
window.debugFollowupTasks = function () {
    console.log('🐛 调试随访任务系统:');
    console.log('1. 客户ID:', getCustomerIdFromUrl());
    console.log('2. DOM容器检查:');
    ['recent-tasks-list', 'future-tasks-list', 'call-records-list'].forEach(id => {
        const container = document.getElementById(id);
        console.log(`   - ${id}:`, container ? '✅ 存在' : '❌ 不存在', container);
    });
    console.log('3. 函数检查:');
    console.log('   - loadFollowupTasks:', typeof loadFollowupTasks);
    console.log('   - renderTaskList:', typeof renderTaskList);
    console.log('   - generateTaskCard:', typeof generateTaskCard);
    console.log('4. 缓存数据:', currentTasksData.length, '个任务');
    console.log('5. 手动重新加载...');
    loadFollowupTasks();
};

/**
 * 更新任务状态
 */
async function updateTaskStatus(taskId, newStatus) {
    try {
        const response = await fetch(`/followup-task/${taskId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status: newStatus })
        });

        if (!response.ok) {
            throw new Error(`更新状态失败: ${response.status}`);
        }

        const result = await response.json();
        console.log('✅ 任务状态更新成功:', taskId, '->', newStatus);

        // 触发随访任务更新事件，通知其他页面
        const followupTaskUpdateEvent = {
            type: 'followup_task_updated',
            taskId: taskId,
            newStatus: newStatus,
            timestamp: new Date().toISOString(),
            updatedFields: ['status']
        };

        // 存储到localStorage
        localStorage.setItem('followup_task_update_event', JSON.stringify(followupTaskUpdateEvent));

        // 触发storage事件（用于同域下的其他页面监听）
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'followup_task_update_event',
            newValue: JSON.stringify(followupTaskUpdateEvent),
            oldValue: null,
            storageArea: localStorage
        }));

        console.log('📢 随访任务更新事件已发送到localStorage:', followupTaskUpdateEvent);

        // 显示成功消息
        if (typeof showMessage === 'function') {
            showMessage('任务状态更新成功', 'success');
        }

        // 重新加载任务列表以反映状态变化
        await loadFollowupTasks();

    } catch (error) {
        console.error('更新任务状态失败:', error);
        if (typeof showMessage === 'function') {
            showMessage('更新任务状态失败：' + error.message, 'error');
        } else {
            alert('更新任务状态失败：' + error.message);
        }

        // 恢复原状态
        const selectElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (selectElement) {
            const task = currentTasksData.find(t => t.id == taskId);
            if (task) {
                selectElement.value = task.status;
            }
        }
    }
}

// 导出函数
window.loadFollowupTasks = loadFollowupTasks;
window.viewTaskDetails = viewTaskDetails;
window.executeTaskInPlace = executeTaskInPlace;
window.updateTaskStatus = updateTaskStatus;

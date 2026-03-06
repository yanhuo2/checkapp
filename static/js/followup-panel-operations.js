/**
 * 随访操作面板功能模块
 * 迁移自customer-health.ejs中的随访任务加载、统计数据、任务列表渲染等功能
 */

(function () {
    'use strict';

    console.log('🚀 随访操作面板功能模块加载中...');

    // 等待DOM加载完成
    document.addEventListener('DOMContentLoaded', async function () {
        console.log('🚀 直接初始化随访任务功能');

        // 从系统配置加载 AB 类任务 dict code（若 tasks.js 尚未加载则独立获取）
        if (!window.abTaskDictCode) {
            window.abTaskDictCode = 'critical_abnormal_followup';
            try {
                const resp = await fetch('/system-config/value/followup.ab_task_dict_code');
                if (resp.ok) {
                    const data = await resp.json();
                    if (data && data.value) window.abTaskDictCode = data.value;
                }
            } catch (e) {
                console.warn('加载 AB 类任务配置失败，使用默认值');
            }
        }

        const urlParams = new URLSearchParams(window.location.search);
        const customerId = parseInt(urlParams.get('customerId'));

        if (!customerId) {
            console.warn('没有客户ID，无法加载随访任务');
            return;
        }

        try {
            // 先清空计数显示加载状态
            updateTaskNavigationCounts(0, 0, 0);

            console.log('📡 请求任务数据，客户ID:', customerId);
            const response = await fetch(`/followup-task/by-customer?customerId=${customerId}`);
            if (!response.ok) {
                throw new Error(`API请求失败: ${response.status}`);
            }

            const tasks = await response.json();
            console.log('✅ 获取到任务数据:', tasks.length, '个');

            // 缓存任务数据供模态框使用（确保即使为空数组也进行缓存）
            window.currentTaskData = tasks || [];

            // 检查多条随访任务提醒
            if (typeof window.checkMultipleTasksAlert === 'function') {
                window.checkMultipleTasksAlert(tasks);
            }

            // 调用统一的任务渲染函数
            loadAndRenderTasks();

            // 加载客户联系摘要信息
            if (typeof window.loadCustomerContactSummary === 'function') {
                window.loadCustomerContactSummary(customerId);
            }

            // 初始化拖拽功能
            setTimeout(initializeResizers, 500);

        } catch (error) {
            console.error('❌ 加载任务失败:', error);
            showError('recent-tasks-list', '加载失败: ' + error.message);
            showError('call-records-list', '加载失败: ' + error.message);
        }
    });

    // 清理HTML标签的工具函数
    function stripHtmlTags(html) {
        if (!html) return '';
        // 创建临时div元素来解析HTML
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        // 返回纯文本内容
        return tempDiv.textContent || tempDiv.innerText || '';
    }

    // 为随访记录模态框加载订单信息
    async function loadOrderInfoForRecord(orderId) {
        if (!orderId) {
            document.getElementById('task-order-display').textContent = '-';
            return;
        }

        try {
            const response = await fetch(`/api/orders/${orderId}`);
            if (response.ok) {
                const orderData = await response.json();
                console.log('订单信息原始数据:', orderData);

                // 接口返回的是数组，取第一个元素
                const order = Array.isArray(orderData) ? orderData[0] : orderData;

                if (!order) {
                    document.getElementById('task-order-display').textContent = `订单ID: ${orderId}`;
                    return;
                }

                // 构建订单显示文本：套餐名称 - 体检时间 - 订单号
                let orderText = '';
                const parts = [];

                // 套餐名称
                if (order.pkg_name) {
                    parts.push(order.pkg_name);
                }

                // 体检时间
                if (order.Order_Time) {
                    const timeStr = new Date(order.Order_Time).toLocaleDateString('zh-CN');
                    parts.push(timeStr);
                }

                // 订单号
                if (order.Order_Code) {
                    parts.push(order.Order_Code);
                } else if (order.ID) {
                    parts.push(`#${order.ID}`);
                }

                orderText = parts.length > 0 ? parts.join(' | ') : `订单ID: ${orderId}`;
                document.getElementById('task-order-display').textContent = orderText;

            } else {
                document.getElementById('task-order-display').textContent = `订单ID: ${orderId}`;
            }
        } catch (error) {
            console.error('加载订单信息失败:', error);
            document.getElementById('task-order-display').textContent = `订单ID: ${orderId}`;
        }
    }

    // 重新加载和渲染任务
    window.loadAndRenderTasks = async function () {
        const recentTasks = [];
        const completedTasks = [];

        // 即使没有任务数据，也要执行渲染以显示空状态
        if (window.currentTaskData && window.currentTaskData.length > 0) {
            window.currentTaskData.forEach(task => {
                if (task.status === 'completed') {
                    completedTasks.push(task);
                } else {
                    // 所有未完成的任务都归入待办类别
                    recentTasks.push(task);
                }
            });
        }

        // 渲染任务列表（包括空状态）
        await renderTaskList(recentTasks, 'recent-tasks-list', 'recent');
        await renderTaskList(completedTasks, 'call-records-list', 'completed');

        // 计算实际需要显示的待办计数（排除未来的任务）
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const urgentRecentCount = recentTasks.filter(task => {
            if (!task.startDateTime) return true; // 没有开始时间的任务默认计入
            const startDate = new Date(task.startDateTime);
            startDate.setHours(0, 0, 0, 0);
            // 只计算今天或之前的任务（延误+今日）
            return startDate <= now;
        }).length;

        // 更新导航计数 (recentCount, futureCount, completedCount)
        console.log('📊 [计数更新] 开始更新导航计数：');
        console.log('📊 [计数更新] 全部待办任务数:', recentTasks.length);
        console.log('📊 [计数更新] 紧急待办任务数（延误+今日）:', urgentRecentCount);
        console.log('📊 [计数更新] 已完成任务数:', completedTasks.length);

        updateTaskNavigationCounts(urgentRecentCount, completedTasks.length, 0);

        // 额外的直接DOM操作作为备份
        setTimeout(() => {
            const recentEl = document.getElementById('recent-nav-count');
            if (recentEl) {
                console.log('📊 [备份更新] 直接设置recent-nav-count为:', urgentRecentCount);
                recentEl.textContent = urgentRecentCount;
                recentEl.style.display = 'inline';
            }

            const completedEl = document.getElementById('completed-nav-count');
            if (completedEl && completedTasks.length > 0) {
                console.log('📊 [备份更新] 直接设置completed-nav-count为:', completedTasks.length);
                completedEl.textContent = completedTasks.length;
                completedEl.style.display = 'inline'; // 确保元素可见
            }
        }, 100);

        // 如果日历已初始化，刷新日历数据
        if (window.calendar && typeof initCalendar === 'function') {
            console.log('🗓️ 刷新日历数据');
            initCalendar();
        }

        // TCCC 现在改为延迟初始化，仅在用户点击拨号按钮时才初始化

        // 重新初始化富文本编辑器（为新创建的textarea元素）
        setTimeout(() => {
            if (typeof window.reinitTinyMCE === 'function') {
                window.reinitTinyMCE();
            } else if (typeof window.initTinyMCE === 'function') {
                window.initTinyMCE();
            }

            // 设置默认执行人员为当前用户
            setDefaultStaffToCurrentUser();
        }, 100);
    };

    // 初始化拖拽功能
    window.initializeResizers = function () {
        console.log('初始化拖拽功能');
        // 这里可以添加拖拽调整大小的功能实现
    };

    // 渲染任务列表函数
    async function renderTaskList(tasks, containerId, type) {
        const container = document.getElementById(containerId);
        if (!container) {
            console.error(`容器 ${containerId} 未找到`);
            return;
        }

        if (!tasks || tasks.length === 0) {
            container.innerHTML = getEmptyTasksHTML(type);
            return;
        }

        // 所有任务都需要同时加载随访记录
        const tasksWithRecords = await loadTasksWithRecords(tasks);

        // 排序规则:
        // - 待办任务(recent): 按开始时间升序
        // - 已完成任务(completed): 按完成时间降序
        const taskCardsHTML = tasksWithRecords
            .slice()                         // 避免原地修改原数组
            .sort((a, b) => {
                if (type === 'completed') {
                    // 已完成任务按完成时间降序(最新的在前)
                    const da = new Date(a.task.completionDateTime || a.task.endDateTime);
                    const db = new Date(b.task.completionDateTime || b.task.endDateTime);
                    return db - da;
                } else {
                    // 待办任务按开始时间升序(最早的在前)
                    const da = new Date(a.task.startDateTime);
                    const db = new Date(b.task.startDateTime);
                    return da - db;
                }
            })
            .map(taskData => generateTaskWithRecordCard(taskData, type))
            .join('');

        setTimeout(() => {
            container.innerHTML = taskCardsHTML;
            // 渲染完成后检查记录权限
            checkRecordPermissions();
            // 初始化任务卡片的折叠状态(未来的任务默认折叠)
            initializeTaskCollapse();
        }, 1000);
        console.log(`✅ ${type} 任务渲染完成，${tasks.length} 个任务`);

        // 为每个记录加载图片
        tasksWithRecords.forEach(taskData => {
            if (taskData.records && taskData.records.length > 0) {
                taskData.records.forEach(record => {
                    if (window.displayRecordFiles) {
                        window.displayRecordFiles(record.id);
                    }
                });
            }
        });

        // 加载人员列表到下拉框（使用延迟确保DOM完全渲染）
        setTimeout(async () => {
            if (window.loadStaffToSelect) {
                await window.loadStaffToSelect();
            }

            // 初始化每个任务的快捷选择功能
            if (window.initInlineQuickOptions) {
                tasks.forEach(task => {
                    window.initInlineQuickOptions(task.id);
                });
            }
        }, 1000);
    }

    /**
     * 加载随访统计数据
     */
    window.loadFollowupStatistics = async function (customerId) {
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
            console.warn('统计数据加载失败，显示默认数据');
        }
    };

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
     * 刷新随访记录区域数据（无刷新更新）
     */
    window.refreshFollowupData = async function () {
        try {
            console.log('🔄 开始刷新随访数据...');

            // 显示刷新状态
            const refreshBtn = document.querySelector('.btn-refresh');
            if (refreshBtn) {
                refreshBtn.disabled = true;
                refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
            }

            const customerId = getCustomerIdFromUrl();
            if (!customerId) {
                console.warn('没有客户ID，无法刷新随访数据');
                return;
            }

            // 重新加载任务数据
            console.log('📡 重新请求任务数据，客户ID:', customerId);
            const response = await fetch(`/followup-task/by-customer?customerId=${customerId}`);
            if (!response.ok) {
                throw new Error(`API请求失败: ${response.status}`);
            }

            const tasks = await response.json();
            console.log('✅ 重新获取到任务数据:', tasks.length, '个');

            // 更新缓存任务数据
            window.currentTaskData = tasks;

            // 重新渲染任务列表（保持当前视图状态）
            await loadAndRenderTasks();

            // 重新加载统计数据
            await loadFollowupStatistics(customerId);

            console.log('✅ 随访数据刷新完成');

            // 显示成功消息
            if (typeof showMessage === 'function') {
                showMessage('随访数据已刷新', 'success');
            }

        } catch (error) {
            console.error('❌ 刷新随访数据失败:', error);
            console.warn('刷新失败，将保持当前数据显示');

            // 显示错误消息
            if (typeof showMessage === 'function') {
                showMessage('刷新失败，请稍后重试', 'error');
            }
        } finally {
            // 恢复刷新按钮状态
            const refreshBtn = document.querySelector('.btn-refresh');
            if (refreshBtn) {
                refreshBtn.disabled = false;
                refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i>';
            }
        }
    }

    /**
     * 获取客户ID的辅助函数
     */
    function getCustomerIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return parseInt(urlParams.get('customerId'));
    }

    // 加载任务及其关联的随访记录
    async function loadTasksWithRecords(tasks) {
        const urlParams = new URLSearchParams(window.location.search);
        const customerId = parseInt(urlParams.get('customerId'));

        if (!customerId) {
            return tasks.map(task => ({ task, records: [] }));
        }

        try {
            // 获取客户的所有随访记录
            const response = await fetch(`/api/followup-record?customerId=${customerId}`);
            if (!response.ok) {
                console.warn('获取随访记录失败:', response.status);
                return tasks.map(task => ({ task, records: [] }));
            }

            const recordsData = await response.json();
            const allRecords = recordsData.data || [];

            // 为每条记录预先检查录音是否存在，用于控制“查看录音”按钮状态
            try {
                await Promise.all(allRecords.map(async (record) => {
                    try {
                        const checkResp = await fetch(`/api/followup-record/${record.id}/has-recording`);
                        if (!checkResp.ok) {
                            console.warn('检查录音状态失败:', record.id, checkResp.status);
                            return;
                        }
                        const checkResult = await checkResp.json();
                        if (checkResult && (checkResult.code === 200 || checkResult.code === 0)) {
                            record.hasRecording = !!checkResult.data;
                        }
                    } catch (err) {
                        console.warn('检查录音状态出错:', record.id, err);
                    }
                }));
            } catch (e) {
                console.warn('批量检查录音状态时出错:', e);
            }

            // 获取用户信息以显示执行人员姓名
            const usersResponse = await fetch('/api/users');
            let users = [];
            if (usersResponse.ok) {
                users = await usersResponse.json();
            }

            // 为记录添加执行人员姓名
            allRecords.forEach(record => {
                const user = users.find(u => (u.ID || u.id) === record.staffId);
                record.staffName = user ? user.name : '未知人员';
            });

            // 创建任务-记录映射
            const taskRecordMap = new Map();
            const usedRecordIds = new Set();

            // 为每个任务关联对应的记录
            tasks.forEach(task => {
                const taskRecords = allRecords.filter(record => record.taskId === task.id);
                taskRecordMap.set(task.id, { task, records: taskRecords });
                taskRecords.forEach(record => usedRecordIds.add(record.id));
            });

            // 查找没有关联任务的记录（暂时不显示，避免混乱）
            const orphanRecords = allRecords.filter(record => !usedRecordIds.has(record.id));
            console.log(`发现 ${orphanRecords.length} 条没有关联任务的记录，暂时不显示`);

            // 加载随访统计数据
            loadFollowupStatistics(customerId);

            // 只返回有任务的记录组合
            const result = [];
            tasks.forEach(task => {
                result.push(taskRecordMap.get(task.id));
            });

            return result;
        } catch (error) {
            console.error('加载随访记录失败:', error);
            return tasks.map(task => ({ task, records: [] }));
        }
    }

    // 生成带有记录的任务卡片HTML（上下布局）
    function generateTaskWithRecordCard(taskData, type) {
        const { task, records, isOrphan } = taskData;

        // 格式化开始时间
        const startTimeStr = task.startDateTime ?
            new Date(task.startDateTime).toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            }) : '未设置';

        // 格式化结束时间
        const endTimeStr = task.endDateTime ?
            new Date(task.endDateTime).toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            }) : '未设置';

        const priorityText = task.priority === 'high' ? '高' :
            task.priority === 'low' ? '低' : '普通';

        // 计算任务时间状态（用于待处理任务的时间提示）
        let timeStatusHTML = '';
        let isOverdue = false;
        if (!isOrphan && task.status === 'pending' && task.startDateTime) {
            const now = new Date();
            now.setHours(0, 0, 0, 0);
            const startDate = new Date(task.startDateTime);
            startDate.setHours(0, 0, 0, 0);

            const diffTime = startDate - now;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays > 0) {
                // 未来的任务
                timeStatusHTML = `<span class="time-status-badge future-badge">${diffDays}天后</span>`;
            } else if (diffDays === 0) {
                // 今天的任务
                timeStatusHTML = `<span class="time-status-badge today-badge">今日待办</span>`;
            } else if (diffDays < 0) {
                // 已延误的任务
                const overdueDays = Math.abs(diffDays);
                timeStatusHTML = `<span class="time-status-badge overdue-badge">已延误${overdueDays}天</span>`;
                isOverdue = true;
            }
        }

        // 生成记录部分的HTML
        let recordsHTML = '';
        if (records && records.length > 0) {
            // 按创建时间降序排序（最新的在前）
            const sortedRecords = [...records].sort((a, b) => {
                const timeA = new Date(a.createTime || a.create_time);
                const timeB = new Date(b.createTime || b.create_time);
                return timeB - timeA; // 降序
            });

            recordsHTML = sortedRecords.map(record => {
                const createTimeStr = record.createTime ?
                    new Date(record.createTime).toLocaleString('zh-CN') : '未知时间';

                const contactMethodText = getContactMethodText(record.contactMethod);
                // 修复时长显示：小于60秒显示秒数，大于等于60秒显示分钟数
                let durationText = '';
                if (record.callDuration) {
                    if (record.callDuration < 60) {
                        durationText = `${record.callDuration}秒`;
                    } else {
                        const minutes = Math.floor(record.callDuration / 60);
                        const seconds = record.callDuration % 60;
                        if (seconds > 0) {
                            durationText = `${minutes}分${seconds}秒`;
                        } else {
                            durationText = `${minutes}分钟`;
                        }
                    }
                }
                const cooperationText = record.customerCooperation ? `${record.customerCooperation}/5分` : '';

                return `
                    <div class="followup-record-item record-item" data-record-id="${record.id}" data-contact-result="${record.contactResult || ''}" data-staff-id="${record.staffId || ''}">
                        <div class="record-header">
                            <div class="record-title">
                                <i class="${getContactMethodIcon(record.contactMethod)}" style="color: ${getContactMethodIconColor(record.contactMethod)}; margin-right: 8px;"></i>
                                <span>${contactMethodText}</span>
                            </div>
                            <div class="record-actions">
                                <!-- 移除重复的时间显示 -->
                            </div>
                        </div>
                        <table class="field-table">
                            <tr>
                                <td>联系结果</td>
                                <td><i class="fas fa-check-circle text-success me-1"></i>${record.contactResult}</td>
                            </tr>
                            <tr>
                                <td>执行人员</td>
                                <td><i class="fas fa-user text-primary me-1"></i>${record.staffName || '未知人员'}</td>
                            </tr>
                            <tr>
                                <td>记录时间</td>
                                <td><i class="fas fa-clock text-info me-1"></i>${createTimeStr}</td>
                            </tr>
                            ${durationText ? `
                                <tr>
                                    <td>通话时长</td>
                                    <td><i class="fas fa-phone text-success me-1"></i>${durationText}</td>
                                </tr>
                            ` : ''}
                            ${cooperationText ? `
                                <tr>
                                    <td>客户配合度</td>
                                    <td><i class="fas fa-star text-warning me-1"></i>${cooperationText}</td>
                                </tr>
                            ` : ''}
                            ${record.paymentMethod ? `
                                <tr>
                                    <td>支付方式</td>
                                    <td><i class="fas fa-credit-card text-success me-1"></i>${record.paymentMethod}</td>
                                </tr>
                            ` : ''}
                            ${record.amount ? `
                                <tr>
                                    <td>金额</td>
                                    <td><i class="fas fa-yen-sign text-danger me-1"></i>${parseFloat(record.amount).toFixed(2)}元</td>
                                </tr>
                            ` : ''}
                            ${record.content ? `
                                <tr>
                                    <td>记录内容</td>
                                    <td>${record.content}</td>
                                </tr>
                            ` : ''}
                            <!-- 上传的图片列表（表格行格式） -->
                            <tbody id="record-files-${record.id}"></tbody>
                        </table>
                        <div class="record-footer">
                            <div class="record-actions">
                                <button class="btn btn-outline-primary btn-xs record-edit-btn" 
                                    data-record-id="${record.id}" 
                                    data-staff-id="${record.staffId || record.staff_id}" 
                                    data-create-time="${record.createTime || record.create_time}" 
                                    onclick="editFollowupRecord(${record.id})" 
                                    title="编辑记录" 
                                    style="display: none;">
                                    <i class="fas fa-edit me-1"></i>编辑
                                </button>
                                <button class="btn btn-outline-danger btn-xs record-delete-btn" 
                                    data-record-id="${record.id}" 
                                    data-staff-id="${record.staffId || record.staff_id}" 
                                    data-create-time="${record.createTime || record.create_time}" 
                                    onclick="deleteInlineRecord(${record.id})" 
                                    title="删除记录" 
                                    style="display: none;">
                                    <i class="fas fa-trash me-1"></i>删除
                                </button>
                                <button 
                                    class="btn btn-outline-${record.hasRecording ? 'success' : 'secondary'} btn-xs btn-view-recording ${record.hasRecording ? '' : 'recording-unavailable'}" 
                                    data-record-id="${record.id}" 
                                    onclick="handleRecordingButtonClick(${record.id}, ${record.hasRecording ? 'true' : 'false'})" 
                                    title="${record.hasRecording ? '查看录音' : '未获取到录音'}">
                                    <i class="fas fa-play me-1"></i>查看录音
                                </button>
                            </div>
                        </div>
                        <!-- 内联编辑表单 -->
                        <div class="edit-form inline-record-form" id="edit-form-${record.id}" data-record-id="${record.id}" style="display: none;">
                            <div class="row g-2 mb-2">
                                <div class="col-12 col-lg-6">
                                    <label class="form-label">联系方式 <span class="text-danger">*</span></label>
                                    <select class="form-select" name="contactMethod" id="edit-contact-method-${record.id}">
                                        <option value="phone" ${record.contactMethod === 'phone' ? 'selected' : ''}>电话</option>
                                        <option value="enterprise-wechat" ${record.contactMethod === 'enterprise-wechat' ? 'selected' : ''}>企业微信</option>
                                        <option value="sms" ${record.contactMethod === 'sms' ? 'selected' : ''}>短信</option>
                                        <option value="video" ${record.contactMethod === 'video' ? 'selected' : ''}>视频通话</option>
                                        <option value="other" ${record.contactMethod === 'other' ? 'selected' : ''}>其他方式</option>
                                    </select>
                                </div>
                                <div class="col-12 col-lg-6">
                                    <label class="form-label">联系结果 <span class="text-danger">*</span></label>
                                    <select class="form-select" name="contactResult" id="edit-contact-result-${record.id}">
                                        <option value="">请选择联系结果</option>
                                        <!-- 将通过 JavaScript 动态加载选项 -->
                                    </select>
                                </div>
                                <!-- 二级、三级联动容器将由 JavaScript 动态创建 -->
                            </div>
                            <div class="row g-2 mb-2">
                                <div class="col-12 col-lg-4">
                                    <label class="form-label">客户配合度</label>
                                    <select class="form-select" name="customerCooperation" id="edit-customer-cooperation-${record.id}">
                                        <option value="">请选择配合度</option>
                                        <option value="5" ${record.customerCooperation === 5 ? 'selected' : ''}>非常配合 (5分)</option>
                                        <option value="4" ${record.customerCooperation === 4 ? 'selected' : ''}>比较配合 (4分)</option>
                                        <option value="3" ${record.customerCooperation === 3 ? 'selected' : ''}>一般配合 (3分)</option>
                                        <option value="2" ${record.customerCooperation === 2 ? 'selected' : ''}>不太配合 (2分)</option>
                                        <option value="1" ${record.customerCooperation === 1 ? 'selected' : ''}>很不配合 (1分)</option>
                                    </select>
                                </div>
                                <div class="col-12 col-lg-4">
                                    <label class="form-label">金额（元）</label>
                                    <input type="number" class="form-control" name="amount" min="0" step="0.01" placeholder="选填" value="${record.amount || ''}">
                                </div>
                                <div class="col-12 col-lg-4">
                                    <label class="form-label">执行人员 <span class="text-danger">*</span></label>
                                    <select class="form-select" name="staffId" id="edit-staff-${record.id}">
                                        <option value="">正在加载...</option>
                                    </select>
                                </div>
                            </div>
                            <div class="mb-2">
                                <label class="form-label">随访内容</label>
                                <textarea class="form-control tinymce-editor" name="content" id="edit-content-${record.id}" rows="4" placeholder="请详细记录随访过程中的沟通内容、客户反馈、健康状况等信息...">${record.content || ''}</textarea>
                                <div class="form-text text-muted">可留空，系统将自动填充"无特殊记录"</div>
                            </div>
                            <div class="mb-2">
                                <label class="form-label">已上传图片</label>
                                <div id="edit-existing-files-${record.id}" class="existing-files-list"></div>
                            </div>
                            <div class="mb-2">
                                <label class="form-label">上传新图片</label>
                                <input type="file" class="form-control" id="edit-files-${record.id}" 
                                       multiple accept="image/*" onchange="handleEditFileSelect(event, '${record.id}')">
                                <div class="form-text">支持jpg, png, gif等图片格式，单文件最大5MB</div>
                                <!-- 新文件预览区域 -->
                                <div id="edit-file-preview-${record.id}" class="row g-2 mt-2"></div>
                            </div>
                            <div class="form-actions">
                                <button type="button" class="btn btn-success btn-sm" onclick="saveEditedRecord(${record.id})">
                                    <i class="fas fa-save me-1"></i>保存记录
                                </button>
                                <button type="button" class="btn btn-secondary btn-sm ms-2" onclick="hideEditForm(${record.id})">
                                    <i class="fas fa-times me-1"></i>取消
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        } else {
            recordsHTML = ''; // 不显示暂无随访记录的提示
        }

        const isCriticalAbnormal = task.dict_code === (window.abTaskDictCode || 'critical_abnormal_followup') && !isOrphan;
        const orderId = task.order_id || task.orderId;

        return `
            <div 
                class="task-record-card ${type}-task ${isOrphan ? 'orphan-record' : ''} ${isOverdue ? 'overdue-task' : ''}${isCriticalAbnormal ? ' critical-abnormal-panel-card' : ''}"
                data-task-id="${task.id}"
                data-task-type="${(task.followup_type_name || '随访任务').replace(/"/g, '&quot;')}"
                data-task-status="${(task.status || '').toString()}"
                data-staff-id="${(task.staff_id || task.staffId || '').toString()}"
                data-staff-name="${(task.staff_name || '').replace(/"/g, '&quot;')}"
            >
                <!-- 随访任务信息 -->
                <div class="task-card-header ${isOrphan ? 'orphan-header' : ''}${isCriticalAbnormal ? ' critical-abnormal-header' : ''}" onclick="toggleTaskCard('${task.id}')">
                    <div class="task-title">
                        <i class="${isOrphan ? 'fas fa-file-medical' : (isCriticalAbnormal ? 'fas fa-exclamation-triangle' : 'fas fa-calendar-check')}" style="${isCriticalAbnormal ? 'color:#ef4444;' : ''}"></i>
                        <span>${task.followup_type_name || '随访任务'}</span>
                        ${isOrphan ? '<span class="orphan-badge">独立记录</span>' : ''}
                    </div>
                    <div class="task-header-actions">
                        ${timeStatusHTML}
                        <div class="task-status-badge ${isOrphan ? 'status-completed' : getTaskStatusClass(task.status).replace('badge ', '').replace('bg-', 'status-').replace('text-white', '').replace('text-dark', '').trim()}">
                            ${isOrphan ? '记录' : getTaskStatusText(task.status)}
                        </div>
                    </div>
                </div>
                
                <!-- 折叠后展示的关键信息 -->
                <div class="task-summary-info">
                    <div class="summary-row">
                        <div class="summary-item">
                                <span class="summary-label">开始时间</span>
                                <span class="summary-value">${startTimeStr}</span>
                        </div>
                        <div class="summary-item">
                                <span class="summary-label">结束时间</span>
                                <span class="summary-value">${endTimeStr}</span>
                        </div>
                    </div>
                    <div class="summary-row">
                        <div class="summary-item">
                                <span class="summary-label">负责人</span>
                                <span class="summary-value">${task.staff_name || '未分配'}</span>
                        </div>
                        <div class="summary-item">
                                <span class="summary-label">优先级</span>
                                <span class="priority-badge priority-${task.priority || 'normal'}">${priorityText}</span>
                        </div>
                    </div>
                    <!-- 折叠/展开箭头按钮 -->
                    <div class="summary-expand-btn" onclick="toggleTaskCard('${task.id}')">
                        <div style="margin-right: 5px; font-size: 12px;">
                            查看详情
                        </div>
                        <i class="fas fa-chevron-down"></i>
                    </div>
                </div>
                    
                <!-- 可折叠内容区域 -->
                <div class="task-collapsible-content" id="task-content-${task.id}">
                    <div class="task-card-body">
                        <table class="field-table">
                            <tr>
                                <td>开始时间</td>
                                <td><i class="fas fa-play-circle text-success me-1"></i>${startTimeStr}</td>
                            </tr>
                            <tr>
                                <td>结束时间</td>
                                <td><i class="fas fa-stop-circle text-danger me-1"></i>${endTimeStr}</td>
                            </tr>
                            <tr>
                                <td>负责人员</td>
                                <td><i class="fas fa-user text-primary me-1"></i>${task.staff_name || '未分配'}</td>
                            </tr>
                            <tr>
                                <td>优先级</td>
                                <td><span class="priority-badge priority-${task.priority || 'normal'}">${priorityText}</span></td>
                            </tr>
                            <tr>
                                <td>状态</td>
                                <td>
                                    <span class="status-badge-container">
                                        <span class="status-badge status-${task.status || 'pending'}" onclick="toggleStatusDropdown('${task.id}')" id="status-badge-${task.id}">
                                            ${getTaskStatusText(task.status || 'pending')}
                                            <i class="fas fa-chevron-down ms-1"></i>
                                        </span>
                                        <div class="status-menu d-none" id="status-menu-${task.id}">
                                            <div class="status-option status-pending" data-value="pending" onclick="handleStatusOptionClick('${task.id}', 'pending')">待处理</div>
                                            <div class="status-option status-processing" data-value="processing" onclick="handleStatusOptionClick('${task.id}', 'processing')">进行中</div>
                                            <div class="status-option status-completed" data-value="completed" onclick="handleStatusOptionClick('${task.id}', 'completed')">已完成</div>
                                            <div class="status-option status-cancelled" data-value="cancelled" onclick="handleStatusOptionClick('${task.id}', 'cancelled')">已取消</div>
                                        </div>
                                    </span>
                                </td>
                            </tr>
                            ${task.notes ? `
                                <tr>
                                    <td>任务描述</td>
                                    <td>${task.notes}</td>
                                </tr>
                            ` : ''}
                            ${isCriticalAbnormal && orderId ? `
                                <tr>
                                    <td style="vertical-align:top;padding-top:8px;">AB类明细</td>
                                    <td>
                                        <div class="ab-detail-panel-section" id="ab-panel-task-${task.id}" data-order-id="${orderId}" style="font-size:0.82rem;color:#374151;">
                                            <span style="color:#94a3b8;"><i class="fas fa-spinner fa-spin me-1"></i>加载中...</span>
                                        </div>
                                    </td>
                                </tr>
                            ` : ''}
                        </table>
                    </div>
                    
                    <div class="task-card-footer">
                        <button class="btn btn-success btn-sm" onclick="executePhoneCall('${task.id}')">
                            <i class="fas fa-phone me-1"></i>拨打电话
                        </button>
                        <button class="btn btn-outline-primary btn-sm" onclick="viewTask('${task.id}')">
                            <i class="fas fa-eye me-1"></i>查看详情
                        </button>
                        <button class="btn btn-outline-secondary btn-sm operation-record-btn" onclick="openOperationLogs('${task.id}')">
                            <i class="fas fa-history me-1"></i>操作记录
                        </button>
                    </div>
                
                    <!-- 随访记录信息 -->
                    <div class="records-section">
                    <div class="records-header">
                        <h6><i class="fas fa-file-medical me-2"></i>随访记录 ${records.length > 0 ? `(${records.length}条)` : ''}</h6>
                    </div>
                    <div class="records-content">
                        ${recordsHTML}
                    </div>
                    
                    <!-- 内嵌随访记录表单 -->
                    <div class="inline-record-form-section">
                        <div class="inline-form-header">
                            <h6><i class="fas fa-plus-circle me-2"></i>添加随访记录</h6>
                        </div>
                        <form class="inline-record-form" data-task-id="${task.id}">
                            <div class="row g-2 mb-2">
                                <div class="col-12 col-lg-6">
                                    <label class="form-label">联系方式 <span class="text-danger">*</span></label>
                                    <select class="form-select" name="contactMethod" required>
                                        <option value="phone" selected>电话</option>
                                        <option value="enterprise-wechat">企业微信</option>
                                        <option value="sms">短信</option>
                                        <option value="video">视频通话</option>
                                        <option value="other">其他方式</option>
                                    </select>
                                </div>
                                <div class="col-12 col-lg-6">
                                    <label class="form-label">联系结果 <span class="text-danger">*</span></label>
                                    <select class="form-select" name="contactResult" required>
                                        <option value="">请选择联系结果</option>
                                        <!-- 将通过 JavaScript 动态加载选项 -->
                                    </select>
                                </div>
                                <!-- 二级、三级联动容器将由 JavaScript 动态创建 -->
                            </div>
                            <div class="row g-2 mb-2">
                                <div class="col-12 col-lg-4">
                                    <label class="form-label">客户配合度</label>
                                    <select class="form-select" name="customerCooperation">
                                        <option value="">请选择配合度</option>
                                        <option value="5">非常配合 (5分)</option>
                                        <option value="4">比较配合 (4分)</option>
                                        <option value="3">一般配合 (3分)</option>
                                        <option value="2">不太配合 (2分)</option>
                                        <option value="1">很不配合 (1分)</option>
                                    </select>
                                </div>
                                <div class="col-12 col-lg-4">
                                    <label class="form-label">金额（元）</label>
                                    <input type="number" class="form-control" name="amount" min="0" step="0.01" placeholder="选填">
                                </div>
                                <div class="col-12 col-lg-4">
                                    <label class="form-label">执行人员<span class="text-danger">*</span></label>
                                    <select class="form-select" name="staffId" required>
                                        <option value="">正在加载...</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div class="mb-2">
                                <label class="form-label">随访内容</label>
                                <textarea class="form-control tinymce-editor" name="content" rows="4" 
                                    placeholder="请详细记录随访过程中的沟通内容、客户反馈、健康状况等信息..."></textarea>
                                <div class="form-text text-muted">可留空，系统将自动填充"无特殊记录"</div>
                            </div>
                            
                            <div class="mb-2">
                                <label class="form-label">上传图片</label>
                                <input type="file" class="form-control" id="followup-files-${task.id}" 
                                       multiple accept="image/*" onchange="handleFollowupFileSelect(event, '${task.id}')">
                                <div class="form-text">支持jpg, png, gif等图片格式，单文件最大5MB</div>
                                
                                <!-- 文件预览区域 -->
                                <div id="followup-file-preview-${task.id}" class="row g-2 mt-2"></div>
                            </div>
                            
                            <div class="form-actions">
                                <button type="button" class="btn btn-success btn-sm" onclick="submitInlineRecord('${task.id}')">
                                    <i class="fas fa-save me-1"></i>保存记录
                                </button>
                                <button type="button" class="btn btn-secondary btn-sm ms-2" onclick="clearInlineForm('${task.id}')">
                                    <i class="fas fa-eraser me-1"></i>清空
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
                
                    <!-- 展开状态下的收起箭头按钮 -->
                    <div class="content-collapse-btn" onclick="toggleTaskCard('${task.id}')">
                        <i class="fas fa-chevron-up"></i>
                    </div>
                </div>
            </div>
        `;
    }

    // 获取联系方式图标（iOS风格）
    function getContactMethodIcon(method) {
        const iconMap = {
            'phone': 'fas fa-phone',
            'enterprise-wechat': 'fab fa-weixin',
            'sms': 'fas fa-comment-sms',
            'video': 'fas fa-video',
            'other': 'fas fa-ellipsis-h'
        };
        return iconMap[method] || 'fas fa-phone';
    }

    // 获取联系方式图标颜色（iOS风格）
    function getContactMethodIconColor(method) {
        const colorMap = {
            'phone': '#34C759',        // iOS Phone app 绿色
            'enterprise-wechat': '#1AAD19', // 微信绿色
            'sms': '#007AFF',          // iOS Messages app 蓝色
            'video': '#FF3B30',        // iOS FaceTime app 红色
            'other': '#8E8E93'         // iOS 系统灰色
        };
        return colorMap[method] || '#34C759';
    }

    // 获取联系方式文本
    function getContactMethodText(method) {
        const textMap = {
            'phone': '电话随访',
            'enterprise-wechat': '企业微信',
            'sms': '短信',
            'video': '视频通话',
            'other': '其他方式'
        };
        return textMap[method] || '电话随访';
    }



    // 查看随访记录详情 - 现在使用一级页面 records-section 区域显示
    window.viewFollowupRecord = async function (recordId) {
        console.log('查看随访记录详情，记录ID:', recordId);

        try {
            // 获取记录详情
            const response = await fetch(`/api/followup-record/${recordId}`);
            if (!response.ok) {
                throw new Error(`获取记录详情失败: ${response.status}`);
            }

            const recordData = await response.json();
            const record = recordData.data || recordData;

            // 使用一级页面 records-section 区域显示记录详情
            const recordsSection = document.getElementById('records-section');
            if (recordsSection) {
                // 切换到随访记录视图并显示详情
                if (typeof window.showRecordDetailInSection === 'function') {
                    window.showRecordDetailInSection(record);
                } else {
                    console.warn('showRecordDetailInSection 函数未定义，请确保已实现该功能');
                    if (typeof showMessage === 'function') {
                        showMessage('记录详情显示功能开发中...', 'info');
                    }
                }
            } else {
                console.error('records-section 区域未找到');
                if (typeof showMessage === 'function') {
                    showMessage('无法找到记录显示区域', 'error');
                }
            }
        } catch (error) {
            console.error('查看随访记录详情失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('获取随访记录详情失败', 'error');
            }
        }
    }



    // 查看任务详情
    window.viewTask = function (taskId) {
        console.log('查看任务详情，任务ID:', taskId);
        showTaskDetailModal(taskId);
    }

    // 检查当前用户是否为管理员
    async function isCurrentUserAdmin() {
        try {
            const response = await fetch('/api/users/current');
            if (response.ok) {
                const user = await response.json();
                // 管理员判断：positionId === 1 或 ID === 1 或 角色包含"管理员"
                return user.positionId === 1 || user.ID === 1 || user.id === 1 ||
                    (user.role && user.role.includes('管理员'));
            }
        } catch (error) {
            console.error('获取用户信息失败:', error);
        }
        return false;
    }

    // 检查随访记录的编辑删除权限
    async function checkRecordPermissions() {
        try {
            const response = await fetch('/api/users/current');
            if (!response.ok) return;

            const user = await response.json();
            const currentUserId = user.ID || user.id;
            const isAdmin = user.positionId === 1 || currentUserId === 1 || (user.role && user.role.includes('管理员'));

            // 遍历所有记录的编辑删除按钮
            document.querySelectorAll('.record-edit-btn, .record-delete-btn').forEach(btn => {
                const recordStaffId = parseInt(btn.dataset.staffId);
                const createTime = btn.dataset.createTime;

                // 管理员可以操作所有记录
                if (isAdmin) {
                    btn.style.display = '';
                    return;
                }

                // 非管理员：检查是否是本人创建的
                if (recordStaffId !== currentUserId) {
                    btn.style.display = 'none';
                    return;
                }

                // 检查是否超过24小时
                if (createTime) {
                    const createdDate = new Date(createTime);
                    const now = new Date();
                    const hoursDiff = (now - createdDate) / (1000 * 60 * 60);

                    if (hoursDiff > 24) {
                        btn.style.display = 'none';
                        btn.title = '记录创建超过24小时，无法编辑/删除';
                    } else {
                        btn.style.display = '';
                    }
                } else {
                    btn.style.display = '';
                }
            });
        } catch (error) {
            console.error('检查记录权限失败:', error);
        }
    }

    // 显示任务详情编辑模态框
    async function showTaskDetailModal(taskId) {
        console.log('显示任务详情模态框，taskId:', taskId);
        console.log('当前任务数据:', window.currentTaskData);

        const task = window.currentTaskData ?
            window.currentTaskData.find(t => t.id == taskId) : null;

        if (!task) {
            console.error('找不到任务数据，taskId:', taskId);
            if (typeof showMessage === 'function') {
                showMessage('任务不存在', 'error');
            } else {
                showBootstrapAlert('任务不存在', '错误');
            }
            return;
        }

        console.log('找到任务数据:', task);

        // 日期时间格式化函数
        function formatDateTimeLocal(dateStr) {
            if (!dateStr) return '';
            try {
                const date = new Date(dateStr);
                // 直接格式化为本地时间，不需要时区调整
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                const hours = String(date.getHours()).padStart(2, '0');
                const minutes = String(date.getMinutes()).padStart(2, '0');
                return `${year}-${month}-${day}T${hours}:${minutes}`;
            } catch (e) {
                console.error('日期格式化失败:', e);
                return '';
            }
        }

        // 创建任务详情编辑模态框HTML
        const modalHtml = `
            <div class="modal fade" id="taskDetailsModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="fas fa-tasks me-2"></i>编辑任务
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="taskDetailsForm">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group mb-3">
                                            <label class="form-label">任务类型 <span class="text-danger">*</span></label>
                                            <select class="form-select" id="editTaskType" name="dict_id" required>
                                                <option value="">请选择任务类型</option>
                                                <!-- 将通过JavaScript从Followup_Task_Dict表动态加载 -->
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group mb-3">
                                            <label class="form-label">优先级</label>
                                            <select class="form-select" id="editTaskPriority" name="priority">
                                                <option value="">请选择</option>
                                                <option value="high" ${(task.priority || 'normal') === 'high' ? 'selected' : ''}>高</option>
                                                <option value="normal" ${(task.priority || 'normal') === 'normal' ? 'selected' : ''}>中</option>
                                                <option value="low" ${(task.priority || 'normal') === 'low' ? 'selected' : ''}>低</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group mb-3">
                                            <label class="form-label">任务状态 <span class="text-danger">*</span></label>
                                            <select class="form-select" id="editTaskStatus" name="status" required>
                                                <option value="pending" ${(task.status || 'pending') === 'pending' ? 'selected' : ''}>待处理</option>
                                                <option value="processing" ${task.status === 'processing' ? 'selected' : ''}>处理中</option>
                                                <option value="completed" ${task.status === 'completed' ? 'selected' : ''}>已完成</option>
                                                <option value="cancelled" ${task.status === 'cancelled' ? 'selected' : ''}>已取消</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group mb-3">
                                            <label class="form-label">联系方式</label>
                                            <select class="form-select" id="editTaskContactMethod" name="contact_method">
                                                <option value="phone" ${(task.contact_method || 'phone') === 'phone' ? 'selected' : ''}>电话</option>
                                                <option value="enterprise-wechat" ${task.contact_method === 'enterprise-wechat' ? 'selected' : ''}>企业微信</option>
                                                <option value="sms" ${task.contact_method === 'sms' ? 'selected' : ''}>短信</option>
                                                <option value="video" ${task.contact_method === 'video' ? 'selected' : ''}>视频</option>
                                                <option value="other" ${task.contact_method === 'other' ? 'selected' : ''}>其他</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group mb-3">
                                            <label class="form-label">任务起始时间 <span class="text-danger">*</span></label>
                                            <input type="datetime-local" class="form-control" id="editTaskStartDateTime" name="startDateTime" 
                                                   value="${task.startDateTime ? formatDateTimeLocal(task.startDateTime) : ''}" required onchange="validateEditTaskTimes()">
                                            <small class="form-text text-muted">任务开始的时间</small>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group mb-3">
                                            <label class="form-label">任务截止时间 <span class="text-danger">*</span></label>
                                            <input type="datetime-local" class="form-control" id="editTaskEndDateTime" name="endDateTime" 
                                                   value="${task.endDateTime ? formatDateTimeLocal(task.endDateTime) : ''}" required onchange="validateEditTaskTimes()">
                                            <small class="form-text text-muted">任务结束的时间，必须晚于开始时间</small>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group mb-3">
                                            <label class="form-label">客服人员 <span class="text-danger">*</span></label>
                                            <select class="form-select" id="editTaskAssignee" name="staff_id" required>
                                                <option value="">请选择客服人员</option>
                                                <!-- 将通过JavaScript从用户表动态加载（健管师角色） -->
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group mb-3">
                                            <label class="form-label">任务权重</label>
                                            <input type="number" class="form-control" id="editTaskWeight" name="weight_score" 
                                                   min="1" max="200" value="${task.weight_score || 5}" placeholder="任务权重分值" disabled>
                                            <small class="form-text text-muted">权重分值将根据任务类型自动填充</small>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-12">
                                        <div class="form-group mb-3">
                                            <label class="form-label">关联订单</label>
                                            <select class="form-select" id="editTaskOrderId" name="order_id">
                                                <option value="">请选择体检记录（可选）</option>
                                                <!-- 选项将通过JavaScript从订单表动态加载 -->
                                            </select>
                                            <small class="form-text text-muted">显示当前客户的体检记录列表</small>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="form-group mb-3">
                                    <label class="form-label">任务描述</label>
                                    <textarea class="form-control" id="editTaskNotes" name="notes" rows="3" 
                                              placeholder="请描述任务的具体内容和要求">${task.notes || ''}</textarea>
                                </div>
                                
                                <input type="hidden" id="editTaskId" value="${task.id}">
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-danger task-admin-only" onclick="deleteTask('${task.id}')" style="margin-right: auto; display: none;">
                                <i class="fas fa-trash me-1"></i>删除任务
                            </button>
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                <i class="fas fa-times me-1"></i>关闭
                            </button>
                            <button type="button" class="btn btn-primary task-admin-only" onclick="saveTaskDetails()" style="display: none;">
                                <i class="fas fa-save me-1"></i>保存修改
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 移除已存在的模态框
        const existingModal = document.getElementById('taskDetailsModal');
        if (existingModal) {
            existingModal.remove();
        }

        // 添加新的模态框到页面
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // 初始化编辑任务表单数据
        await initializeEditTaskForm(task);

        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('taskDetailsModal'));
        modal.show();

        // 检查权限并显示/隐藏编辑删除按钮
        const isAdmin = await isCurrentUserAdmin();
        if (isAdmin) {
            document.querySelectorAll('.task-admin-only').forEach(btn => {
                btn.style.display = '';
            });
            // 启用所有表单字段
            document.querySelectorAll('#taskDetailsForm input, #taskDetailsForm select, #taskDetailsForm textarea').forEach(field => {
                field.disabled = false;
            });
        } else {
            // 非管理员：禁用所有表单字段
            document.querySelectorAll('#taskDetailsForm input, #taskDetailsForm select, #taskDetailsForm textarea').forEach(field => {
                field.disabled = true;
            });
        }

        // 模态框显示后重新初始化TinyMCE
        setTimeout(() => {
            if (window.reinitTinyMCE) {
                window.reinitTinyMCE();
            }

            // 设置编辑任务的备注内容
            if (task.notes && window.setTinyMCEContent) {
                setTimeout(() => {
                    window.setTinyMCEContent('editTaskNotes', task.notes);
                }, 200);
            }
        }, 300);
    }

    // 更新任务导航计数
    window.updateTaskNavigationCounts = function (recentCount, completedCount, futureCount = 0) {
        console.log('📊 [计数更新] 更新任务计数:', { recent: recentCount, completed: completedCount, future: futureCount });

        // 更新待办任务计数
        const recentCountEl = document.getElementById('recent-nav-count');
        console.log('📊 [计数更新] recent元素:', recentCountEl, '设置值:', recentCount);
        if (recentCountEl) {
            recentCountEl.textContent = recentCount;
            console.log('📊 [计数更新] recent元素内容已更新为:', recentCountEl.textContent);
        }

        // 更新已完成任务计数  
        const completedCountEl = document.getElementById('completed-nav-count');
        console.log('📊 [计数更新] completed元素:', completedCountEl, '设置值:', completedCount);
        if (completedCountEl) {
            completedCountEl.textContent = completedCount;
            console.log('📊 [计数更新] completed元素内容已更新为:', completedCountEl.textContent);
        } else {
            console.error('❌ [计数更新] 找不到completed-nav-count元素');
        }

        // 更新将来任务计数（如果存在）
        const futureCountEl = document.getElementById('future-nav-count');
        if (futureCountEl) {
            futureCountEl.textContent = futureCount;
            console.log('📊 [计数更新] future元素内容已更新为:', futureCountEl.textContent);
        }
    };

    /**
     * 折叠/展开任务卡片
     * @param {string} taskId - 任务ID
     */
    window.toggleTaskCard = function (taskId) {
        const taskCard = document.querySelector(`[data-task-id="${taskId}"]`);
        if (!taskCard) {
            console.warn('未找到任务卡片:', taskId);
            return;
        }

        // 切换折叠状态：通过CSS类控制显示/隐藏
        const isCollapsed = taskCard.classList.contains('collapsed');

        if (isCollapsed) {
            // 展开：移除collapsed类
            taskCard.classList.remove('collapsed');
        } else {
            // 收起：添加collapsed类
            taskCard.classList.add('collapsed');
        }
    };

    /**
     * 初始化任务卡片的折叠状态
     * 未来的任务和已完成的任务默认折叠
     */
    function initializeTaskCollapse() {
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        document.querySelectorAll('.task-record-card').forEach(card => {
            const taskId = card.dataset.taskId;
            if (!taskId) return;

            // 查找任务数据
            const task = window.currentTaskData ?
                window.currentTaskData.find(t => t.id == taskId) : null;

            if (!task) return;

            // 判断是否需要默认折叠
            let shouldCollapse = false;

            // 1. 已完成的任务默认折叠
            if (task.status === 'completed') {
                shouldCollapse = true;
            }
            // 2. 未来的任务默认折叠
            else if (task.startDateTime) {
                const startDate = new Date(task.startDateTime);
                startDate.setHours(0, 0, 0, 0);
                const isFutureTask = startDate > now;
                if (isFutureTask) {
                    shouldCollapse = true;
                }
            }

            // 添加collapsed类
            if (shouldCollapse) {
                card.classList.add('collapsed');
            }
        });
    }

    // 获取空状态HTML
    function getEmptyTasksHTML(type) {
        const emptyMessages = {
            'recent': {
                icon: 'fas fa-calendar-plus',
                title: '暂无待办任务',
                message: '目前没有需要处理的随访任务'
            },
            'completed': {
                icon: 'fas fa-check-circle',
                title: '暂无完成记录',
                message: '还没有已完成的随访任务'
            }
        };

        const config = emptyMessages[type] || emptyMessages['recent'];

        return `
            <div class="empty-state">
                <div class="empty-state-content">
                    <i class="${config.icon} empty-state-icon"></i>
                    <h6 class="empty-state-title">${config.title}</h6>
                    <p class="empty-state-message">${config.message}</p>
                </div>
            </div>
        `;
    }

    // 显示错误信息
    function showError(containerId, message) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `
                <div class="error-state">
                    <div class="error-state-content">
                        <i class="fas fa-exclamation-triangle error-state-icon"></i>
                        <h6 class="error-state-title">加载失败</h6>
                        <p class="error-state-message">${message}</p>
                        <button class="btn btn-outline-primary btn-sm" onclick="window.location.reload()">
                            <i class="fas fa-redo me-1"></i>重新加载
                        </button>
                    </div>
                </div>
            `;
        }
    }

    // 获取任务状态样式类
    function getTaskStatusClass(status) {
        const statusClasses = {
            'pending': 'badge bg-warning text-dark',
            'processing': 'badge bg-info text-white',
            'completed': 'badge bg-success text-white',
            'cancelled': 'badge bg-secondary text-white'
        };
        return statusClasses[status] || 'badge bg-secondary text-white';
    }

    // 获取任务状态文本
    function getTaskStatusText(status) {
        const statusTexts = {
            'pending': '待处理',
            'processing': '进行中',
            'completed': '已完成',
            'cancelled': '已取消'
        };
        return statusTexts[status] || '未知';
    }



    // loadCustomerContactSummary 函数已迁移到 customer-health.ejs，避免重复定义

    // 保存任务详情
    window.saveTaskDetails = async function () {
        console.log('开始保存任务详情');

        const form = document.getElementById('taskDetailsForm');
        if (!form) {
            showMessage('表单未找到', 'error');
            return;
        }

        const taskId = document.getElementById('editTaskId').value;
        if (!taskId) {
            showMessage('任务ID未找到', 'error');
            return;
        }

        // 验证时间
        if (!window.validateEditTaskTimes()) {
            showMessage('请检查时间设置', 'warning');
            return;
        }

        // 验证必填字段
        const dictIdElement = document.getElementById('editTaskType');
        const statusElement = document.getElementById('editTaskStatus');
        const staffIdElement = document.getElementById('editTaskAssignee');
        const startTimeElement = document.getElementById('editTaskStartDateTime');
        const endTimeElement = document.getElementById('editTaskEndDateTime');

        if (!dictIdElement.value) {
            showMessage('请选择任务类型', 'warning');
            dictIdElement.focus();
            return;
        }

        if (!statusElement.value) {
            showMessage('请选择任务状态', 'warning');
            statusElement.focus();
            return;
        }

        if (!staffIdElement.value) {
            showMessage('请选择负责客服人员', 'warning');
            staffIdElement.focus();
            return;
        }

        if (!startTimeElement.value) {
            showMessage('任务起始时间不能为空', 'warning');
            startTimeElement.focus();
            return;
        }

        if (!endTimeElement.value) {
            showMessage('任务截止时间不能为空', 'warning');
            endTimeElement.focus();
            return;
        }

        const formData = {
            dict_id: parseInt(dictIdElement.value),
            priority: document.getElementById('editTaskPriority').value || 'normal',
            status: statusElement.value,
            contact_method: document.getElementById('editTaskContactMethod').value || 'phone',
            staff_id: parseInt(staffIdElement.value),
            startDateTime: startTimeElement.value,
            endDateTime: endTimeElement.value,
            weight_score: parseInt(document.getElementById('editTaskWeight').value) || 5,
            order_id: parseInt(document.getElementById('editTaskOrderId').value) || null,
            notes: getEditTaskNotesContent()
        };

        console.log('保存任务详情:', taskId, formData);

        // 提交到数据库
        try {
            const response = await fetch(`/followup-task/${taskId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                let errorMessage = `HTTP ${response.status}`;
                try {
                    const errorData = await response.json();
                    if (errorData.message) {
                        errorMessage = errorData.message;
                    } else if (errorData.error) {
                        errorMessage = errorData.error;
                    }
                } catch (e) {
                    // 如果无法解析错误响应，使用状态文本
                    errorMessage = response.statusText || errorMessage;
                }
                throw new Error(errorMessage);
            }

            const result = await response.json();
            console.log('任务保存成功:', result);

            // 触发localStorage更新事件，通知其他页面
            const updateEvent = {
                type: 'followup_task_updated',
                taskId: taskId,
                customerId: formData.customer_id || null,
                timestamp: new Date().toISOString(),
                updatedFields: Object.keys(formData),
                operation: 'update'
            };

            localStorage.setItem('followup_task_update_event', JSON.stringify(updateEvent));

            // 触发storage事件，确保同页面也能监听到
            window.dispatchEvent(new StorageEvent('storage', {
                key: 'followup_task_update_event',
                newValue: JSON.stringify(updateEvent),
                oldValue: null,
                storageArea: localStorage
            }));

            console.log('随访任务更新事件已发送到localStorage:', updateEvent);

            // 更新缓存中的任务数据
            if (window.currentTaskData) {
                // 无刷新更新随访数据
                if (typeof window.refreshFollowupData === 'function') {
                    await window.refreshFollowupData();
                } else {
                    // 备用方案：更新本地缓存并重新渲染
                    const taskIndex = window.currentTaskData.findIndex(t => t.id == taskId);
                    if (taskIndex !== -1) {
                        Object.assign(window.currentTaskData[taskIndex], {
                            dict_id: formData.dict_id,
                            priority: formData.priority,
                            status: formData.status,
                            contact_method: formData.contact_method,
                            staff_id: formData.staff_id,
                            startDateTime: formData.startDateTime,
                            endDateTime: formData.endDateTime,
                            weight_score: formData.weight_score,
                            order_id: formData.order_id,
                            notes: formData.notes
                        });

                        // 重新渲染任务列表
                        await loadAndRenderTasks();

                        // 如果日历正在显示，刷新日历
                        if (typeof window.initCalendar === 'function') {
                            await window.initCalendar();
                        }
                    }
                }
            }

            // 保存成功后立即关闭模态框
            console.log('准备关闭模态框');
            const modalElement = document.getElementById('taskDetailsModal');
            if (modalElement) {
                try {
                    // 尝试多种方式关闭模态框
                    let modal = bootstrap.Modal.getInstance(modalElement);
                    if (modal) {
                        console.log('使用现有模态框实例关闭');
                        modal.hide();
                    } else {
                        console.log('创建新的模态框实例并关闭');
                        modal = new bootstrap.Modal(modalElement);
                        modal.hide();
                    }

                    // 额外的关闭保障
                    setTimeout(() => {
                        if (modalElement.classList.contains('show')) {
                            console.log('模态框仍然显示，强制关闭');
                            modalElement.style.display = 'none';
                            modalElement.classList.remove('show');
                            document.body.classList.remove('modal-open');
                            const backdrop = document.querySelector('.modal-backdrop');
                            if (backdrop) {
                                backdrop.remove();
                            }
                        }
                    }, 500);

                    console.log('任务编辑模态框关闭完成');
                } catch (modalError) {
                    console.error('关闭模态框时出错:', modalError);
                    // 强制关闭模态框
                    modalElement.style.display = 'none';
                    modalElement.classList.remove('show');
                    document.body.classList.remove('modal-open');
                    const backdrop = document.querySelector('.modal-backdrop');
                    if (backdrop) {
                        backdrop.remove();
                    }
                }
            } else {
                console.warn('找不到模态框元素');
            }

            showMessage('任务保存成功', 'success');

        } catch (error) {
            console.error('保存任务失败:', error);
            showMessage('保存任务失败: ' + error.message, 'error');
            return;
        }
    }

    // 删除任务
    window.deleteTask = async function (taskId) {
        showBootstrapConfirm(
            '确定要删除这个任务吗？此操作不可撤销。',
            '删除任务',
            async function () {
                await performDeleteTask(taskId);
            }
        );
    };

    // 执行删除任务的实际操作
    async function performDeleteTask(taskId) {

        try {
            const response = await fetch(`/followup-task/${taskId}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`删除失败: ${response.status} ${response.statusText}`);
            }

            console.log('任务删除成功:', taskId);
            showMessage('任务删除成功', 'success');

            // 触发localStorage更新事件，通知其他页面
            const deleteEvent = {
                type: 'followup_task_deleted',
                taskId: taskId,
                customerId: null, // 删除时可能无法获取客户ID，设为null
                timestamp: new Date().toISOString(),
                operation: 'delete'
            };

            localStorage.setItem('followup_task_update_event', JSON.stringify(deleteEvent));

            // 触发storage事件，确保同页面也能监听到
            window.dispatchEvent(new StorageEvent('storage', {
                key: 'followup_task_update_event',
                newValue: JSON.stringify(deleteEvent),
                oldValue: null,
                storageArea: localStorage
            }));

            console.log('随访任务删除事件已发送到localStorage:', deleteEvent);

            // 首先关闭模态框 - 使用多种方法确保关闭
            const modalElement = document.getElementById('taskDetailsModal');
            if (modalElement) {
                // 方法1: 使用Bootstrap Modal实例
                const modal = bootstrap.Modal.getInstance(modalElement);
                if (modal) {
                    modal.hide();
                } else {
                    // 方法2: 手动关闭模态框
                    modalElement.style.display = 'none';
                    modalElement.classList.remove('show');
                    document.body.classList.remove('modal-open');

                    // 移除背景层
                    const backdrop = document.querySelector('.modal-backdrop');
                    if (backdrop) {
                        backdrop.remove();
                    }
                }

                // 延迟移除模态框DOM元素
                setTimeout(() => {
                    if (modalElement.parentNode) {
                        modalElement.remove();
                    }
                }, 500);
            }

            // 无刷新更新随访数据
            if (typeof window.refreshFollowupData === 'function') {
                await window.refreshFollowupData();
            } else {
                // 备用方案：从缓存中移除任务并重新渲染
                if (window.currentTaskData) {
                    window.currentTaskData = window.currentTaskData.filter(t => t.id != taskId);

                    // 重新渲染任务列表
                    await loadAndRenderTasks();

                    // 如果日历正在显示，刷新日历
                    if (typeof window.initCalendar === 'function') {
                        await window.initCalendar();
                    }
                }
            }

        } catch (error) {
            console.error('删除任务失败:', error);
            showMessage('删除任务失败: ' + error.message, 'error');
        }
    }

    // 辅助函数 - 设置模态框为编辑模式
    function setModalToEditMode(modal, recordId) {
        // 这个函数需要根据实际的模态框结构来实现
        console.log('设置模态框为编辑模式，记录ID:', recordId);
    }

    // 辅助函数 - 填充记录表单
    async function populateRecordForm(record) {
        // 这个函数需要根据实际的表单结构来实现
        console.log('填充记录表单:', record);
    }

    // 消息提示函数
    function showMessage(message, type = 'info', duration = 3000) {
        // 简单的消息提示实现，支持自定义持续时间
        const alertClass = type === 'success' ? 'alert-success' :
            type === 'error' ? 'alert-danger' :
                type === 'warning' ? 'alert-warning' : 'alert-info';

        const alertElement = document.createElement('div');
        alertElement.className = `alert ${alertClass} alert-dismissible fade show position-fixed`;
        alertElement.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        alertElement.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        document.body.appendChild(alertElement);

        // 自动关闭（如果duration大于0）
        if (duration > 0) {
            setTimeout(() => {
                if (alertElement.parentNode) {
                    alertElement.style.transition = 'opacity 0.3s ease-out';
                    alertElement.style.opacity = '0';
                    setTimeout(() => {
                        if (alertElement.parentNode) {
                            alertElement.parentNode.removeChild(alertElement);
                        }
                    }, 300);
                }
            }, duration);
        }

        return alertElement; // 返回元素引用，用于手动控制
    }

    // 初始化编辑任务表单数据
    async function initializeEditTaskForm(task) {
        try {
            // 加载任务类型
            await loadEditTaskTypes(task);

            // 加载客服人员
            await loadEditStaffMembers(task);

            // 加载关联订单
            await loadEditExamRecords(task);

            // 设置时间验证
            setupEditTimeValidation();

            console.log('编辑任务表单初始化完成');
        } catch (error) {
            console.error('初始化编辑任务表单失败:', error);
        }
    }

    // 加载任务类型（编辑用）
    async function loadEditTaskTypes(task) {
        try {
            const response = await fetch('/api/followup-task-dict');
            if (response.ok) {
                const taskTypes = await response.json();
                const select = document.getElementById('editTaskType');

                // 清空现有选项
                select.innerHTML = '<option value="">请选择任务类型</option>';

                // 添加启用的任务类型
                const activeTypes = taskTypes.filter(type => type.is_active === 1);

                activeTypes.forEach(type => {
                    const option = document.createElement('option');
                    option.value = type.id;
                    option.textContent = type.name;
                    option.dataset.weight = type.weight_score;

                    // 如果是当前任务的类型，则选中
                    if (type.id === task.dict_id || type.name === task.followup_type_name) {
                        option.selected = true;
                    }

                    select.appendChild(option);
                });

                // 监听任务类型变化，自动填充权重
                select.addEventListener('change', function () {
                    const weightInput = document.getElementById('editTaskWeight');
                    const selectedOption = this.options[this.selectedIndex];

                    if (selectedOption && selectedOption.value && selectedOption.dataset.weight) {
                        const weight = selectedOption.dataset.weight;
                        weightInput.value = weight;
                        console.log(`任务类型权重已自动填充: ${weight}`);
                    } else {
                        weightInput.value = '';
                    }
                });

                // 触发一次change事件以设置初始权重
                select.dispatchEvent(new Event('change'));

            } else {
                console.error('获取任务类型失败');
            }
        } catch (error) {
            console.error('加载任务类型失败:', error);
        }
    }

    // 加载客服人员（编辑用）
    async function loadEditStaffMembers(task) {
        try {
            // 获取健管师用户列表
            const userResponse = await fetch('/api/users/health-managers');
            let users = [];

            if (!userResponse.ok) {
                console.warn('获取健管师列表失败，使用所有用户作为备选');
                // 如果健管师接口失败，回退到所有用户
                const allUsersResponse = await fetch('/api/users');
                if (allUsersResponse.ok) {
                    const allUsers = await allUsersResponse.json();
                    users = allUsers.filter(user => user.enable);
                }
            } else {
                users = await userResponse.json();
            }

            const select = document.getElementById('editTaskAssignee');
            select.innerHTML = '<option value="">请选择客服人员</option>';

            users.forEach(user => {
                const option = document.createElement('option');
                option.value = user.ID || user.id;  // 兼容不同的字段名
                option.textContent = user.name;

                // 如果是当前任务的负责人，则选中
                if ((user.ID || user.id) === task.staff_id || user.name === task.staff_name) {
                    option.selected = true;
                }

                select.appendChild(option);
            });

        } catch (error) {
            console.error('加载客服人员失败:', error);
            const select = document.getElementById('editTaskAssignee');
            select.innerHTML = '<option value="">请选择客服人员</option>';
        }
    }

    // 加载关联订单（编辑用）
    async function loadEditExamRecords(task) {
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const customerId = parseInt(urlParams.get('customerId'));

            if (!customerId) {
                console.warn('没有客户ID，无法加载体检记录');
                return;
            }

            console.log('正在加载客户ID:', customerId, '的体检记录');

            const response = await fetch(`/api/orders?customerId=${customerId}`);
            if (response.ok) {
                const orders = await response.json();
                const select = document.getElementById('editTaskOrderId');

                // 清空现有选项
                select.innerHTML = '<option value="">请选择体检记录（可选）</option>';

                console.log('获取到的订单数据:', orders);

                if (orders && orders.length > 0) {
                    orders.forEach(order => {
                        const option = document.createElement('option');
                        option.value = order.ID;

                        // 构建显示文本：套餐名称 - 医院名称 - 体检时间 - 订单号
                        let displayText = '';
                        const displayParts = [];

                        // 套餐名称 (字段名为 pkgName 或 pkg_name)
                        if (order.pkgName || order.pkg_name) {
                            displayParts.push(order.pkgName || order.pkg_name);
                        }

                        // 医院名称 (字段名为 checkGroupName 或 Check_Group_Name)
                        if (order.checkGroupName || order.Check_Group_Name) {
                            displayParts.push(order.checkGroupName || order.Check_Group_Name);
                        }

                        // 体检时间 (字段名为 orderTime 或 Order_Time)
                        if (order.orderTime || order.Order_Time) {
                            const orderDate = new Date(order.orderTime || order.Order_Time).toLocaleDateString('zh-CN');
                            displayParts.push(`体检：${orderDate}`);
                        }

                        // 订单号 (字段名为 orderCode 或 Order_Code)
                        if (order.orderCode || order.Order_Code) {
                            displayParts.push(`订单：${order.orderCode || order.Order_Code}`);
                        }

                        // 如果都为空，使用默认显示
                        displayText = displayParts.length > 0 ? displayParts.join(' - ') : `订单${order.ID}`;

                        option.textContent = displayText;

                        // 如果是当前任务的关联订单，则选中
                        if (order.ID === task.order_id) {
                            option.selected = true;
                        }

                        select.appendChild(option);
                    });

                    console.log('已加载', orders.length, '个体检记录到下拉框');
                } else {
                    console.log('该客户暂无体检记录');
                }
            } else {
                console.error('获取体检记录失败:', response.status, response.statusText);
            }
        } catch (error) {
            console.error('加载体检记录失败:', error);
        }
    }

    // 设置编辑表单的时间验证
    function setupEditTimeValidation() {
        const startTimeInput = document.getElementById('editTaskStartDateTime');
        const endTimeInput = document.getElementById('editTaskEndDateTime');

        if (startTimeInput && endTimeInput) {
            window.validateEditTaskTimes = function () {
                let isValid = true;

                // 验证开始时间是否为空
                if (!startTimeInput.value || !startTimeInput.value.trim()) {
                    startTimeInput.setCustomValidity('任务起始时间不能为空');
                    startTimeInput.classList.add('is-invalid');

                    let errorDiv = startTimeInput.parentNode.querySelector('.time-validation-error');
                    if (!errorDiv) {
                        errorDiv = document.createElement('div');
                        errorDiv.className = 'time-validation-error text-danger small mt-1';
                        startTimeInput.parentNode.appendChild(errorDiv);
                    }
                    errorDiv.textContent = '任务起始时间不能为空';
                    isValid = false;
                } else {
                    startTimeInput.setCustomValidity('');
                    startTimeInput.classList.remove('is-invalid');

                    const errorDiv = startTimeInput.parentNode.querySelector('.time-validation-error');
                    if (errorDiv) {
                        errorDiv.remove();
                    }
                }

                // 验证结束时间是否为空
                if (!endTimeInput.value || !endTimeInput.value.trim()) {
                    endTimeInput.setCustomValidity('任务截止时间不能为空');
                    endTimeInput.classList.add('is-invalid');

                    let errorDiv = endTimeInput.parentNode.querySelector('.time-validation-error');
                    if (!errorDiv) {
                        errorDiv = document.createElement('div');
                        errorDiv.className = 'time-validation-error text-danger small mt-1';
                        endTimeInput.parentNode.appendChild(errorDiv);
                    }
                    errorDiv.textContent = '任务截止时间不能为空';
                    isValid = false;
                } else {
                    endTimeInput.setCustomValidity('');
                    endTimeInput.classList.remove('is-invalid');

                    const errorDiv = endTimeInput.parentNode.querySelector('.time-validation-error');
                    if (errorDiv) {
                        errorDiv.remove();
                    }
                }

                // 如果都有值，验证时间逻辑关系
                if (startTimeInput.value && endTimeInput.value) {
                    const startTime = new Date(startTimeInput.value);
                    const endTime = new Date(endTimeInput.value);

                    if (endTime <= startTime) {
                        endTimeInput.setCustomValidity('结束时间必须晚于开始时间');
                        endTimeInput.classList.add('is-invalid');

                        let errorDiv = endTimeInput.parentNode.querySelector('.time-validation-error');
                        if (!errorDiv) {
                            errorDiv = document.createElement('div');
                            errorDiv.className = 'time-validation-error text-danger small mt-1';
                            endTimeInput.parentNode.appendChild(errorDiv);
                        }
                        errorDiv.textContent = '结束时间必须晚于开始时间';
                        isValid = false;
                    }
                }

                return isValid;
            };
        }
    }

    // ===========================================
    // 用户相关函数
    // ===========================================

    /**
     * 获取当前登录用户信息（优化版）
     * @returns {Promise<Object|null>} 用户信息对象或null
     */
    window.getCurrentUser = async function () {
        try {
            // 1. 从页面元素获取用户信息（参考navigation.ejs的显示方式）
            const userNameElement = document.querySelector('.user-name');
            const userRoleElement = document.querySelector('.user-role');
            if (userNameElement && userNameElement.textContent.trim()) {
                const userName = userNameElement.textContent.trim();
                const userRole = userRoleElement ? userRoleElement.textContent.trim() : '员工';

                // 尝试从页面获取用户ID（如果有的话）
                let userId = 1; // 默认ID
                const userIdElement = document.querySelector('[data-user-id]');
                if (userIdElement) {
                    userId = parseInt(userIdElement.getAttribute('data-user-id')) || 1;
                }

                const user = {
                    ID: userId,
                    id: userId,
                    name: userName,
                    username: userName,
                    Name: userName,
                    role: userRole
                };
                console.log('从页面元素获取用户信息:', user);
                return user;
            }

            // 2. 从全局变量获取（参考navigation.ejs）
            if (window.user && window.user.name) {
                const user = {
                    ID: window.user.id || window.user.ID,
                    id: window.user.id || window.user.ID,
                    name: window.user.name,
                    username: window.user.name,
                    Name: window.user.name,
                    role: window.user.role || '员工'
                };
                console.log('从全局变量获取用户信息:', user);
                return user;
            }

            // 3. 尝试从服务器获取
            const response = await fetch('/api/users/current');
            if (response.ok) {
                const user = await response.json();
                console.log('从服务器获取用户信息:', user);
                return user;
            }

            console.warn('所有获取用户信息的方式都失败');
            return null;
        } catch (error) {
            console.error('获取当前用户信息失败:', error);
            return null;
        }
    };

    // ===========================================
    // 随访记录模态框相关函数
    // ===========================================

    /**
     * 添加随访记录函数
     * @param {string|number} taskId - 任务ID
     * @param {boolean} isAutoOpen - 是否为自动打开（通话结束后）
     */
    window.addFollowupRecord = async function (taskId, isAutoOpen = false) {
        console.log('添加随访记录，任务ID:', taskId, '自动打开:', isAutoOpen);

        try {
            // 显示创建随访记录模态框
            // 已废弃：随访记录模态框改为使用一级页面 records-section 区域
            const modal = null; // document.getElementById('recordDetailModal');
            if (modal) {
                // 重置模态框为创建模式
                resetModalToCreateMode(modal);

                // 先加载必要的选项数据
                await loadRecordModalOptions();

                const bsModal = new bootstrap.Modal(modal);

                // 监听模态框显示事件
                modal.addEventListener('shown.bs.modal', async function onShown() {
                    if (!isAutoOpen) {
                        // 手动打开时的常规处理
                        const currentUser = await getCurrentUser();

                        // 预设关联任务ID
                        const taskSelect = document.getElementById('record-related-task');
                        if (taskSelect && taskId) {
                            taskSelect.value = taskId;
                            console.log('设置关联任务ID:', taskId);
                            // 触发任务信息加载
                            if (typeof loadTaskInfo === 'function') {
                                await loadTaskInfo();
                            }
                        }

                        // 设置执行人员为当前登录用户
                        if (currentUser) {
                            const staffSelect = document.getElementById('record-staff');
                            if (staffSelect) {
                                const userId = currentUser.ID || currentUser.id;
                                staffSelect.value = userId;
                                console.log('设置执行人员为当前用户:', currentUser.name, userId);
                            }
                        }

                        // 预设联系方式（如果有预设值）
                        if (window.presetContactMethod) {
                            console.log('🎯 预设联系方式:', window.presetContactMethod);
                            const contactMethodRadio = document.querySelector(`input[name="contact-method"][value="${window.presetContactMethod}"]`);
                            if (contactMethodRadio) {
                                contactMethodRadio.checked = true;
                                console.log('✅ 联系方式已预设为:', window.presetContactMethod);
                            } else {
                                console.warn('⚠️ 未找到对应的联系方式选项:', window.presetContactMethod);
                            }
                            // 清除预设值
                            window.presetContactMethod = null;
                        }
                    }

                    // 移除事件监听器，避免重复触发
                    modal.removeEventListener('shown.bs.modal', onShown);
                });

                bsModal.show();
            } else {
                console.error('找不到随访记录模态框');
                showMessage('模态框未找到，请检查页面配置', 'error');
            }
        } catch (error) {
            console.error('添加随访记录失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('打开随访记录窗口失败: ' + error.message, 'error');
            }
        }
    };

    /**
     * 通话结束后自动打开随访记录弹窗
     * @param {Object} taskInfo - 任务信息
     */
    window.openFollowupRecordAfterCall = async function (taskInfo) {
        console.log('通话结束后自动打开随访记录弹窗:', taskInfo);

        try {
            // 获取当前登录用户信息
            const currentUser = await getCurrentUser();


            // 显示随访记录模态框
            // 已废弃：随访记录模态框改为使用一级页面 records-section 区域
            const modal = null; // document.getElementById('recordDetailModal');
            if (modal) {
                // 重置模态框为创建模式
                resetModalToCreateMode(modal);

                // 先加载必要的选项数据
                await loadRecordModalOptions();

                const bsModal = new bootstrap.Modal(modal);

                // 监听模态框显示事件，在显示后自动填充数据
                modal.addEventListener('shown.bs.modal', async function onShown() {
                    await autoFillFormAfterCall(taskInfo, currentUser);
                    // 移除事件监听器，避免重复触发
                    modal.removeEventListener('shown.bs.modal', onShown);
                });

                bsModal.show();
            }
        } catch (error) {
            console.error('自动打开随访记录弹窗失败:', error);
            // 失败时显示手动提示
            if (typeof showMessage === 'function') {
                showMessage('通话已结束，请手动添加随访记录', 'warning');
            }
        }
    };

    // 全局变量存储当前通话记录
    window.currentTelRecord = null;

    /**
     * 从CDR接口获取通话数据
     * @param {string} sessionId - 会话ID
     * @returns {Promise<Object>} 完整的CDR响应数据
     */
    async function fetchCallDataFromCDR(sessionId) {
        console.log('📞 开始从CDR获取通话数据:', { sessionId });

        const date = new Date().toISOString().split('T')[0];

        if (!sessionId) {
            console.warn('⚠️ 会话ID为空，无法获取通话数据');
            return null;
        }

        try {
            // 从环境变量获取基础URL和数据库名称，如果获取不到则使用默认值
            const baseUrl = window.ENV?.TCCC_CDR_API_BASE_URL || 'https://hm-tccc-push.medicheck.com.cn';
            const databaseName = window.ENV?.DATABASE_NAME || '测试环境B库';
            const apiUrl = `${baseUrl}/api/v1/cdr/fetch-by-date`;

            console.log('🌐 调用CDR接口:', apiUrl);
            console.log('🏥 数据库名称:', databaseName);

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    date: date,
                    sessionId: sessionId,
                    databaseName: databaseName
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const result = await response.json();
            console.log('📊 CDR接口响应:', result);

            return result;

        } catch (error) {
            console.error('❌ 获取CDR数据异常:', error);
            return null;
        }
    }

    /**
     * 获取通话时长（保持原有功能）
     * @param {string} sessionId - 会话ID
     * @returns {Promise<number|null>} 通话时长（秒）或null
     */
    async function getCallDuration(sessionId) {
        console.log('📞 开始获取通话时长:', { sessionId });

        if (!sessionId) {
            console.warn('⚠️ 会话ID为空，无法获取通话时长');
            return null;
        }

        try {
            const cdrData = await fetchCallDataFromCDR(sessionId);

            if (!cdrData) {
                console.warn('⚠️ 无法获取CDR数据');
                return null;
            }

            // 检查响应格式
            if (cdrData.success && cdrData.type !== 'failed' && cdrData.data) {
                const duration = cdrData.data.duration;
                if (typeof duration === 'number' && duration >= 0) {
                    console.log('✅ 获取通话时长成功:', duration, '秒');
                    return duration;
                } else {
                    console.warn('⚠️ 通话时长数据格式异常:', duration);
                    return null;
                }
            } else {
                console.warn('⚠️ 通话时长获取失败:', cdrData);
                return null;
            }

        } catch (error) {
            console.error('❌ 获取通话时长异常:', error);
            return null;
        }
    }

    /**
     * 获取完整的Tel_Record对象
     * @param {string} sessionId - 会话ID
     * @returns {Promise<Object>} 标准化的响应格式
     */
    async function getTelRecordBySessionId(sessionId) {
        console.log('📞 开始获取完整通话记录:', { sessionId });

        if (!sessionId) {
            console.warn('⚠️ 会话ID为空，无法获取通话记录');
            return {
                sessionId: sessionId,
                success: false,
                type: 'failed',
                data: null
            };
        }

        try {
            const cdrData = await fetchCallDataFromCDR(sessionId);

            if (!cdrData) {
                console.warn('⚠️ 无法获取CDR数据');
                return {
                    sessionId: sessionId,
                    success: false,
                    type: 'failed',
                    data: null
                };
            }

            // 检查响应格式并返回标准化格式
            if (cdrData.success && cdrData.type !== 'failed' && cdrData.data) {
                console.log('✅ 获取完整通话记录成功:', cdrData.data);
                return {
                    sessionId: sessionId,
                    success: true,
                    type: cdrData.type,
                    data: cdrData.data
                };
            } else {
                console.warn('⚠️ 通话记录获取失败:', cdrData);
                return {
                    sessionId: sessionId,
                    success: false,
                    type: 'failed',
                    data: null
                };
            }

        } catch (error) {
            console.error('❌ 获取通话记录异常:', error);
            return {
                sessionId: sessionId,
                success: false,
                type: 'failed',
                data: null
            };
        }
    }

    /**
     * 通话结束后自动填充表单数据
     * @param {Object} taskInfo - 任务信息
     * @param {Object} currentUser - 当前用户信息
     */
    async function autoFillFormAfterCall(taskInfo, currentUser) {
        console.log('开始自动填充通话后的表单数据');

        // 1. 获取完整通话记录并保存到全局变量
        if (taskInfo.sessionId) {
            try {
                console.log('📞 开始获取完整通话记录，sessionId:', taskInfo.sessionId);
                const telRecord = await getTelRecordBySessionId(taskInfo.sessionId);
                if (telRecord.success && telRecord.data) {
                    window.currentTelRecord = telRecord.data;
                    console.log('✅ 已保存通话记录到全局变量:', window.currentTelRecord);
                } else {
                    console.warn('⚠️ 获取通话记录失败，跳过保存到全局变量');
                    window.currentTelRecord = null;
                }
            } catch (error) {
                console.error('❌ 获取通话记录异常:', error);
                window.currentTelRecord = null;
                // 不阻塞用户操作，仅记录错误
            }
        } else {
            console.warn('⚠️ 会话ID为空，跳过通话记录获取');
            window.currentTelRecord = null;
        }

        // 2. 设置关联任务
        const taskSelect = document.getElementById('record-related-task');
        if (taskSelect && taskInfo.id) {
            taskSelect.value = taskInfo.id;
            console.log('已设置关联任务ID:', taskInfo.id);

            // 触发任务信息加载
            if (typeof loadTaskInfo === 'function') {
                await loadTaskInfo();
            }
        }

        // 3. 设置执行人员为当前登录用户
        if (currentUser) {
            const staffSelect = document.getElementById('record-staff');
            if (staffSelect) {
                const userId = currentUser.ID || currentUser.id;
                staffSelect.value = userId;
                console.log('已设置执行人员为当前用户:', currentUser.name, userId);
            }
        }

        // 4. 设置联系方式为电话
        const phoneRadio = document.querySelector('input[name="contact-method"][value="phone"]');
        if (phoneRadio) {
            phoneRadio.checked = true;
            console.log('已设置联系方式为电话');
        }

        // 5. 获取并设置通话时长
        if (taskInfo.sessionId) {
            try {
                console.log('⏱️ 开始获取通话时长，sessionId:', taskInfo.sessionId);
                const duration = await getCallDuration(taskInfo.sessionId);
                const durationField = document.getElementById('record-call-duration');
                if (durationField && duration !== null) {
                    durationField.value = duration;
                    console.log('✅ 已设置通话时长:', duration, '秒');
                } else if (!durationField) {
                    console.warn('⚠️ 未找到通话时长输入框');
                } else {
                    console.warn('⚠️ 通话时长获取失败，跳过填充');
                }
            } catch (error) {
                console.error('❌ 获取通话时长异常:', error);
                // 不阻塞用户操作，仅记录错误
            }
        } else {
            console.warn('⚠️ 会话ID为空，跳过通话时长获取');
        }

        // 6. 设置联系结果为"已接通"（默认值）
        const connectedRadio = document.querySelector('input[name="contact-result"][value="已接通"]');
        if (connectedRadio) {
            connectedRadio.checked = true;
            console.log('已设置联系结果为已接通');
        }

        console.log('自动填充表单数据完成');
    }

    /**
     * 重置模态框为创建模式
     * @param {HTMLElement} modal - 模态框元素
     */
    function resetModalToCreateMode(modal) {
        // 重置标题
        const modalTitle = modal.querySelector('.modal-title');
        if (modalTitle) {
            modalTitle.innerHTML = '<i class="fas fa-plus me-2"></i>创建随访记录';
        }

        // 重置保存按钮
        let saveBtnReset = modal.querySelector('#saveFollowupRecord');
        if (saveBtnReset) {
            saveBtnReset.textContent = '保存记录';
            saveBtnReset.removeAttribute('data-record-id');
            saveBtnReset.onclick = function () {
                if (typeof submitFollowupRecord === 'function') {
                    submitFollowupRecord();
                }
            };
        }

        // 清除所有表单数据
        const idField = modal.querySelector('#record-id');
        if (idField) idField.value = '';

        const taskField = modal.querySelector('#record-related-task');
        if (taskField) taskField.value = '';

        const staffField = modal.querySelector('#record-staff');
        if (staffField) staffField.value = '';

        // 清除联系方式选择
        const methodRadios = modal.querySelectorAll('input[name="contact-method"]');
        methodRadios.forEach(radio => radio.checked = false);

        // 清除联系结果选择
        const resultRadios = modal.querySelectorAll('input[name="contact-result"]');
        resultRadios.forEach(radio => radio.checked = false);

        const durationField = modal.querySelector('#record-call-duration');
        if (durationField) durationField.value = '';

        // 清除配合度选择
        const cooperationRadios = modal.querySelectorAll('input[name="customer-cooperation"]');
        cooperationRadios.forEach(radio => radio.checked = false);

        const contentField = modal.querySelector('#record-content');
        if (contentField) contentField.value = '';

        // 重置按钮为创建模式
        let saveBtnCreate = modal.querySelector('#saveFollowupRecord');
        if (saveBtnCreate) {
            saveBtnCreate.innerHTML = '<i class="fas fa-save me-1"></i>创建记录';
            saveBtnCreate.removeAttribute('data-record-id');
        }
    }

    /**
     * 加载随访记录模态框的选项数据
     */
    async function loadRecordModalOptions() {
        try {
            // 并行加载所有必要的数据
            await Promise.all([
                loadRelatedTasksOptions(),
                loadStaffMembersOptions()
            ]);
        } catch (error) {
            console.error('加载模态框选项失败:', error);
        }
    }

    /**
     * 加载关联任务选项
     */
    async function loadRelatedTasksOptions() {
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const customerId = parseInt(urlParams.get('customerId'));
            if (!customerId) return;

            const response = await fetch(`/followup-task/by-customer?customerId=${customerId}`);
            if (response.ok) {
                const tasks = await response.json();
                const select = document.getElementById('record-related-task');
                if (select) {
                    // 保存当前选中的值
                    const currentValue = select.value;
                    select.innerHTML = '<option value="">请选择关联的随访任务</option>';

                    tasks.forEach(task => {
                        const option = document.createElement('option');
                        option.value = task.id;
                        const startTime = task.startDateTime ?
                            new Date(task.startDateTime).toLocaleDateString('zh-CN') : '';
                        option.textContent = `${task.followup_type_name || '随访任务'} - ${startTime}`;
                        select.appendChild(option);
                    });

                    // 恢复之前选中的值
                    if (currentValue) {
                        select.value = currentValue;
                    }
                }
            }
        } catch (error) {
            console.error('加载关联任务失败:', error);
        }
    }

    /**
     * 加载执行人员选项
     */
    async function loadStaffMembersOptions() {
        try {
            // 优先尝试获取健管师列表
            const response = await fetch('/api/users/health-managers');
            if (response.ok) {
                const users = await response.json();
                const select = document.getElementById('record-staff');
                if (select) {
                    // 保存当前选中的值
                    const currentValue = select.value;
                    select.innerHTML = '<option value="">请选择执行人员</option>';

                    users.forEach(user => {
                        const option = document.createElement('option');
                        option.value = user.ID || user.id;
                        option.textContent = user.name || user.username || user.Name;
                        select.appendChild(option);
                    });

                    // 恢复之前选中的值
                    if (currentValue) {
                        select.value = currentValue;
                    }

                    console.log(`已加载 ${users.length} 个健管师到执行人员选项`);
                }
            } else {
                console.warn('获取健管师列表失败，请检查接口');
            }
        } catch (error) {
            console.error('加载执行人员失败:', error);
        }
    }

    /**
     * 加载任务信息并显示在模态框中
     */
    window.loadTaskInfo = async function () {
        const taskSelect = document.getElementById('record-related-task');
        const taskInfoSection = document.getElementById('task-info-section');

        if (!taskSelect || !taskInfoSection) return;

        const taskId = taskSelect.value;
        if (!taskId) {
            taskInfoSection.style.display = 'none';
            return;
        }

        try {
            // 获取任务详细信息
            const urlParams = new URLSearchParams(window.location.search);
            const customerId = parseInt(urlParams.get('customerId'));

            const response = await fetch(`/followup-task/by-customer?customerId=${customerId}`);
            if (response.ok) {
                const tasks = await response.json();
                const task = tasks.find(t => t.id == taskId);

                if (task) {
                    // 显示任务信息区域
                    if (taskInfoSection) {
                        taskInfoSection.style.display = 'block';

                        // 填充任务信息到模态框中的显示区域
                        const taskTypeDisplay = document.getElementById('task-type-display');
                        if (taskTypeDisplay) {
                            taskTypeDisplay.textContent = task.followup_type_name || task.dict_name || '-';
                        }

                        const taskStatusDisplay = document.getElementById('task-status-display');
                        if (taskStatusDisplay) {
                            taskStatusDisplay.textContent = getTaskStatusText(task.status);
                            taskStatusDisplay.className = 'badge ' + getTaskStatusClass(task.status);
                        }

                        // 优先级
                        const taskPriorityDisplay = document.getElementById('task-priority-display');
                        if (taskPriorityDisplay) {
                            // 将英文优先级转换为中文
                            const priorityMap = {
                                'high': '高',
                                'medium': '中',
                                'low': '低',
                                'urgent': '紧急',
                                'normal': '普通'
                            };
                            const priorityText = priorityMap[task.priority] || task.priority || '-';
                            taskPriorityDisplay.textContent = priorityText;
                            // 根据优先级设置不同颜色
                            let priorityClass = 'badge bg-info';
                            if (task.priority === 'high' || task.priority === '高' || task.priority === 'urgent') {
                                priorityClass = 'badge bg-danger';
                            } else if (task.priority === 'medium' || task.priority === '中' || task.priority === 'normal') {
                                priorityClass = 'badge bg-warning';
                            } else if (task.priority === 'low' || task.priority === '低') {
                                priorityClass = 'badge bg-success';
                            }
                            taskPriorityDisplay.className = priorityClass;
                        }

                        // 任务权重 (模板中已有"分"字，不需要重复添加)
                        const taskWeightDisplay = document.getElementById('task-weight-display');
                        if (taskWeightDisplay) {
                            const weightScore = task.weight_score || task.weightScore || task.weight;
                            taskWeightDisplay.textContent = weightScore || '-';
                        }

                        const taskStartTimeDisplay = document.getElementById('task-start-time-display');
                        if (taskStartTimeDisplay) {
                            taskStartTimeDisplay.textContent = task.startDateTime ?
                                new Date(task.startDateTime).toLocaleString('zh-CN') : '-';
                        }

                        const taskEndTimeDisplay = document.getElementById('task-end-time-display');
                        if (taskEndTimeDisplay) {
                            taskEndTimeDisplay.textContent = task.endDateTime ?
                                new Date(task.endDateTime).toLocaleString('zh-CN') : '-';
                        }

                        // 所属订单 - 先显示临时信息，然后异步加载详细信息
                        const taskOrderDisplay = document.getElementById('task-order-display');
                        if (taskOrderDisplay) {
                            if (task.order_id) {
                                // 先显示临时的订单ID
                                taskOrderDisplay.textContent = `订单 #${task.order_id}`;
                                // 异步加载详细订单信息
                                loadOrderInfoForRecord(task.order_id);
                            } else {
                                taskOrderDisplay.textContent = '-';
                            }
                        }

                        // 创建时间
                        const taskCreateTimeDisplay = document.getElementById('task-create-time-display');
                        if (taskCreateTimeDisplay) {
                            taskCreateTimeDisplay.textContent = task.create_time || task.createTime ?
                                new Date(task.create_time || task.createTime).toLocaleString('zh-CN') : '-';
                        }

                        // 更新时间
                        const taskUpdateTimeDisplay = document.getElementById('task-update-time-display');
                        if (taskUpdateTimeDisplay) {
                            taskUpdateTimeDisplay.textContent = task.update_time || task.updateTime ?
                                new Date(task.update_time || task.updateTime).toLocaleString('zh-CN') : '-';
                        }

                        const taskStaffDisplay = document.getElementById('task-staff-display');
                        if (taskStaffDisplay) {
                            taskStaffDisplay.textContent = task.staff_name || '-';
                        }

                        // 联系方式
                        const taskContactMethodDisplay = document.getElementById('task-contact-method-display');
                        if (taskContactMethodDisplay) {
                            // 将英文联系方式转换为中文
                            const contactMethodMap = {
                                'phone': '电话',
                                'wechat': '微信',
                                'sms': '短信',
                                'email': '邮件',
                                'video': '视频',
                                'face_to_face': '面对面'
                            };
                            const contactMethodValue = task.contact_method || task.contactMethod;
                            const contactMethodText = contactMethodMap[contactMethodValue] || contactMethodValue || '-';
                            taskContactMethodDisplay.textContent = contactMethodText;
                        }

                        const taskNotesDisplay = document.getElementById('task-notes-display');
                        if (taskNotesDisplay) {
                            // 清理HTML标签，只显示纯文本
                            const notesText = task.notes ? stripHtmlTags(task.notes) : '-';
                            taskNotesDisplay.textContent = notesText;
                        }
                    }

                    // 如果任务有执行人员，自动选中该执行人员
                    if (task.staff_id) {
                        const staffSelect = document.getElementById('record-staff');
                        if (staffSelect) {
                            staffSelect.value = task.staff_id;
                        }
                    }
                }
            }
        } catch (error) {
            console.error('加载任务信息失败:', error);
        }
    };

    /**
     * 查看随访记录详情函数
     * @param {string|number} recordId - 记录ID
     */
    window.viewFollowupRecord = async function (recordId) {
        console.log('查看随访记录详情，记录ID:', recordId);

        try {
            // 先从缓存的记录中查找
            let record = null;
            const urlParams = new URLSearchParams(window.location.search);
            const customerId = parseInt(urlParams.get('customerId'));

            if (customerId) {
                const response = await fetch(`/api/followup-record?customerId=${customerId}`);
                if (response.ok) {
                    const recordsData = await response.json();
                    const allRecords = recordsData.data || [];
                    record = allRecords.find(r => r.id == recordId);
                }
            }

            if (!record) {
                throw new Error('未找到记录详情');
            }

            // 使用现有的记录详情模态框
            // 已废弃：随访记录模态框改为使用一级页面 records-section 区域
            const modal = null; // document.getElementById('recordDetailModal');
            if (modal) {
                // 设置为编辑模式
                const modalTitle = modal.querySelector('.modal-title');
                if (modalTitle) {
                    modalTitle.innerHTML = '<i class="fas fa-edit me-2"></i>编辑随访记录';
                }

                // 先加载必要的选项数据
                await loadRecordModalOptions();

                // 等待选项加载完成后填充数据
                setTimeout(async () => {
                    // 填充表单数据
                    const idField = modal.querySelector('#record-id');
                    if (idField) {
                        idField.value = record.id || '';
                        console.log('设置记录ID:', record.id);
                    }

                    const taskField = modal.querySelector('#record-related-task');
                    if (taskField) {
                        taskField.value = record.taskId || '';
                        console.log('设置关联任务ID:', record.taskId);
                        // 如果有关联任务，加载任务信息
                        if (record.taskId && typeof loadTaskInfo === 'function') {
                            await loadTaskInfo();
                        }
                    }

                    const staffField = modal.querySelector('#record-staff');
                    if (staffField) {
                        staffField.value = record.staffId || '';
                        console.log('设置执行人员ID:', record.staffId);
                    }

                    // 设置联系方式 radio button
                    if (record.contactMethod) {
                        const methodRadio = modal.querySelector(`input[name="contact-method"][value="${record.contactMethod}"]`);
                        if (methodRadio) {
                            methodRadio.checked = true;
                            console.log('设置联系方式:', record.contactMethod);
                        }
                    }

                    // 设置联系结果 radio button
                    if (record.contactResult) {
                        const resultRadio = modal.querySelector(`input[name="contact-result"][value="${record.contactResult}"]`);
                        if (resultRadio) {
                            resultRadio.checked = true;
                            console.log('设置联系结果:', record.contactResult);
                        }
                    }

                    const durationField = modal.querySelector('#record-call-duration');
                    if (durationField) {
                        durationField.value = record.callDuration || '';
                        console.log('设置通话时长:', record.callDuration);
                    }

                    // 设置配合度 radio button
                    if (record.customerCooperation) {
                        const cooperationRadio = modal.querySelector(`input[name="customer-cooperation"][value="${record.customerCooperation}"]`);
                        if (cooperationRadio) {
                            cooperationRadio.checked = true;
                            console.log('设置配合度:', record.customerCooperation);
                        }
                    }

                    // 设置记录内容（使用TinyMCE或普通输入框）
                    if (window.setTinyMCEContent) {
                        window.setTinyMCEContent('record-content', record.content || '');
                    } else {
                        const contentField = modal.querySelector('#record-content');
                        if (contentField) {
                            contentField.value = record.content || '';
                        }
                    }
                    console.log('设置记录内容长度:', (record.content || '').length);
                }, 100);

                // 显示模态框
                const bsModal = new bootstrap.Modal(modal);
                bsModal.show();

                // 模态框显示后重新初始化TinyMCE并设置内容
                setTimeout(() => {
                    if (window.reinitTinyMCE) {
                        window.reinitTinyMCE();
                    }

                    // 再次设置记录内容（确保TinyMCE已初始化）
                    setTimeout(() => {
                        if (window.setTinyMCEContent) {
                            window.setTinyMCEContent('record-content', record.content || '');
                        }
                    }, 200);
                }, 300);

                // 设置为编辑模式（显示删除按钮和更新保存按钮）
                if (typeof setFollowupRecordModalEditMode === 'function') {
                    setFollowupRecordModalEditMode(record.id);
                } else {
                    // 备用方案：直接设置保存按钮
                    let saveBtnEdit = modal.querySelector('#saveFollowupRecord');
                    if (saveBtnEdit) {
                        saveBtnEdit.innerHTML = '<i class="fas fa-edit me-1"></i>更新记录';
                        saveBtnEdit.setAttribute('data-record-id', record.id);
                    }
                }
            } else {
                console.error('找不到随访记录模态框');
                showMessage('模态框未找到，请检查页面配置', 'error');
            }

        } catch (error) {
            console.error('查看随访记录详情失败:', error);
            showMessage('查看记录详情失败: ' + error.message, 'error');
        }
    };

    /**
     * 更新随访记录函数
     * @param {string|number} recordId - 记录ID
     */
    window.updateFollowupRecord = async function (recordId) {
        console.log('更新随访记录，记录ID:', recordId);

        try {
            // 已废弃：随访记录模态框改为使用一级页面 records-section 区域
            const modal = null; // document.getElementById('recordDetailModal');
            if (!modal) {
                throw new Error('模态框未找到');
            }

            // 获取表单数据
            const formData = {
                id: recordId,
                task_id: modal.querySelector('#record-related-task')?.value || null,
                staff_id: modal.querySelector('#record-staff')?.value || null,
                contact_method: modal.querySelector('#record-contact-method')?.value || '',
                contact_result: modal.querySelector('#record-contact-result')?.value || '',
                call_duration: parseInt(modal.querySelector('#record-call-duration')?.value) || 0,
                customer_cooperation: modal.querySelector('#record-customer-cooperation')?.value || '',
                content: getEditRecordContent()
            };

            // 发送更新请求
            const response = await fetch(`/api/followup-record/${recordId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                throw new Error('更新记录失败');
            }

            // 关闭模态框
            const bsModal = bootstrap.Modal.getInstance(modal);
            if (bsModal) {
                bsModal.hide();
            }

            // 显示成功消息
            showMessage('随访记录更新成功', 'success');

            // 重置保存按钮
            const saveBtn = modal.querySelector('#saveFollowupRecord');
            if (saveBtn) {
                saveBtn.textContent = '保存记录';
                saveBtn.removeAttribute('data-record-id');
                saveBtn.onclick = function () {
                    submitFollowupRecord();
                };
            }

            // 重置模态框标题
            const modalTitle = modal.querySelector('.modal-title');
            if (modalTitle) {
                modalTitle.innerHTML = '<i class="fas fa-plus me-2"></i>创建随访记录';
            }

            // 刷新列表
            if (typeof loadFollowupTasks === 'function') {
                loadFollowupTasks();
            }

        } catch (error) {
            console.error('更新随访记录失败:', error);
            showMessage('更新记录失败: ' + error.message, 'error');
        }
    };

    // ===========================================
    // 确认对话框函数
    // ===========================================

    /**
     * 显示Bootstrap确认对话框
     * @param {string} message - 确认消息
     * @param {string} title - 对话框标题
     * @param {Function} onConfirm - 确认回调函数
     * @param {Function} onCancel - 取消回调函数（可选）
     */
    window.showBootstrapConfirm = function (message, title = '确认操作', onConfirm = null, onCancel = null) {
        const modal = document.getElementById('confirmModal');
        const titleElement = document.getElementById('confirmModalLabel');
        const messageElement = document.getElementById('confirmModalMessage');
        const confirmButton = document.getElementById('confirmModalConfirm');

        if (!modal || !titleElement || !messageElement || !confirmButton) {
            console.error('确认对话框元素未找到，使用原生confirm');
            return confirm(message);
        }

        // 设置标题和消息
        titleElement.innerHTML = `<i class="fas fa-question-circle text-warning me-2"></i>${title}`;
        messageElement.textContent = message;

        // 移除之前的事件监听器
        const newConfirmButton = confirmButton.cloneNode(true);
        confirmButton.parentNode.replaceChild(newConfirmButton, confirmButton);

        // 添加确认按钮事件
        newConfirmButton.addEventListener('click', function () {
            // 先执行回调
            if (onConfirm) {
                onConfirm();
            }

            // 然后关闭模态框
            try {
                const bootstrapModal = bootstrap.Modal.getInstance(modal);
                if (bootstrapModal) {
                    bootstrapModal.hide();
                } else {
                    // 如果Bootstrap实例不存在，手动关闭
                    modal.style.display = 'none';
                    modal.classList.remove('show');
                    modal.setAttribute('aria-hidden', 'true');

                    // 移除背景遮罩
                    const backdrops = document.querySelectorAll('.modal-backdrop');
                    backdrops.forEach(backdrop => backdrop.remove());

                    // 恢复body滚动
                    document.body.classList.remove('modal-open');
                    document.body.style.paddingRight = '';
                }
            } catch (error) {
                console.error('关闭确认模态框失败:', error);
                // 强制关闭
                modal.style.display = 'none';
                modal.classList.remove('show');
                document.body.classList.remove('modal-open');
            }
        });

        // 添加取消按钮事件（如果有回调）
        if (onCancel) {
            modal.addEventListener('hidden.bs.modal', function cancelHandler() {
                // 移除这个事件监听器，避免重复触发
                modal.removeEventListener('hidden.bs.modal', cancelHandler);
                onCancel();
            }, { once: true });
        }

        // 显示模态框
        const bootstrapModal = new bootstrap.Modal(modal);
        bootstrapModal.show();
    };

    /**
     * 显示Bootstrap警告对话框
     * @param {string} message - 警告消息
     * @param {string} title - 对话框标题
     */
    window.showBootstrapAlert = function (message, title = '提示') {
        const modal = document.getElementById('confirmModal');
        const titleElement = document.getElementById('confirmModalLabel');
        const messageElement = document.getElementById('confirmModalMessage');
        const confirmButton = document.getElementById('confirmModalConfirm');
        const footer = modal.querySelector('.modal-footer');

        if (!modal || !titleElement || !messageElement || !confirmButton) {
            console.error('确认对话框元素未找到，使用原生alert');
            alert(message);
            return;
        }

        // 设置标题和消息
        titleElement.innerHTML = `<i class="fas fa-info-circle text-info me-2"></i>${title}`;
        messageElement.textContent = message;

        // 隐藏取消按钮，只显示确认按钮
        const cancelButton = footer.querySelector('.btn-outline-secondary');
        if (cancelButton) {
            cancelButton.style.display = 'none';
        }

        // 修改确认按钮文字
        confirmButton.innerHTML = '<i class="fas fa-check me-1"></i>确定';

        // 移除之前的事件监听器
        const newConfirmButton = confirmButton.cloneNode(true);
        confirmButton.parentNode.replaceChild(newConfirmButton, confirmButton);

        // 添加确认按钮事件
        newConfirmButton.addEventListener('click', function () {
            try {
                const bootstrapModal = bootstrap.Modal.getInstance(modal);
                if (bootstrapModal) {
                    bootstrapModal.hide();
                } else {
                    // 手动关闭
                    modal.style.display = 'none';
                    modal.classList.remove('show');
                    modal.setAttribute('aria-hidden', 'true');

                    // 移除背景遮罩
                    const backdrops = document.querySelectorAll('.modal-backdrop');
                    backdrops.forEach(backdrop => backdrop.remove());

                    // 恢复body滚动
                    document.body.classList.remove('modal-open');
                    document.body.style.paddingRight = '';
                }
            } catch (error) {
                console.error('关闭警告模态框失败:', error);
                modal.style.display = 'none';
                modal.classList.remove('show');
                document.body.classList.remove('modal-open');
            }
        });

        // 恢复取消按钮显示（当模态框隐藏时）
        modal.addEventListener('hidden.bs.modal', function restoreHandler() {
            if (cancelButton) {
                cancelButton.style.display = '';
            }
            newConfirmButton.innerHTML = '<i class="fas fa-check me-1"></i>确认';
            // 移除这个事件监听器
            modal.removeEventListener('hidden.bs.modal', restoreHandler);
        }, { once: true });

        // 显示模态框
        const bootstrapModal = new bootstrap.Modal(modal);
        bootstrapModal.show();
    };

    // ===========================================
    // 任务执行相关函数
    // ===========================================

    /**
     * 执行任务函数
     * @param {string|number} taskId - 任务ID
     */
    window.executeTask = function (taskId) {
        console.log('执行任务:', taskId);
        showTaskGuideModal(taskId);
    };

    /**
     * 直接执行电话随访
     * @param {string|number} taskId - 任务ID
     */
    window.executePhoneCall = async function (taskId) {
        console.log('直接拨打电话:', taskId);

        // ========== SessionId 关联功能：拨打电话前检查待提交记录 ==========
        const pendingCallStr = localStorage.getItem('pendingFollowupCall');

        if (pendingCallStr) {
            try {
                const pendingCall = JSON.parse(pendingCallStr);
                const currentCustomerId = getCustomerIdFromUrl();

                console.log('📋 检测到待提交的通话记录:', pendingCall);
                console.log('📋 当前客户ID:', currentCustomerId);

                if (pendingCall.customerId !== currentCustomerId) {
                    console.warn('⚠️ 客户ID不匹配，需要用户确认后才能拨打新电话');

                    const userChoice = await new Promise((resolve) => {
                        showPendingCallConfirm(pendingCall, resolve);
                    });

                    console.log('👤 用户选择:', userChoice);

                    if (userChoice === 'cancel') {
                        console.log('❌ 用户取消拨打电话操作');
                        return;
                    } else if (userChoice === 'discard') {
                        console.log('🗑️ 用户选择不保存上一个随访，继续拨打电话');
                        localStorage.removeItem('pendingFollowupCall');
                    } else if (userChoice === 'goToSubmit') {
                        console.log('🔀 用户选择去提交上一个客户的随访');

                        const baseUrl = window.location.origin + window.location.pathname;
                        const targetUrl = `${baseUrl}?customerId=${pendingCall.customerId}`;

                        window.open(targetUrl, '_blank');

                        return;
                    }
                }
            } catch (error) {
                console.error('❌ 解析待提交通话记录失败:', error);
                localStorage.removeItem('pendingFollowupCall');
            }
        }
        // ========== SessionId 关联功能结束 ==========

        // 查找任务数据
        const task = window.currentTaskData ?
            window.currentTaskData.find(t => t.id == taskId) : null;

        if (!task) {
            console.error('找不到任务数据');
            showMessage('找不到任务数据', 'error');
            return;
        }

        // 直接执行电话随访
        executePhoneFollowup(task);
    };

    /**
     * 显示任务执行模态框（随访方式选择）
     * @param {string|number} taskId - 任务ID
     */
    function showTaskGuideModal(taskId) {
        // 查找任务数据
        const task = window.currentTaskData ?
            window.currentTaskData.find(t => t.id == taskId) : null;

        if (!task) {
            console.error('找不到任务数据');
            showBootstrapAlert('任务不存在', '错误');
            return;
        }

        // 创建随访方式选择模态框
        const modalHtml = `
            <div class="modal fade" id="followupMethodModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="fas fa-play-circle me-2"></i>
                                执行随访任务
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="task-info-summary mb-3">
                                <h6><i class="fas fa-tasks me-2"></i>${task.followup_type_name || '随访任务'}</h6>
                                <p class="text-muted mb-2">${task.notes || '请联系客户进行随访'}</p>
                                <div class="task-info-details">
                                    <div class="row">
                                        <div class="col-md-6">
                                            <small class="text-muted d-block">
                                                开始时间：${task.startDateTime ? new Date(task.startDateTime).toLocaleString('zh-CN') : '未设置'}
                                            </small>
                                        </div>
                                        <div class="col-md-6">
                                            <small class="text-muted d-block">
                                                结束时间：${task.endDateTime ? new Date(task.endDateTime).toLocaleString('zh-CN') : '未设置'}
                                            </small>
                                        </div>
                                    </div>
                                    <small class="text-muted d-block mt-1">
                                        负责人：${task.staff_name || '未分配'}
                                    </small>
                                </div>
                            </div>
                            
                            <div class="method-selection">
                                <h6 class="mb-3">请选择随访方式：</h6>
                                <div class="method-options">
                                    <div class="method-option" onclick="executeTaskWithMethod(${task.id}, 'phone')">
                                        <div class="method-icon bg-primary">
                                            <i class="fas fa-phone"></i>
                                        </div>
                                        <div class="method-content">
                                            <div class="method-title">电话随访</div>
                                            <div class="method-description">通过电话联系客户进行随访</div>
                                        </div>
                                        <div class="method-arrow">
                                            <i class="fas fa-chevron-right"></i>
                                        </div>
                                    </div>
                                    <div class="method-option" onclick="executeTaskWithMethod(${task.id}, 'enterprise-wechat')">
                                        <div class="method-icon bg-success">
                                            <i class="fab fa-weixin"></i>
                                        </div>
                                        <div class="method-content">
                                            <div class="method-title">企业微信随访</div>
                                            <div class="method-description">通过企业微信联系客户</div>
                                        </div>
                                        <div class="method-arrow">
                                            <i class="fas fa-chevron-right"></i>
                                        </div>
                                    </div>
                                    <div class="method-option" onclick="executeTaskWithMethod(${task.id}, 'sms')">
                                        <div class="method-icon bg-warning">
                                            <i class="fas fa-sms"></i>
                                        </div>
                                        <div class="method-content">
                                            <div class="method-title">短信随访</div>
                                            <div class="method-description">发送短信进行随访提醒</div>
                                        </div>
                                        <div class="method-arrow">
                                            <i class="fas fa-chevron-right"></i>
                                        </div>
                                    </div>
                                    <div class="method-option" onclick="executeTaskWithMethod(${task.id}, 'video')">
                                        <div class="method-icon bg-info">
                                            <i class="fas fa-video"></i>
                                        </div>
                                        <div class="method-content">
                                            <div class="method-title">视频随访</div>
                                            <div class="method-description">通过视频通话进行随访</div>
                                        </div>
                                        <div class="method-arrow">
                                            <i class="fas fa-chevron-right"></i>
                                        </div>
                                    </div>
                                    <div class="method-option" onclick="executeTaskWithMethod(${task.id}, 'other')">
                                        <div class="method-icon bg-secondary">
                                            <i class="fas fa-ellipsis-h"></i>
                                        </div>
                                        <div class="method-content">
                                            <div class="method-title">其他</div>
                                            <div class="method-description">其他随访方式</div>
                                        </div>
                                        <div class="method-arrow">
                                            <i class="fas fa-chevron-right"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 移除已存在的模态框
        const existingModal = document.getElementById('followupMethodModal');
        if (existingModal) {
            existingModal.remove();
        }

        // 添加新的模态框到页面
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('followupMethodModal'));
        modal.show();
    }

    /**
     * 使用指定方式执行任务
     * @param {string|number} taskId - 任务ID
     * @param {string} method - 执行方式
     */
    window.executeTaskWithMethod = function (taskId, method) {
        const task = window.currentTaskData ?
            window.currentTaskData.find(t => t.id == taskId) : null;

        if (!task) {
            console.error('找不到任务数据');
            return;
        }

        // 关闭选择模态框
        const modal = bootstrap.Modal.getInstance(document.getElementById('followupMethodModal'));
        if (modal) {
            modal.hide();
        }

        // 根据选择的方式执行任务
        switch (method) {
            case 'phone':
                // 执行电话随访 - 调用TCCC拨号
                executePhoneFollowup(task);
                break;
            case 'enterprise-wechat':
                // 执行企业微信任务
                executeFollowupWithMethod(task, 'enterprise-wechat');
                break;
            case 'sms':
                // 执行短信任务
                executeFollowupWithMethod(task, 'sms');
                break;
            case 'video':
                // 执行视频任务
                executeFollowupWithMethod(task, 'video');
                break;
            case 'other':
                // 执行其他方式任务
                executeFollowupWithMethod(task, 'other');
                break;
        }
    };

    /**
     * 执行电话随访 - 调用TCCC拨号
     * @param {Object} task - 任务对象
     */
    async function executePhoneFollowup(task) {
        try {
            console.log('开始执行电话随访:', task);

            // 获取客户ID
            const urlParams = new URLSearchParams(window.location.search);
            const customerId = parseInt(urlParams.get('customerId'));

            if (!customerId) {
                showMessage('无法获取客户ID', 'error');
                return;
            }

            // 获取客户所有手机号码
            const phonesResponse = await fetch(`/api/customer-phone/customer/${customerId}`);
            if (!phonesResponse.ok) {
                throw new Error('获取客户手机号码失败');
            }

            const phonesResult = await phonesResponse.json();
            const customerPhones = phonesResult.data || [];

            if (!customerPhones || customerPhones.length === 0) {
                showMessage('未找到客户手机号码，无法发起呼叫', 'warning');
                return;
            }

            // 如果客户有多个手机号码，让用户选择拨打哪个
            let phoneNumber = null;
            let phoneLabel = '';

            if (customerPhones.length === 1) {
                // 只有一个号码，直接使用
                phoneNumber = customerPhones[0].phone;
                phoneLabel = customerPhones[0].label || '本人';
            } else {
                // 多个号码，弹出选择对话框
                // 获取上次选择的号码（从 localStorage）
                const lastSelectedPhone = localStorage.getItem(`lastSelectedPhone_${customerId}`);

                const phoneOptions = customerPhones.map(p => {
                    const isPrimary = p.isPrimary === 1;
                    const label = p.label || '本人';
                    return {
                        value: p.phone,
                        text: `${p.phone} (${label})${isPrimary ? ' [主要]' : ''}`,
                        isLast: p.phone === lastSelectedPhone
                    };
                });

                // 如果有上次选择的号码，将其排在第一位
                if (lastSelectedPhone) {
                    phoneOptions.sort((a, b) => {
                        if (a.isLast) return -1;
                        if (b.isLast) return 1;
                        return 0;
                    });
                }

                const optionsHtml = phoneOptions.map(opt =>
                    `<option value="${opt.value}" ${opt.isLast ? 'selected' : ''}>${opt.text}${opt.isLast ? ' [上次选择]' : ''}</option>`
                ).join('');

                // 使用 Promise 创建选择对话框
                const selectedPhone = await new Promise((resolve) => {
                    // 创建模态框 HTML
                    const modalHtml = `
                        <div class="modal fade" id="phoneSelectModal" tabindex="-1" aria-hidden="true">
                            <div class="modal-dialog modal-dialog-centered">
                                <div class="modal-content">
                                    <div class="modal-header border-0 pb-2">
                                        <h6 class="modal-title fw-bold text-dark">
                                            <i class="fas fa-phone me-2"></i>选择拨打号码
                                        </h6>
                                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="关闭"></button>
                                    </div>
                                    <div class="modal-body pt-2">
                                        <select id="phone-select-dropdown" class="form-select form-select-lg">
                                            ${optionsHtml}
                                        </select>
                                    </div>
                                    <div class="modal-footer border-0 pt-2">
                                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                            <i class="fas fa-times me-1"></i>取消
                                        </button>
                                        <button type="button" class="btn btn-primary" id="confirm-call-btn">
                                            <i class="fas fa-phone me-1"></i>拨打
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;

                    // 添加到页面
                    document.body.insertAdjacentHTML('beforeend', modalHtml);

                    const modalElement = document.getElementById('phoneSelectModal');
                    const modal = new bootstrap.Modal(modalElement);

                    // 确认按钮点击事件
                    document.getElementById('confirm-call-btn').addEventListener('click', () => {
                        const select = document.getElementById('phone-select-dropdown');
                        resolve(select.value);
                        modal.hide();
                    });

                    // 模态框关闭后清理
                    modalElement.addEventListener('hidden.bs.modal', () => {
                        modalElement.remove();
                        if (!document.getElementById('phone-select-dropdown')) {
                            resolve(null);
                        }
                    });

                    modal.show();
                });

                if (!selectedPhone) {
                    return; // 用户取消
                }

                phoneNumber = selectedPhone;
                const selectedPhoneObj = customerPhones.find(p => p.phone === selectedPhone);
                phoneLabel = selectedPhoneObj ? (selectedPhoneObj.label || '本人') : '';

                // 保存用户选择的号码到 localStorage
                localStorage.setItem(`lastSelectedPhone_${customerId}`, selectedPhone);
            }

            console.log(`选择的电话号码: ${phoneNumber} (${phoneLabel})`);

            // 设置当前执行的任务（用于通话结束后的回调）
            window.currentExecutingTask = {
                ...task,
                executionMethod: 'phone',
                sessionId: null, // 后续TCCC返回时填充
                startTime: new Date().toISOString()
            };

            // 使用统一的TCCC初始化函数
            showMessage('正在初始化呼叫中心系统...', 'info');
            const initSuccess = await initializeTCCC();

            // 等待TCCC完全初始化并检查状态
            if (!initSuccess || !window.tcccIntegration || !window.tcccIntegration.isInitialized) {
                showMessage('呼叫系统初始化失败，无法发起外呼', 'error');
                return;
            }

            // 等待一段时间让座席状态更新
            showMessage('正在检查座席状态...', 'info');
            await new Promise(resolve => setTimeout(resolve, 2000));

            // 检查是否可以发起呼叫
            if (!window.tcccIntegration.canMakeCall()) {
                const status = window.tcccIntegration.getStatusText();
                const currentStatus = window.tcccIntegration.getCurrentStatus();
                console.log('当前座席状态:', currentStatus, '状态文本:', status);

                // 如果状态是 offline，尝试等待更长时间
                if (currentStatus === 'offline') {
                    showMessage('座席正在上线中，请稍候...', 'info');
                    await new Promise(resolve => setTimeout(resolve, 3000));

                    // 再次检查状态
                    if (!window.tcccIntegration.canMakeCall()) {
                        const newStatus = window.tcccIntegration.getStatusText();
                        showMessage(`座席状态异常，无法外呼: ${newStatus}。请检查TCCC配置或联系管理员`, 'error');
                        return;
                    }
                } else {
                    showMessage(`当前状态不允许外呼: ${status}`, 'warning');
                    return;
                }
            }

            showMessage(`正在呼叫 ${phoneNumber} (${phoneLabel})...`, 'info');

            // 发起呼叫
            await window.tcccIntegration.makeOutboundCall(phoneNumber);

            // 成功发起呼叫后关闭执行任务模态框
            try {
                const executeModal = document.getElementById('followupMethodModal');
                if (executeModal) {
                    const modal = bootstrap.Modal.getInstance(executeModal);
                    if (modal) {
                        modal.hide();
                        console.log('✅ 执行任务模态框已关闭');
                    } else {
                        console.log('⚠️ 未找到Bootstrap Modal实例，使用强制关闭');
                    }

                    // 确保模态框完全关闭 - 无论是否有Bootstrap实例都执行
                    setTimeout(() => {
                        // 隐藏模态框主体
                        executeModal.style.display = 'none';
                        executeModal.classList.remove('show');
                        executeModal.setAttribute('aria-hidden', 'true');
                        executeModal.removeAttribute('aria-modal');
                        executeModal.removeAttribute('role');

                        // 移除body的模态框相关类
                        document.body.classList.remove('modal-open');
                        document.body.style.overflow = '';
                        document.body.style.paddingRight = '';

                        // 移除所有背景遮罩
                        const backdrops = document.querySelectorAll('.modal-backdrop');
                        backdrops.forEach(backdrop => backdrop.remove());

                        console.log('✅ 执行任务模态框已完全关闭');
                    }, 100);
                }
            } catch (error) {
                console.error('关闭模态框失败:', error);
            }

            // 显示连接提示，保存消息元素引用用于后续隐藏
            window.currentConnectingMessage = showMessage(`正在连接 ${phoneNumber} (${phoneLabel})...`, 'success', 0); // 不自动隐藏
            console.log('📝 连接提示已显示，消息元素:', window.currentConnectingMessage);

            // 5秒后强制隐藏连接提示（作为备用方案）
            setTimeout(() => {
                if (window.currentConnectingMessage) {
                    console.log('⏰ 5秒后强制隐藏连接提示');
                    hideConnectingMessage();
                }
            }, 5000);

        } catch (error) {
            console.error('执行电话随访失败:', error);

            // 隐藏"正在连接客户"的提示
            hideConnectingMessage();

            showMessage(`呼叫失败: ${error.message}`, 'error');
        }
    }

    /**
     * 隐藏"正在连接客户"的消息提示
     */
    function hideConnectingMessage() {
        console.log('🔍 hideConnectingMessage 被调用，当前状态:');
        console.log('   currentConnectingMessage:', window.currentConnectingMessage);
        console.log('   parentNode:', window.currentConnectingMessage ? window.currentConnectingMessage.parentNode : 'N/A');

        if (window.currentConnectingMessage && window.currentConnectingMessage.parentNode) {
            console.log('🔄 开始隐藏连接提示');

            // 添加淡出动画
            window.currentConnectingMessage.style.transition = 'opacity 0.3s ease-out';
            window.currentConnectingMessage.style.opacity = '0';

            // 延迟移除元素
            setTimeout(() => {
                if (window.currentConnectingMessage && window.currentConnectingMessage.parentNode) {
                    window.currentConnectingMessage.parentNode.removeChild(window.currentConnectingMessage);
                    console.log('✅ 连接提示已移除');
                }
                window.currentConnectingMessage = null;
            }, 300);
        } else if (window.currentConnectingMessage === null) {
            console.log('ℹ️ 连接提示已经被移除');
        } else if (window.currentConnectingMessage && !window.currentConnectingMessage.parentNode) {
            console.log('⚠️ 连接提示元素存在但没有父节点');
            window.currentConnectingMessage = null;
        } else {
            console.log('❌ 没有找到连接提示消息');
        }
    }

    /**
     * 全局测试函数 - 可以在控制台手动调用
     */
    window.testHideConnectingMessage = function () {
        console.log('🧪 手动测试隐藏连接提示');
        hideConnectingMessage();
    };

    /**
     * 全局函数 - 检查连接提示状态
     */
    window.checkConnectingMessage = function () {
        console.log('🔍 检查连接提示状态:');
        console.log('   currentConnectingMessage:', window.currentConnectingMessage);
        if (window.currentConnectingMessage) {
            console.log('   元素类型:', window.currentConnectingMessage.tagName);
            console.log('   元素类名:', window.currentConnectingMessage.className);
            console.log('   元素文本:', window.currentConnectingMessage.textContent);
            console.log('   父节点存在:', !!window.currentConnectingMessage.parentNode);
        }
    };

    /**
     * 通用随访方式执行函数
     * @param {Object} task - 任务对象
     * @param {string} method - 执行方式
     */
    function executeFollowupWithMethod(task, method) {
        console.log(`🎯 执行${getMethodDisplayName(method)}随访`, task);

        // 关闭执行任务模态框
        try {
            const executeModal = document.getElementById('followupMethodModal');
            if (executeModal) {
                const modal = bootstrap.Modal.getInstance(executeModal);
                if (modal) {
                    modal.hide();
                }

                // 确保模态框完全关闭
                setTimeout(() => {
                    executeModal.style.display = 'none';
                    executeModal.classList.remove('show');
                    document.body.classList.remove('modal-open');
                    const backdrops = document.querySelectorAll('.modal-backdrop');
                    backdrops.forEach(backdrop => backdrop.remove());
                    console.log(`✅ 执行任务模态框已关闭`);
                }, 100);
            }
        } catch (error) {
            console.error('关闭模态框失败:', error);
        }

        // 延迟打开新建随访记录模态框，并预设联系方式
        setTimeout(() => {
            openFollowupRecordModalWithMethod(task.id, method);
        }, 200);

        showMessage(`开始执行${getMethodDisplayName(method)}随访：${task.followup_type_name}`, 'info');
    }

    /**
     * 获取联系方式显示名称
     * @param {string} method - 联系方式
     * @returns {string} 显示名称
     */
    function getMethodDisplayName(method) {
        const methodNames = {
            'enterprise-wechat': '企业微信',
            'sms': '短信',
            'video': '视频',
            'other': '其他'
        };
        return methodNames[method] || method;
    }

    /**
     * 打开随访记录模态框并预设联系方式
     * @param {string|number} taskId - 任务ID
     * @param {string} method - 联系方式
     */
    function openFollowupRecordModalWithMethod(taskId, method) {
        console.log(`📝 打开随访记录模态框，预设联系方式: ${method}`);

        // 映射执行任务中的联系方式到记录模态框中的值
        const methodMapping = {
            'enterprise-wechat': 'wechat',  // 企业微信 -> 微信
            'sms': 'sms',                   // 短信 -> 短信
            'video': 'other',               // 视频 -> 其他（因为记录模态框中没有视频选项）
            'other': 'other'                // 其他 -> 其他
        };

        // 保存预设的联系方式（映射后的值）
        window.presetContactMethod = methodMapping[method] || 'other';
        console.log(`🔄 方法映射: ${method} -> ${window.presetContactMethod}`);

        // 调用原有的添加随访记录函数
        if (typeof addFollowupRecord === 'function') {
            addFollowupRecord(taskId);
        } else {
            console.error('addFollowupRecord 函数未找到');
            showMessage('无法打开随访记录模态框', 'error');
        }
    }

    // ===========================================
    // 联系摘要相关函数
    // ===========================================

    /**
     * 加载客户联系摘要信息
     * @param {string|number} customerId - 客户ID
     */
    window.loadCustomerContactSummary = async function (customerId) {
        console.log('加载客户联系摘要信息，客户ID:', customerId);

        try {
            const response = await fetch(`/api/followup-record/contact-summary/${customerId}`);

            if (!response.ok) {
                throw new Error(`获取联系摘要失败: ${response.status}`);
            }

            const result = await response.json();
            console.log('联系摘要信息:', result);

            if (result.code === 200 && result.data) {
                const { lastContactTime, averageCooperation, totalRecords } = result.data;

                // 更新上次联系时间
                const lastContactInfoElement = document.getElementById('last-contact-info');
                if (lastContactInfoElement) {
                    if (lastContactTime) {
                        const formattedTime = new Date(lastContactTime).toLocaleString('zh-CN', {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit'
                        });
                        lastContactInfoElement.innerHTML = `<i class="fas fa-clock me-1"></i>上次联系：${formattedTime}`;
                    } else {
                        lastContactInfoElement.innerHTML = `<i class="fas fa-clock me-1"></i>上次联系：暂无记录`;
                    }
                }

                // 更新配合度分值和星级
                const cooperationValueElement = document.getElementById('cooperation-score-value');
                const cooperationStarsElement = document.getElementById('cooperation-score-stars');

                if (cooperationValueElement) {
                    if (averageCooperation > 0) {
                        cooperationValueElement.textContent = averageCooperation.toFixed(1);
                    } else {
                        cooperationValueElement.textContent = '--';
                    }
                }

                if (cooperationStarsElement) {
                    // 生成星级显示
                    let starsHTML = '';
                    const maxStars = 5;
                    const fullStars = Math.floor(averageCooperation);
                    const hasHalfStar = (averageCooperation - fullStars) >= 0.5;

                    for (let i = 1; i <= maxStars; i++) {
                        if (i <= fullStars) {
                            starsHTML += '<i class="fas fa-star text-warning"></i>';
                        } else if (i === fullStars + 1 && hasHalfStar) {
                            starsHTML += '<i class="fas fa-star-half-alt text-warning"></i>';
                        } else {
                            starsHTML += '<i class="far fa-star text-muted"></i>';
                        }
                    }

                    cooperationStarsElement.innerHTML = starsHTML;
                }

                console.log('联系摘要信息更新完成');
            } else {
                console.error('联系摘要数据格式错误:', result);
            }

        } catch (error) {
            console.error('加载客户联系摘要信息失败:', error);

            // 在出错时显示默认信息
            const lastContactInfoElement = document.getElementById('last-contact-info');
            if (lastContactInfoElement) {
                lastContactInfoElement.innerHTML = `<i class="fas fa-clock me-1"></i>上次联系：暂无记录`;
            }

            const cooperationValueElement = document.getElementById('cooperation-score-value');
            if (cooperationValueElement) {
                cooperationValueElement.textContent = '--';
            }
        }
    };

    // ===========================================
    // 录音播放相关功能
    // ===========================================

    // 全局变量
    let currentRecording = null;
    let currentTranscriptionText = '';
    let isPlayRecordingLoading = false; // 防抖标志
    let currentAudioSources = {
        sources: [],
        index: 0
    };

    /**
     * 播放录音函数 - 使用真实API数据（带防抖处理）
     * @param {string|number} recordId - 记录ID
     */
    window.playRecording = async function (recordId) {
        console.log('🎵🎵🎵 playRecording 函数被调用！recordId:', recordId);

        // 防抖处理：如果正在加载，直接返回
        if (isPlayRecordingLoading) {
            console.log('⚠️ 播放录音请求被防抖拦截，recordId:', recordId);
            return;
        }

        console.log('📞 开始播放录音，记录ID:', recordId);

        // 设置加载状态
        isPlayRecordingLoading = true;

        try {
            // 加载录音信息
            const recordingData = await loadRecordingInfo(recordId);

            if (!recordingData) {
                console.warn('⚠️ 未获取到录音数据，recordId:', recordId);
                if (typeof showMessage === 'function') {
                    showMessage('未获取到录音', 'error');
                }
                return;
            }

            // 使用API返回的真实数据
            currentRecording = recordingData;

            // 显示录音信息
            renderRecordingInfo(currentRecording);

            // 显示模态框
            const modalElement = document.getElementById('recordingPlayerModal');
            const modal = new bootstrap.Modal(modalElement);

            // 监听模态框显示事件，确保DOM完全渲染后再设置播放器
            modalElement.addEventListener('shown.bs.modal', function () {
                console.log('🎵 模态框已完全显示，开始设置音频播放器');
                setupAudioPlayer(currentRecording);
            }, { once: true }); // 只执行一次

            // 监听模态框开始隐藏事件，立即停止音频播放
            modalElement.addEventListener('hide.bs.modal', function () {
                console.log('🎵 录音播放模态框开始隐藏，立即停止音频播放');

                // 立即停止音频播放
                const audioPlayer = document.getElementById('recording-audio');
                if (audioPlayer) {
                    audioPlayer.pause();
                    audioPlayer.currentTime = 0; // 重置播放进度
                    console.log('🔇 音频播放已停止');
                }

                // 重置播放按钮状态
                const playBtn = document.getElementById('play-pause-btn');
                if (playBtn) {
                    playBtn.innerHTML = '<i class="fas fa-play"></i>';
                }
            }, { once: true }); // 只执行一次

            // 监听模态框隐藏完成事件，重置防抖状态
            modalElement.addEventListener('hidden.bs.modal', function () {
                console.log('🎵 录音播放模态框已完全隐藏，重置防抖状态');

                // 重置防抖状态
                isPlayRecordingLoading = false;
            }, { once: true }); // 只执行一次

            modal.show();

        } catch (error) {
            console.error('播放录音失败:', error);
            showMessage('播放录音失败: ' + error.message, 'error');
            // 出错时也要重置防抖状态
            isPlayRecordingLoading = false;
        }
    };

    /**
     * 处理“查看录音”按钮点击
     * @param {number} recordId - 随访记录ID
     * @param {boolean} hasRecording - 是否有录音
     */
    window.handleRecordingButtonClick = function (recordId, hasRecording) {
        if (!hasRecording) {
            if (typeof showMessage === 'function') {
                showMessage('未获取到录音', 'error');
            } else if (window.alert) {
                alert('未获取到录音');
            }
            return;
        }
        playRecording(recordId);
    };



    /**
     * 渲染录音信息
     * @param {Object} recording - 录音数据
     * @param {Object} record - 通话记录数据
     */
    function renderRecordingInfo(recording, record) {
        const recordingBasicInfo = document.getElementById('recording-basic-info');
        if (!recordingBasicInfo) return;

        const formatDuration = (seconds) => {
            if (!seconds || seconds <= 0) return '0秒';

            const mins = Math.floor(seconds / 60);
            const secs = Math.floor(seconds % 60);

            if (mins >= 1) {
                if (secs > 0) {
                    return `${mins}分${secs}秒`;
                } else {
                    return `${mins}分钟`;
                }
            } else {
                return `${secs}秒`;
            }
        };

        const formatDateTime = (dateTime) => {
            if (!dateTime) return '未知时间';
            return new Date(dateTime).toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        };

        const safeRecording = {
            duration: recording.duration || 0,
            callTime: recording.callTime || new Date().toISOString(),
            customerName: recording.customerName || '未知',
            caller: recording.caller || '未知',
            callee: recording.callee || '未知',
            ...recording
        };

        recordingBasicInfo.innerHTML = `
            <div class="recording-meta">
                <div class="meta-item">
                    <div class="meta-label"><i class="fas fa-user me-1"></i>通话对象</div>
                    <div class="meta-value">${safeRecording.customerName}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label"><i class="fas fa-clock me-1"></i>通话时长</div>
                    <div class="meta-value">${formatDuration(safeRecording.duration)}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label"><i class="fas fa-calendar me-1"></i>通话时间</div>
                    <div class="meta-value">${formatDateTime(safeRecording.callTime)}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label"><i class="fas fa-phone me-1"></i>主叫号码</div>
                    <div class="meta-value">${safeRecording.caller}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label"><i class="fas fa-phone-alt me-1"></i>被叫号码</div>
                    <div class="meta-value">${safeRecording.callee}</div>
                </div>
            </div>
        `;

        // 渲染转录内容（录音播放模态框内部）
        renderRecordingTranscription(recording);

        console.log('✅ 录音信息已渲染:', safeRecording);
    }

    /**
     * 渲染转录内容（录音播放模态框内的微信风格对话）
     * @param {Object} recording - 录音数据
     */
    function renderRecordingTranscription(recording) {
        const statusBadge = document.getElementById('transcription-status-badge');
        const contentWrapper = document.getElementById('transcription-content-wrapper');

        if (!statusBadge || !contentWrapper) {
            console.error('❌ 缺少必要的DOM元素 - statusBadge:', statusBadge, 'contentWrapper:', contentWrapper);
            return;
        }

        const hasTranscription = recording && recording.transcription && recording.transcription.trim();

        // 更新状态徽章
        if (hasTranscription) {
            statusBadge.className = 'badge bg-success';
            statusBadge.innerHTML = '<i class="fas fa-check-circle me-1"></i>已转录';
        } else {
            statusBadge.className = 'badge bg-secondary';
            statusBadge.innerHTML = '<i class="fas fa-times-circle me-1"></i>暂无转录';
        }

        // 渲染转录内容
        if (hasTranscription) {
            // 优先尝试解析为对话气泡
            const messages = parseTranscription(recording.transcription, recording.acceptTimestamp);
            if (messages.length > 0) {
                contentWrapper.innerHTML = messages.map(function renderMessage(message) {
                    return createChatMessage(message);
                }).join('');
                console.log('✅ 转录内容已渲染，共', messages.length, '条消息');
                // 绑定点击跳转音频的事件
                attachTranscriptionSeekHandler(contentWrapper);
                return;
            }
            console.warn('⚠️ 解析后消息数组为空，回退为原始文本展示');
            // 解析失败时，至少展示原始转录文本，避免出现完全空白
            contentWrapper.innerHTML = ''
                + '<div class="raw-transcription-fallback">'
                + '  <div class="alert alert-warning mb-2">'
                + '    <i class="fas fa-exclamation-triangle me-1"></i>'
                + '    转录内容格式暂不支持为对话气泡展示，已按原始文本显示。'
                + '  </div>'
                + '  <pre class="raw-transcription-text mb-0"'
                + '       style="white-space: pre-wrap; font-size: 13px; line-height: 1.6; background:#f8f9fa; padding:12px; border-radius:6px;">'
                + (recording.transcription || '')
                + '  </pre>'
                + '</div>';
        } else {
            contentWrapper.innerHTML = ''
                + '<div class="transcription-empty">'
                + '    <i class="fas fa-comment-slash"></i>'
                + '    <p class="mb-0">暂无转录内容</p>'
                + '</div>';
        }
    }

    /**
     * 为转录消息绑定点击跳转音频事件
     * - 支持点击整条消息跳转到对应音频时间
     * - 如果当前正在选择文本，则不触发跳转，保证文本可复制粘贴
     * @param {HTMLElement} wrapper - 承载消息的容器元素
     */
    function attachTranscriptionSeekHandler(wrapper) {
        if (!wrapper) {
            return;
        }
        if (wrapper.dataset.seekBound === 'true') {
            return;
        }
        wrapper.addEventListener('click', function (event) {
            var messageElement = event.target.closest('.chat-message');
            if (!messageElement) {
                return;
            }

            // 如果用户正在进行文本选择，则不进行跳转
            var selection = window.getSelection ? window.getSelection() : null;
            if (selection && selection.type === 'Range' && selection.toString()) {
                return;
            }

            var offsetStr = messageElement.getAttribute('data-offset-seconds');
            var offsetSeconds = offsetStr ? parseFloat(offsetStr) : 0;
            if (isNaN(offsetSeconds) || offsetSeconds < 0) {
                return;
            }

            var audio = document.getElementById('recording-audio');
            if (!audio || typeof audio.currentTime !== 'number') {
                console.warn('⚠️ 未找到音频播放器，无法跳转');
                return;
            }

            try {
                var duration = isNaN(audio.duration) ? null : audio.duration;
                var targetTime = offsetSeconds;
                if (duration && duration > 0) {
                    if (targetTime > duration) {
                        targetTime = duration - 0.5;
                    }
                    if (targetTime < 0) {
                        targetTime = 0;
                    }
                }
                audio.currentTime = targetTime;
                var playPromise = audio.play && audio.play();
                if (playPromise && typeof playPromise.then === 'function') {
                    playPromise.catch(function (err) {
                        console.warn('⚠️ 自动播放失败:', err);
                    });
                }
                console.log('🎯 点击转录消息，跳转到音频时间:', targetTime);
            } catch (error) {
                console.error('跳转音频失败:', error);
            }
        });
        wrapper.dataset.seekBound = 'true';
    }

    /**
     * 根据当前音频播放进度，高亮对应的通话内容并自动滚动
     * @param {number} currentTime - 当前播放时间（秒）
     */
    function updateTranscriptionHighlight(currentTime) {
        if (!currentTime && currentTime !== 0) {
            return;
        }
        var wrapper = document.getElementById('transcription-content-wrapper');
        if (!wrapper) {
            return;
        }
        var messages = wrapper.querySelectorAll('.chat-message');
        if (!messages || messages.length === 0) {
            return;
        }

        var activeSet = false;
        messages.forEach(function (el) {
            var startStr = el.getAttribute('data-start-seconds');
            var endStr = el.getAttribute('data-end-seconds');
            var start = startStr ? parseFloat(startStr) : 0;
            var end = endStr ? parseFloat(endStr) : start;
            if (isNaN(start)) {
                start = 0;
            }
            if (isNaN(end) || end < start) {
                end = start;
            }

            var inRange = currentTime >= start && currentTime <= end + 0.2;
            if (!activeSet && inRange) {
                if (!el.classList.contains('active')) {
                    wrapper.querySelectorAll('.chat-message.active').forEach(function (activeEl) {
                        activeEl.classList.remove('active');
                    });
                    el.classList.add('active');
                    try {
                        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                    } catch (e) {
                        // ignore scroll errors
                    }
                }
                activeSet = true;
            }
        });

        if (!activeSet) {
            // 如果当前时间不在任何消息范围内，则清除高亮
            wrapper.querySelectorAll('.chat-message.active').forEach(function (activeEl) {
                activeEl.classList.remove('active');
            });
        }
    }

    /**
     * 解析转录文本
     * @param {string} transcription - 转录文本
     * @param {number} acceptTimestamp - 接听时间戳（秒）
     * @returns {Array} 消息数组
     */
    function parseTranscription(transcription, acceptTimestamp) {
        if (!transcription) {
            console.warn('⚠️ 转录文本为空');
            return [];
        }

        console.log('📝 开始解析转录文本，长度:', transcription.length);

        const messages = [];
        const lines = transcription.split('\n');
        let currentMessage = null;

        console.log('📋 分割后共', lines.length, '行');

        for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;

            // 匹配角色行: [客服] (00:13.380 - 00:17.568) 或 [客户] (00:15.220 - 00:16.820)
            const roleMatch = trimmedLine.match(/^\[(客服|客户)\]\s*\(([^)]+)\)/);

            if (roleMatch) {
                // 如果有上一条消息，保存它
                if (currentMessage && currentMessage.text) {
                    messages.push(currentMessage);
                }

                var timeRange = roleMatch[2] || '';
                var offsetSeconds = 0;
                var endOffsetSeconds = 0;
                var absoluteTime = '';

                if (timeRange) {
                    var rangeMatch = timeRange.match(/(\d{2}:\d{2}(?:\.\d{3})?)\s*-\s*(\d{2}:\d{2}(?:\.\d{3})?)/);
                    if (rangeMatch) {
                        offsetSeconds = parseTimeToSeconds(rangeMatch[1]);
                        endOffsetSeconds = parseTimeToSeconds(rangeMatch[2]);
                    } else {
                        var startTimeMatch = timeRange.match(/(\d{2}:\d{2}(?:\.\d{3})?)/);
                        if (startTimeMatch) {
                            offsetSeconds = parseTimeToSeconds(startTimeMatch[1]);
                            endOffsetSeconds = offsetSeconds;
                        }
                    }
                }

                if (acceptTimestamp && offsetSeconds >= 0) {
                    absoluteTime = formatAbsoluteTime(acceptTimestamp, offsetSeconds);
                }

                // 创建新消息
                currentMessage = {
                    role: roleMatch[1] === '客服' ? 'agent' : 'customer',
                    roleLabel: roleMatch[1],
                    timeRange: timeRange,
                    offsetSeconds: offsetSeconds,
                    endOffsetSeconds: endOffsetSeconds,
                    absoluteTime: absoluteTime,
                    text: ''
                };
            } else if (currentMessage) {
                // 累积消息文本
                if (currentMessage.text) {
                    currentMessage.text += ' ';
                }
                currentMessage.text += trimmedLine;
            }
        }

        // 添加最后一条消息
        if (currentMessage && currentMessage.text) {
            messages.push(currentMessage);
        }

        console.log('✅ 解析转录文本完成，共', messages.length, '条消息');
        if (messages.length > 0) {
            console.log('📄 第一条消息:', messages[0]);
        }
        return messages;
    }

    /**
     * 将时间字符串（MM:SS.mmm）转换为秒
     * @param {string} timeStr - 时间字符串
     * @returns {number} 秒数
     */
    function parseTimeToSeconds(timeStr) {
        if (!timeStr) {
            return 0;
        }
        var match = timeStr.match(/^(\d{2}):(\d{2})(?:\.(\d{3}))?$/);
        if (!match) {
            console.warn('⚠️ 无法解析时间字符串:', timeStr);
            return 0;
        }
        var minutes = parseInt(match[1], 10) || 0;
        var seconds = parseInt(match[2], 10) || 0;
        var millis = match[3] ? parseInt(match[3], 10) || 0 : 0;
        return minutes * 60 + seconds + millis / 1000;
    }

    /**
     * 根据接听时间戳和偏移秒数，计算绝对时间（YYYY-MM-DD HH:mm:ss）
     * @param {number} baseTimestamp - 接听时间戳（秒）
     * @param {number} offsetSeconds - 相对偏移秒数
     * @returns {string} 格式化后的时间字符串
     */
    function formatAbsoluteTime(baseTimestamp, offsetSeconds) {
        if (!baseTimestamp) {
            return '';
        }
        var baseMs = baseTimestamp * 1000;
        var messageDate = new Date(baseMs + Math.round((offsetSeconds || 0) * 1000));
        var year = messageDate.getFullYear();
        var month = String(messageDate.getMonth() + 1).padStart(2, '0');
        var day = String(messageDate.getDate()).padStart(2, '0');
        var hours = String(messageDate.getHours()).padStart(2, '0');
        var minutes = String(messageDate.getMinutes()).padStart(2, '0');
        var seconds = String(messageDate.getSeconds()).padStart(2, '0');
        return year + '-' + month + '-' + day + ' ' + hours + ':' + minutes + ':' + seconds;
    }

    /**
     * 创建聊天消息HTML
     * @param {Object} message - 消息对象
     * @returns {string} HTML字符串
     */
    function createChatMessage(message) {
        const avatarText = message.roleLabel || '';
        const timestampText = message.absoluteTime || message.timeRange || '';

        return ''
            + '<div class="chat-message ' + message.role + '"'
            + ' data-offset-seconds="' + (message.offsetSeconds || 0) + '"'
            + ' data-start-seconds="' + (message.offsetSeconds || 0) + '"'
            + ' data-end-seconds="' + (message.endOffsetSeconds || message.offsetSeconds || 0) + '">'
            + '  <div class="chat-avatar">' + escapeHtml(avatarText) + '</div>'
            + '  <div class="chat-content">'
            + '    <div class="chat-bubble">' + escapeHtml(message.text) + '</div>'
            + '    <div class="chat-timestamp">' + escapeHtml(timestampText) + '</div>'
            + '  </div>'
            + '</div>';
    }

    /**
     * HTML转义
     * @param {string} text - 文本
     * @returns {string} 转义后的文本
     */
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 设置音频播放器
     * @param {Object} recording - 录音数据
     */
    function setupAudioPlayer(recording) {
        const audioPlayer = document.getElementById('recording-audio');
        if (!audioPlayer) return;

        // 构建音频源优先级列表：远程 -> 本地 -> audioUrl 回退
        const sources = [];
        const remoteUrl = recording.remoteAudioUrl || '';
        const localUrl = recording.localAudioUrl || '';
        const primaryUrl = recording.audioUrl || '';

        if (remoteUrl) {
            sources.push({ type: 'remote', url: remoteUrl });
        }
        if (localUrl && localUrl !== remoteUrl) {
            sources.push({ type: 'local', url: localUrl });
        }
        if (!sources.length && primaryUrl) {
            sources.push({ type: 'auto', url: primaryUrl });
        }

        currentAudioSources = {
            sources: sources,
            index: 0
        };

        // 实际设置音频源
        applyAudioSource(audioPlayer);

        // 音频播放器使用默认播放速度（1.0x）

        // 添加音频事件监听器
        audioPlayer.addEventListener('loadedmetadata', function () {
            console.log('🎵 音频元数据已加载，时长:', audioPlayer.duration);
            updateTimeDisplay();

            // 更新录音信息中的时长显示，使用实际音频文件的时长
            updateRecordingDurationDisplay(audioPlayer.duration);
        });

        audioPlayer.addEventListener('timeupdate', function () {
            updateTimeDisplay();
            updateProgressBar();
            updateTranscriptionHighlight(audioPlayer.currentTime);
        });

        audioPlayer.addEventListener('ended', function () {
            const playBtn = document.getElementById('play-pause-btn');
            if (playBtn) {
                playBtn.innerHTML = '<i class="fas fa-play"></i>';
            }
        });

        audioPlayer.addEventListener('play', function () {
            const playBtn = document.getElementById('play-pause-btn');
            if (playBtn) {
                playBtn.innerHTML = '<i class="fas fa-pause"></i>';
            }
        });

        audioPlayer.addEventListener('pause', function () {
            const playBtn = document.getElementById('play-pause-btn');
            if (playBtn) {
                playBtn.innerHTML = '<i class="fas fa-play"></i>';
            }
        });

        // 当当前音频源加载失败时，自动尝试下一个源
        audioPlayer.addEventListener('error', function () {
            console.warn('⚠️ 音频加载失败，尝试切换下一个音频源');
            tryNextAudioSource(audioPlayer);
        });
    }

    /**
     * 将当前音频源应用到播放器
     * @param {HTMLAudioElement} audioPlayer - 音频播放器
     */
    function applyAudioSource(audioPlayer) {
        if (!audioPlayer || !currentAudioSources || !currentAudioSources.sources.length) {
            console.warn('⚠️ 没有可用的音频源');
            return;
        }
        const source = currentAudioSources.sources[currentAudioSources.index];
        if (!source || !source.url) {
            console.warn('⚠️ 当前音频源无效:', source);
            return;
        }
        audioPlayer.src = source.url;
        console.log('🎵 音频源已设置:', source.type, source.url);
    }

    /**
     * 尝试切换到下一个音频源，如果没有更多源则提示错误
     * @param {HTMLAudioElement} audioPlayer - 音频播放器
     */
    function tryNextAudioSource(audioPlayer) {
        if (!currentAudioSources || !currentAudioSources.sources.length) {
            if (typeof showMessage === 'function') {
                showMessage('录音文件无法播放', 'error');
            }
            return;
        }

        if (currentAudioSources.index + 1 >= currentAudioSources.sources.length) {
            console.warn('⚠️ 所有音频源都无法播放');
            if (typeof showMessage === 'function') {
                showMessage('录音文件无法播放', 'error');
            }
            return;
        }

        currentAudioSources.index += 1;
        console.log('🔄 切换到下一个音频源，index:', currentAudioSources.index);
        applyAudioSource(audioPlayer);
    }

    /**
     * 手动切换音频源（通过“更多”菜单）
     * @param {string} sourceType - 'remote' | 'local'
     */
    window.switchAudioSource = function (sourceType) {
        const audioPlayer = document.getElementById('recording-audio');
        if (!audioPlayer || !currentAudioSources || !currentAudioSources.sources.length) {
            if (typeof showMessage === 'function') {
                showMessage('当前没有可用的录音源', 'error');
            }
            return;
        }

        const targetIndex = currentAudioSources.sources.findIndex(function (s) {
            return s.type === sourceType;
        });

        if (targetIndex === -1) {
            if (typeof showMessage === 'function') {
                showMessage('当前录音未提供该类型的音频源', 'error');
            }
            return;
        }

        currentAudioSources.index = targetIndex;
        applyAudioSource(audioPlayer);

        try {
            const playPromise = audioPlayer.play && audioPlayer.play();
            if (playPromise && typeof playPromise.then === 'function') {
                playPromise.catch(function (err) {
                    console.warn('⚠️ 手动切换音源后自动播放失败:', err);
                });
            }
        } catch (error) {
            console.error('切换音源后播放失败:', error);
        }
    };

    /**
     * 更新时间显示
     */
    function updateTimeDisplay() {
        const audioPlayer = document.getElementById('recording-audio');
        const currentTimeSpan = document.getElementById('current-time');
        const totalTimeSpan = document.getElementById('total-time');

        if (audioPlayer && currentTimeSpan && totalTimeSpan) {
            currentTimeSpan.textContent = formatTime(audioPlayer.currentTime || 0);
            totalTimeSpan.textContent = formatTime(audioPlayer.duration || 0);
        }
    }

    /**
     * 更新录音信息中的时长显示
     * @param {number} actualDuration - 实际音频文件的时长（秒）
     */
    function updateRecordingDurationDisplay(actualDuration) {
        const formatDuration = (seconds) => {
            if (!seconds || seconds <= 0) return '0秒';

            const mins = Math.floor(seconds / 60);
            const secs = Math.floor(seconds % 60);

            if (mins >= 1) {
                // 大于等于1分钟，显示 "xx分钟xx秒"
                if (secs > 0) {
                    return `${mins}分钟${secs}秒`;
                } else {
                    return `${mins}分钟`;
                }
            } else {
                // 小于1分钟，只显示 "xx秒"
                return `${secs}秒`;
            }
        };

        // 查找录音时长显示元素并更新
        const recordingInfo = document.getElementById('recording-info');
        if (recordingInfo) {
            const durationElement = recordingInfo.querySelector('.meta-item:first-child .meta-value');
            if (durationElement) {
                durationElement.textContent = formatDuration(actualDuration);
                console.log('✅ 已更新录音时长显示为实际时长:', formatDuration(actualDuration));
            }
        }
    }

    /**
     * 更新进度条
     */
    function updateProgressBar() {
        const audioPlayer = document.getElementById('recording-audio');
        const progressBar = document.getElementById('progress-bar');

        if (audioPlayer && progressBar && audioPlayer.duration) {
            const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
            progressBar.value = progress;
        }
    }











    /**
     * 格式化时间显示
     * @param {number} seconds - 秒数
     * @returns {string} 格式化后的时间字符串
     */
    function formatTime(seconds) {
        if (isNaN(seconds) || seconds < 0) return '0:00';

        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * 切换播放/暂停
     */
    window.togglePlayPause = function () {
        const audioPlayer = document.getElementById('recording-audio');
        const playBtn = document.getElementById('play-pause-btn');

        if (!audioPlayer) return;

        if (audioPlayer.paused) {
            audioPlayer.play();
            playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        } else {
            audioPlayer.pause();
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
        }
    };

    /**
     * 跳转到指定位置
     * @param {number} value - 进度条值（0-100）
     */
    window.seekAudio = function (value) {
        const audioPlayer = document.getElementById('recording-audio');
        if (!audioPlayer || !audioPlayer.duration) return;

        const seekTime = (value / 100) * audioPlayer.duration;
        audioPlayer.currentTime = seekTime;
    };

    /**
     * 切换静音
     */
    window.toggleMute = function () {
        const audioPlayer = document.getElementById('recording-audio');
        const volumeBtn = document.getElementById('volume-btn');

        if (!audioPlayer) return;

        audioPlayer.muted = !audioPlayer.muted;

        if (audioPlayer.muted) {
            volumeBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
        } else {
            volumeBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
        }
    };

    /**
     * 显示音频选项菜单
     */
    window.showAudioOptions = function () {
        showMessage('音频选项功能开发中...', 'info');
    };

    /**
     * 获取转文字状态文本
     * @param {string} status - 状态
     * @returns {string} 状态文本
     */
    function getTranscriptionStatusText(status) {
        const statusTexts = {
            'completed': '转换完成',
            'processing': '转换中...',
            'failed': '转换失败',
            'pending': '等待处理',
            'error': '转换错误',
            'unavailable': '不可用',
            'uploading': '上传中...',
            'not_available': '不可用'
        };
        return statusTexts[status] || '未知状态';
    }

    /**
     * 下载录音
     */
    window.downloadRecording = function () {
        if (!currentRecording) {
            showMessage('没有可下载的录音文件', 'error');
            return;
        }

        // 获取录音URL
        const recordingUrl = currentRecording.audioUrl;

        if (!recordingUrl) {
            showMessage('录音文件URL不可用', 'error');
            return;
        }

        try {
            // 显示下载开始提示
            showMessage('正在准备下载录音文件...', 'info');

            // 生成文件名
            const customerName = currentRecording.customerName || currentRecording.caller || '未知客户';
            const callTime = currentRecording.callTime || currentRecording.uploadTime;
            const dateStr = callTime ? new Date(callTime).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
            const timeStr = callTime ? new Date(callTime).toTimeString().slice(0, 8).replace(/:/g, '-') : '';

            const fileName = `录音_${customerName}_${dateStr}_${timeStr}_${currentRecording.id}.mp3`;

            // 检查是否为相对路径，如果是则转换为绝对路径
            let downloadUrl = recordingUrl;
            if (recordingUrl.startsWith('/')) {
                downloadUrl = window.location.origin + recordingUrl;
            }

            // 使用fetch方式下载，支持跨域
            fetch(downloadUrl)
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`下载失败: ${response.status}`);
                    }
                    return response.blob();
                })
                .then(blob => {
                    // 创建下载链接
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = fileName;
                    link.style.display = 'none';

                    // 触发下载
                    document.body.appendChild(link);
                    link.click();

                    // 清理
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(url);

                    showMessage('录音文件下载成功', 'success');
                    console.log('✅ 录音下载完成:', fileName);
                })
                .catch(error => {
                    console.error('录音下载失败:', error);

                    // 如果fetch失败，尝试直接使用链接下载
                    const link = document.createElement('a');
                    link.href = downloadUrl;
                    link.download = fileName;
                    link.target = '_blank';
                    link.style.display = 'none';

                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);

                    showMessage('录音下载已开始（如果没有开始请检查浏览器设置）', 'warning');
                });

        } catch (error) {
            console.error('下载录音时发生错误:', error);
            showMessage('下载录音失败: ' + error.message, 'error');
        }
    };

    /**
     * 查看转文字内容
     */
    window.viewTranscription = function () {
        if (!currentRecording) {
            showMessage('没有可查看的转文字内容', 'error');
            return;
        }

        if (currentRecording.transcriptionStatus !== 'completed') {
            showMessage('转文字内容尚未准备就绪', 'warning');
            return;
        }

        currentTranscriptionText = currentRecording.transcriptionText;

        // 渲染转文字内容
        renderTranscriptionContent();

        // 渲染质量分析
        renderTranscriptionAnalysis();

        // 设置编辑器内容
        const editor = document.getElementById('transcription-editor');
        if (editor) {
            editor.value = currentTranscriptionText;
        }

        // 确保转文字模态框HTML已添加到页面
        ensureTranscriptionModalExists();

        // 关闭录音播放模态框
        const recordingModal = bootstrap.Modal.getInstance(document.getElementById('recordingPlayerModal'));
        if (recordingModal) {
            recordingModal.hide();
        }

        // 显示转文字模态框
        const transcriptionModal = new bootstrap.Modal(document.getElementById('transcriptionModal'));
        transcriptionModal.show();
    };

    /**
     * 渲染转文字内容
     */
    function renderTranscriptionContent() {
        const transcriptionContent = document.getElementById('transcription-content');
        if (!transcriptionContent || !currentTranscriptionText) return;

        // 解析转文字内容，分离说话人和内容
        const lines = currentTranscriptionText.split('\n').filter(line => line.trim());

        transcriptionContent.innerHTML = lines.map((line, index) => {
            const isDoctor = line.startsWith('医生：');
            const isCustomer = line.startsWith('客户：');

            let speakerClass = '';
            let speakerLabel = '';
            let content = line;

            if (isDoctor) {
                speakerClass = 'speaker-doctor';
                speakerLabel = '医生';
                content = line.replace('医生：', '').trim();
            } else if (isCustomer) {
                speakerClass = 'speaker-customer';
                speakerLabel = '客户';
                content = line.replace('客户：', '').trim();
            }

            return `
                <div class="transcription-line">
                    ${speakerLabel ? `<span class="speaker-label ${speakerClass}">${speakerLabel}：</span>` : ''}
                    <span class="transcription-text">${content}</span>
                </div>
            `;
        }).join('');
    }

    /**
     * 渲染转文字质量分析
     */
    function renderTranscriptionAnalysis() {
        const analysisContent = document.getElementById('transcription-analysis-content');
        if (!analysisContent) return;

        // 模拟质量分析数据
        const analysisData = {
            accuracy: 94,
            keywords: ['血脂', '胆固醇', '体检', '健康', '复查'],
            speakers: ['医生', '客户'],
            totalWords: 156,
            qualityScore: 92
        };

        analysisContent.innerHTML = `
            <div class="analysis-metrics">
                <div class="row">
                    <div class="col-md-3">
                        <div class="metric-card">
                            <div class="metric-value">${analysisData.accuracy}%</div>
                            <div class="metric-label">转换准确率</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="metric-card">
                            <div class="metric-value">${analysisData.totalWords}</div>
                            <div class="metric-label">总词数</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="metric-card">
                            <div class="metric-value">${analysisData.speakers.length}</div>
                            <div class="metric-label">说话人数</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="metric-card">
                            <div class="metric-value">${analysisData.qualityScore}</div>
                            <div class="metric-label">质量评分</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="keywords-analysis mt-4">
                <h6><i class="fas fa-tags me-2"></i>关键词识别</h6>
                <div class="keywords-list">
                    ${analysisData.keywords.map(keyword => `<span class="keyword-tag">${keyword}</span>`).join('')}
                </div>
            </div>
            
            <div class="speakers-analysis mt-4">
                <h6><i class="fas fa-users me-2"></i>说话人分析</h6>
                <div class="speakers-list">
                    ${analysisData.speakers.map(speaker => `<span class="speaker-tag">${speaker}</span>`).join('')}
                </div>
            </div>
        `;
    }



    /**
     * 确保转文字模态框存在
     */
    function ensureTranscriptionModalExists() {
        if (document.getElementById('transcriptionModal')) return;

        const modalHTML = `
            <div class="modal fade" id="transcriptionModal" tabindex="-1">
                <div class="modal-dialog modal-xl modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="fas fa-file-alt me-2"></i>录音转文字内容
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="transcription-tabs">
                                <ul class="nav nav-tabs" id="transcription-tab" role="tablist">
                                    <li class="nav-item" role="presentation">
                                        <button class="nav-link active" id="view-transcription-tab" data-bs-toggle="tab" 
                                                data-bs-target="#view-transcription" type="button" role="tab">
                                            <i class="fas fa-eye me-1"></i>查看转文字
                                        </button>
                                    </li>
                                    <li class="nav-item" role="presentation">
                                        <button class="nav-link" id="edit-transcription-tab" data-bs-toggle="tab" 
                                                data-bs-target="#edit-transcription" type="button" role="tab">
                                            <i class="fas fa-edit me-1"></i>编辑转文字
                                        </button>
                                    </li>
                                    <li class="nav-item" role="presentation">
                                        <button class="nav-link" id="analysis-tab" data-bs-toggle="tab" 
                                                data-bs-target="#transcription-analysis" type="button" role="tab">
                                            <i class="fas fa-chart-line me-1"></i>质量分析
                                        </button>
                                    </li>
                                </ul>
                                
                                <div class="tab-content" id="transcription-tab-content">
                                    <!-- 查看转文字选项卡 -->
                                    <div class="tab-pane fade show active" id="view-transcription" role="tabpanel">
                                        <div class="transcription-toolbar mt-3 mb-3">
                                            <div class="d-flex justify-content-between align-items-center">
                                                <div class="search-controls">
                                                    <input type="text" class="form-control" id="transcription-search" 
                                                           placeholder="搜索关键词..." style="width: 250px;">
                                                </div>
                                                <div class="view-controls">
                                                    <button class="btn btn-sm btn-outline-secondary" onclick="toggleSpeakerColors()">
                                                        <i class="fas fa-palette me-1"></i>说话人着色
                                                    </button>
                                                    <button class="btn btn-sm btn-outline-primary" onclick="highlightKeywords()">
                                                        <i class="fas fa-highlighter me-1"></i>关键词高亮
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div class="transcription-content" id="transcription-content">
                                            <!-- 转文字内容将通过JS动态生成 -->
                                        </div>
                                    </div>
                                    
                                    <!-- 编辑转文字选项卡 -->
                                    <div class="tab-pane fade" id="edit-transcription" role="tabpanel">
                                        <div class="edit-toolbar mt-3 mb-3">
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <div class="d-flex gap-2">
                                                        <button class="btn btn-sm btn-outline-primary" onclick="addSpeakerLabel()">
                                                            <i class="fas fa-user-plus me-1"></i>添加说话人
                                                        </button>
                                                        <button class="btn btn-sm btn-outline-secondary" onclick="addTimestamp()">
                                                            <i class="fas fa-clock me-1"></i>添加时间戳
                                                        </button>
                                                        <button class="btn btn-sm btn-outline-info" onclick="addPunctuation()">
                                                            <i class="fas fa-comma me-1"></i>智能标点
                                                        </button>
                                                    </div>
                                                </div>
                                                <div class="col-md-6 text-end">
                                                    <button class="btn btn-sm btn-success" onclick="saveTranscription()">
                                                        <i class="fas fa-save me-1"></i>保存修改
                                                    </button>
                                                    <button class="btn btn-sm btn-outline-warning" onclick="resetTranscription()">
                                                        <i class="fas fa-undo me-1"></i>重置
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div class="transcription-editor">
                                            <textarea class="form-control" id="transcription-editor" rows="20" 
                                                      placeholder="在此编辑录音转文字内容..."></textarea>
                                        </div>
                                    </div>
                                    
                                    <!-- 质量分析选项卡 -->
                                    <div class="tab-pane fade" id="transcription-analysis" role="tabpanel">
                                        <div class="analysis-content mt-3" id="transcription-analysis-content">
                                            <!-- 质量分析内容将通过JS动态生成 -->
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-outline-primary" onclick="exportTranscription()">
                                <i class="fas fa-file-export me-1"></i>导出文档
                            </button>
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    /**
     * 导出录音
     */
    window.exportRecording = function () {
        showMessage('录音导出功能开发中...', 'info');
    };

    /**
     * 导出转文字内容
     */
    window.exportTranscription = function () {
        if (!currentTranscriptionText) {
            showMessage('没有可导出的转文字内容', 'error');
            return;
        }

        // 创建下载链接
        const blob = new Blob([currentTranscriptionText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `transcription_${Date.now()}.txt`;
        link.click();
        URL.revokeObjectURL(url);

        showMessage('转文字内容已导出', 'success');
    };

    /**
     * 切换说话人着色
     */
    window.toggleSpeakerColors = function () {
        const transcriptionContent = document.getElementById('transcription-content');
        if (transcriptionContent) {
            transcriptionContent.classList.toggle('speaker-colors-enabled');
        }
    };

    /**
     * 高亮关键词
     */
    window.highlightKeywords = function () {
        showMessage('关键词高亮功能开发中...', 'info');
    };

    /**
     * 添加说话人标签
     */
    window.addSpeakerLabel = function () {
        const editor = document.getElementById('transcription-editor');
        if (editor) {
            const cursorPos = editor.selectionStart;
            const textBefore = editor.value.substring(0, cursorPos);
            const textAfter = editor.value.substring(cursorPos);
            editor.value = textBefore + '\n医生：' + textAfter;
            editor.focus();
            editor.setSelectionRange(cursorPos + 4, cursorPos + 4);
        }
    };

    /**
     * 添加时间戳
     */
    window.addTimestamp = function () {
        const editor = document.getElementById('transcription-editor');
        if (editor) {
            const now = new Date();
            const timestamp = now.toLocaleTimeString('zh-CN');
            const cursorPos = editor.selectionStart;
            const textBefore = editor.value.substring(0, cursorPos);
            const textAfter = editor.value.substring(cursorPos);
            editor.value = textBefore + `[${timestamp}] ` + textAfter;
            editor.focus();
            editor.setSelectionRange(cursorPos + timestamp.length + 3, cursorPos + timestamp.length + 3);
        }
    };

    /**
     * 智能标点
     */
    window.addPunctuation = function () {
        showMessage('智能标点功能开发中...', 'info');
    };

    /**
     * 保存转文字修改
     */
    window.saveTranscription = function () {
        const editor = document.getElementById('transcription-editor');
        if (editor) {
            currentTranscriptionText = editor.value;
            showMessage('转文字内容已保存', 'success');
        }
    };

    /**
     * 重置转文字内容
     */
    window.resetTranscription = function () {
        showBootstrapConfirm(
            '确定要重置转文字内容吗？所有修改将丢失。',
            '重置转文字',
            function () {
                const editor = document.getElementById('transcription-editor');
                if (editor && currentRecording) {
                    editor.value = currentRecording.transcriptionText;
                    currentTranscriptionText = currentRecording.transcriptionText;
                    showMessage('转文字内容已重置', 'info');
                }
            }
        );
    };

    // ===========================================
    // 录音相关功能函数
    // ===========================================

    /**
     * 加载录音信息
     * @param {string|number} recordId - 记录ID
     * @returns {Promise<Object|null>} 录音数据对象或null
     */
    async function loadRecordingInfo(recordId) {
        try {
            console.log('加载录音信息，记录ID:', recordId);

            const response = await fetch(`/api/followup-record/${recordId}/recording`);
            if (!response.ok) {
                console.warn('获取录音信息失败:', response.status);
                return null;
            }

            const result = await response.json();
            if (result.code === 200 && result.data) {
                const recording = result.data;
                console.log('录音信息:', recording);

                // 转换API数据为播放器需要的格式
                const recordingData = {
                    id: recordId,
                    duration: recording.duration || 0,
                    customerName: recording.customerName || '未知',
                    audioUrl: recording.audioUrl || '',
                    callTime: recording.callTime,
                    caller: recording.caller || '',
                    callee: recording.callee || '',
                    // 转录内容（从数据库获取）
                    transcription: recording.transcription || '',
                    transcriptionDate: recording.transcriptionDate || null,
                    acceptTimestamp: recording.acceptTimestamp || null,
                    remoteAudioUrl: recording.remoteAudioUrl || '',
                    localAudioUrl: recording.localAudioUrl || ''
                };

                // 同时更新录音播放区域的显示（如果存在）
                const recordingSection = document.getElementById('recording-section');
                if (recordingSection) {
                    recordingSection.style.display = 'block';

                    // 更新录音信息显示
                    const durationSpan = document.getElementById('recording-duration');
                    const callerSpan = document.getElementById('recording-caller');

                    if (durationSpan) {
                        const duration = recording.duration || 0;
                        const minutes = Math.floor(duration / 60);
                        const seconds = duration % 60;
                        durationSpan.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
                    }

                    if (callerSpan) {
                        callerSpan.textContent = recording.caller || '未知';
                    }

                    // 设置音频源
                    const audioElement = document.getElementById('recording-audio');
                    if (audioElement && recording.audioUrl) {
                        audioElement.src = recording.audioUrl;
                    }
                }

                return recordingData;
            }

            return null;
        } catch (error) {
            console.error('加载录音信息失败:', error);
            return null;
        }
    }

    /**
     * 根据时长估算文件大小
     * @param {number} duration - 时长（秒）
     * @returns {string} 文件大小字符串
     */
    function calculateFileSize(duration) {
        if (!duration || duration <= 0) return '未知';

        // 假设平均比特率为 64kbps
        const bitRate = 64; // kbps
        const sizeKB = (duration * bitRate) / 8; // KB

        if (sizeKB < 1024) {
            return `${Math.round(sizeKB)}KB`;
        } else {
            const sizeMB = sizeKB / 1024;
            return `${sizeMB.toFixed(1)}MB`;
        }
    }

    /**
     * 生成模拟转文字内容
     * @returns {string} 模拟的转文字内容
     */
    function generateMockTranscription() {
        return `医生：您好，我是您的健康管理师，今天想和您聊一下您的体检结果。
客户：好的，请说。
医生：根据您的体检报告，您的血脂指标稍微偏高，建议您在饮食方面多注意一些。
客户：具体应该注意什么呢？
医生：建议您减少油腻食物的摄入，多吃蔬菜和水果，适当运动。
客户：好的，我会注意的。还有其他需要注意的吗？
医生：建议您三个月后再来复查一次，我们会持续关注您的健康状况。
客户：好的，谢谢您。`;
    }

    /**
     * 切换录音播放
     */
    window.toggleRecordingPlayback = function () {
        const playBtn = document.getElementById('play-recording-btn');
        const audioElement = document.getElementById('recording-audio');
        const errorDiv = document.getElementById('recording-error');

        if (!audioElement) {
            console.error('音频元素未找到');
            return;
        }

        if (audioElement.paused) {
            // 开始播放
            audioElement.play().then(() => {
                playBtn.innerHTML = '<i class="fas fa-pause me-1"></i>暂停播放';
                audioElement.style.display = 'block';
                if (errorDiv) errorDiv.style.display = 'none';
            }).catch(error => {
                console.error('播放失败:', error);
                if (errorDiv) {
                    errorDiv.textContent = '录音播放失败: ' + error.message;
                    errorDiv.style.display = 'block';
                }
            });
        } else {
            // 暂停播放
            audioElement.pause();
            playBtn.innerHTML = '<i class="fas fa-play me-1"></i>播放录音';
        }
    };

    // 缓存任务数据供模态框使用
    window.currentTaskData = [];

    /**
     * 处理通话结束后的业务逻辑
     * @param {Object} callInfo - 通话信息对象
     * @param {string} callInfo.sessionId - 会话ID
     * @param {string} callInfo.closeBy - 通话结束方式
     */
    window.handleCallEnded = function (callInfo) {

        try {
            console.log('处理通话结束事件:', callInfo);

            // 检查是否为任务执行的电话随访
            if (!window.currentExecutingTask ||
                window.currentExecutingTask.executionMethod !== 'phone') {
                console.log('非任务执行的电话随访，跳过自动记录');
                return;
            }

            // 保存会话信息到当前任务
            window.currentExecutingTask.sessionId = callInfo.sessionId;
            window.currentExecutingTask.closeBy = callInfo.closeBy;
            window.currentExecutingTask.endTime = new Date().toISOString();

            console.log('已保存会话信息:', {
                sessionId: callInfo.sessionId,
                closeBy: callInfo.closeBy,
                endTime: window.currentExecutingTask.endTime
            });

            // ========== SessionId 关联功能：保存到 localStorage ==========
            const urlParams = new URLSearchParams(window.location.search);
            const customerId = parseInt(urlParams.get('customerId'));

            if (customerId && callInfo.sessionId) {
                let customerName = '未知客户';

                const customerNameElement = document.getElementById('customer-name');
                if (customerNameElement && customerNameElement.textContent) {
                    customerName = customerNameElement.textContent.trim();
                }

                const pendingCall = {
                    sessionId: callInfo.sessionId,
                    customerId: customerId,
                    customerName: customerName,
                    timestamp: new Date().toISOString()
                };

                localStorage.setItem('pendingFollowupCall', JSON.stringify(pendingCall));
                console.log('✅ 已保存待提交的通话记录到本地:', pendingCall);
            }
            // ========== SessionId 关联功能结束 ==========

            // 延迟500ms后打开随访记录弹窗，确保TCCC状态完全更新 （展示不需要自动打开弹窗）
            // setTimeout(() => {
            //     try {
            //         if (typeof openFollowupRecordAfterCall === 'function') {
            //             console.log('开始打开随访记录弹窗');
            //             openFollowupRecordAfterCall(window.currentExecutingTask);
            //         } else {
            //             console.error('openFollowupRecordAfterCall 函数不存在');
            //             showMessage('通话已结束，请手动添加随访记录', 'warning');
            //         }
            //     } catch (error) {
            //         console.error('打开随访记录弹窗时发生错误:', error);
            //         showMessage('自动打开随访记录失败，请手动添加', 'error');
            //     }
            // }, 500);

        } catch (error) {
            console.error('处理通话结束事件时发生错误:', error);
            showMessage('通话结束处理异常，请手动添加随访记录', 'error');
        }
    };
    // 安全获取编辑任务备注内容的函数
    function getEditTaskNotesContent() {
        try {
            // 首先尝试从TinyMCE获取内容
            const editor = window.tinymce && window.tinymce.get('editTaskNotes');
            if (editor) {
                // 触发保存，确保内容同步到textarea
                editor.save();
                const content = editor.getContent();
                console.log('从TinyMCE获取编辑任务备注内容:', content);
                return content || null;
            }

            // 如果TinyMCE不可用，从textarea获取
            const textarea = document.getElementById('editTaskNotes');
            if (textarea) {
                const content = textarea.value;
                console.log('从textarea获取编辑任务备注内容:', content);
                return content || null;
            }

            console.warn('无法获取编辑任务备注内容：editTaskNotes元素未找到');
            return null;
        } catch (error) {
            console.error('获取编辑任务备注内容时出错:', error);
            // 回退到直接读取textarea
            const textarea = document.getElementById('editTaskNotes');
            return textarea ? (textarea.value || null) : null;
        }
    }

    // 安全获取编辑记录内容的函数
    function getEditRecordContent() {
        try {
            // 首先尝试从TinyMCE获取内容
            const editor = window.tinymce && window.tinymce.get('record-content');
            if (editor) {
                // 触发保存，确保内容同步到textarea
                editor.save();
                const content = editor.getContent();
                console.log('从TinyMCE获取编辑记录内容:', content);
                return content || '';
            }

            // 如果TinyMCE不可用，从textarea获取
            const textarea = document.getElementById('record-content');
            if (textarea) {
                const content = textarea.value;
                console.log('从textarea获取编辑记录内容:', content);
                return content || '';
            }

            console.warn('无法获取编辑记录内容：record-content元素未找到');
            return '';
        } catch (error) {
            console.error('获取编辑记录内容时出错:', error);
            // 回退到直接读取textarea
            const textarea = document.getElementById('record-content');
            return textarea ? (textarea.value || '') : '';
        }
    }

    // ============= 内联记录表单功能 =============

    /**
     * 提交内联随访记录
     */
    window.submitInlineRecord = async function (taskId) {
        console.log('提交内联随访记录，任务ID:', taskId);

        // ========== SessionId 关联功能：检查待提交的通话记录 ==========
        const pendingCallStr = localStorage.getItem('pendingFollowupCall');
        let sessionIdToSave = null;

        if (pendingCallStr) {
            try {
                const pendingCall = JSON.parse(pendingCallStr);
                const currentCustomerId = getCustomerIdFromUrl();

                console.log('📋 检测到待提交的通话记录:', pendingCall);
                console.log('📋 当前客户ID:', currentCustomerId);

                if (pendingCall.customerId !== currentCustomerId) {
                    console.warn('⚠️ 客户ID不匹配，需要用户确认');

                    const userChoice = await new Promise((resolve) => {
                        showPendingCallConfirm(pendingCall, resolve);
                    });

                    console.log('👤 用户选择:', userChoice);

                    if (userChoice === 'cancel') {
                        console.log('❌ 用户取消提交操作');
                        return;
                    } else if (userChoice === 'discard') {
                        console.log('🗑️ 用户选择不保存上一个随访');
                        localStorage.removeItem('pendingFollowupCall');
                        sessionIdToSave = null;
                    } else if (userChoice === 'goToSubmit') {
                        console.log('🔀 用户选择去提交上一个客户的随访');

                        const baseUrl = window.location.origin + window.location.pathname;
                        const targetUrl = `${baseUrl}?customerId=${pendingCall.customerId}`;

                        window.open(targetUrl, '_blank');

                        return;
                    }
                } else {
                    sessionIdToSave = pendingCall.sessionId;
                    console.log('✅ 客户ID匹配，将保存 sessionId:', sessionIdToSave);
                }
            } catch (error) {
                console.error('❌ 解析待提交通话记录失败:', error);
                localStorage.removeItem('pendingFollowupCall');
            }
        }
        // ========== SessionId 关联功能结束 ==========

        const form = document.querySelector(`.inline-record-form[data-task-id="${taskId}"]`);
        if (!form) {
            showMessage('无法找到表单', 'error');
            return;
        }

        // 获取表单数据（手动获取，避免FormData构造错误）
        const contactMethod = form.querySelector('select[name="contactMethod"]')?.value;
        const contactResult = form.querySelector('select[name="contactResult"]')?.value;
        const customerCooperation = form.querySelector('select[name="customerCooperation"]')?.value;
        const staffId = form.querySelector('select[name="staffId"]')?.value;
        const amount = form.querySelector('input[name="amount"]')?.value;
        const paymentMethod = form.querySelector('.payment-select')?.value;

        const contentTextarea = form.querySelector('textarea[name="content"]');
        let content = '';
        if (contentTextarea) {
            // 如果是富文本编辑器，从TinyMCE获取内容
            if (typeof tinymce !== 'undefined') {
                const editor = tinymce.get(contentTextarea.id);
                if (editor) {
                    content = editor.getContent();
                } else {
                    content = contentTextarea.value?.trim();
                }
            } else {
                content = contentTextarea.value?.trim();
            }
        }

        // 验证必填字段（内容改为可选）
        if (!contactResult || contactResult === '请选择联系结果') {
            showMessage('请选择联系结果', 'error');
            return;
        }

        if (!staffId || staffId === '请选择执行人员' || staffId === '正在加载...') {
            showMessage('请选择执行人员', 'error');
            return;
        }

        // 获取客户ID
        const customerId = getCustomerIdFromUrl();
        if (!customerId) {
            showMessage('无法获取客户ID', 'error');
            return;
        }

        // 构建数据
        const recordData = {
            customer_id: parseInt(customerId),
            task_id: parseInt(taskId),
            staff_id: parseInt(staffId),
            contact_method: contactMethod,
            contact_result: contactResult,
            content: content
        };

        // 可选字段
        if (customerCooperation) {
            recordData.customer_cooperation = parseInt(customerCooperation);
        }
        if (amount && amount.trim() !== '') {
            recordData.amount = parseFloat(amount);
        }
        if (paymentMethod && paymentMethod.trim() !== '') {
            recordData.payment_method = paymentMethod;
        }

        // ========== SessionId 关联功能：添加 sessionId 到提交数据 ==========
        if (sessionIdToSave) {
            recordData.session_id = sessionIdToSave;
            console.log('📝 添加 sessionId 到提交数据:', sessionIdToSave);
        }
        // ========== SessionId 关联功能结束 ==========

        console.log('准备提交的随访记录数据:', recordData);

        try {
            // 显示加载状态
            const submitBtn = form.querySelector('button[onclick*="submitInlineRecord"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>保存中...';
            submitBtn.disabled = true;

            const response = await fetch('/api/followup-record', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(recordData)
            });

            if (response.ok) {
                const result = await response.json();
                console.log('随访记录创建成功:', result);

                // 如果有选中的文件，上传文件
                const recordId = result.data?.id;
                if (recordId && window.selectedFollowupFiles && window.selectedFollowupFiles[taskId] && window.selectedFollowupFiles[taskId].length > 0) {
                    console.log('开始上传文件到记录:', recordId);
                    if (typeof window.uploadFollowupFiles === 'function') {
                        await window.uploadFollowupFiles(recordId, taskId);
                    }
                }

                // ========== SessionId 关联功能：提交成功后清空 localStorage ==========
                if (sessionIdToSave) {
                    localStorage.removeItem('pendingFollowupCall');
                    console.log('✅ 已清空本地存储的通话记录');
                }
                // ========== SessionId 关联功能结束 ==========

                showMessage('随访记录创建成功', 'success');

                // 清空表单
                form.reset();
                // 清空文件预览
                if (typeof window.clearFilePreview === 'function') {
                    window.clearFilePreview(taskId);
                }

                // 刷新数据
                if (typeof window.refreshFollowupData === 'function') {
                    setTimeout(async () => {
                        await window.refreshFollowupData();
                    }, 500);
                }

            } else {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `创建随访记录失败，状态码: ${response.status}`);
            }

            // 恢复按钮状态
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;

        } catch (error) {
            console.error('创建随访记录失败:', error);
            showMessage(`创建随访记录失败: ${error.message}`, 'error');

            // 恢复按钮状态
            const submitBtn = form.querySelector('button[onclick*="submitInlineRecord"]');
            if (submitBtn) {
                submitBtn.innerHTML = '<i class="fas fa-save me-1"></i>保存记录';
                submitBtn.disabled = false;
            }
        }
    };

    /**
     * 清空内联表单
     */
    window.clearInlineForm = function (taskId) {
        console.log('清空内联表单，任务ID:', taskId);

        const form = document.querySelector(`.inline-record-form[data-task-id="${taskId}"]`);
        if (form) {
            showBootstrapConfirm(
                '确定要清空当前表单内容吗？',
                '清空表单',
                function () {
                    form.reset();

                    // 重新设置默认值
                    const contactMethodSelect = form.querySelector('select[name="contactMethod"]');
                    if (contactMethodSelect) {
                        contactMethodSelect.value = 'phone';
                    }

                    // 如果富文本编辑器存在，也需要清空
                    const contentTextarea = form.querySelector('textarea[name="content"]');
                    if (contentTextarea && typeof tinymce !== 'undefined') {
                        const editor = tinymce.get(contentTextarea.id);
                        if (editor) {
                            editor.setContent('');
                        }
                    }

                    // 清空文件预览
                    if (typeof window.clearFilePreview === 'function') {
                        window.clearFilePreview(taskId);
                    }

                    // 重新设置默认执行人员
                    setTimeout(async () => {
                        await setDefaultStaffToCurrentUser();
                    }, 100);

                    showMessage('表单已清空', 'info');
                }
            );
        } else {
            console.error('未找到对应的表单，任务ID:', taskId);
            showMessage('清空失败，未找到对应的表单', 'error');
        }
    };

    /**
     * 获取当前用户信息
     */
    async function getCurrentUser() {
        try {
            // 先尝试从window对象获取
            if (window.currentUser) {
                return window.currentUser;
            }

            // 从API获取
            const response = await fetch('/api/users/current');
            if (response.ok) {
                const user = await response.json();
                // 缓存到window对象
                window.currentUser = user.data || user;
                return window.currentUser;
            } else {
                throw new Error('获取用户信息失败');
            }
        } catch (error) {
            console.warn('获取当前用户信息失败:', error);
            throw error;
        }
    }

    /**
     * 设置默认执行人员为当前用户
     */
    async function setDefaultStaffToCurrentUser() {
        try {
            const currentUser = await getCurrentUser();
            if (!currentUser) {
                console.warn('无法获取当前用户信息');
                return false;
            }

            const userId = currentUser.ID || currentUser.id;
            console.log('🔧 开始设置默认执行人员:', currentUser.real_name || currentUser.name, userId);

            // 获取所有需要设置的下拉框
            const staffSelects = document.querySelectorAll('select[name="staffId"], #inline-staff, #record-staff');
            console.log('📝 找到执行人员下拉框:', staffSelects.length, '个');

            let setCount = 0;
            staffSelects.forEach((select, index) => {
                if (select.value === '' || select.value === null) {
                    select.value = String(userId);
                    // 触发change事件
                    const event = new Event('change', { bubbles: true });
                    select.dispatchEvent(event);
                    setCount++;
                    console.log(`✅ 第${index + 1}个下拉框已设置为当前用户`);
                }
            });

            console.log(`🎯 成功设置 ${setCount} 个下拉框为当前用户`);
            return setCount > 0;
        } catch (error) {
            console.error('设置默认执行人员失败:', error);
            return false;
        }
    }

    function getCustomerIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return parseInt(urlParams.get('customerId')) || window.currentCustomerId;
    }

    /**
     * 切换任务卡片的折叠状态
     */
    window.toggleTaskCard = function (taskId) {
        const card = document.querySelector(`.task-record-card[data-task-id="${taskId}"]`);
        if (!card) {
            console.error('任务卡片未找到:', taskId);
            return;
        }

        const isCollapsed = card.classList.contains('collapsed');
        const collapseIcon = card.querySelector('.collapse-toggle i');
        const collapsibleContents = card.querySelectorAll('.collapsible-content');

        if (isCollapsed) {
            // 展开
            card.classList.remove('collapsed');
            collapseIcon.classList.remove('fa-chevron-right');
            collapseIcon.classList.add('fa-chevron-down');
            collapsibleContents.forEach(content => {
                content.style.display = 'block';
            });
        } else {
            // 折叠
            card.classList.add('collapsed');
            collapseIcon.classList.remove('fa-chevron-down');
            collapseIcon.classList.add('fa-chevron-right');
            collapsibleContents.forEach(content => {
                content.style.display = 'none';
            });
        }
    };

    /**
     * 加载人员列表到下拉框
     */
    window.loadStaffToSelect = async function () {
        try {
            console.log('🔍 开始加载人员列表...');

            const response = await fetch('/api/users');
            if (!response.ok) {
                throw new Error('获取人员列表失败');
            }

            const result = await response.json();
            console.log('📋 原始API响应:', result);

            // 检查不同的数据结构
            let users = [];
            if (Array.isArray(result)) {
                users = result;
            } else if (result.data && Array.isArray(result.data)) {
                users = result.data;
            } else if (result.users && Array.isArray(result.users)) {
                users = result.users;
            } else {
                console.warn('⚠️ 无法解析用户数据结构:', result);
                users = [];
            }

            console.log('✅ 获取到人员列表:', users.length, '个用户');
            console.log('用户数据详情:', users.slice(0, 3)); // 只显示前3个用户避免日志过长

            // 获取当前用户（多重后备）
            let currentUser = null;
            try {
                if (window.currentUser) {
                    currentUser = window.currentUser;
                } else if (window.getCurrentUser) {
                    currentUser = await window.getCurrentUser();
                } else {
                    const userResponse = await fetch('/api/users/current');
                    if (userResponse.ok) {
                        const userResult = await userResponse.json();
                        currentUser = userResult.data || userResult;
                    } else {
                        // 兼容部分项目路径
                        const resp2 = await fetch('/api/user/current');
                        if (resp2.ok) {
                            const r2 = await resp2.json();
                            currentUser = r2.data || r2;
                        }
                    }
                }
                console.log('✅ 获取到当前用户:', currentUser);
            } catch (error) {
                console.warn('获取当前用户失败:', error);
            }

            // 更新所有执行人员下拉框（包括内联表单的）
            const staffSelects = document.querySelectorAll('select[name="staffId"], #inline-staff, #record-staff');
            console.log('📝 找到执行人员下拉框:', staffSelects.length, '个');

            // 等待一下确保DOM更新完成
            setTimeout(() => {
                const updatedStaffSelects = document.querySelectorAll('select[name="staffId"], #inline-staff, #record-staff');
                console.log('📝 延迟后找到执行人员下拉框:', updatedStaffSelects.length, '个');
            }, 500);

            if (staffSelects.length === 0) {
                console.warn('⚠️ 没有找到执行人员下拉框，可能DOM还未加载完成');
                return;
            }

            staffSelects.forEach((select, index) => {
                const optionsHTML = '<option value="">请选择执行人员</option>' +
                    users.map(user => {
                        const userId = user.ID || user.id;
                        const userName = user.real_name || user.realName || user.name || user.username;
                        const isSelected = currentUser && (currentUser.ID == userId || currentUser.id == userId);
                        return `<option value="${userId}" ${isSelected ? 'selected' : ''}>${userName}</option>`;
                    }).join('');

                select.innerHTML = optionsHTML;

                // 强制设置选中（再次兜底）
                if (currentUser) {
                    const cid = currentUser.ID || currentUser.id;
                    if (cid) {
                        select.value = String(cid);
                        // 触发change事件确保UI更新
                        const event = new Event('change', { bubbles: true });
                        select.dispatchEvent(event);

                        // 再次确认是否选中成功
                        setTimeout(() => {
                            if (select.value !== String(cid)) {
                                console.warn('第一次设置失败，重试设置默认用户');
                                select.value = String(cid);
                            }
                        }, 200);
                    }
                }
                console.log(`✅ 第${index + 1}个下拉框更新完成，默认选中:`, currentUser?.real_name || currentUser?.name || '无');
            });

            // 延迟一点时间再次确保设置默认用户
            setTimeout(async () => {
                await setDefaultStaffToCurrentUser();
            }, 300);

        } catch (error) {
            console.error('❌ 加载人员列表失败:', error);
            // 显示错误时保持默认选项
            const staffSelects = document.querySelectorAll('select[name="staffId"]');
            staffSelects.forEach(select => {
                select.innerHTML = '<option value="">加载失败，请刷新重试</option>';
            });
        }
    };

    // ============= 编辑随访记录功能 =============

    /**
     * 编辑随访记录
     */
    window.editFollowupRecord = async function (recordId) {
        console.log('编辑随访记录，ID:', recordId);

        try {
            // 隐藏表格，显示编辑表单
            const recordCard = document.querySelector(`[data-record-id="${recordId}"]`);
            if (recordCard) {
                const table = recordCard.querySelector('.field-table');
                const recordFilesContainer = document.getElementById(`record-files-${recordId}`);
                const editForm = recordCard.querySelector(`#edit-form-${recordId}`);

                if (table && editForm) {
                    table.style.display = 'none';
                    editForm.style.display = 'block';

                    // 隐藏查看模式的文件列表，避免与编辑模式的文件列表重复
                    if (recordFilesContainer) {
                        recordFilesContainer.style.display = 'none';
                    }

                    // 获取当前记录的数据
                    const currentContactResult = recordCard.dataset.contactResult;
                    const currentStaffId = recordCard.dataset.staffId;

                    // 加载人员选项到编辑表单，并设置当前值
                    await loadStaffToEditForm(recordId, currentStaffId);

                    // 初始化联动选择和加载已上传图片，传入当前联系结果
                    if (window.initEditQuickOptions) {
                        await window.initEditQuickOptions(recordId, currentContactResult);
                    }

                    // 初始化富文本编辑器
                    setTimeout(() => {
                        if (window.reinitTinyMCE) {
                            window.reinitTinyMCE();
                        } else if (window.initTinyMCE) {
                            window.initTinyMCE();
                        }
                    }, 100);
                }
            }
        } catch (error) {
            console.error('编辑随访记录失败:', error);
            showMessage('编辑失败: ' + error.message, 'error');
        }
    };

    /**
     * 隐藏编辑表单
     */
    window.hideEditForm = function (recordId) {
        const recordCard = document.querySelector(`[data-record-id="${recordId}"]`);
        if (recordCard) {
            const table = recordCard.querySelector('.field-table');
            const recordFilesContainer = document.getElementById(`record-files-${recordId}`);
            const editForm = recordCard.querySelector(`#edit-form-${recordId}`);

            if (table && editForm) {
                table.style.display = 'table';
                editForm.style.display = 'none';

                // 重新显示查看模式的文件列表
                if (recordFilesContainer) {
                    recordFilesContainer.style.display = 'table-row-group';
                }
            }
        }
    };

    /**
     * 保存编辑的随访记录
     */
    window.saveEditedRecord = async function (recordId) {
        try {
            const form = document.getElementById(`edit-form-${recordId}`);
            if (!form) {
                showMessage('无法找到表单', 'error');
                return;
            }

            // 获取表单数据
            const contactMethod = form.querySelector('select[name="contactMethod"]')?.value;
            const contactResult = form.querySelector('select[name="contactResult"]')?.value;
            const customerCooperation = form.querySelector('select[name="customerCooperation"]')?.value;
            const staffId = form.querySelector('select[name="staffId"]')?.value;
            const amount = form.querySelector('input[name="amount"]')?.value;
            const paymentMethod = form.querySelector('.payment-select')?.value;

            const contentTextarea = form.querySelector('textarea[name="content"]');
            let content = '';
            if (contentTextarea) {
                if (typeof tinymce !== 'undefined') {
                    const editor = tinymce.get(contentTextarea.id);
                    if (editor) {
                        content = editor.getContent();
                    } else {
                        content = contentTextarea.value?.trim();
                    }
                } else {
                    content = contentTextarea.value?.trim();
                }
            }

            // 验证必填字段
            if (!contactResult || contactResult === '请选择联系结果') {
                showMessage('请选择联系结果', 'error');
                return;
            }

            if (!staffId || staffId === '请选择执行人员' || staffId === '正在加载...') {
                showMessage('请选择执行人员', 'error');
                return;
            }

            // 构建更新数据
            const updateData = {
                contact_method: contactMethod,
                contact_result: contactResult,
                content: content || '无特殊记录'
            };

            // 可选字段
            if (customerCooperation) {
                updateData.customer_cooperation = parseInt(customerCooperation);
            }
            if (amount && amount.trim() !== '') {
                updateData.amount = parseFloat(amount);
            }
            if (paymentMethod && paymentMethod.trim() !== '') {
                updateData.payment_method = paymentMethod;
            }
            if (staffId) {
                updateData.staff_id = parseInt(staffId);
            }

            // 显示加载状态
            const submitBtn = form.querySelector('button[onclick*="saveEditedRecord"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>保存中...';
            submitBtn.disabled = true;

            const response = await fetch(`/api/followup-record/${recordId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updateData)
            });

            if (response.ok) {
                // 如果有新文件需要上传
                const newFiles = window.selectedFollowupFiles && window.selectedFollowupFiles[`edit-${recordId}`];
                if (newFiles && newFiles.length > 0) {
                    await window.uploadFollowupFiles(recordId, `edit-${recordId}`);
                }

                showMessage('随访记录更新成功', 'success');

                // 刷新数据
                if (typeof window.loadAndRenderTasks === 'function') {
                    await window.loadAndRenderTasks();
                }
            } else {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `更新失败，状态码: ${response.status}`);
            }

            // 恢复按钮状态
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;

        } catch (error) {
            console.error('保存编辑记录失败:', error);
            showMessage('保存失败: ' + error.message, 'error');
        }
    };

    /**
     * 加载人员到编辑表单
     */
    async function loadStaffToEditForm(recordId, currentStaffId) {
        try {
            const response = await fetch('/api/users');
            if (response.ok) {
                const result = await response.json();
                let users = [];
                if (Array.isArray(result)) {
                    users = result;
                } else if (result.data && Array.isArray(result.data)) {
                    users = result.data;
                }

                const staffSelect = document.getElementById(`edit-staff-${recordId}`);
                if (staffSelect && users.length > 0) {
                    const staffOptions = users.map(user => {
                        const userId = user.ID || user.id;
                        const userName = user.real_name || user.realName || user.name || user.username;
                        const selected = currentStaffId && userId == currentStaffId ? 'selected' : '';
                        return `<option value="${userId}" ${selected}>${userName}</option>`;
                    }).join('');
                    staffSelect.innerHTML = '<option value="">请选择执行人员</option>' + staffOptions;
                }
            }
        } catch (error) {
            console.error('加载编辑表单人员列表失败:', error);
        }
    }

    // ============= 筛选功能 =============

    /**
     * 切换筛选面板显示/隐藏
     */
    window.toggleFilterPanel = function () {
        const panel = document.getElementById('filterPanel');
        if (!panel) return;

        if (panel.style.display === 'none') {
            panel.style.display = 'block';
            // 加载筛选选项数据
            loadFilterOptions();
        } else {
            panel.style.display = 'none';
        }
    };

    /**
     * 加载筛选选项数据
     */
    async function loadFilterOptions() {
        try {
            // 加载人员列表到筛选下拉框
            const userResponse = await fetch('/api/users');
            if (userResponse.ok) {
                const result = await userResponse.json();
                let users = [];
                if (Array.isArray(result)) {
                    users = result;
                } else if (result.data && Array.isArray(result.data)) {
                    users = result.data;
                }

                const staffSelect = document.getElementById('filterStaff');
                if (staffSelect && users.length > 0) {
                    const staffOptions = users.map(user => {
                        const userId = user.ID || user.id;
                        const userName = user.real_name || user.realName || user.name || user.username;
                        return `<option value="${userId}">${userName}</option>`;
                    }).join('');
                    staffSelect.innerHTML = '<option value="">全部人员</option>' + staffOptions;
                }
            }

            // 加载任务类型到筛选下拉框
            const taskTypeResponse = await fetch('/followup-task-dict');
            if (taskTypeResponse.ok) {
                const taskTypes = await taskTypeResponse.json();
                const taskTypeSelect = document.getElementById('filterTaskType');
                if (taskTypeSelect && taskTypes.length > 0) {
                    const taskTypeOptions = taskTypes.map(type => {
                        return `<option value="${type.name}">${type.name}</option>`;
                    }).join('');
                    taskTypeSelect.innerHTML = '<option value="">全部类型</option>' + taskTypeOptions;
                }
            }
        } catch (error) {
            console.error('加载筛选选项失败:', error);
        }
    }

    /**
     * 应用筛选
     */
    window.applyFilter = function () {
        const taskType = document.getElementById('filterTaskType')?.value || '';
        const taskStatus = document.getElementById('filterTaskStatus')?.value || '';
        const staffId = document.getElementById('filterStaff')?.value || '';

        console.log('应用筛选条件:', { taskType, taskStatus, staffId });

        // 获取当前显示的任务数据并筛选
        filterTasks({ taskType, taskStatus, staffId });

        // 隐藏筛选面板
        document.getElementById('filterPanel').style.display = 'none';
    };

    /**
     * 清空筛选
     */
    window.clearFilter = function () {
        document.getElementById('filterTaskType').value = '';
        document.getElementById('filterTaskStatus').value = '';
        document.getElementById('filterStaff').value = '';

        // 重新加载所有任务
        filterTasks({});

        // 隐藏筛选面板
        document.getElementById('filterPanel').style.display = 'none';
    };

    /**
     * 筛选任务
     */
    function filterTasks(filters) {
        const taskCards = document.querySelectorAll('.task-record-card');
        taskCards.forEach(card => {
            let shouldShow = true;
            const dataType = (card.getAttribute('data-task-type') || '').trim();
            const dataStatus = (card.getAttribute('data-task-status') || '').trim();
            const dataStaffId = (card.getAttribute('data-staff-id') || '').trim();
            const dataStaffName = (card.getAttribute('data-staff-name') || '').trim();

            if (filters.taskType && dataType && !dataType.includes(filters.taskType)) {
                shouldShow = false;
            }
            if (filters.taskStatus && dataStatus && dataStatus !== filters.taskStatus) {
                shouldShow = false;
            }
            if (filters.staffId) {
                if (String(dataStaffId) !== String(filters.staffId) && dataStaffName) {
                    // 如果ID不匹配，尝试名称包含
                    const picked = document.querySelector('#filterStaff option[value="' + filters.staffId + '"]');
                    const pickedName = picked ? picked.textContent : '';
                    if (!pickedName || !dataStaffName.includes(pickedName)) {
                        shouldShow = false;
                    }
                } else if (!dataStaffId) {
                    shouldShow = false;
                }
            }

            card.style.display = shouldShow ? 'block' : 'none';
        });
        updateTaskCounts();
    }

    /**
     * 更新任务计数
     */
    function updateTaskCounts() {
        const containers = ['recent-tasks-list', 'future-tasks-list', 'call-records-list'];

        containers.forEach(containerId => {
            const container = document.getElementById(containerId);
            if (!container) return;

            const visibleCards = container.querySelectorAll('.task-record-card[style*="block"], .task-record-card:not([style*="none"])');
            const totalCards = container.querySelectorAll('.task-record-card');

            // 如果容器为空，显示空状态
            if (totalCards.length === 0 || visibleCards.length === 0) {
                if (totalCards.length > 0 && visibleCards.length === 0) {
                    container.innerHTML = '<div class="empty-state">无符合条件的任务</div>';
                }
            }
        });
    }

    /**
     * 切换状态下拉框显示
     */
    function toggleStatusDropdown(taskId) {
        const badge = document.getElementById(`status-badge-${taskId}`);
        const dropdown = document.getElementById(`status-menu-${taskId}`);

        if (badge && dropdown) {
            // 保存当前状态作为原始状态
            if (!dropdown.dataset.originalStatus) {
                dropdown.dataset.originalStatus = dropdown.value;
            }

            badge.classList.add('d-none');
            dropdown.classList.remove('d-none');
            dropdown.focus();

            // 解除父容器裁剪，避免被折叠容器截断
            const collapsible = dropdown.closest('.collapsible-content');
            if (collapsible) {
                dropdown.dataset.parentOverflow = collapsible.style.overflow || '';
                collapsible.style.overflow = 'visible';
            }

            // 点击其他地方时隐藏菜单，不改变状态
            const hideDropdown = (e) => {
                if (!dropdown.contains(e.target)) {
                    dropdown.classList.add('d-none');
                    badge.classList.remove('d-none');
                    // 恢复父容器overflow
                    const parent = dropdown.closest('.collapsible-content');
                    if (parent && dropdown.dataset.parentOverflow !== undefined) {
                        parent.style.overflow = dropdown.dataset.parentOverflow;
                    }
                    document.removeEventListener('click', hideDropdown);
                }
            };

            // ESC键取消
            const handleKeydown = (e) => {
                if (e.key === 'Escape') {
                    dropdown.classList.add('d-none');
                    badge.classList.remove('d-none');
                    const parent = dropdown.closest('.collapsible-content');
                    if (parent && dropdown.dataset.parentOverflow !== undefined) {
                        parent.style.overflow = dropdown.dataset.parentOverflow;
                    }
                    document.removeEventListener('click', hideDropdown);
                    document.removeEventListener('keydown', handleKeydown);
                }
            };

            setTimeout(() => {
                document.addEventListener('click', hideDropdown);
                document.addEventListener('keydown', handleKeydown);
            }, 100);
        }
    }

    /**
     * 更新任务状态
     */
    async function panelUpdateTaskStatus(taskId, newStatus) {
        console.log('🔄 开始更新任务状态:', taskId, '->', newStatus);

        // 先保存原始状态用于错误恢复
        const dropdown = document.getElementById(`status-menu-${taskId}`);
        const originalStatus = dropdown ? dropdown.dataset.originalStatus || dropdown.value : null;

        try {
            // 🎯 检查是否有待提交的通话记录（从 localStorage 读取 sessionId）
            let sessionId = null;
            try {
                const pendingCall = localStorage.getItem('pendingFollowupCall');
                if (pendingCall) {
                    const callData = JSON.parse(pendingCall);
                    // 检查是否是当前客户的通话记录
                    const urlParams = new URLSearchParams(window.location.search);
                    const currentCustomerId = parseInt(urlParams.get('customerId'));

                    if (callData.customerId === currentCustomerId && callData.sessionId) {
                        sessionId = callData.sessionId;
                        console.log('📝 从 localStorage 读取到 SessionId:', sessionId);

                        // 清空 localStorage（因为已经使用了）
                        localStorage.removeItem('pendingFollowupCall');
                        console.log('✅ 已清空 localStorage 中的通话记录');
                    }
                }
            } catch (error) {
                console.warn('读取 localStorage 失败:', error);
            }

            // 构建 URL，如果有 sessionId 则添加到查询参数
            let url = `/followup-task/${taskId}/status?status=${encodeURIComponent(newStatus)}`;
            if (sessionId) {
                url += `&sessionId=${encodeURIComponent(sessionId)}`;
                console.log('🔗 将 SessionId 添加到请求参数');
            }

            // 后端为 PATCH :id/status?status=xxx&sessionId=xxx
            const response = await fetch(url, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                }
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

            // 🎯 关键修复：更新缓存数据
            if (window.currentTaskData && Array.isArray(window.currentTaskData)) {
                const taskIndex = window.currentTaskData.findIndex(task => task.id == taskId);
                if (taskIndex !== -1) {
                    window.currentTaskData[taskIndex].status = newStatus;
                    console.log('✅ 已更新缓存中的任务状态:', taskId, '->', newStatus);
                }
            }

            // 🎯 关键修复：立即重新渲染所有任务以确保正确分类和计数
            if (typeof window.loadAndRenderTasks === 'function') {
                console.log('🔄 重新渲染任务列表');
                await window.loadAndRenderTasks();
            }

            // 显示成功消息
            if (typeof showMessage === 'function') {
                showMessage('任务状态更新成功', 'success');
            }

        } catch (error) {
            console.error('❌ 更新任务状态失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('更新任务状态失败：' + error.message, 'error');
            } else {
                alert('更新任务状态失败：' + error.message);
            }

            // 恢复原状态
            if (dropdown && originalStatus) {
                // 恢复缓存数据
                if (window.currentTaskData && Array.isArray(window.currentTaskData)) {
                    const taskIndex = window.currentTaskData.findIndex(task => task.id == taskId);
                    if (taskIndex !== -1) {
                        window.currentTaskData[taskIndex].status = originalStatus;
                    }
                }
                updateTaskStatusInUI(taskId, originalStatus);
            }
        }
    }

    /**
     * 更新UI中的任务状态显示
     */
    function updateTaskStatusInUI(taskId, newStatus) {
        console.log('🎨 更新UI状态显示:', taskId, '->', newStatus);

        // 更新任务卡片中的状态显示
        const badge = document.getElementById(`status-badge-${taskId}`);
        const dropdown = document.getElementById(`status-menu-${taskId}`);

        if (badge) {
            badge.className = `status-badge status-${newStatus}`;
            badge.innerHTML = `${getTaskStatusText(newStatus)} <i class="fas fa-chevron-down ms-1"></i>`;
            console.log('✅ 更新状态徽章:', badge.className);

            // 确保状态菜单隐藏，徽章显示
            if (dropdown) {
                dropdown.classList.add('d-none');
                badge.classList.remove('d-none');
            }
        } else {
            console.warn('⚠️ 未找到状态徽章元素:', `status-badge-${taskId}`);
        }

        // 更新任务卡片右上角的状态徽章 - 使用更精确的选择器
        const taskCard = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskCard) {
            console.log('✅ 找到任务卡片:', taskCard);

            // 查找右上角状态徽章
            const headerStatusBadge = taskCard.querySelector('.task-status-badge');
            if (headerStatusBadge) {
                headerStatusBadge.className = `task-status-badge status-${newStatus}`;
                headerStatusBadge.textContent = getTaskStatusText(newStatus);
                console.log('✅ 更新任务卡片右上角状态:', headerStatusBadge.textContent);
            } else {
                console.warn('⚠️ 未找到右上角状态徽章');
            }

            // 查找任务标题中的状态显示
            const titleStatusSpan = taskCard.querySelector('.task-title .task-status');
            if (titleStatusSpan) {
                titleStatusSpan.className = `task-status status-${newStatus}`;
                titleStatusSpan.textContent = getTaskStatusText(newStatus);
                console.log('✅ 更新任务标题状态:', titleStatusSpan.textContent);
            }
        } else {
            console.warn('⚠️ 未找到任务卡片:', taskId);
        }

        // 如果有任务详情模态框打开，也要更新
        const modal = document.getElementById('taskDetailModal');
        if (modal && !modal.classList.contains('d-none') && modal.style.display !== 'none') {
            const modalStatusElement = modal.querySelector('#task-status-display');
            if (modalStatusElement) {
                modalStatusElement.innerHTML = `<span class="status-badge status-${newStatus}">${getTaskStatusText(newStatus)}</span>`;
                console.log('✅ 更新模态框状态显示');
            }
        }
    }

    // 注释：删除旧的moveTaskToCategory、updateTaskCounts、checkAndShowEmptyState函数
    // 现在使用window.loadAndRenderTasks()统一处理任务渲染和计数更新

    // 导出到全局
    window.panelUpdateTaskStatus = panelUpdateTaskStatus;
    window.toggleStatusDropdown = toggleStatusDropdown;
    window.updateTaskStatusInUI = updateTaskStatusInUI;
    window.handleStatusOptionClick = function (taskId, value) {
        panelUpdateTaskStatus(taskId, value);
    }

    // ========== SessionId 关联功能：确认对话框 ==========
    /**
     * 显示待提交通话记录的确认对话框
     * @param {Object} pendingCall - 待提交的通话记录
     * @param {Function} callback - 回调函数，返回用户选择
     */
    function showPendingCallConfirm(pendingCall, callback) {
        const modalHtml = `
            <div class="modal fade" id="pendingCallModal" tabindex="-1" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header border-0 pb-2">
                            <h6 class="modal-title fw-bold text-warning">
                                <i class="fas fa-exclamation-triangle me-2"></i>未提交的随访记录
                            </h6>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="关闭" id="pending-call-close"></button>
                        </div>
                        <div class="modal-body pt-2">
                            <p class="mb-2">检测到上一个客户的随访记录未提交：</p>
                            <div class="alert alert-info mb-3">
                                <strong>客户姓名：</strong>${pendingCall.customerName}<br>
                                <strong>客户ID：</strong>${pendingCall.customerId}<br>
                                <strong>通话时间：</strong>${new Date(pendingCall.timestamp).toLocaleString('zh-CN')}
                            </div>
                            <p class="text-muted small mb-0">请选择如何处理这条记录：</p>
                        </div>
                        <div class="modal-footer border-0 pt-2">
                            <button type="button" class="btn btn-secondary" id="pending-call-cancel">
                                <i class="fas fa-times me-1"></i>取消
                            </button>
                            <button type="button" class="btn btn-warning" id="pending-call-discard">
                                <i class="fas fa-trash me-1"></i>不保存上一个随访
                            </button>
                            <button type="button" class="btn btn-primary" id="pending-call-submit">
                                <i class="fas fa-external-link-alt me-1"></i>去提交
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const existingModal = document.getElementById('pendingCallModal');
        if (existingModal) {
            existingModal.remove();
        }

        document.body.insertAdjacentHTML('beforeend', modalHtml);

        const modalElement = document.getElementById('pendingCallModal');
        const modal = new bootstrap.Modal(modalElement);

        document.getElementById('pending-call-cancel').addEventListener('click', () => {
            callback('cancel');
            modal.hide();
        });

        document.getElementById('pending-call-discard').addEventListener('click', () => {
            callback('discard');
            modal.hide();
        });

        document.getElementById('pending-call-submit').addEventListener('click', () => {
            callback('goToSubmit');
            modal.hide();
        });

        document.getElementById('pending-call-close').addEventListener('click', () => {
            callback('cancel');
            modal.hide();
        });

        modalElement.addEventListener('hidden.bs.modal', () => {
            modalElement.remove();
        });

        modal.show();
    }
    // ========== SessionId 关联功能结束 ==========

    /**
     * 将数据库返回的时间字符串按本地时区格式化为 "YYYY-MM-DD HH:mm:ss"。
     * 如果无法解析则原样返回输入值。
     */
    function formatDbTime(raw) {
        if (raw == null || raw === '') return '';
        try {
            const d = new Date(raw);
            if (isNaN(d.getTime())) return String(raw);
            const pad = (n) => String(n).padStart(2, '0');
            return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
        } catch (err) {
            return String(raw);
        }
    }

    /**
     * 打开指定随访任务的操作记录模态框
     * @param {string} taskId
     */
    async function openOperationLogs(taskId) {
        if (!taskId) return;
        // 创建模态框 HTML（如果已存在则替换）
        const modalId = 'operationLogsModal';
        const existing = document.getElementById(modalId);
        if (existing) existing.remove();

        const modalHtml = `
            <div class="modal fade" id="${modalId}" tabindex="-1" aria-hidden="true">
              <div class="modal-dialog modal-lg modal-dialog-scrollable">
                <div class="modal-content">
                  <div class="modal-header">
                    <h5 class="modal-title">操作记录</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="关闭"></button>
                  </div>
                  <div class="modal-body">
                    <div id="operationLogsContainer" class="operation-logs-container">
                      <div class="text-center text-muted py-3">正在加载...</div>
                    </div>
                  </div>
                  <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                  </div>
                </div>
              </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        const modalElement = document.getElementById(modalId);
        const modal = new bootstrap.Modal(modalElement);
        modal.show();

        try {
            const resp = await fetch(`/statistics/followup-operation-log/task/${encodeURIComponent(taskId)}`);
            const json = await resp.json();
            const container = document.getElementById('operationLogsContainer');
            container.innerHTML = '';
            if (json.code !== 200) {
                container.innerHTML = `<div class="text-danger">加载失败：${json.message || json.error}</div>`;
                return;
            }
            let items = json.data || [];
            // 将展示顺序调整为从晚到早（最新的在上方）
            if (Array.isArray(items) && items.length > 1) {
                items = items.slice().reverse();
            }
            if (!items || items.length === 0) {
                container.innerHTML = `<div class="text-center text-muted py-3">无操作记录</div>`;
                return;
            }
            // 构建时间线（从早到晚，items 已按时间正序返回）
            const timeline = document.createElement('div');
            timeline.className = 'operation-timeline';
            const list = document.createElement('div');
            list.className = 'timeline-list';
            items.forEach(it => {
                const row = document.createElement('div');
                row.className = 'timeline-item d-flex';

                // 内容列：将时间也放入卡片内显示，避免左侧空白
                const contentCol = document.createElement('div');
                contentCol.className = 'timeline-content';
                // 操作时间（卡片内显示）
                const timeInCard = document.createElement('div');
                timeInCard.className = 'fw-semibold mb-1';
                timeInCard.textContent = '操作时间：' + formatDbTime(it.create_time);
                contentCol.appendChild(timeInCard);
                const opName = document.createElement('div');
                opName.className = 'fw-semibold';
                opName.textContent = '操作人：' + (it.operator_name || (it.operator_id != null ? String(it.operator_id) : '未知'));
                const desc = document.createElement('div');
                desc.className = 'text-muted';
                // 安全处理描述，去除标签并逐点展示
                const raw = it.description || '';
                const cleaned = String(raw).replace(/&nbsp;/gi, ' ').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
                const parts = cleaned.split('；').length > 1 ? cleaned.split('；') :
                              (cleaned.split(';').length > 1 ? cleaned.split(';') : cleaned.split(/\r?\n/));
                if (!parts || parts.length === 0) {
                    desc.textContent = cleaned;
                } else {
                    // 插入样式，隐藏可能的时间线小圆点，并美化条目
                    const modalContent = document.getElementById(modalId).querySelector('.modal-content');
                    if (modalContent && !modalContent.querySelector('.operation-logs-style')) {
                        const styleEl = document.createElement('style');
                        styleEl.className = 'operation-logs-style';
                        styleEl.textContent = `
                          #${modalId} .timeline-item::before { display: none !important; }
                          #${modalId} .change-line { margin-bottom: 8px; color: #374151; line-height: 1.5; }
                          #${modalId} .change-line .field { font-weight: 600; margin-right: 6px; }
                          #${modalId} .change-line .old { color: #6b7280; margin-right: 6px; }
                          #${modalId} .change-line .new { color: #111827; font-weight: 600; margin-left: 6px; }
                          #${modalId} .change-line .arrow { color: #2b7cff; margin: 0 6px; }
                        `;
                        modalContent.insertBefore(styleEl, modalContent.firstChild);
                    }
                    parts.forEach(p => {
                        const t = p.trim();
                        if (!t) return;
                        const line = document.createElement('div');
                        line.className = 'change-line';
                        // 尝试多种匹配模式，优先中文“由...修改为...”形式，然后“修改为”，再处理已有箭头或其它常见形式
                        let matched = false;
                        // 1) 字段由旧值修改为新值
                        let m = t.match(/^(.*?)由(.*?)修改为(.*)$/);
                        if (m) {
                            const field = m[1].trim();
                            const oldVal = m[2].trim() || '无';
                            const newVal = m[3].trim() || '';
                            renderFieldChangeLine(line, field, oldVal, newVal);
                            matched = true;
                        }
                        if (!matched) {
                            // 2) 字段修改为新值（无旧值）
                            m = t.match(/^(.*?)修改为(.*)$/);
                            if (m) {
                                const field = m[1].trim();
                                const oldVal = '无';
                                const newVal = m[2].trim();
                                renderFieldChangeLine(line, field, oldVal, newVal);
                                matched = true;
                            }
                        }
                        if (!matched) {
                            // 3) 已经是 field:old->new 的形式
                            m = t.match(/^(.*?):\s*(.*?)\s*[-–—>→]+\s*(.*)$/);
                            if (m) {
                                const field = m[1].trim();
                                const oldVal = m[2].trim() || '无';
                                const newVal = m[3].trim();
                                renderFieldChangeLine(line, field, oldVal, newVal);
                                matched = true;
                            }
                        }
                        if (!matched) {
                            // 4) 其它通用“从...改为...”形式
                            m = t.match(/^(.*?)从(.*?)改为(.*)$/);
                            if (m) {
                                const field = m[1].trim();
                                const oldVal = m[2].trim() || '无';
                                const newVal = m[3].trim();
                                renderFieldChangeLine(line, field, oldVal, newVal);
                                matched = true;
                            }
                        }
                        if (!matched) {
                            // 5) 回退：原样显示
                            line.textContent = t;
                        }
                        desc.appendChild(line);
                    });
                    /**
                     * Helper: 在行元素中渲染 "字段: 旧 -> 新" 样式
                     */
                    function renderFieldChangeLine(container, field, oldVal, newVal) {
                        const spanField = document.createElement('span');
                        spanField.className = 'field';
                        spanField.textContent = field + ':';
                        const spanOld = document.createElement('span');
                        spanOld.className = 'old';
                        spanOld.textContent = oldVal;
                        const arrow = document.createElement('i');
                        arrow.className = 'fas fa-arrow-right arrow';
                        const spanNew = document.createElement('span');
                        spanNew.className = 'new';
                        spanNew.textContent = newVal;
                        container.appendChild(spanField);
                        container.appendChild(spanOld);
                        container.appendChild(arrow);
                        container.appendChild(spanNew);
                    }
                }
                contentCol.appendChild(opName);
                contentCol.appendChild(desc);

                row.appendChild(contentCol);
                list.appendChild(row);
                // 分隔线
                const hr = document.createElement('hr');
                hr.style.margin = '8px 0';
                list.appendChild(hr);
            });

            timeline.appendChild(list);
            container.appendChild(timeline);
        } catch (err) {
            const container = document.getElementById('operationLogsContainer');
            if (container) container.innerHTML = `<div class="text-danger">加载异常，请重试</div>`;
            console.error('获取操作记录失败', err);
        }
    }

    // 将 openOperationLogs 暴露到全局，便于模板内按钮调用
    window.openOperationLogs = openOperationLogs;

    console.log('✅ 随访操作面板功能模块加载完成 - 使用新的统一渲染方案');
})();

// 异步填充重要异常结果任务面板卡片内的 AB 类明细
// 在任务卡片渲染后调用，不阻塞主流程
(function initABDetailForPanelCards() {
    const _abPanelCache = {};

    async function fetchABDetails(orderId) {
        if (_abPanelCache[orderId] !== undefined) return _abPanelCache[orderId];
        try {
            const resp = await fetch(`/api/abnormal-statistics/order/${orderId}/details`);
            if (!resp.ok) { _abPanelCache[orderId] = []; return []; }
            const json = await resp.json();
            _abPanelCache[orderId] = (json.success && Array.isArray(json.data)) ? json.data : [];
        } catch (e) {
            _abPanelCache[orderId] = [];
        }
        return _abPanelCache[orderId];
    }

    function renderABDetail(batches) {
        if (!batches.length) return '<span style="color:#94a3b8;">暂无AB类异常明细</span>';
        let html = '';
        batches.forEach(batch => {
            const isA = (batch.classificationType || '').toUpperCase() === 'A';
            const color = isA ? '#ef4444' : '#f59e0b';
            const label = isA ? 'A类' : 'B类';
            html += `<div style="margin-bottom:5px;">
                <span style="font-weight:700;color:${color};margin-right:4px;">${label}</span>
                <span style="color:#64748b;font-size:0.78rem;">${batch.examCategoryName || ''}</span>`;
            if (Array.isArray(batch.items) && batch.items.length) {
                html += `<ul style="margin:3px 0 0 10px;padding:0;list-style:disc;color:#374151;">`;
                batch.items.forEach(item => {
                    html += `<li style="margin-bottom:2px;line-height:1.4;">
                        <span style="font-weight:600;">${item.itemName || ''}</span>
                        ${item.result ? `<span style="color:#6b7280;"> — ${item.result}</span>` : ''}
                        ${item.reason ? `<div style="color:#9ca3af;font-size:0.75rem;margin-left:2px;">依据：${item.reason}</div>` : ''}
                    </li>`;
                });
                html += `</ul>`;
            }
            html += `</div>`;
        });
        return html;
    }

    async function loadABDetailsForPanelCards(container) {
        const sections = (container || document).querySelectorAll('.ab-detail-panel-section[data-order-id]');
        if (!sections.length) return;
        for (const section of sections) {
            const orderId = section.dataset.orderId;
            const batches = await fetchABDetails(orderId);
            section.innerHTML = renderABDetail(batches);
        }
    }

    // 暴露给外部以便在渲染完成后调用
    window.loadABDetailsForPanelCards = loadABDetailsForPanelCards;

    // 使用 MutationObserver 监听 DOM，自动填充新增的 ab-detail-panel-section
    const observer = new MutationObserver((mutations) => {
        let hasSections = false;
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === 1) {
                    if (node.classList && node.classList.contains('ab-detail-panel-section')) hasSections = true;
                    else if (node.querySelectorAll && node.querySelectorAll('.ab-detail-panel-section[data-order-id]').length) hasSections = true;
                }
            });
        });
        if (hasSections) {
            setTimeout(() => loadABDetailsForPanelCards(document), 100);
        }
    });

    document.addEventListener('DOMContentLoaded', () => {
        const observeTarget = document.body || document.documentElement;
        observer.observe(observeTarget, { childList: true, subtree: true });
        // 页面初始加载时也尝试填充
        loadABDetailsForPanelCards(document).catch(() => {});
    });
})();

// 注：为操作记录按钮增加更明显的灰色边框、阴影，并修复与其他按钮对齐问题
if (!document.getElementById('operation-record-btn-style')) {
    const style = document.createElement('style');
    style.id = 'operation-record-btn-style';
    style.textContent = `
      /* 确保任务卡片底部的所有按钮垂直居中（不改变颜色），并单独调整操作记录按钮边框 */
      .task-card-footer .btn { display: inline-flex !important; align-items: center !important; justify-content: center !important; }
      .task-card-footer .btn i { line-height: 1 !important; vertical-align: middle !important; }
      .operation-record-btn {
        padding: 8px 16px !important;
        font-size: 13px !important;
        border-radius: 8px !important;
        background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%) !important;
        border: 1px solid #6b7280 !important; /* 深灰边框，仅作用于操作记录按钮 */
        color: #6c757d !important;
        box-shadow: 0 1px 3px rgba(0,0,0,0.05) !important;
        display: inline-flex !important;
        align-items: center !important;
        gap: 8px !important;
        font-weight: 500 !important;
        min-height: 36px !important;
        height: auto !important;
        line-height: 1 !important;
      }
      .operation-record-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.12) !important;
      }
    `;
    document.head.appendChild(style);
}

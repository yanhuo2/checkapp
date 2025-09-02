/**
 * 随访操作面板功能模块
 * 迁移自customer-health.ejs中的随访任务加载、统计数据、任务列表渲染等功能
 */

(function() {
    'use strict';
    
    console.log('🚀 随访操作面板功能模块加载中...');

    // 等待DOM加载完成
    document.addEventListener('DOMContentLoaded', async function() {
        console.log('🚀 直接初始化随访任务功能');
        
        const urlParams = new URLSearchParams(window.location.search);
        const customerId = parseInt(urlParams.get('customerId'));
        
        if (!customerId) {
            console.warn('没有客户ID，无法加载随访任务');
            return;
        }
        
        try {
                    // 先清空计数显示加载状态
        updateTaskNavigationCounts(0, 0);
            
            console.log('📡 请求任务数据，客户ID:', customerId);
            const response = await fetch(`/followup-task/by-customer?customerId=${customerId}`);
            if (!response.ok) {
                throw new Error(`API请求失败: ${response.status}`);
            }
            
            const tasks = await response.json();
            console.log('✅ 获取到任务数据:', tasks.length, '个');
            
            // 缓存任务数据供模态框使用（确保即使为空数组也进行缓存）
            window.currentTaskData = tasks || [];
            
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
    
    // 重新加载和渲染任务
    window.loadAndRenderTasks = async function() {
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
        
        // 更新导航计数
        updateTaskNavigationCounts(recentTasks.length, completedTasks.length);
        
        // 如果日历已初始化，刷新日历数据
        if (window.calendar && typeof initCalendar === 'function') {
            console.log('🗓️ 刷新日历数据');
            initCalendar();
        }
        
        // TCCC 现在改为延迟初始化，仅在用户点击拨号按钮时才初始化
    };
    
    // 初始化拖拽功能
    window.initializeResizers = function() {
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
        const taskCardsHTML = tasksWithRecords.map(taskData => generateTaskWithRecordCard(taskData, type)).join('');
        container.innerHTML = taskCardsHTML;
        console.log(`✅ ${type} 任务渲染完成，${tasks.length} 个任务`);
    }
    
    /**
     * 加载随访统计数据
     */
    window.loadFollowupStatistics = async function(customerId) {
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
    window.refreshFollowupData = async function() {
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
        
        // 生成记录部分的HTML
        let recordsHTML = '';
        if (records && records.length > 0) {
            recordsHTML = records.map(record => {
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
                    <div class="followup-record-item">
                        <div class="record-header">
                            <div class="record-title">
                                <i class="${getContactMethodIcon(record.contactMethod)} me-2"></i>
                                <span>${contactMethodText}</span>
                            </div>
                            <div class="record-actions">
                                <span class="record-time">${createTimeStr}</span>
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
                                    <td>配合度</td>
                                    <td><i class="fas fa-star text-warning me-1"></i>${cooperationText}</td>
                                </tr>
                            ` : ''}
                            ${record.content ? `
                                <tr>
                                    <td>记录内容</td>
                                    <td><i class="fas fa-file-alt text-secondary me-1"></i>${record.content}</td>
                                </tr>
                            ` : ''}
                        </table>
                        <div class="record-footer">
                            <button class="btn btn-outline-primary btn-xs" onclick="viewFollowupRecord(${record.id})">
                                <i class="fas fa-eye me-1"></i>查看详情
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        } else {
            recordsHTML = `
                <div class="no-records">
                    <i class="fas fa-info-circle text-muted"></i>
                    <span class="text-muted">暂无随访记录</span>
                </div>
            `;
        }
        
        return `
            <div class="task-record-card ${isOrphan ? 'orphan-record' : ''}" data-task-id="${task.id}">
                <!-- 上半部分：随访任务信息 -->
                <div class="task-section">
                    <div class="task-card-header ${isOrphan ? 'orphan-header' : ''}">
                        <div class="task-title">
                            <i class="${isOrphan ? 'fas fa-file-medical' : 'fas fa-calendar-check'}"></i>
                            <span>${task.followup_type_name || '随访任务'}</span>
                            ${isOrphan ? '<span class="orphan-badge">独立记录</span>' : ''}
                        </div>
                        <div class="task-status-badge ${isOrphan ? 'status-completed' : getTaskStatusClass(task.status).replace('badge ', '').replace('bg-', 'status-').replace('text-white', '').replace('text-dark', '').trim()}">
                            ${isOrphan ? '记录' : getTaskStatusText(task.status)}
                        </div>
                    </div>
                    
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
                                <td><i class="fas fa-flag text-warning me-1"></i><span class="priority-badge priority-${task.priority || 'normal'}">${priorityText}</span></td>
                            </tr>
                            ${task.notes ? `
                                <tr>
                                    <td>备注</td>
                                    <td><i class="fas fa-sticky-note text-info me-1"></i>${task.notes}</td>
                                </tr>
                            ` : ''}
                        </table>
                    </div>
                    
                    <div class="task-card-footer">
                        ${type !== 'completed' ? `
                            <button class="btn btn-primary btn-sm" onclick="executeTask('${task.id}')">
                                <i class="fas fa-play me-1"></i>执行任务
                            </button>
                        ` : ''}
                        <button class="btn btn-outline-primary btn-sm" onclick="viewTask('${task.id}')">
                            <i class="fas fa-eye me-1"></i>查看详情
                        </button>
                    </div>
                </div>
                
                <!-- 下半部分：随访记录信息 -->
                <div class="records-section">
                    <div class="records-header">
                        <h6><i class="fas fa-file-medical me-2"></i>随访记录 ${records.length > 0 ? `(${records.length}条)` : ''}</h6>
                    </div>
                    <div class="records-content">
                        ${recordsHTML}
                    </div>
                    <div class="records-footer">
                        <button class="btn btn-primary btn-sm" onclick="addFollowupRecord('${task.id}')">
                            <i class="fas fa-plus me-1"></i>追加随访记录
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    // 获取联系方式图标
    function getContactMethodIcon(method) {
        const iconMap = {
            'phone': 'fas fa-phone',
            'enterprise-wechat': 'fab fa-weixin',
            'sms': 'fas fa-sms',
            'video': 'fas fa-video',
            'other': 'fas fa-ellipsis-h'
        };
        return iconMap[method] || 'fas fa-phone';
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
    
    // 添加随访记录函数
    window.addFollowupRecord = async function(taskId) {
        console.log('添加随访记录，任务ID:', taskId);
        
        try {
            // 获取当前登录用户信息
            const currentUser = await getCurrentUser();
            
            // 显示创建随访记录模态框
            const modal = document.getElementById('recordDetailModal');
            if (modal) {
                // 重置模态框为创建模式
                resetModalToCreateMode(modal);
                
                // 先加载必要的选项数据
                await loadRecordModalOptions();
                
                const bsModal = new bootstrap.Modal(modal);
                
                // 预设任务ID
                const taskSelect = document.getElementById('record-related-task');
                if (taskSelect) {
                    taskSelect.value = taskId;
                    // 触发任务选择事件以加载任务信息
                    if (typeof loadTaskInfo === 'function') {
                        await loadTaskInfo();
                    }
                }
                
                // 预设执行人员
                if (currentUser) {
                    const staffSelect = document.getElementById('record-staff');
                    if (staffSelect) {
                        const currentUserId = currentUser.ID || currentUser.id;
                        if (currentUserId) {
                            staffSelect.value = currentUserId;
                        }
                    }
                }
                
                bsModal.show();
            } else {
                console.error('随访记录模态框未找到');
                if (typeof showMessage === 'function') {
                    showMessage('无法打开随访记录创建窗口', 'error');
                }
            }
        } catch (error) {
            console.error('打开随访记录模态框失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('打开随访记录创建窗口失败', 'error');
            }
        }
    }

    // 查看随访记录详情
    window.viewFollowupRecord = async function(recordId) {
        console.log('查看随访记录详情，记录ID:', recordId);
        
        try {
            // 获取记录详情
            const response = await fetch(`/api/followup-record/${recordId}`);
            if (!response.ok) {
                throw new Error(`获取记录详情失败: ${response.status}`);
            }
            
            const recordData = await response.json();
            const record = recordData.data || recordData;
            
            // 显示随访记录详情模态框
            const modal = document.getElementById('recordDetailModal');
            if (modal) {
                // 设置为编辑模式
                setModalToEditMode(modal, recordId);
                
                // 先加载必要的选项数据
                await loadRecordModalOptions();
                
                // 填充表单数据
                await populateRecordForm(record);
                
                const bsModal = new bootstrap.Modal(modal);
                bsModal.show();
            } else {
                console.error('随访记录模态框未找到');
                if (typeof showMessage === 'function') {
                    showMessage('无法打开随访记录详情窗口', 'error');
                }
            }
        } catch (error) {
            console.error('查看随访记录详情失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('获取随访记录详情失败', 'error');
            }
        }
    }

    // 执行任务
    window.executeTask = function(taskId) {
        console.log('执行任务，任务ID:', taskId);
        
        // 显示执行方式选择模态框或直接跳转到执行界面
        const task = window.currentTaskData?.find(t => t.id == taskId);
        if (task) {
            // 可以添加任务执行逻辑，比如：
            // 1. 显示任务执行模态框
            // 2. 直接跳转到外呼界面
            // 3. 显示任务详情并允许添加记录
            
            // 这里先简单地添加一条随访记录
            window.addFollowupRecord(taskId);
        } else {
            console.error('未找到任务数据');
            if (typeof showMessage === 'function') {
                showMessage('任务信息不存在', 'error');
            }
        }
    }

    // 查看任务详情
    window.viewTask = function(taskId) {
        console.log('查看任务详情，任务ID:', taskId);
        showTaskDetailModal(taskId);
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
                alert('任务不存在');
            }
            return;
        }
        
        console.log('找到任务数据:', task);
        
        // 日期时间格式化函数
        function formatDateTimeLocal(dateStr) {
            if (!dateStr) return '';
            try {
                const date = new Date(dateStr);
                // 获取本地时间的ISO字符串（去掉时区信息）
                const offset = date.getTimezoneOffset();
                const localDate = new Date(date.getTime() - (offset * 60 * 1000));
                return localDate.toISOString().slice(0, 16);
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
                                    <label class="form-label">备注</label>
                                    <textarea class="form-control" id="editTaskNotes" name="notes" rows="3" 
                                              placeholder="请描述任务的具体内容和要求">${task.notes || ''}</textarea>
                                </div>
                                
                                <input type="hidden" id="editTaskId" value="${task.id}">
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-danger" onclick="deleteTask('${task.id}')" style="margin-right: auto;">
                                <i class="fas fa-trash me-1"></i>删除任务
                            </button>
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                <i class="fas fa-times me-1"></i>关闭
                            </button>
                            <button type="button" class="btn btn-primary" onclick="saveTaskDetails()">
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
    }

    // 更新任务导航计数
    window.updateTaskNavigationCounts = function(recentCount, completedCount, futureCount = 0) {
        console.log('📊 更新任务计数:', {recent: recentCount, completed: completedCount, future: futureCount});
        
        // 更新待办任务计数
        const recentCountEl = document.getElementById('recent-nav-count');
        if (recentCountEl) recentCountEl.textContent = recentCount;
        
        // 更新已完成任务计数  
        const completedCountEl = document.getElementById('completed-nav-count');
        if (completedCountEl) completedCountEl.textContent = completedCount;
        
        // 更新将来任务计数（如果存在）
        const futureCountEl = document.getElementById('future-nav-count');
        if (futureCountEl) futureCountEl.textContent = futureCount;
    };

    // 获取空任务列表HTML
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
    window.saveTaskDetails = async function() {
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
            notes: document.getElementById('editTaskNotes').value || null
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
    window.deleteTask = async function(taskId) {
        if (!confirm('确定要删除这个任务吗？此操作不可撤销。')) {
            return;
        }
        
        try {
            const response = await fetch(`/followup-task/${taskId}`, {
                method: 'DELETE'
            });
            
            if (!response.ok) {
                throw new Error(`删除失败: ${response.status} ${response.statusText}`);
            }
            
            console.log('任务删除成功:', taskId);
            showMessage('任务删除成功', 'success');
            
            // 首先关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('taskDetailsModal'));
            if (modal) {
                modal.hide();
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

    // 辅助函数 - 获取当前用户
    async function getCurrentUser() {
        // 这个函数需要根据实际的用户管理系统来实现
        // 可能从localStorage、sessionStorage或API获取
        return null;
    }

    // 辅助函数 - 重置模态框为创建模式
    function resetModalToCreateMode(modal) {
        // 这个函数需要根据实际的模态框结构来实现
        console.log('重置模态框为创建模式');
    }

    // 辅助函数 - 设置模态框为编辑模式
    function setModalToEditMode(modal, recordId) {
        // 这个函数需要根据实际的模态框结构来实现
        console.log('设置模态框为编辑模式，记录ID:', recordId);
    }

    // 辅助函数 - 加载记录模态框选项
    async function loadRecordModalOptions() {
        // 这个函数需要根据实际需要加载的选项来实现
        console.log('加载记录模态框选项');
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
            const response = await fetch('/followup-task-dict');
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
                select.addEventListener('change', function() {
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
            window.validateEditTaskTimes = function() {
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
     * 获取当前登录用户信息
     * @returns {Promise<Object|null>} 用户信息对象或null
     */
    window.getCurrentUser = async function() {
        try {
            // 优先从 localStorage 获取
            const userStr = localStorage.getItem('currentUser');
            if (userStr) {
                return JSON.parse(userStr);
            }
            
            // 从全局变量获取
            if (window.user) {
                return {
                    ID: window.user.id,
                    id: window.user.id,
                    name: window.user.name,
                    username: window.user.name,
                    Name: window.user.name
                };
            }
            
            // 尝试从服务器获取
            const response = await fetch('/api/users/current');
            if (response.ok) {
                const user = await response.json();
                localStorage.setItem('currentUser', JSON.stringify(user));
                return user;
            }
        } catch (error) {
            console.warn('获取当前用户信息失败:', error);
        }
        return null;
    };

    // ===========================================
    // 随访记录模态框相关函数
    // ===========================================
    
    /**
     * 添加随访记录函数
     * @param {string|number} taskId - 任务ID
     */
    window.addFollowupRecord = async function(taskId) {
        console.log('添加随访记录，任务ID:', taskId);
        
        try {
            // 获取当前登录用户信息
            const currentUser = await getCurrentUser();
            
            // 显示创建随访记录模态框
            const modal = document.getElementById('recordDetailModal');
            if (modal) {
                // 重置模态框为创建模式
                resetModalToCreateMode(modal);
                
                // 先加载必要的选项数据
                await loadRecordModalOptions();
                
                const bsModal = new bootstrap.Modal(modal);
                
                // 监听模态框显示事件，在显示后设置值
                modal.addEventListener('shown.bs.modal', async function onShown() {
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
                    
                    // 移除事件监听器，避免重复触发
                    modal.removeEventListener('shown.bs.modal', onShown);
                });
                
                bsModal.show();
            } else {
                console.error('找不到随访记录模态框');
                showMessage('模态框未找到，请检查页面配置', 'error');
            }
        } catch (error) {
            console.error('获取用户信息失败:', error);
            showMessage('获取用户信息失败: ' + error.message, 'error');
        }
    };
    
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
            saveBtnReset.onclick = function() {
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
            const response = await fetch('/api/users');
            if (response.ok) {
                const users = await response.json();
                const select = document.getElementById('record-staff');
                if (select) {
                    // 保存当前选中的值
                    const currentValue = select.value;
                    select.innerHTML = '<option value="">请选择执行人员</option>';
                    
                    // 过滤启用的用户
                    const activeUsers = users.filter(user => user.enable !== false);
                    activeUsers.forEach(user => {
                        const option = document.createElement('option');
                        option.value = user.ID || user.id;
                        option.textContent = `${user.name} (${user.role_name || user.role || '员工'})`;
                        select.appendChild(option);
                    });
                    
                    // 恢复之前选中的值
                    if (currentValue) {
                        select.value = currentValue;
                    }
                }
            }
        } catch (error) {
            console.error('加载执行人员失败:', error);
        }
    }
    
    /**
     * 加载任务信息并显示在模态框中
     */
    window.loadTaskInfo = async function() {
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
                        
                        // 任务权重
                        const taskWeightDisplay = document.getElementById('task-weight-display');
                        if (taskWeightDisplay) {
                            const weightScore = task.weight_score || task.weightScore || task.weight;
                            taskWeightDisplay.textContent = weightScore ? `${weightScore}分` : '-';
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
                        
                        // 所属订单
                        const taskOrderDisplay = document.getElementById('task-order-display');
                        if (taskOrderDisplay) {
                            if (task.order_info) {
                                // 如果有详细订单信息，显示体检套餐+时间+订单号格式
                                const pkgName = task.order_info.pkgName || task.order_info.pkg_name || '体检套餐';
                                const orderTime = task.order_info.orderTime || task.order_info.order_time;
                                const orderCode = task.order_info.orderCode || task.order_info.order_code || task.order_id;
                                
                                let orderText = pkgName;
                                if (orderTime) {
                                    const timeStr = new Date(orderTime).toLocaleDateString('zh-CN');
                                    orderText += ` ${timeStr}`;
                                }
                                if (orderCode) {
                                    orderText += ` 订单号:${orderCode}`;
                                }
                                taskOrderDisplay.textContent = orderText;
                            } else if (task.order_id) {
                                taskOrderDisplay.textContent = `订单 #${task.order_id}`;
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
                            taskNotesDisplay.textContent = task.notes || '-';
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
    window.viewFollowupRecord = async function(recordId) {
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
            const modal = document.getElementById('recordDetailModal');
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
                    
                    const contentField = modal.querySelector('#record-content');
                    if (contentField) {
                        contentField.value = record.content || '';
                        console.log('设置记录内容长度:', (record.content || '').length);
                    }
                }, 100);
                
                // 显示模态框
                const bsModal = new bootstrap.Modal(modal);
                bsModal.show();
                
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
    window.updateFollowupRecord = async function(recordId) {
        console.log('更新随访记录，记录ID:', recordId);
        
        try {
            const modal = document.getElementById('recordDetailModal');
            if (!modal) {
                throw new Error('模态框未找到');
            }
            
            // 获取表单数据
            const formData = {
                id: recordId,
                taskId: modal.querySelector('#record-related-task')?.value || null,
                staffId: modal.querySelector('#record-staff')?.value || null,
                contactMethod: modal.querySelector('#record-contact-method')?.value || '',
                contactResult: modal.querySelector('#record-contact-result')?.value || '',
                callDuration: parseInt(modal.querySelector('#record-call-duration')?.value) || 0,
                customerCooperation: modal.querySelector('#record-customer-cooperation')?.value || '',
                content: modal.querySelector('#record-content')?.value || ''
            };
            
            // 发送更新请求
            const response = await fetch(`/api/followup-record/${recordId}`, {
                method: 'PUT',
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
                saveBtn.onclick = function() {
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
    // 任务执行相关函数
    // ===========================================
    
    /**
     * 执行任务函数
     * @param {string|number} taskId - 任务ID
     */
    window.executeTask = function(taskId) {
        console.log('执行任务:', taskId);
        showTaskGuideModal(taskId);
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
            alert('任务不存在');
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
    window.executeTaskWithMethod = function(taskId, method) {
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
            
            // 获取客户信息，包括电话号码
            const customerResponse = await fetch(`/api/customer-profile-by-id/${customerId}`);
            if (!customerResponse.ok) {
                throw new Error('获取客户信息失败');
            }
            
            const customer = await customerResponse.json();
            console.log('客户信息:', customer);
            
            // 查找客户电话号码
            let phoneNumber = customer.phone;
            
            // 如果电话号码是 '-'，表示没有电话号码
            if (phoneNumber === '-' || !phoneNumber) {
                phoneNumber = null;
            }
            
            if (!phoneNumber) {
                showMessage('未找到客户电话号码，无法发起呼叫', 'warning');
                return;
            }
            
            console.log('客户电话号码:', phoneNumber);
            
            // 设置当前执行的任务（用于通话结束后的回调）
            window.currentExecutingTask = task;
            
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
            
            showMessage(`正在呼叫 ${phoneNumber}...`, 'info');
            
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
            window.currentConnectingMessage = showMessage(`正在连接客户 ${customer.name || ''}...`, 'success', 0); // 不自动隐藏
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
    window.testHideConnectingMessage = function() {
        console.log('🧪 手动测试隐藏连接提示');
        hideConnectingMessage();
    };
    
    /**
     * 全局函数 - 检查连接提示状态
     */
    window.checkConnectingMessage = function() {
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
    window.loadCustomerContactSummary = async function(customerId) {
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

    // 缓存任务数据供模态框使用
    window.currentTaskData = [];
    
    console.log('✅ 随访操作面板功能模块加载完成');
})();

// 任务管理相关函数

// ================================
// CallCenter API 功能 (新增)
// ================================

// CallCenter API 相关全局变量
let callCenterTaskCategories = {};
let callCenterCurrentTaskId = null;
window.useCallCenterAPI = false; // 数据源切换标志 - 全局变量供所有页面访问

/**
 * 登录 CallCenter
 */
async function loginCallCenter() {
    try {
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) {
            console.warn('CallCenter 未加载，使用样本数据');
            return false;
        }

        // 使用默认账号和验证码登录
        await callCenter.login('15155121779', '000000');
        return true;
    } catch (error) {
        console.error('CallCenter 登录失败:', error);
        return false;
    }
}

/**
 * 从 CallCenter API 加载任务组
 */
async function loadCallCenterTaskGroups() {
    try {
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) {
            console.warn('CallCenter 未加载，切换到样本数据');
            window.useCallCenterAPI = false;
            return null;
        }

        // 检查登录状态
        if (!callCenter.isLoggedIn()) {
            const loginSuccess = await loginCallCenter();
            if (!loginSuccess) {
                window.useCallCenterAPI = false;
                return null;
            }
        }

        // 获取任务列表
        const response = await callCenter.fetchTaskList();
        if (response && response.items && response.items.length > 0) {
            return response.items;
        }
        return null;
    } catch (error) {
        console.error('加载 CallCenter 任务组失败:', error);
        window.useCallCenterAPI = false;
        return null;
    }
}

/**
 * 从 CallCenter API 加载客户列表
 */
async function loadCallCenterCustomers(taskGroupId) {
    try {
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) {
            return null;
        }

        const response = await callCenter.fetchCustomerList(taskGroupId);
        if (response && response.items && response.items.length > 0) {
            return response.items;
        }
        return null;
    } catch (error) {
        console.error('加载 CallCenter 客户列表失败:', error);
        return null;
    }
}

/**
 * 处理 CallCenter 任务分类
 */
function processCallCenterTaskCategories(tasks) {
    callCenterTaskCategories = {};

    const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;

    // 使用CallCenter类的转换方法
    const transformedTasks = callCenter ? callCenter.transformTaskGroupsToUI(tasks) : tasks;

    transformedTasks.forEach(task => {
        const taskId = task.id;
        callCenterTaskCategories[taskId] = {
            id: taskId,
            name: task.name,
            startDateTime: task.startDateTime,
            endDateTime: task.endDateTime,
            totalCount: task.totalCount,
            completedCount: task.completedCount,
            projectName: task.project?.name || '未知项目'
        };
    });
}

/**
 * 渲染 CallCenter 任务分类 - 改为按日期分组显示，保持原有UI风格
 */
function renderCallCenterTaskCategories() {
    const container = document.getElementById('task-categories');
    if (!container) return;

    if (Object.keys(callCenterTaskCategories).length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>暂无任务组</p></div>';
        return;
    }

    // 按startDateTime字段分组任务
    const tasksByDate = {};
    Object.values(callCenterTaskCategories).forEach(task => {
        // 确保正确处理时区，避免日期偏差
        if (!task.startDateTime) return;

        // 解析并创建Date对象
        const startDate = new Date(task.startDateTime);

        // 获取本地化的年月日
        const localYear = startDate.getFullYear();
        const localMonth = startDate.getMonth() + 1;
        const localDay = startDate.getDate();

        // 生成日期键名
        const dateKey = `${localYear}-${String(localMonth).padStart(2, '0')}-${String(localDay).padStart(2, '0')}`;

        console.log(`处理任务: ${task.name}, startDateTime: ${task.startDateTime}, 本地日期: ${dateKey}`);

        if (!tasksByDate[dateKey]) {
            tasksByDate[dateKey] = [];
        }
        tasksByDate[dateKey].push(task);
    });

    // 生成按日期分组的HTML，保持原有样式
    let html = '';
    let hasSelectedDefault = false;
    let firstTaskId = null;
    let firstTaskDate = null;

    // 按日期排序
    const sortedDates = Object.keys(tasksByDate).sort((a, b) => new Date(b) - new Date(a));

    sortedDates.forEach(date => {
        const tasks = tasksByDate[date];
        const dateObj = new Date(date);
        const today = new Date();
        const todayStr = formatDate(today);
        const tomorrowStr = formatDate(addDays(today, 1));
        const yesterdayStr = formatDate(addDays(today, -1));

        const isToday = date === todayStr;
        const isTomorrow = date === tomorrowStr;
        const isYesterday = date === yesterdayStr;

        let displayDate;
        if (isToday) {
            displayDate = '今天';
        } else if (isTomorrow) {
            displayDate = '明天';
        } else if (isYesterday) {
            displayDate = '昨天';
        } else {
            // 使用dateObj显示日期，确保显示的是与键名相匹配的日期
            displayDate = `${dateObj.getMonth() + 1}月${dateObj.getDate()}日 周${['日', '一', '二', '三', '四', '五', '六'][dateObj.getDay()]}`;
            console.log(`日期 ${date} 的显示文本: ${displayDate}`);
        }

        html += `<div class="date-group ${isToday ? 'date-today' : ''}">`;
        html += `<div class="date-header">${displayDate}</div>`;

        tasks.forEach(task => {
            const completionPercentage = task.totalCount > 0 ? Math.round((task.completedCount / task.totalCount) * 100) : 0;
            let isActive = callCenterCurrentTaskId === task.id ? 'active' : '';

            // 如果还没有选中默认项，记录第一个任务
            if (!hasSelectedDefault) {
                firstTaskId = task.id;
                firstTaskDate = date;
                callCenterCurrentTaskId = task.id;
                hasSelectedDefault = true;
                isActive = 'active'; // 确保第一个任务被标记为活跃状态

                // 更新标题显示
                setTimeout(() => {
                    const currentDateDisplay = document.getElementById('current-date-display');
                    if (currentDateDisplay) {
                        currentDateDisplay.textContent = displayDate;
                    }
                }, 100);
            }

            html += `
                <div class="task-category-item ${isActive}" onclick="selectCallCenterTaskGroup('${task.id}', '${date}')" style="border-left: 4px solid ${getTaskTypeColor(task.name)};">
                    <div class="category-header">
                        <div class="category-icon">
                            ${getTaskTypeIcon(task.name)}
                        </div>
                        <div class="category-content">
                            <h6 class="category-title">${task.name}</h6>
                            <div class="category-stats">
                                <small class="text-muted">${task.projectName}</small><br>
                                <span class="task-progress">${task.completedCount}/${task.totalCount} (${completionPercentage}%)</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        html += '</div>';
    });

    container.innerHTML = html;

    // 如果有默认选中的任务，自动加载客户列表
    if (hasSelectedDefault && firstTaskId) {
        setTimeout(() => {
            selectCallCenterTaskGroup(firstTaskId, firstTaskDate);
        }, 200);
    }
}



/**
 * 选择 CallCenter 任务组
 */
async function selectCallCenterTaskGroup(taskId, selectedDate = null) {
    console.log(`选择任务组: ${taskId}, 当前任务ID: ${callCenterCurrentTaskId}`);

    // 移除重复点击检查，允许重新获取数据
    // if (callCenterCurrentTaskId === taskId) return;

    callCenterCurrentTaskId = taskId;

    // 更新UI选中状态
    document.querySelectorAll('.task-category-item').forEach(item => {
        item.classList.remove('active');
    });

    // 使用更灵活的选择器
    const selectedItem = document.querySelector(`.task-category-item[onclick*="'${taskId}'"]`);
    if (selectedItem) {
        selectedItem.classList.add('active');
    }

    // 更新日期显示
    if (selectedDate) {
        const currentDateDisplay = document.getElementById('current-date-display');
        if (currentDateDisplay) {
            const dateObj = new Date(selectedDate);
            const isToday = selectedDate === formatDate(new Date());
            const isTomorrow = selectedDate === formatDate(addDays(new Date(), 1));
            const isYesterday = selectedDate === formatDate(addDays(new Date(), -1));

            let displayDate;
            if (isToday) {
                displayDate = '今天';
            } else if (isTomorrow) {
                displayDate = '明天';
            } else if (isYesterday) {
                displayDate = '昨天';
            } else {
                displayDate = formatDateShort(selectedDate);
            }

            currentDateDisplay.textContent = displayDate;
        }
    }

    // 每次点击都重新加载客户列表，不使用缓存
    console.log('开始实时加载客户列表，不使用缓存');
    await loadCallCenterCustomerList(taskId);
}

/**
 * 加载 CallCenter 客户列表
 */
async function loadCallCenterCustomerList(taskGroupId) {
    console.log('开始加载客户列表，任务组ID:', taskGroupId);

    try {
        const container = document.getElementById('task-list');
        if (!container) {
            console.error('找不到task-list容器');
            return;
        }

        // 显示加载状态
        container.innerHTML = '<div class="text-center p-3"><i class="fas fa-spinner fa-spin"></i> 正在加载客户列表...</div>';

        // 获取任务组信息
        const taskGroup = callCenterTaskCategories[taskGroupId];
        console.log('任务组信息:', taskGroup);

        if (!taskGroup) {
            console.error('任务组不存在:', taskGroupId);
            container.innerHTML = '<div class="alert alert-danger m-3">任务组不存在</div>';
            return;
        }

        // 更新标题和统计信息
        const currentDateDisplay = document.getElementById('current-date-display');
        const taskCountInfo = document.getElementById('task-count-info');

        if (currentDateDisplay) {
            currentDateDisplay.textContent = taskGroup.name;
        }
        if (taskCountInfo) {
            taskCountInfo.textContent = `共 ${taskGroup.totalCount} 个客户，已完成 ${taskGroup.completedCount} 个`;
        }

        // 获取客户列表
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) {
            console.error('CallCenter 未初始化');
            container.innerHTML = '<div class="alert alert-danger m-3">CallCenter 未初始化</div>';
            return;
        }

        console.log('开始调用 fetchCustomerList API...');
        const response = await callCenter.fetchCustomerList(taskGroupId);
        console.log('fetchCustomerList API 响应:', response);

        if (!response || !response.items) {
            console.warn('API响应为空或没有items字段');
            container.innerHTML = '<div class="alert alert-info m-3">该任务组暂无客户数据</div>';
            return;
        }

        if (response.items.length === 0) {
            console.warn('客户列表为空');
            container.innerHTML = '<div class="alert alert-info m-3">该任务组暂无客户</div>';
            return;
        }

        console.log(`获取到 ${response.items.length} 个客户记录`);

        // 直接使用原始 JobOutput 数据并按startDateTime排序
        const jobOutputList = response.items.sort((a, b) => {
            // 按startDateTime字段排序，从新到旧
            const dateA = a.startDateTime ? new Date(a.startDateTime) : new Date(0);
            const dateB = b.startDateTime ? new Date(b.startDateTime) : new Date(0);
            return dateB - dateA;
        });

        console.log('客户数据已按startDateTime排序');

        // 渲染客户列表
        console.log('开始渲染客户列表...');
        renderCallCenterCustomerList(jobOutputList, taskGroup);
        console.log('客户列表渲染完成');

    } catch (error) {
        console.error('加载 CallCenter 客户列表失败:', error);
        const container = document.getElementById('task-list');
        if (container) {
            container.innerHTML = `<div class="alert alert-danger m-3">
                加载客户列表失败: ${error.message}<br>
                <button class="btn btn-sm btn-outline-primary mt-2" onclick="loadCallCenterCustomerList('${taskGroupId}')">
                    <i class="fas fa-redo"></i> 重试
                </button>
            </div>`;
        }
    }
}

/**
 * 渲染 CallCenter 客户列表 - 使用文档定义的字段处理方法
 */
function renderCallCenterCustomerList(jobOutputList, taskGroup) {
    console.log('开始渲染客户列表，原始数据量:', jobOutputList.length);

    const container = document.getElementById('task-list');
    if (!container) {
        console.error('找不到task-list容器');
        return;
    }

    // 暂时跳过日期筛选，显示所有客户数据
    console.log('暂时跳过日期筛选，直接显示所有客户数据');
    const filteredJobOutputs = jobOutputList; // 不应用日期筛选
    // const filteredJobOutputs = applyCallCenterDateFilter(jobOutputList);
    console.log('要显示的数据量:', filteredJobOutputs.length);

    if (filteredJobOutputs.length === 0) {
        console.warn('没有客户数据');
        container.innerHTML = '<div class="alert alert-info m-3">该任务组没有客户数据</div>';
        return;
    }

    try {
        // 创建客户列表表格 - 与样本数据表格保持一致的格式
        const tableRows = filteredJobOutputs.map((jobOutput, index) => {
            try {
                console.log(`处理第 ${index + 1} 个客户记录:`, jobOutput);

                // 使用文档定义的字段处理方法
                const customerName = getCustomerName(jobOutput) || '未知客户';
                const customerPhone = getCustomerPhone(jobOutput, false) || '未知电话'; // 不脱敏
                const taskStatusText = getProgressText(jobOutput) || '未知状态';
                const taskStatusClass = getProgressClass(jobOutput) || 'status-unknown';
                const nextCallTime = getScheduledDateTime(jobOutput) || '未安排';
                const lastCallTime = getLastContactedDateTime(jobOutput) || '未联系';
                const callDuration = getFormattedDuration(jobOutput) || '00:00:00';
                const seatName = getLastContactedSeat(jobOutput) || '未分配';
                const lastCallStatus = getLastContactedStatus(jobOutput) || '未联系';
                const cooperationStars = getCooperationStarsHtml(jobOutput) || '';

                // 获取客户ID用于操作
                const customerId = jobOutput.id || 'unknown';

                console.log(`客户 ${customerName} 的字段处理完成`);

                return `
                    <tr class="task-row" onclick="openCustomerDetail('${customerId}')">
                        <td><strong>${customerName}</strong></td>
                        <td>
                            <span class="task-phone-display">
                                ${customerPhone}
                            </span>
                        </td>
                        <td>
                            <span class="status-badge ${taskStatusClass}">
                                <i class="fas fa-circle"></i>
                                ${taskStatusText}
                            </span>
                        </td>
                        <td>${nextCallTime}</td>
                        <td>${lastCallTime}</td>
                        <td>${callDuration}</td>
                        <td>${seatName}</td>
                        <td>
                            <span class="call-status">
                                ${lastCallStatus}
                            </span>
                        </td>
                        <td>
                            <div class="cooperation-level">
                                ${cooperationStars}
                            </div>
                        </td>
                        <td class="actions">
                            <button class="btn btn-primary btn-sm" onclick="getCustomerId('${customerId}', '${jobOutput.customer.idNumber}', '${jobOutput.id}', '${customerName}')">
                                <i class="fas fa-user-md"></i> 健康管理
                            </button>
                        </td>
                    </tr>
                `;
            } catch (rowError) {
                console.error(`处理第 ${index + 1} 个客户记录时出错:`, rowError, jobOutput);
                return `
                    <tr class="task-row">
                        <td colspan="10" class="text-danger">
                            <i class="fas fa-exclamation-triangle"></i> 
                            处理客户数据时出错: ${rowError.message}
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
                            <th>客户姓名</th>
                            <th>手机号码</th>
                            <th>任务状态</th>
                            <th>预计下次拨打时间</th>
                            <th>上次拨打时间</th>
                            <th>通话时长</th>
                            <th>客服人员</th>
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
        container.innerHTML = tableHtml;
        console.log('客户列表渲染完成');

    } catch (error) {
        console.error('渲染客户列表时出错:', error);
        container.innerHTML = `<div class="alert alert-danger m-3">
            渲染客户列表失败: ${error.message}<br>
            <small>请查看控制台了解详细错误信息</small>
        </div>`;
    }
}

/**
 * 日期筛选函数 (已禁用 - 暂不使用)
 */
function applyCallCenterDateFilter(jobOutputList) {
    // 直接返回所有数据，不做过滤
    return jobOutputList;
}

function getCustomerId(customerId, idNumber, jobId, customerName) {
    fetch(`/by-customer-number/${idNumber}`)
        .then(response => response.json())
        .then(data => {
            console.log(data, 'res.data.ID')
            if (!data.ID) {
                showMessage(customerName + '客户数据未同步', 'error')
            } else {
                openCustomerHealth(data.ID, 'customers', customerId, jobId)
            }
        }).catch(e => {
            console.log(e, 'eee')
        });
}

// ================================
// JobOutput 字段处理方法（基于文档）
// ================================

/**
 * 获取客户姓名
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 客户姓名
 */
function getCustomerName(jobOutput) {
    return jobOutput.customer?.name || '';
}

/**
 * 获取客户手机号（脱敏处理）
 * @param {Object} jobOutput - JobOutput对象
 * @param {boolean} masked - 是否需要脱敏
 * @returns {string} 手机号
 */
function getCustomerPhone(jobOutput, masked = false) {
    const phone = jobOutput.customer?.mobilePhone || '';

    if (!masked || phone.length < 11) {
        return phone;
    }

    // 脱敏处理：138****1234
    return phone.substr(0, 3) + '****' + phone.substr(-4);
}

/**
 * 获取客户性别
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 性别
 */
function getCustomerGender(jobOutput) {
    return jobOutput.customer?.gender || '';
}

/**
 * 计算客户年龄
 * @param {Object} jobOutput - JobOutput对象
 * @returns {number} 年龄
 */
function getCustomerAge(jobOutput) {
    if (!jobOutput.customer?.dob) return 0;

    const birthDate = new Date(jobOutput.customer.dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    return age;
}

/**
 * 获取任务状态显示文本
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 状态显示文本
 */
function getProgressText(jobOutput) {
    const progressMap = {
        0: '待处理',
        10: '待执行',
        20: '执行中',
        90: '已完成',
        '-1': '已取消'
    };

    return progressMap[jobOutput.progress] || '未知状态';
}

/**
 * 获取任务状态样式类
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} CSS类名
 */
function getProgressClass(jobOutput) {
    const classMap = {
        0: 'status-pending',
        10: 'status-pending',
        20: 'status-processing',
        90: 'status-completed',
        '-1': 'status-cancelled'
    };

    return classMap[jobOutput.progress] || 'status-unknown';
}

/**
 * 获取上次拨打时间
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 格式化的时间字符串
 */
function getLastContactedDateTime(jobOutput) {
    if (!jobOutput.lastContactedDateTime) return '从未联系';

    const date = new Date(jobOutput.lastContactedDateTime);

    // 手动格式化以避免时区问题
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * 获取预计下次拨打时间
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 格式化的时间字符串
 */
function getScheduledDateTime(jobOutput) {
    if (!jobOutput.scheduledDateTime) return '待确定';

    const date = new Date(jobOutput.scheduledDateTime);
    const now = new Date();

    if (date <= now) {
        return '立即';
    }

    // 手动格式化以避免时区问题
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * 获取通话时长（格式化为时:分:秒）
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 格式化的时长字符串
 */
function getFormattedDuration(jobOutput) {
    const duration = jobOutput.lastContactedDuration || 0;
    if (duration <= 0) return '00:00:00';

    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = duration % 60;

    return [hours, minutes, seconds]
        .map(v => v.toString().padStart(2, '0'))
        .join(':');
}

/**
 * 获取坐席名称
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 坐席名称
 */
function getLastContactedSeat(jobOutput) {
    return jobOutput.lastContactedSeat || '未分配';
}

/**
 * 获取上次接入状态
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 接入状态
 */
function getLastContactedStatus(jobOutput) {
    return jobOutput.lastContactedStatus || '未联系';
}

/**
 * 获取客户配合度等级
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 配合度等级文本
 */
function getCooperationLevel(jobOutput) {
    const level = jobOutput.lastCoopLevel || 0;

    const levelMap = {
        1: '很不配合',
        2: '不太配合',
        3: '一般配合',
        4: '比较配合',
        5: '非常配合'
    };

    return levelMap[level] || '';
}

/**
 * 获取配合度星级显示HTML
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 星级HTML字符串
 */
function getCooperationStarsHtml(jobOutput) {
    const level = jobOutput.lastCoopLevel || 0;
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
    if (window.useCallCenterAPI && callCenterCurrentTaskId) {
        // CallCenter模式：重新加载当前任务组的客户列表
        loadCallCenterCustomerList(callCenterCurrentTaskId);
    } else {
        // 样本数据模式：使用原有筛选逻辑
        filterTasksByDateRange();
    }
}

/**
 * 开始拨打电话
 * @param {string} customerId - 客户ID
 */
function startCall(customerId) {
    // TODO: 实现拨打电话功能
    console.log(`拨打客户: ${customerId}`);
    alert(`正在拨打客户 ${customerId} 的电话...`);
}

/**
 * 查看客户详情
 * @param {string} customerId - 客户ID
 */
function viewCustomerDetail(customerId) {
    // TODO: 实现查看客户详情功能
    console.log(`查看客户详情: ${customerId}`);
    alert(`查看客户 ${customerId} 的详情...`);
}

/**
 * 显示 CallCenter 客户详情
 */
function showCallCenterCustomerDetail(customerId) {
    alert(`查看 CallCenter 客户ID: ${customerId} 的详情`);
}

/**
 * 显示 CallCenter 联系客户对话框
 */
function showCallCenterContactDialog(customerId) {
    alert(`联系 CallCenter 客户ID: ${customerId}`);
}

/**
 * 切换数据源
 */
async function switchDataSource(useAPI = false) {
    console.log(`正在切换数据源，使用API: ${useAPI}`);
    window.useCallCenterAPI = useAPI;

    if (window.useCallCenterAPI) {
        // 检查CallCenter是否可用
        if (!window.CallCenter) {
            throw new Error('CallCenter 类未加载');
        }

        // 尝试加载 CallCenter 数据
        console.log('开始加载 CallCenter 任务组...');
        const tasks = await loadCallCenterTaskGroups();

        if (tasks && tasks.length > 0) {
            console.log(`成功加载 ${tasks.length} 个任务组`);
            processCallCenterTaskCategories(tasks);
            renderCallCenterTaskCategories();

            // 不在这里自动选择任务和加载客户数据，避免重复API调用
            // 让renderCallCenterTaskCategories函数中的逻辑处理第一次选择

            // 显示成功消息
            if (typeof showSuccessMessage === 'function') {
                showSuccessMessage('已连接到 CallCenter API');
            }

            return true; // 成功
        } else {
            throw new Error('未获取到任务数据');
        }
    } else {
        throw new Error('不支持样本数据模式，请确保CallCenter API可用');
    }
}



// 依赖检查和初始化
/**
 * 获取任务类型对应的图标
 * @param {string} taskTypeName - 任务类型名称
 * @returns {string} - 对应的图标HTML
 */
function getTaskTypeIcon(taskTypeName) {
    // 使用全局taskTypeConfig来获取图标
    if (window.taskTypeConfig) {
        // 尝试直接匹配
        if (window.taskTypeConfig[taskTypeName]) {
            const typeConfig = window.taskTypeConfig[taskTypeName];
            return `<i class="${typeConfig.icon}" style="color: ${typeConfig.color || '#6c757d'}"></i>`;
        }

        // 如果没有直接匹配，尝试部分匹配
        for (const key in window.taskTypeConfig) {
            if (taskTypeName.includes(key) || key.includes(taskTypeName)) {
                const typeConfig = window.taskTypeConfig[key];
                return `<i class="${typeConfig.icon}" style="color: ${typeConfig.color || '#6c757d'}"></i>`;
            }
        }
    }

    // 默认图标
    return '<i class="fas fa-phone-alt"></i>';
}

/**
 * 获取任务类型对应的颜色
 * @param {string} taskTypeName - 任务类型名称
 * @returns {string} - 颜色值
 */
function getTaskTypeColor(taskTypeName) {
    // 使用全局taskTypeConfig来获取颜色
    if (window.taskTypeConfig) {
        // 尝试直接匹配
        if (window.taskTypeConfig[taskTypeName]) {
            return window.taskTypeConfig[taskTypeName].color || '#007bff';
        }

        // 如果没有直接匹配，尝试部分匹配
        for (const key in window.taskTypeConfig) {
            if (taskTypeName.includes(key) || key.includes(taskTypeName)) {
                return window.taskTypeConfig[key].color || '#007bff';
            }
        }
    }

    // 默认颜色
    return '#007bff';
}

function initTasksModule() {
    // 始终返回true，API模式不依赖样本数据
    return true;
}

// API相关全局变量
// (其他变量已删除，只保留API模式需要的变量)

// 加载任务分类
async function loadTaskCategories() {
    const container = document.getElementById('task-categories');
    if (!container) {
        console.warn('任务分类容器不存在，ID: task-categories');
        return;
    }

    // 使用 CallCenter API 数据
    console.log('使用 CallCenter API 数据源加载任务分类');
    try {
        const tasks = await loadCallCenterTaskGroups();
        if (tasks) {
            processCallCenterTaskCategories(tasks);
            renderCallCenterTaskCategories();

            // 自动选择第一个任务（如果还没有选中任何任务）
            if (!callCenterCurrentTaskId && Object.keys(callCenterTaskCategories).length > 0) {
                const firstTaskId = Object.keys(callCenterTaskCategories)[0];
                console.log(`自动选择第一个任务: ${callCenterTaskCategories[firstTaskId].name}`);
                await selectCallCenterTaskGroup(firstTaskId);
            }
        } else {
            throw new Error('CallCenter API 返回空数据');
        }
    } catch (error) {
        console.error('CallCenter API 数据加载失败:', error);
        container.innerHTML = `
            <div class="empty-state text-danger">
                <i class="fas fa-exclamation-triangle"></i>
                <p>无法连接到CallCenter API</p>
                <p class="text-muted small">请检查网络连接或联系技术支持</p>
                <button class="btn btn-sm btn-outline-primary mt-2" onclick="loadTaskCategories()">
                    <i class="fas fa-redo"></i> 重试
                </button>
            </div>
        `;
    }
}

/**
 * 刷新任务列表
 */
async function refreshTasks() {
    const btn = event.target.closest('button');
    const originalHtml = btn.innerHTML;

    btn.innerHTML = '<div class="loading me-2"></div>刷新中...';
    btn.disabled = true;

    try {
        // 保存当前选中的任务ID
        const savedTaskId = callCenterCurrentTaskId;

        // 重新加载 CallCenter 任务列表
        const tasks = await loadCallCenterTaskGroups();
        if (tasks) {
            processCallCenterTaskCategories(tasks);
            renderCallCenterTaskCategories();

            // 如果之前有选中的任务，尝试重新选中
            if (savedTaskId && callCenterTaskCategories[savedTaskId]) {
                await selectCallCenterTaskGroup(savedTaskId);
            } else if (Object.keys(callCenterTaskCategories).length > 0) {
                // 否则选择第一个任务
                await selectCallCenterTaskGroup(Object.keys(callCenterTaskCategories)[0]);
            }
        } else {
            throw new Error('CallCenter API 刷新失败');
        }

        showSuccessMessage('任务列表已刷新');
    } catch (error) {
        console.error('刷新任务失败:', error);
        showError('刷新任务失败，请重试');
    } finally {
        btn.innerHTML = originalHtml;
        btn.disabled = false;
    }
}
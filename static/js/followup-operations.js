/**
 * 随访操作JavaScript功能
 * 使用简单直接的方法避免变量冲突
 */

// ============= 全局函数定义 =============

// 外呼功能 - 使用腾讯云呼叫中心
async function makeOutboundCall() {
    console.log('makeOutboundCall 被调用');

    try {
        // 获取客户电话号码
        const phoneNumber = getCustomerPhoneNumber();
        if (!phoneNumber) {
            showMessage('无法获取客户电话号码', 'error');
            return;
        }

        // 检查 TCCC 是否已初始化
        if (!window.tcccIntegration || !window.tcccIntegration.isInitialized) {
            showMessage('正在初始化呼叫中心系统...', 'info');

            let initSuccess = false;
            // 使用页面中定义的统一TCCC初始化函数
            if (typeof window.initializeTCCC === 'function') {
                initSuccess = await window.initializeTCCC();
            } else {
                await initializeTCCCIfNeeded();
                initSuccess = window.tcccIntegration && window.tcccIntegration.isInitialized;
            }

            if (!initSuccess) {
                showMessage('呼叫系统初始化失败，无法发起外呼', 'error');
                return;
            }
        }

        // 等待一段时间让座席状态更新
        showMessage('正在检查座席状态...', 'info');
        await new Promise(resolve => setTimeout(resolve, 2000));

        // 检查是否可以发起呼叫
        if (!window.tcccIntegration || !window.tcccIntegration.canMakeCall()) {
            const status = window.tcccIntegration ? window.tcccIntegration.getStatusText() : '未知';
            const currentStatus = window.tcccIntegration ? window.tcccIntegration.getCurrentStatus() : 'unknown';

            // 如果状态是 offline，尝试等待更长时间
            if (currentStatus === 'offline') {
                showMessage('座席正在上线中，请稍候...', 'info');
                await new Promise(resolve => setTimeout(resolve, 3000));

                // 再次检查状态
                if (!window.tcccIntegration.canMakeCall()) {
                    const newStatus = window.tcccIntegration.getStatusText();
                    showMessage(`座席状态异常，无法外呼: ${newStatus}。请检查TCCC配置`, 'error');
                    return;
                }
            } else {
                showMessage(`当前状态不允许外呼: ${status}`, 'warning');
                return;
            }
        }

        showMessage('正在发起外呼...', 'info');

        // 使用腾讯云呼叫中心发起呼叫
        await window.tcccIntegration.makeOutboundCall(phoneNumber);

        showMessage('外呼已发起，请等待客户接听...', 'success');

        // 更新外呼系统状态显示
        updateOutboundSystemStatus('calling');

    } catch (error) {
        console.error('外呼失败:', error);
        showMessage(`外呼失败: ${error.message}`, 'error');
        updateOutboundSystemStatus('error');
    }
}

// 获取客户电话号码
function getCustomerPhoneNumber() {
    // 从页面中的多个可能位置获取电话号码
    const phoneSelectors = [
        '#contact-customer-phone',
        '#customer-phone-display',
        '.customer-phone',
        '[data-customer-phone]'
    ];

    for (const selector of phoneSelectors) {
        const element = document.querySelector(selector);
        if (element) {
            let phone = element.textContent || element.value || element.dataset.customerPhone;
            if (phone) {
                // 清理电话号码格式
                phone = phone.replace(/[^\d]/g, '');
                if (phone.length >= 11) {
                    return phone;
                }
            }
        }
    }

    // 从全局变量获取
    if (window.currentCustomer && window.currentCustomer.phone) {
        return window.currentCustomer.phone.replace(/[^\d]/g, '');
    }

    return null;
}

// 初始化 TCCC（如果需要）
async function initializeTCCCIfNeeded() {
    if (window.tcccIntegration && window.tcccIntegration.isInitialized) {
        return;
    }

    try {
        await window.tcccIntegration.initialize({
            onReady: () => {
                console.log('TCCC 初始化完成');
                updateOutboundSystemStatus('online');
            },
            onStatusChange: (statusInfo) => {
                console.log('TCCC 状态变化:', statusInfo);
                updateTCCCStatusDisplay(statusInfo);
            },
            onCallStart: (callInfo) => {
                console.log('呼叫开始:', callInfo);
                showMessage('呼叫已开始...', 'info');
                updateOutboundSystemStatus('calling');
            },
            onCallConnected: (callInfo) => {
                console.log('呼叫接通:', callInfo);
                showMessage('通话已接通，正在记录通话内容...', 'success');
                updateOutboundSystemStatus('connected');
                startCallRecording(callInfo);
            },
            onCallEnd: (callInfo) => {
                console.log('呼叫结束:', callInfo);
                showMessage('通话已结束，正在保存通话记录...', 'info');
                updateOutboundSystemStatus('online');
                endCallRecording(callInfo);
            },
            onCallFailed: (error) => {
                console.error('呼叫失败:', error);
                showMessage(`呼叫失败: ${error.error || '未知错误'}`, 'error');
                updateOutboundSystemStatus('error');
            }
        });
    } catch (error) {
        console.error('TCCC 初始化失败:', error);
        showMessage('呼叫系统初始化失败，请联系管理员', 'error');
        throw error;
    }
}

// 更新外呼系统状态显示
function updateOutboundSystemStatus(status) {
    const statusElement = document.getElementById('outbound-system-status');
    if (!statusElement) return;

    const statusIndicator = statusElement.querySelector('.status-indicator');
    const statusText = statusElement.querySelector('.status-text');

    if (statusIndicator && statusText) {
        // 移除所有状态类
        statusIndicator.className = 'status-indicator';

        switch (status) {
            case 'online':
                statusIndicator.classList.add('online');
                statusText.textContent = '系统在线';
                break;
            case 'calling':
                statusIndicator.classList.add('calling');
                statusText.textContent = '通话中';
                break;
            case 'connected':
                statusIndicator.classList.add('connected');
                statusText.textContent = '已接通';
                break;
            case 'offline':
                statusIndicator.classList.add('offline');
                statusText.textContent = '系统离线';
                break;
            case 'error':
                statusIndicator.classList.add('error');
                statusText.textContent = '系统错误';
                break;
            default:
                statusIndicator.classList.add('offline');
                statusText.textContent = '未知状态';
        }
    }
}

// 更新 TCCC 状态显示
function updateTCCCStatusDisplay(statusInfo) {
    // 更新状态文本
    const statusElements = document.querySelectorAll('[data-tccc-status]');
    statusElements.forEach(element => {
        element.textContent = statusInfo.statusText || statusInfo.newStatus;
    });

    // 更新外呼系统状态
    if (statusInfo.newStatus === 'free') {
        updateOutboundSystemStatus('online');
    } else if (statusInfo.newStatus === 'busy') {
        updateOutboundSystemStatus('calling');
    }
}

// 开始通话记录
function startCallRecording(callInfo) {
    // 这里可以添加通话记录的逻辑
    console.log('开始记录通话:', callInfo);

    // 显示通话状态
    const callStatus = document.getElementById('call-status');
    if (callStatus) {
        callStatus.style.display = 'block';
        callStatus.textContent = '通话中...';
    }
}

// 结束通话记录
function endCallRecording(callInfo) {
    // 这里可以添加保存通话记录的逻辑
    console.log('结束通话记录:', callInfo);

    // 隐藏通话状态
    const callStatus = document.getElementById('call-status');
    if (callStatus) {
        callStatus.style.display = 'none';
    }

    // 可以在这里调用保存通话记录的API
    saveCallRecord(callInfo);
}

// 保存通话记录
async function saveCallRecord(callInfo) {
    try {
        // 这里可以调用后端API保存通话记录
        const recordData = {
            customerId: window.currentCustomerId,
            phoneNumber: callInfo.phoneNumber,
            duration: callInfo.duration || 0,
            status: callInfo.endReason || 'completed',
            timestamp: new Date().toISOString()
        };

        console.log('保存通话记录:', recordData);
        // await fetch('/api/call-records', { method: 'POST', body: JSON.stringify(recordData) });
    } catch (error) {
        console.error('保存通话记录失败:', error);
    }
}

// 从页面获取客户手机号码
function getCurrentCustomerPhoneFromPage() {
    // 方法1: 从页面显示元素获取
    const phoneElements = [
        document.getElementById('customer-phone'),
        document.getElementById('contact-customer-phone'),
        document.querySelector('[data-field="phone"]'),
        document.querySelector('.customer-phone')
    ];

    for (let element of phoneElements) {
        if (element && element.textContent) {
            const phoneText = element.textContent.trim();
            const phonePattern = /1[3-9]\d{9}/;
            const match = phoneText.match(phonePattern);
            if (match) {
                return match[0];
            }
        }
    }

    // 方法2: 从表格中查找手机号码
    const phoneElements2 = document.querySelectorAll('td');
    for (let element of phoneElements2) {
        const text = element.textContent.trim();
        const phonePattern = /^1[3-9]\d{9}$/;
        if (phonePattern.test(text)) {
            return text;
        }
    }

    // 方法3: 从全局缓存获取
    if (window.currentCustomerData && window.currentCustomerData.phone) {
        const phonePattern = /1[3-9]\d{9}/;
        const match = window.currentCustomerData.phone.match(phonePattern);
        if (match) {
            return match[0];
        }
    }

    return null;
}

// 显示完整手机号
function showFullPhone() {
    console.log('showFullPhone 被调用');
    const phoneDisplay = document.getElementById('customer-phone-display');

    if (phoneDisplay) {
        const currentPhone = getCurrentCustomerPhoneFromPage(); // 从页面获取实际手机号
        if (phoneDisplay.textContent.includes('*')) {
            phoneDisplay.textContent = currentPhone;
            showMessage('已显示完整手机号码', 'info');
        } else {
            phoneDisplay.textContent = currentPhone.replace(/(\d{3})(\d{4})(\d{4})/, '$1****$3');
        }
    }
}

// 复制手机号
function copyPhoneNumber() {
    console.log('copyPhoneNumber 被调用');
    const currentPhone = getCurrentCustomerPhoneFromPage(); // 从页面获取实际手机号

    if (navigator.clipboard) {
        navigator.clipboard.writeText(currentPhone).then(() => {
            showMessage('手机号码已复制到剪贴板', 'success');
        }).catch(() => {
            showMessage('复制失败，请手动复制', 'error');
        });
    } else {
        showMessage('复制失败，请手动复制', 'error');
    }
}

// 生成二维码
function generatePhoneQR() {
    console.log('generatePhoneQR 被调用');
    const qrContainer = document.getElementById('phone-qr-code');
    const currentPhone = getCurrentCustomerPhoneFromPage(); // 从页面获取实际手机号

    if (!qrContainer) {
        showMessage('二维码容器未找到', 'error');
        return;
    }

    // 清空容器
    qrContainer.innerHTML = '';

    // 创建拨号链接
    const dialUrl = `tel:${currentPhone}`;

    try {
        if (typeof QRCode !== 'undefined') {
            // 使用QRCode库生成真实二维码
            new QRCode(qrContainer, {
                text: dialUrl,
                width: 120,
                height: 120,
                colorDark: '#000000',
                colorLight: '#ffffff',
                correctLevel: QRCode.CorrectLevel ? QRCode.CorrectLevel.M : 0
            });

            const downloadBtn = document.querySelector('.btn-qr-download');
            if (downloadBtn) {
                downloadBtn.style.display = 'inline-block';
            }

            // 移除二维码生成成功提示
        } else {
            // QRCode库未加载，使用API生成
            const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(dialUrl)}`;
            qrContainer.innerHTML = `
                <img src="${qrApiUrl}" alt="拨号二维码" style="width: 120px; height: 120px; border-radius: 4px;" 
                     onerror="this.parentElement.innerHTML='<div style=\\'display: flex; align-items: center; justify-content: center; height: 120px; background: #f8f9fa; border: 2px dashed #dc3545; border-radius: 8px; flex-direction: column;\\'><i class=\\'fas fa-exclamation-triangle text-danger mb-1\\'></i><small class=\\'text-danger\\'>二维码生成失败</small></div>'">
            `;

            const downloadBtn = document.querySelector('.btn-qr-download');
            if (downloadBtn) {
                downloadBtn.style.display = 'inline-block';
            }

            // 移除二维码生成成功提示
        }
    } catch (error) {
        console.error('二维码生成失败:', error);
        qrContainer.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; height: 120px; background: #f8f9fa; border: 2px dashed #dc3545; border-radius: 8px; flex-direction: column;">
                <i class="fas fa-exclamation-triangle text-danger fa-2x mb-2"></i>
                <small class="text-danger">二维码生成失败</small>
                <small class="text-muted">${error.message}</small>
            </div>
        `;
        showMessage('二维码生成失败: ' + error.message, 'error');
    }
}

// 下载二维码
function downloadQRCode() {
    console.log('downloadQRCode 被调用');

    const qrContainer = document.getElementById('phone-qr-code');
    if (!qrContainer) {
        showMessage('请先生成二维码', 'warning');
        return;
    }

    // 尝试获取canvas或img元素
    const canvas = qrContainer.querySelector('canvas');
    const img = qrContainer.querySelector('img');

    if (canvas) {
        // 从canvas下载
        try {
            const link = document.createElement('a');
            link.download = `客户电话二维码_${new Date().getTime()}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            showMessage('二维码已下载', 'success');
        } catch (error) {
            showMessage('下载失败: ' + error.message, 'error');
        }
    } else if (img) {
        // 从img下载
        try {
            const link = document.createElement('a');
            link.download = `客户电话二维码_${new Date().getTime()}.png`;
            link.href = img.src;
            link.target = '_blank';
            link.click();
            showMessage('二维码已下载', 'success');
        } catch (error) {
            showMessage('下载失败: ' + error.message, 'error');
        }
    } else {
        showMessage('未找到可下载的二维码', 'warning');
    }
}

// 切换到列表视图
function switchToRecordsListView() {
    console.log('switchToRecordsListView 被调用');
    const listView = document.getElementById('followup-records-list-view');
    const calendarView = document.getElementById('followup-records-calendar-view');
    const listBtn = document.getElementById('records-list-view-btn');
    const calendarBtn = document.getElementById('records-calendar-view-btn');

    if (listView && calendarView && listBtn && calendarBtn) {
        listView.style.display = 'block';
        calendarView.style.display = 'none';
        listBtn.classList.add('active');
        calendarBtn.classList.remove('active');
        showMessage('已切换到列表视图', 'info');
    }
}

// 切换到日历视图
function switchToRecordsCalendarView() {
    console.log('switchToRecordsCalendarView 被调用');
    const listView = document.getElementById('followup-records-list-view');
    const calendarView = document.getElementById('followup-records-calendar-view');
    const listBtn = document.getElementById('records-list-view-btn');
    const calendarBtn = document.getElementById('records-calendar-view-btn');

    if (listView && calendarView && listBtn && calendarBtn) {
        listView.style.display = 'none';
        calendarView.style.display = 'block';
        listBtn.classList.remove('active');
        calendarBtn.classList.add('active');
        showMessage('已切换到日历视图', 'info');

        // 初始化日历
        initCalendar();
    }
}

// 初始化日历
function initCalendar() {
    const calendarEl = document.getElementById('fullcalendar-container');
    if (!calendarEl) {
        console.error('日历容器未找到');
        showMessage('日历容器未找到', 'error');
        return;
    }

    // 检查FullCalendar库是否加载
    if (typeof FullCalendar === 'undefined') {
        console.error('FullCalendar库未加载');
        showMessage('日历库未加载，请检查网络连接', 'error');
        return;
    }

    try {
        // 销毁之前的日历实例
        if (window.calendar) {
            window.calendar.destroy();
        }

        // 准备日历事件数据
        const events = [];

        // 从任务数据生成事件
        console.log('初始化日历，任务数据:', window.currentTaskData);
        if (window.currentTaskData && window.currentTaskData.length > 0) {
            console.log('开始生成日历事件，任务数量:', window.currentTaskData.length);
            window.currentTaskData.forEach(task => {
                let eventColor = '#007bff'; // 默认蓝色
                let textColor = '#fff';

                // 根据状态设置颜色
                switch (task.status) {
                    case 'completed':
                        eventColor = '#28a745'; // 绿色
                        break;
                    case 'in_progress':
                    case 'processing':
                        eventColor = '#ffc107'; // 黄色
                        textColor = '#212529';
                        break;
                    case 'cancelled':
                        eventColor = '#dc3545'; // 红色
                        break;
                    case 'pending':
                    default:
                        eventColor = '#007bff'; // 蓝色
                        break;
                }

                // 从startDateTime获取日期和时间
                if (task.startDateTime) {
                    const taskDate = new Date(task.startDateTime);
                    const timeStr = taskDate.toTimeString().slice(0, 5);

                    events.push({
                        id: task.id,
                        title: `<div class="event-name">${task.followup_type_name || '随访任务'}</div><div class="event-time">${timeStr}</div>`,
                        start: task.startDateTime,
                        end: task.endDateTime || task.startDateTime,
                        backgroundColor: eventColor,
                        textColor: textColor,
                        borderColor: eventColor,
                        extendedProps: {
                            type: 'task',
                            status: task.status || 'pending',
                            staff: task.staff_name,
                            notes: task.notes,
                            description: task.notes || '请联系客户进行随访'
                        }
                    });
                }
            });
        }

        console.log('生成的日历事件:', events);

        // 创建FullCalendar实例
        window.calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth',
            locale: 'zh-cn',
            headerToolbar: {
                left: 'prev title next',
                center: '',
                right: 'today'
            },
            buttonText: {
                today: '今天',
                prev: '‹',
                next: '›'
            },
            height: 'auto',
            eventDisplay: 'block',
            dayMaxEvents: 3,
            moreLinkClick: function (info) {
                // 显示当日任务模态框而不是跳转到day视图
                const dateStr = info.date.toISOString().split('T')[0];
                const dayTasks = window.currentTaskData?.filter(task => {
                    const taskDate = task.startDateTime ? new Date(task.startDateTime).toISOString().split('T')[0] : null;
                    return taskDate === dateStr;
                }) || [];
                showDayTasksModal(dateStr, dayTasks);
                return false; // 阻止默认行为
            },
            events: events,
            eventContent: function (info) {
                return { html: info.event.title };
            },
            dateClick: function (info) {
                selectCalendarDay(info.dateStr);
            },
            eventClick: function (info) {
                info.jsEvent.preventDefault();
                const eventId = info.event.id;
                const eventType = info.event.extendedProps.type;

                if (eventType === 'task') {
                    // 查看任务详情
                    if (typeof window.viewTask === 'function') {
                        window.viewTask(eventId);
                    } else {
                        console.error('viewTask函数未定义');
                    }
                }
            },
            eventDidMount: function (info) {
                // 添加状态标识
                const status = info.event.extendedProps.status;
                if (status) {
                    info.el.setAttribute('data-status', status);
                    info.el.setAttribute('data-event-type', 'task');
                }
            }
        });

        window.calendar.render();
        console.log('日历初始化成功');

    } catch (error) {
        console.error('日历初始化失败:', error);
        showMessage('日历初始化失败: ' + error.message, 'error');
    }
}

// 选择日历日期
function selectCalendarDay(dateStr) {
    console.log('选择日期:', dateStr);

    // 查找该日期的任务
    const dayTasks = window.sampleData?.tasks?.filter(task => task.date === dateStr) || [];

    if (dayTasks.length === 0) {
        // 没有任务，询问是否创建新任务
        if (confirm(`${dateStr} 当天没有安排的随访任务，是否要创建新任务？`)) {
            showCreateTaskModal();
            // 设置创建表单的默认日期
            setTimeout(() => {
                const startTimeInput = document.getElementById('taskStartDateTime');
                if (startTimeInput) {
                    // 设置默认时间为选择日期的上午9点
                    const defaultDateTime = new Date(dateStr + 'T09:00:00');
                    startTimeInput.value = defaultDateTime.toISOString().slice(0, 16);
                }

                const endTimeInput = document.getElementById('taskEndDateTime');
                if (endTimeInput) {
                    // 设置默认截止时间为选择日期的下午5点
                    const endDateTime = new Date(dateStr + 'T17:00:00');
                    endTimeInput.value = endDateTime.toISOString().slice(0, 16);
                }
            }, 100);
        }
    } else {
        // 有任务，显示任务详情
        showDayTasksModal(dateStr, dayTasks);
    }
}

// 显示日期任务模态框
function showDayTasksModal(dateStr, tasks) {
    const modalHtml = `
        <div class="modal fade" id="dayTasksModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-calendar-day me-2 text-primary"></i>
                            ${dateStr} 的任务安排
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="tasks-list">
                            ${tasks.map(task => `
                                <div class="task-item mb-3 p-3 border rounded">
                                    <div class="d-flex justify-content-between align-items-start">
                                        <div>
                                            <h6 class="mb-1">${task.type}</h6>
                                            <p class="text-muted mb-1">${task.taskDetails?.description || '暂无描述'}</p>
                                            <small class="text-info">
                                                <i class="fas fa-clock me-1"></i>
                                                计划时间：${task.dueTime || '09:00'}
                                            </small>
                                        </div>
                                        <div class="task-actions">
                                            <button class="btn btn-sm btn-outline-primary me-2" onclick="window.viewTask('${task.id}')">
                                                <i class="fas fa-eye me-1"></i>查看
                                            </button>
                                            <button class="btn btn-sm btn-primary" onclick="window.executeTask('${task.id}')">
                                                <i class="fas fa-play me-1"></i>执行
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-outline-secondary" onclick="returnToCalendarView(); $('#dayTasksModal').modal('hide');">
                            <i class="fas fa-calendar me-1"></i>返回日历
                        </button>
                        <button type="button" class="btn btn-outline-primary" onclick="showCreateTaskModal(); $('#dayTasksModal').modal('hide');">
                            <i class="fas fa-plus me-1"></i>新增任务
                        </button>
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // 移除之前的模态框
    const existingModal = document.getElementById('dayTasksModal');
    if (existingModal) {
        existingModal.remove();
    }

    // 添加新的模态框到页面
    document.body.insertAdjacentHTML('beforeend', modalHtml);

    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('dayTasksModal'));
    modal.show();

    // 模态框关闭时清理DOM
    modal._element.addEventListener('hidden.bs.modal', function () {
        this.remove();
    });
}

// 返回日历视图
function returnToCalendarView() {
    if (window.calendar) {
        // 如果日历已经在day视图，切换回month视图
        window.calendar.changeView('dayGridMonth');
        console.log('已返回月视图');
    }
}

// 打开转诊模态框
function openReferralModal() {
    console.log('openReferralModal 被调用');

    // 检查转诊模态框是否存在
    const referralModal = document.getElementById('referralModal');
    if (!referralModal) {
        console.error('转诊模态框未找到');
        showMessage('转诊功能正在开发中', 'info');
        return;
    }

    // 填充转诊模态框内容
    populateReferralModal();

    // 显示模态框
    try {
        const modal = new bootstrap.Modal(referralModal, {
            backdrop: 'static',
            keyboard: false
        });
        modal.show();
        console.log('转诊模态框已显示');
    } catch (error) {
        console.error('转诊模态框显示失败:', error);
        showMessage('转诊功能暂时不可用', 'error');
    }
}

// 填充转诊模态框内容
function populateReferralModal() {
    // 模拟转诊分析数据
    const analysisData = {
        severity: '高',
        urgency: '紧急',
        symptoms: ['胸痛', '呼吸困难', '心悸'],
        riskFactors: ['高血压', '糖尿病'],
        recommendedDept: '心内科'
    };

    // 填充转诊原因分析 - 使用与原型一致的样式
    const analysisContainer = document.getElementById('referral-analysis');
    if (analysisContainer) {
        // 模拟医学检查异常数据，与原型保持一致的结构
        const mockReasons = [
            {
                item: '血压',
                value: '180/110mmHg',
                reference: '<140/90mmHg',
                severity: 'severe'
            },
            {
                item: '总胆固醇',
                value: '6.8mmol/L',
                reference: '<5.2mmol/L',
                severity: 'moderate'
            }
        ];

        let html = '';
        mockReasons.forEach(reason => {
            const severityClass = reason.severity === 'severe' ? 'severe' : 'moderate';
            const severityText = reason.severity === 'severe' ? '重度异常' : '中度异常';
            const iconClass = reason.severity === 'severe' ? 'fa-exclamation-triangle text-danger' : 'fa-info-circle text-warning';

            html += `
                <div class="clinical-finding-item ${severityClass}">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <strong>${reason.item}异常</strong>
                            <div class="small text-muted">检查结果：${reason.value}</div>
                            <div class="small text-muted">参考范围：${reason.reference}</div>
                        </div>
                        <span class="severity-badge severity-${reason.severity}">${severityText}</span>
                    </div>
                    <div class="mt-2 small">
                        <i class="fas ${iconClass} me-1"></i>
                        ${getRecommendationText(reason.item, reason.severity)}
                    </div>
                </div>
            `;
        });

        // 添加AI建议部分
        html += `
            <div class="alert alert-info small mb-0 mt-3">
                <i class="fas fa-robot me-2"></i>
                <strong>AI建议：</strong>根据检查结果分析，建议优先转诊${analysisData.recommendedDept}进行专业评估和治疗
            </div>
        `;

        analysisContainer.innerHTML = html;
    }

    // 填充科室选择
    const deptSelection = document.getElementById('department-selection');
    if (deptSelection) {
        const departments = [
            {
                id: 'cardiology',
                name: '心内科',
                available: true,
                icon: 'fas fa-heart',
                color: 'danger',
                description: '心血管疾病诊治',
                supportUrgent: true
            },
            {
                id: 'emergency',
                name: '急诊科',
                available: true,
                icon: 'fas fa-ambulance',
                color: 'warning',
                description: '急危重症诊治',
                supportUrgent: true
            },
            {
                id: 'internal',
                name: '内科',
                available: true,
                icon: 'fas fa-stethoscope',
                color: 'primary',
                description: '内科疾病诊治',
                supportUrgent: false
            }
        ];

        let html = '';
        departments.forEach((dept, index) => {
            if (!dept.available) return;

            const isSelected = index === 0 ? 'selected' : '';
            const badge = index === 0 ? '<span class="badge bg-danger">首选</span>' :
                index === 1 ? '<span class="badge bg-info">备选</span>' :
                    '<span class="badge bg-secondary">可选</span>';

            html += `
                <div class="col-md-6">
                    <div class="dept-card card ${isSelected}" onclick="selectDepartment('${dept.id}', '${dept.name}')" data-department="${dept.name}">
                        <div class="card-body text-center py-3">
                            <i class="${dept.icon || 'fas fa-clinic-medical'} text-${dept.color || 'primary'} fa-2x mb-2"></i>
                            <h6 class="mb-1">${dept.name}</h6>
                            <small class="text-muted">${dept.description || '专科诊治'}</small>
                            <div class="mt-2">
                                ${badge}
                                ${analysisData.urgency === '紧急' && dept.supportUrgent ? '<span class="badge bg-warning">紧急</span>' : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        deptSelection.innerHTML = html;

        // 设置默认选中科室为第一个可用科室
        const selectedDeptInput = document.getElementById('selected-department');
        if (selectedDeptInput) {
            const firstAvailableDept = departments.find(dept => dept.available);
            if (firstAvailableDept) {
                selectedDeptInput.value = firstAvailableDept.name;
            }
        }
    }

    // 设置默认转诊描述
    const descTextarea = document.getElementById('referral-description');
    if (descTextarea) {
        descTextarea.value = `根据客户${analysisData.symptoms.join('、')}等症状，结合${analysisData.riskFactors.join('、')}等危险因素，建议转诊至${analysisData.recommendedDept}进行进一步检查和治疗。`;
    }

    // 设置默认转诊日期为当前时间，期望就诊时间为明天同一时间
    const referralDateInput = document.getElementById('referral-date');
    if (referralDateInput) {
        const now = new Date();
        const formatDateTimeLocal = (date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            return `${year}-${month}-${day}T${hours}:${minutes}`;
        };
        referralDateInput.value = formatDateTimeLocal(now);
    }
    const expectedVisitDateInput = document.getElementById('expected-visit-date');
    if (expectedVisitDateInput) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const formatDateTimeLocal = (date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            return `${year}-${month}-${day}T${hours}:${minutes}`;
        };
        expectedVisitDateInput.value = formatDateTimeLocal(tomorrow);
    }
}

// 获取建议文本 - 与原型保持一致
function getRecommendationText(item, severity) {
    const recommendations = {
        '血压': {
            'severe': '血压显著升高，存在心血管事件风险，建议立即专科评估',
            'moderate': '血压升高，需要专科指导用药和生活方式干预'
        },
        '总胆固醇': {
            'moderate': '血脂水平偏高，需要专科指导用药和生活方式干预'
        },
        '肝脏B超': {
            'mild': '肝脏异常，建议专科进一步评估和指导'
        }
    };

    return recommendations[item]?.[severity] || '建议专科进一步评估';
}

// 选择科室
function selectDepartment(deptId, deptName) {
    console.log('🏥 选择科室:', { deptId, deptName });

    // 移除之前的选中状态
    document.querySelectorAll('.dept-card').forEach(card => {
        card.classList.remove('selected');
    });

    // 选中当前科室
    const selectedCard = document.querySelector(`[data-department="${deptName}"]`);
    if (selectedCard) {
        selectedCard.classList.add('selected');
    }

    // 更新表单中的科室信息（同时存储科室ID）
    const selectedDeptInput = document.getElementById('selected-department');
    if (selectedDeptInput) {
        selectedDeptInput.value = deptName;
    }
}

// 切换添加菜单 - 完全按照原型实现
function toggleAddMenu() {
    const menu = document.getElementById('addDropdownMenu');
    if (menu) {
        menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    }
}

// 关闭下拉菜单
function closeAddMenu() {
    const menu = document.getElementById('addDropdownMenu');
    if (menu) {
        menu.style.display = 'none';
    }
}

// 点击外部区域关闭下拉菜单
document.addEventListener('click', function (event) {
    const dropdown = document.getElementById('customDropdown');
    const menu = document.getElementById('addDropdownMenu');

    if (dropdown && menu && !dropdown.contains(event.target)) {
        menu.style.display = 'none';
    }
});

// 任务视图切换
function switchTaskView(viewType) {
    console.log('switchTaskView 被调用:', viewType);
    const panels = document.querySelectorAll('.task-content-panel');
    const buttons = document.querySelectorAll('.task-nav-btn');

    // 隐藏所有面板
    panels.forEach(panel => {
        panel.classList.remove('active');
    });

    // 移除所有按钮的活跃状态
    buttons.forEach(btn => {
        btn.classList.remove('active');
    });

    // 显示对应面板
    let targetPanelId;
    switch (viewType) {
        case 'recent':
            targetPanelId = 'recent-tasks-panel';
            break;
        case 'completed':
            targetPanelId = 'completed-records-panel';
            break;
        default:
            targetPanelId = `${viewType}-panel`;
    }

    const targetPanel = document.getElementById(targetPanelId);
    if (targetPanel) {
        targetPanel.classList.add('active');
        console.log(`已激活面板: ${targetPanelId}`);
    } else {
        console.error(`找不到面板: ${targetPanelId}`);
    }

    // 激活对应按钮
    const targetButton = document.querySelector(`[onclick*="switchTaskView('${viewType}')"]`);
    if (targetButton) {
        targetButton.classList.add('active');
    }

    // 视图切换完成，不显示提示信息
}

// AI话术生成
function generateAIScript() {
    console.log('generateAIScript 被调用');
    const generateBtn = document.getElementById('generate-ai-script-btn');
    const useBtn = document.getElementById('use-ai-script-btn');
    const preview = document.getElementById('ai-script-preview');
    const content = document.getElementById('ai-script-content');

    if (generateBtn) generateBtn.disabled = true;

    setTimeout(() => {
        const mockScript = `您好，我是康宁医院的健康管理师。

根据您的体检报告，有几个指标需要关注：
1. 低密度脂蛋白胆固醇偏高
2. 血压有轻微升高

建议您：
- 减少高脂肪食物摄入
- 增加运动量
- 按时服药，定期复查

如有任何问题，请随时联系我们。`;

        if (content) content.textContent = mockScript;
        if (preview) preview.style.display = 'block';
        if (useBtn) useBtn.style.display = 'inline-block';
        if (generateBtn) generateBtn.disabled = false;

        showMessage('AI话术生成完成', 'success');
    }, 2000);
}

// 使用AI话术
function useAIScript() {
    console.log('useAIScript 被调用');
    const content = document.getElementById('ai-script-content');
    const currentScript = document.getElementById('current-script-content');
    const scriptSection = document.getElementById('current-script-section');

    if (content && currentScript) {
        currentScript.textContent = content.textContent;
        if (scriptSection) {
            scriptSection.style.display = 'block';
        }
        showMessage('话术已应用', 'success');
    }
}

// 加载预设话术
function loadPresetScripts() {
    console.log('loadPresetScripts 被调用');
    const list = document.getElementById('preset-scripts-list');

    if (list) {
        list.innerHTML = `
            <div class="script-item p-3 border rounded mb-2 cursor-pointer" onclick="previewPresetScript(1, '血脂异常随访话术内容...')">
                <h6 class="mb-1">血脂异常随访话术</h6>
                <small class="text-muted">点击查看详情</small>
            </div>
            <div class="script-item p-3 border rounded mb-2 cursor-pointer" onclick="previewPresetScript(2, '血压异常随访话术内容...')">
                <h6 class="mb-1">血压异常随访话术</h6>
                <small class="text-muted">点击查看详情</small>
            </div>
        `;
    }
}

// 预览预设话术
function previewPresetScript(id, content) {
    console.log('previewPresetScript 被调用:', id);
    const preview = document.getElementById('preset-script-preview');
    const previewContent = document.getElementById('preset-script-content');
    const useBtn = document.getElementById('use-preset-script-btn');

    if (previewContent) previewContent.textContent = content;
    if (preview) preview.style.display = 'block';
    if (useBtn) {
        useBtn.disabled = false;
        useBtn.setAttribute('data-script-content', content);
    }
}

// 使用预设话术
function useSelectedPresetScript() {
    console.log('useSelectedPresetScript 被调用');
    const useBtn = document.getElementById('use-preset-script-btn');
    const currentScript = document.getElementById('current-script-content');
    const scriptSection = document.getElementById('current-script-section');

    if (useBtn && currentScript) {
        const content = useBtn.getAttribute('data-script-content');
        currentScript.textContent = content;
        if (scriptSection) {
            scriptSection.style.display = 'block';
        }
        showMessage('预设话术已应用', 'success');
    }
}

// 保存自定义话术
function saveCustomScript() {
    console.log('saveCustomScript 被调用');
    showMessage('自定义话术已保存', 'success');
}

// 使用自定义话术
function useCustomScript() {
    console.log('useCustomScript 被调用');
    const content = document.getElementById('custom-script-content').value;
    const currentScript = document.getElementById('current-script-content');
    const scriptSection = document.getElementById('current-script-section');

    if (content && currentScript) {
        currentScript.textContent = content;
        if (scriptSection) {
            scriptSection.style.display = 'block';
        }
        showMessage('自定义话术已应用', 'success');
    }
}

// 保存客户关系
function saveRelation() {
    console.log('saveRelation 被调用');
    showMessage('客户关系信息已保存', 'success');
}

// 导出记录详情
function exportRecordDetail() {
    console.log('exportRecordDetail 被调用');
    showMessage('记录导出功能开发中...', 'info');
}

// 编辑记录详情
function editRecordDetail() {
    console.log('editRecordDetail 被调用');
    showMessage('记录编辑功能开发中...', 'info');
}

// 直接拨打
function directCall() {
    console.log('directCall 被调用');
    showMessage('正在拨打电话...', 'info');
}

// 复制当前话术
function copyCurrentScript() {
    console.log('copyCurrentScript 被调用');
    const scriptContent = document.getElementById('current-script-content');
    if (scriptContent && scriptContent.textContent.trim()) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(scriptContent.textContent).then(() => {
                showMessage('话术内容已复制到剪贴板', 'success');
            }).catch(() => {
                showMessage('复制失败，请手动复制', 'error');
            });
        }
    } else {
        showMessage('暂无话术内容可复制', 'warning');
    }
}

// 清除当前话术
function clearCurrentScript() {
    console.log('clearCurrentScript 被调用');
    const scriptContent = document.getElementById('current-script-content');
    const scriptSection = document.getElementById('current-script-section');

    if (confirm('确定要清除当前话术内容吗？')) {
        if (scriptContent) {
            scriptContent.textContent = '';
        }
        if (scriptSection) {
            scriptSection.style.display = 'none';
        }
        showMessage('话术内容已清除', 'info');
    }
}


// 保存任务
function saveTask() {
    console.log('saveTask 被调用');
    showMessage('任务创建成功', 'success');
    const modal = bootstrap.Modal.getInstance(document.getElementById('createTaskModal'));
    modal.hide();
}

// 显示转诊历史
function showReferralHistory() {
    console.log('showReferralHistory 被调用');

    // 创建转诊历史模态框
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'referralHistoryModal';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">转诊历史记录</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="table-responsive">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>日期</th>
                                    <th>转诊科室</th>
                                    <th>接诊医生</th>
                                    <th>状态</th>
                                    <th>结果</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>2024-01-10</td>
                                    <td>心血管科</td>
                                    <td>李医生</td>
                                    <td><span class="badge bg-success">已完成</span></td>
                                    <td>调整用药方案</td>
                                </tr>
                                <tr>
                                    <td>2023-12-15</td>
                                    <td>内分泌科</td>
                                    <td>王医生</td>
                                    <td><span class="badge bg-success">已完成</span></td>
                                    <td>建议定期复查</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    const modalInstance = new bootstrap.Modal(modal);
    modalInstance.show();

    modal.addEventListener('hidden.bs.modal', () => {
        modal.remove();
    });
}

// 刷新转诊历史
function refreshReferralHistory() {
    console.log('refreshReferralHistory 被调用');
    showMessage('转诊历史已刷新', 'success');
}

// 创建随访记录
function createFollowupRecord() {
    console.log('createFollowupRecord 被调用');

    // 关闭下拉菜单
    closeAddMenu();

    // 已废弃：随访记录模态框改为使用一级页面 records-section 区域
    // const modal = new bootstrap.Modal(document.getElementById('recordDetailModal'));
    console.warn('createFollowupRecord 函数已废弃，请使用一级页面 records-section 区域');
    if (typeof showMessage === 'function') {
        showMessage('记录创建功能已迁移至新界面', 'info');
    }
    return;

    // 清空表单数据
    clearRecordForm();

    // 设置为新建模式
    document.querySelector('#recordDetailModal .modal-title').innerHTML = '<i class="fas fa-plus me-2"></i>新建随访记录';

    modal.show();

    // 模态框显示后重新初始化TinyMCE
    setTimeout(() => {
        if (window.reinitTinyMCE) {
            window.reinitTinyMCE();
        }
    }, 300);
}

// 显示创建任务模态框
function showCreateTaskModal() {
    console.log('showCreateTaskModal 被调用');

    // 关闭下拉菜单
    closeAddMenu();

    const modal = new bootstrap.Modal(document.getElementById('createFollowupTaskModal'));

    // 清空表单数据
    clearTaskForm();

    // 初始化表单数据
    initializeTaskForm();

    modal.show();

    // 模态框显示后重新初始化TinyMCE
    setTimeout(() => {
        if (window.reinitTinyMCE) {
            window.reinitTinyMCE();
        }
    }, 300);
}

// 初始化任务表单
async function initializeTaskForm() {
    try {
        // 加载任务类型
        await loadTaskTypes();

        // 加载负责人
        await loadTaskAssignees();

        // 加载体检记录
        await loadExamRecords();

        // 设置默认值
        setDefaultFormValues();
    } catch (error) {
        console.error('初始化任务表单失败:', error);
        showMessage('初始化表单失败，请刷新页面重试', 'error');
    }
}

// 加载任务类型
async function loadTaskTypes() {
    try {
        const response = await fetch('/api/followup-task-dict');
        if (response.ok) {
            const taskTypes = await response.json();
            const select = document.getElementById('taskType');

            console.log('获取到的任务类型数据:', taskTypes);

            // 清空现有选项
            select.innerHTML = '<option value="">请选择任务类型</option>';

            // 添加启用的任务类型
            const activeTypes = taskTypes.filter(type => type.is_active === 1);
            console.log('启用的任务类型:', activeTypes);

            activeTypes.forEach(type => {
                const option = document.createElement('option');
                option.value = type.id;
                option.textContent = type.name;
                option.dataset.weight = type.weight_score;
                select.appendChild(option);
            });

            console.log('已加载', activeTypes.length, '个任务类型到下拉框');

            // 监听任务类型变化，自动填充权重
            select.addEventListener('change', function () {
                const weightInput = document.getElementById('taskWeight');
                const selectedOption = this.options[this.selectedIndex];

                if (selectedOption && selectedOption.value && selectedOption.dataset.weight) {
                    const weight = selectedOption.dataset.weight;
                    weightInput.value = weight;
                    console.log(`任务类型 "${selectedOption.textContent}" 的权重已自动填充: ${weight}`);
                } else {
                    weightInput.value = '';
                    console.log('清空权重字段');
                }
            });
        } else {
            console.error('获取任务类型失败:', response.status, response.statusText);
            // 提供默认选项
            const select = document.getElementById('taskType');
            select.innerHTML = '<option value="">请选择任务类型</option><option value="1">重大阳性检后随访任务</option><option value="2">普通检后随访任务</option>';
        }
    } catch (error) {
        console.error('加载任务类型失败:', error);
        // 提供默认选项
        const select = document.getElementById('taskType');
        select.innerHTML = '<option value="">请选择任务类型</option><option value="1">重大阳性检后随访任务</option><option value="2">普通检后随访任务</option>';
    }
}

// 加载客服人员（健管师角色）
async function loadTaskAssignees() {
    try {
        // 获取健管师用户列表
        const userResponse = await fetch('/api/users/health-managers');
        if (!userResponse.ok) {
            console.warn('获取健管师列表失败，使用所有用户作为备选');
            // 如果健管师接口失败，回退到所有用户
            const allUsersResponse = await fetch('/api/users');
            if (!allUsersResponse.ok) {
                throw new Error('获取用户列表失败');
            }
            const allUsers = await allUsersResponse.json();
            const activeUsers = allUsers.filter(user => user.enable);
            await populateStaffSelect(activeUsers, '用户');
            return;
        }

        const healthManagers = await userResponse.json();
        console.log('获取到的健管师数据:', healthManagers);

        await populateStaffSelect(healthManagers, '健管师');

    } catch (error) {
        console.error('加载客服人员失败:', error);
        // 提供默认选项
        const select = document.getElementById('taskAssignee');
        select.innerHTML = '<option value="">请选择客服人员</option>';
    }
}

// 填充客服人员下拉框的辅助函数
async function populateStaffSelect(users, userType) {
    const select = document.getElementById('taskAssignee');

    // 清空现有选项
    select.innerHTML = '<option value="">请选择客服人员</option>';

    // 添加用户选项
    users.forEach(user => {
        const option = document.createElement('option');
        const valueId = user.ID || user.id;
        const displayName = user.name || user.username || user.Name;
        option.value = valueId != null ? valueId : '';
        option.textContent = displayName || '';
        select.appendChild(option);
    });

    // 如果有当前登录用户且在列表中，设为默认选择
    try {
        const currentUser = await getCurrentUser();
        const currentId = currentUser ? (currentUser.ID || currentUser.id) : null;
        if (currentId != null && users.some(u => (u.ID || u.id) === currentId)) {
            select.value = String(currentId);
            console.log(`默认选择当前登录用户: ${currentUser.name || currentUser.Name || currentUser.username}`);
        }
    } catch (error) {
        console.warn('设置默认用户失败:', error);
    }

    console.log('已加载', users.length, '个' + userType + '到客服人员列表');
}

// 加载体检记录
async function loadExamRecords() {
    try {
        const customerId = getCustomerIdFromUrl();
        if (!customerId) {
            console.warn('没有客户ID，无法加载体检记录');
            return;
        }

        console.log('正在加载客户ID:', customerId, '的体检记录');

        const response = await fetch(`/api/orders?customerId=${customerId}`);
        if (response.ok) {
            const orders = await response.json();
            const select = document.getElementById('taskOrderId');

            // 清空现有选项
            select.innerHTML = '<option value="">请选择体检记录（可选）</option>';

            console.log('获取到的订单数据:', orders);
            console.log('订单数量:', orders.length);

            if (orders.length === 0) {
                console.warn('该客户没有体检记录');
                const option = document.createElement('option');
                option.value = '';
                option.textContent = '该客户暂无体检记录';
                option.disabled = true;
                select.appendChild(option);
                return;
            }

            // 添加体检记录选项
            orders.forEach(order => {
                const option = document.createElement('option');
                option.value = order.ID;

                // 构建显示文本：套餐名称 - 医院名称 - 体检时间 - 订单号
                let displayText = '';
                const displayParts = [];

                // 套餐名称 (注意字段名为 pkg_name)
                if (order.pkg_name) {
                    displayParts.push(order.pkg_name);
                }

                // 医院名称 (注意字段名为 Check_Group_Name)
                if (order.Check_Group_Name) {
                    displayParts.push(order.Check_Group_Name);
                }

                // 体检时间 (注意字段名为 Order_Time)
                if (order.Order_Time) {
                    const orderDate = new Date(order.Order_Time).toLocaleDateString('zh-CN');
                    displayParts.push(`体检：${orderDate}`);
                }

                // 订单号 (注意字段名为 Order_Code)
                if (order.Order_Code) {
                    displayParts.push(`订单：${order.Order_Code}`);
                }

                // 如果都为空，使用默认显示
                displayText = displayParts.length > 0 ? displayParts.join(' - ') : `订单${order.ID}`;

                option.textContent = displayText;
                select.appendChild(option);
            });

            console.log('已加载', orders.length, '条体检记录到下拉框');
        } else {
            console.error('获取体检记录失败:', response.status, response.statusText);
            throw new Error(`API请求失败: ${response.status}`);
        }
    } catch (error) {
        console.error('加载体检记录失败:', error);
        // 提供默认选项
        const select = document.getElementById('taskOrderId');
        select.innerHTML = '<option value="">请选择体检记录（可选）</option>';
    }
}

// 北京时间工具函数
function getBeijingTime() {
    const now = new Date();
    // 获取当前时间并考虑为北京时间显示
    return now;
}

function formatDateTimeForInput(date) {
    // 将Date对象格式化为 datetime-local input 需要的格式
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function convertToUTC(localTimeString) {
    // datetime-local 输入框已经返回本地时间，直接创建Date对象
    // 浏览器会自动处理时区转换，无需手动调整
    return new Date(localTimeString);
}

// 设置默认表单值
function setDefaultFormValues() {
    // 不再设置默认时间值，用户要求手动填写
    // 清空时间字段确保没有预设值
    const startTimeInput = document.getElementById('taskStartDateTime');
    if (startTimeInput) {
        startTimeInput.value = '';
    }

    const endTimeInput = document.getElementById('taskEndDateTime');
    if (endTimeInput) {
        endTimeInput.value = '';
    }

    // 设置默认状态为待随访
    const statusInput = document.getElementById('taskStatus');
    if (statusInput && !statusInput.value) {
        statusInput.value = 'pending';
    }

    // 设置默认联系方式为电话
    const contactMethodInput = document.getElementById('taskContactMethod');
    if (contactMethodInput && !contactMethodInput.value) {
        contactMethodInput.value = 'phone';
    }

    // 确保优先级显示默认值
    const prioritySelect = document.getElementById('taskPriority');
    if (prioritySelect) {
        prioritySelect.value = '';
    }
}

// 从URL获取客户ID
function getCustomerIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return parseInt(urlParams.get('customerId')) || window.currentCustomerId;
}

// 获取当前登录用户
async function getCurrentUser() {
    try {
        // 优先从localStorage获取
        const userStr = localStorage.getItem('currentUser');
        if (userStr) {
            return JSON.parse(userStr);
        }

        // 临时方案：从页面元素获取用户信息
        const userNameElement = document.querySelector('.user-name, .current-user, [data-user-name]');
        if (userNameElement) {
            const userName = userNameElement.textContent || userNameElement.getAttribute('data-user-name');
            if (userName) {
                // 创建一个临时用户对象
                const tempUser = {
                    ID: 1, // 临时ID，实际应该从服务器获取
                    name: userName,
                    username: userName
                };
                console.log('从页面获取到用户信息:', tempUser);
                return tempUser;
            }
        }

        // 如果都失败了，尝试从服务器获取（但可能失败）
        try {
            const response = await fetch('/api/users/current');
            if (response.ok) {
                const user = await response.json();
                localStorage.setItem('currentUser', JSON.stringify(user));
                return user;
            }
        } catch (serverError) {
            console.warn('从服务器获取用户信息失败:', serverError);
        }

        return null;
    } catch (error) {
        console.error('获取当前用户失败:', error);
        return null;
    }
}

// 提交随访任务
async function submitFollowupTask() {
    console.log('submitFollowupTask 被调用');

    // 先进行时间验证
    if (!validateTaskTimes()) {
        console.log('时间验证失败');
        return;
    }

    const form = document.getElementById('createTaskForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    // 获取任务类型ID，用于重新获取权重
    const dictId = parseInt(document.getElementById('taskType').value);
    const startDateTime = document.getElementById('taskStartDateTime').value;
    const endDateTime = document.getElementById('taskEndDateTime').value;

    // 验证必填字段
    if (!dictId || !startDateTime || !endDateTime) {
        showMessage('请填写所有必填字段', 'error');
        return;
    }

    // 直接使用表单中已填充的权重值（无需重新获取）
    const currentWeight = parseInt(document.getElementById('taskWeight').value) || null;

    // 构建任务数据（字段名与DTO匹配） - 移除title字段
    const taskData = {
        dict_id: dictId,
        customer_id: parseInt(getCustomerIdFromUrl()),
        staff_id: parseInt(document.getElementById('taskAssignee').value) || null,
        status: document.getElementById('taskStatus').value,
        priority: document.getElementById('taskPriority').value || null,
        contact_method: document.getElementById('taskContactMethod').value,
        notes: getTaskNotesContent(),
        weight_score: currentWeight, // 使用重新获取的权重
        order_id: parseInt(document.getElementById('taskOrderId').value) || null,
        startDateTime: startDateTime ? convertToUTC(startDateTime).toISOString() : null,
        endDateTime: endDateTime ? convertToUTC(endDateTime).toISOString() : null
        // group_id (院区ID) 保持为空，不设置
        // expected_duration 不使用
    };

    console.log('准备提交的任务数据:', taskData);

    try {
        // 调用后端API创建随访任务
        const response = await fetch('/followup-task', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(taskData)
        });

        if (response.ok) {
            const result = await response.json();
            console.log('随访任务创建成功:', result);
            showMessage('随访任务创建成功', 'success');

            // 重置表单
            form.reset();

            // 关闭模态框
            const modalElement = document.getElementById('createFollowupTaskModal');
            if (modalElement) {
                // 使用jQuery关闭模态框（更可靠）
                if (typeof $ !== 'undefined' && $.fn.modal) {
                    $(modalElement).modal('hide');
                } else {
                    // Bootstrap 5 方式
                    const modal = bootstrap.Modal.getInstance(modalElement);
                    if (modal) {
                        modal.hide();
                    } else {
                        // 手动关闭
                        modalElement.classList.remove('show');
                        modalElement.style.display = 'none';
                        document.body.classList.remove('modal-open');
                        const backdrop = document.querySelector('.modal-backdrop');
                        if (backdrop) backdrop.remove();
                    }
                }
            }

            // 无刷新更新随访数据
            if (typeof window.refreshFollowupData === 'function') {
                setTimeout(async () => {
                    await window.refreshFollowupData();
                    // 任务创建后重新检查多条任务提醒
                    if (typeof window.checkMultipleTasksAlert === 'function' && window.currentTaskData) {
                        window.checkMultipleTasksAlert(window.currentTaskData);
                    }
                }, 500);
            }

            console.log('随访任务创建完成，模态框已关闭');
        } else {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `创建任务失败，状态码: ${response.status}`);
        }
    } catch (error) {
        console.error('创建随访任务失败:', error);
        showMessage(`创建任务失败: ${error.message}`, 'error');
    }
}

// 清空记录表单
function clearRecordForm() {
    const form = document.getElementById('createFollowupRecordForm');
    if (form) {
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            if (!input.readOnly && !input.disabled) {
                if (input.type === 'checkbox' || input.type === 'radio') {
                    input.checked = false;
                } else {
                    input.value = '';
                }
            }
        });
    }

    // 隐藏任务信息区域
    const taskInfoSection = document.getElementById('task-info-section');
    if (taskInfoSection) taskInfoSection.style.display = 'none';

    // 加载初始数据
    loadRecordStaffMembers();
    loadRelatedTasks();
}

// 清空任务表单
function clearTaskForm() {
    const form = document.getElementById('createTaskForm');
    if (form) {
        form.reset();

        // 设置默认值
        const prioritySelect = document.getElementById('taskPriority');
        if (prioritySelect) prioritySelect.value = '';

        const weightInput = document.getElementById('taskWeight');
        if (weightInput) weightInput.value = '';
    }
}

// 添加转诊相关函数
function previewReferral() {
    alert('转诊单预览功能 - 实际实现中将打开预览窗口');
}

// 旧的转诊提交函数 - 已废弃，现在使用 referral-ui.js 中的新实现
// function submitReferral() {
//     // 收集表单数据
//     const formData = {
//         department: document.getElementById('selected-department')?.value,
//         priority: document.getElementById('referral-priority')?.value,
//         date: document.getElementById('referral-date')?.value,
//         description: document.getElementById('referral-description')?.value,
//         notes: document.getElementById('referral-notes')?.value,
//         autoAppointment: document.getElementById('auto-appointment')?.checked,
//         patientNotification: document.getElementById('patient-notification')?.checked,
//         wechatNotification: document.getElementById('wechat-notification')?.checked,
//         followupReminder: document.getElementById('followup-reminder')?.checked
//     };

//     // 验证必填字段
//     if (!formData.department) {
//         showMessage('请选择转入科室', 'warning');
//         return;
//     }

//     if (!formData.description) {
//         showMessage('请填写转诊描述', 'warning');
//         return;
//     }

//     // 模拟提交过程
//     showMessage('正在提交转诊单...', 'info');

//     setTimeout(() => {
//         // 关闭转诊模态框
//         const referralModal = bootstrap.Modal.getInstance(document.getElementById('referralModal'));
//         if (referralModal) {
//             referralModal.hide();
//         }

//         // 显示成功模态框
//         const successModal = new bootstrap.Modal(document.getElementById('referralSuccessModal'));

//         // 设置转诊单号
//         const referralId = 'REF' + Date.now();
//         document.getElementById('success-referral-id').textContent = referralId;

//         successModal.show();

//         showMessage('转诊单提交成功', 'success');
//     }, 2000);
// }

// submitReferral 函数现在由 customer-health.ejs 中定义，调用 referralUI.submitReferral()

function printReferral() {
    const referralId = document.getElementById('success-referral-id')?.textContent;
    if (referralId) {
        window.open(`referral-print.html?id=${referralId}`, '_blank');
    }
}

// 添加新函数的导出
window.showCreateTaskModal = showCreateTaskModal;
window.submitFollowupTask = submitFollowupTask;
window.clearRecordForm = clearRecordForm;
window.clearTaskForm = clearTaskForm;
window.openReferralModal = openReferralModal;
window.populateReferralModal = populateReferralModal;
window.selectDepartment = selectDepartment;
window.previewReferral = previewReferral;
window.submitReferral = submitReferral;
window.printReferral = printReferral;
// 时间验证函数
function validateTaskTimes() {
    const startTimeInput = document.getElementById('taskStartDateTime');
    const endTimeInput = document.getElementById('taskEndDateTime');

    if (!startTimeInput || !endTimeInput) return true;

    const startTime = startTimeInput.value;
    const endTime = endTimeInput.value;

    // 清除之前的错误状态
    startTimeInput.classList.remove('is-invalid');
    endTimeInput.classList.remove('is-invalid');

    // 移除之前的错误信息
    const existingErrors = document.querySelectorAll('.time-validation-error');
    existingErrors.forEach(error => error.remove());

    if (startTime && endTime) {
        const startDate = new Date(startTime);
        const endDate = new Date(endTime);

        if (endDate <= startDate) {
            // 显示错误
            endTimeInput.classList.add('is-invalid');

            // 添加错误信息
            const errorDiv = document.createElement('div');
            errorDiv.className = 'invalid-feedback time-validation-error';
            errorDiv.textContent = '结束时间必须晚于开始时间';
            endTimeInput.parentNode.appendChild(errorDiv);

            return false;
        }
    }

    return true;
}

window.validateTaskTimes = validateTaskTimes;

// 清理HTML标签的工具函数
function stripHtmlTags(html) {
    if (!html) return '';
    // 创建临时div元素来解析HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    // 返回纯文本内容
    return tempDiv.textContent || tempDiv.innerText || '';
}

// 安全获取任务备注内容的函数 - 和编辑任务保持一致的逻辑
function getTaskNotesContent() {
    try {
        // 首先尝试从TinyMCE获取内容（优先新ID）
        let editor = window.tinymce && window.tinymce.get('createTaskNotes');
        if (!editor) {
            editor = window.tinymce && window.tinymce.get('taskNotes');
        }
        if (editor) {
            // 触发保存，确保内容同步到textarea
            editor.save();
            const content = editor.getContent();
            console.log('从TinyMCE获取任务备注内容:', content);
            return content || '';
        }

        // 如果TinyMCE不可用，从textarea获取
        const textareaCreate = document.getElementById('createTaskNotes');
        const textareaOld = document.getElementById('taskNotes');
        const textarea = textareaCreate || textareaOld;
        if (textarea) {
            const content = textarea.value;
            console.log('从textarea获取任务备注内容:', content);
            return content || '';
        }

        console.warn('无法获取任务备注内容：taskNotes元素未找到');
        return '';
    } catch (error) {
        console.error('获取任务备注内容时出错:', error);
        // 回退到直接读取textarea
        const textarea = document.getElementById('taskNotes');
        return textarea ? (textarea.value || '') : '';
    }
}

// 安全获取随访记录内容的函数
function getRecordContent() {
    try {
        // 首先尝试从TinyMCE获取内容
        const editor = window.tinymce && window.tinymce.get('record-content');
        if (editor) {
            // 触发保存，确保内容同步到textarea
            editor.save();
            const content = editor.getContent();
            console.log('从TinyMCE获取记录内容:', content);
            return content || '';
        }

        // 如果TinyMCE不可用，从textarea获取
        const textarea = document.getElementById('record-content');
        if (textarea) {
            const content = textarea.value;
            console.log('从textarea获取记录内容:', content);
            return content || '';
        }

        console.warn('无法获取记录内容：record-content元素未找到');
        return '';
    } catch (error) {
        console.error('获取记录内容时出错:', error);
        // 回退到直接读取textarea
        const textarea = document.getElementById('record-content');
        return textarea ? (textarea.value || '') : '';
    }
}
window.toggleAddMenu = toggleAddMenu;
window.generatePhoneQR = generatePhoneQR;
window.returnToCalendarView = returnToCalendarView;
window.switchTaskView = switchTaskView;

// 状态和优先级中文映射
function getStatusDisplayText(status) {
    const statusMap = {
        'pending': '待处理',
        'processing': '进行中',
        'completed': '已完成',
        'cancelled': '已取消'
    };
    return statusMap[status] || status;
}

function getPriorityDisplayText(priority) {
    const priorityMap = {
        'high': '高',
        'normal': '中',
        'low': '低'
    };
    return priorityMap[priority] || priority;
}

function getContactMethodDisplayText(method) {
    const methodMap = {
        'phone': '电话',
        'wechat': '微信',
        'sms': '短信',
        'email': '邮件',
        'enterprise-wechat': '企业微信',
        'video': '视频',
        'other': '其他'
    };
    return methodMap[method] || method;
}

// 加载健管师列表
async function loadRecordStaffMembers() {
    try {
        const response = await fetch('/api/users/health-managers');
        if (response.ok) {
            const users = await response.json();
            const select = document.getElementById('record-staff');
            if (select) {
                select.innerHTML = '<option value="">请选择随访人员</option>';
                users.forEach(user => {
                    const option = document.createElement('option');
                    const valueId = user.ID || user.id;
                    const displayName = user.name || user.username || user.Name;
                    option.value = valueId != null ? valueId : '';
                    option.textContent = displayName || '';
                    select.appendChild(option);
                });
                // 默认选中当前登录用户
                try {
                    const currentUser = await getCurrentUser();
                    const currentId = currentUser ? (currentUser.ID || currentUser.id) : null;
                    if (currentId != null && users.some(u => (u.ID || u.id) === currentId)) {
                        select.value = String(currentId);
                    }
                } catch (e) { }
            }
        }
    } catch (error) {
        console.error('加载随访人员失败:', error);
    }
}

// 加载关联任务列表
async function loadRelatedTasks() {
    try {
        const customerId = getCustomerIdFromUrl();
        if (!customerId) return;

        const response = await fetch(`/followup-task/by-customer?customerId=${customerId}`);
        if (response.ok) {
            const tasks = await response.json();
            const select = document.getElementById('record-related-task');
            if (select) {
                select.innerHTML = '<option value="">请选择关联的随访任务（可选）</option>';
                tasks.filter(task => task.status === 'pending' || task.status === 'processing').forEach(task => {
                    const option = document.createElement('option');
                    option.value = task.id;
                    const startTime = task.startDateTime ?
                        new Date(task.startDateTime).toLocaleDateString('zh-CN') : '';
                    option.textContent = `${task.followup_type_name || '随访任务'} - ${startTime}`;
                    select.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('加载关联任务失败:', error);
    }
}

// 加载任务信息
async function loadTaskInfo() {
    const taskSelect = document.getElementById('record-related-task');
    const taskInfoSection = document.getElementById('task-info-section');

    if (!taskSelect || !taskInfoSection) return;

    const taskId = taskSelect.value;
    if (!taskId) {
        taskInfoSection.style.display = 'none';
        return;
    }

    try {
        // 使用现有的缓存数据或重新获取带有关联信息的任务数据
        let task = null;

        // 先尝试从现有的任务列表中找到任务
        if (window.currentTaskData) {
            task = window.currentTaskData.find(t => t.id == taskId);
        }

        // 如果缓存中没有，则获取完整的任务信息
        if (!task) {
            const customerId = getCustomerIdFromUrl();
            const response = await fetch(`/followup-task/by-customer?customerId=${customerId}`);
            if (response.ok) {
                const tasks = await response.json();
                task = tasks.find(t => t.id == taskId);
            }
        }

        if (!task) {
            console.error('未找到任务信息');
            return;
        }

        console.log('加载的完整任务信息:', task);

        // 显示完整的任务信息
        document.getElementById('task-type-display').textContent = task.followup_type_name || task.dict_name || '-';

        // 状态徽章 - 显示中文
        const statusDisplay = document.getElementById('task-status-display');
        statusDisplay.textContent = getStatusDisplayText(task.status);
        statusDisplay.className = 'badge ' + getStatusBadgeClass(task.status);

        // 优先级徽章 - 显示中文
        const priorityDisplay = document.getElementById('task-priority-display');
        priorityDisplay.textContent = getPriorityDisplayText(task.priority);
        priorityDisplay.className = 'badge ' + getPriorityBadgeClass(task.priority);

        // 任务权重
        document.getElementById('task-weight-display').textContent = task.weight_score || '-';

        // 时间显示
        document.getElementById('task-start-time-display').textContent = task.startDateTime ?
            new Date(task.startDateTime).toLocaleString('zh-CN') : '-';
        document.getElementById('task-end-time-display').textContent = task.endDateTime ?
            new Date(task.endDateTime).toLocaleString('zh-CN') : '-';

        // 负责人 - 现在应该有staff_name字段
        document.getElementById('task-staff-display').textContent = task.staff_name || '-';

        // 联系方式 - 显示中文
        document.getElementById('task-contact-method-display').textContent =
            getContactMethodDisplayText(task.contact_method) || '-';

        // 所属订单 - 获取详细的订单信息
        await loadOrderInfo(task.order_id);

        // 创建和更新时间
        document.getElementById('task-create-time-display').textContent = task.create_time ?
            new Date(task.create_time).toLocaleString('zh-CN') : '-';
        document.getElementById('task-update-time-display').textContent = task.update_time ?
            new Date(task.update_time).toLocaleString('zh-CN') : '-';

        // 任务备注 - 清理HTML标签
        const notesText = task.notes ? stripHtmlTags(task.notes) : '-';
        document.getElementById('task-notes-display').textContent = notesText;

        taskInfoSection.style.display = 'block';

        // 根据任务信息自动填充执行人员（如果可能）
        if (task.staff_id) {
            const staffSelect = document.getElementById('record-staff');
            if (staffSelect) staffSelect.value = task.staff_id;
        }

    } catch (error) {
        console.error('加载任务信息失败:', error);
    }
}

// 加载订单信息
async function loadOrderInfo(orderId) {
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

// 获取状态徽章样式
function getStatusBadgeClass(status) {
    switch (status) {
        case 'pending': return 'bg-warning';
        case 'processing': return 'bg-info';
        case 'completed': return 'bg-success';
        case 'cancelled': return 'bg-secondary';
        default: return 'bg-secondary';
    }
}

// 获取优先级徽章样式
function getPriorityBadgeClass(priority) {
    switch (priority) {
        case 'high': return 'bg-danger';
        case 'normal': return 'bg-primary';
        case 'low': return 'bg-secondary';
        default: return 'bg-secondary';
    }
}

// 提交随访记录
async function submitFollowupRecord() {
    const form = document.getElementById('createFollowupRecordForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const customerId = getCustomerIdFromUrl();
    if (!customerId) {
        showMessage('无法获取客户ID', 'error');
        return;
    }

    const taskId = document.getElementById('record-related-task').value;
    if (!taskId) {
        showMessage('请选择关联的随访任务', 'error');
        return;
    }

    // 检查是否为编辑模式
    const recordId = document.getElementById('record-id').value;
    const isEditMode = !!recordId;

    // 获取单选框的值
    const contactMethodRadio = document.querySelector('input[name="contact-method"]:checked');
    const contactResultRadio = document.querySelector('input[name="contact-result"]:checked');
    const cooperationRadio = document.querySelector('input[name="customer-cooperation"]:checked');

    if (!contactMethodRadio) {
        showMessage('请选择联系方式', 'error');
        return;
    }

    if (!contactResultRadio) {
        showMessage('请选择联系结果', 'error');
        return;
    }

    // 构建新表结构的数据
    const formData = {
        task_id: parseInt(taskId),
        customer_id: parseInt(customerId),
        staff_id: parseInt(document.getElementById('record-staff').value),
        content: getRecordContent(),
        contact_method: contactMethodRadio.value,
        contact_result: contactResultRadio.value,
        call_duration: parseInt(document.getElementById('record-call-duration').value) || null,
        customer_cooperation: cooperationRadio ? parseInt(cooperationRadio.value) : null
    };

    // 检查是否有通话记录数据
    if (window.currentTelRecord) {
        formData.recording_id = window.currentTelRecord.id;
        formData.has_recording = window.currentTelRecord.record_url ? 1 : 0;
        // 如果表单中的通话时长为空，使用通话记录中的时长
        if (!formData.call_duration && window.currentTelRecord.duration) {
            formData.call_duration = window.currentTelRecord.duration;
        }
        console.log('✅ 已关联通话记录数据:', {
            recording_id: formData.recording_id,
            has_recording: formData.has_recording,
            call_duration: formData.call_duration
        });
    } else {
        console.log('ℹ️ 未找到通话记录数据，跳过关联');
    }

    // 注意：编辑模式下不在请求体中包含id，因为id已经在URL路径中

    console.log(isEditMode ? '准备更新的随访记录数据:' : '准备创建的随访记录数据:', formData);

    try {
        let response;
        if (isEditMode) {
            // 更新记录
            response = await fetch(`/api/followup-record/${recordId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
        } else {
            // 创建新记录
            response = await fetch('/api/followup-record', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
        }

        if (response.ok) {
            const result = await response.json();
            console.log(isEditMode ? '随访记录更新成功:' : '随访记录创建成功:', result);
            showMessage(isEditMode ? '随访记录更新成功' : '随访记录创建成功', 'success');

            // 关闭模态框
            // 已废弃：随访记录模态框改为使用一级页面 records-section 区域
            // const modalElement = document.getElementById('recordDetailModal');
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                // 监听模态框关闭事件，关闭后再重置
                modalElement.addEventListener('hidden.bs.modal', function resetAfterClose() {
                    // 重置表单状态为新建模式
                    resetFollowupRecordModal();
                    // 移除事件监听器，避免重复绑定
                    modalElement.removeEventListener('hidden.bs.modal', resetAfterClose);
                }, { once: true });

                modal.hide();
            } else {
                // 如果modal实例不存在，直接隐藏并重置
                if (modalElement) {
                    modalElement.style.display = 'none';
                    modalElement.classList.remove('show');
                    document.body.classList.remove('modal-open');
                    const backdrop = document.querySelector('.modal-backdrop');
                    if (backdrop) backdrop.remove();
                }
                resetFollowupRecordModal();
            }

            // 无刷新更新随访数据
            if (typeof window.refreshFollowupData === 'function') {
                setTimeout(async () => {
                    await window.refreshFollowupData();
                }, 500);
            } else {
                // 备用方案：刷新页面
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            }

        } else {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `${isEditMode ? '更新' : '创建'}随访记录失败，状态码: ${response.status}`);
        }
    } catch (error) {
        console.error(isEditMode ? '更新随访记录失败:' : '创建随访记录失败:', error);
        showMessage(`${isEditMode ? '更新' : '创建'}随访记录失败: ${error.message}`, 'error');
    } finally {
        // 清空全局变量，避免数据污染
        window.currentTelRecord = null;
        console.log('🧹 已清空通话记录全局变量');
    }
}

// 删除随访记录
async function deleteFollowupRecord() {
    const recordId = document.getElementById('record-id').value;
    if (!recordId) {
        showMessage('无法获取记录ID', 'error');
        return;
    }

    // 确认删除
    if (!confirm('确定要删除这条随访记录吗？此操作不可恢复。')) {
        return;
    }

    try {
        const response = await fetch(`/api/followup-record/${recordId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const result = await response.json();
            console.log('随访记录删除成功:', result);
            showMessage('随访记录删除成功', 'success');

            // 关闭模态框
            // 已废弃：随访记录模态框改为使用一级页面 records-section 区域
            // const modalElement = document.getElementById('recordDetailModal');
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                // 监听模态框关闭事件，关闭后再重置
                modalElement.addEventListener('hidden.bs.modal', function resetAfterClose() {
                    // 重置表单状态为新建模式
                    resetFollowupRecordModal();
                    // 移除事件监听器，避免重复绑定
                    modalElement.removeEventListener('hidden.bs.modal', resetAfterClose);
                }, { once: true });

                modal.hide();
            } else {
                // 如果modal实例不存在，直接隐藏并重置
                if (modalElement) {
                    modalElement.style.display = 'none';
                    modalElement.classList.remove('show');
                    document.body.classList.remove('modal-open');
                    const backdrop = document.querySelector('.modal-backdrop');
                    if (backdrop) backdrop.remove();
                }
                resetFollowupRecordModal();
            }

            // 无刷新更新随访数据
            if (typeof window.refreshFollowupData === 'function') {
                setTimeout(async () => {
                    await window.refreshFollowupData();
                }, 500);
            } else {
                // 备用方案：刷新页面
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            }
        } else {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `删除随访记录失败，状态码: ${response.status}`);
        }
    } catch (error) {
        console.error('删除随访记录失败:', error);
        showMessage(`删除随访记录失败: ${error.message}`, 'error');
    }
}

// 重置随访记录模态框为新建模式
function resetFollowupRecordModal() {
    // 清除记录ID
    document.getElementById('record-id').value = '';

    // 重置模态框标题
    // 已废弃：随访记录模态框改为使用一级页面 records-section 区域
    // const modalTitle = document.querySelector('#recordDetailModal .modal-title');
    if (modalTitle) {
        modalTitle.innerHTML = '<i class="fas fa-file-medical me-2"></i>新建随访记录';
    }

    // 重置保存按钮
    const saveBtn = document.getElementById('saveFollowupRecord');
    if (saveBtn) {
        saveBtn.innerHTML = '<i class="fas fa-save me-1"></i>创建记录';
        saveBtn.removeAttribute('data-record-id');
    }

    // 隐藏删除按钮
    const deleteBtn = document.getElementById('deleteFollowupRecord');
    if (deleteBtn) {
        deleteBtn.style.display = 'none';
    }

    // 清空表单
    const form = document.getElementById('createFollowupRecordForm');
    if (form) {
        form.reset();
    }

    // 隐藏任务信息区域
    const taskInfoSection = document.getElementById('task-info-section');
    if (taskInfoSection) {
        taskInfoSection.style.display = 'none';
    }
}

// 设置随访记录模态框为编辑模式
function setFollowupRecordModalEditMode(recordId) {
    // 设置记录ID
    document.getElementById('record-id').value = recordId;

    // 更新模态框标题
    // 已废弃：随访记录模态框改为使用一级页面 records-section 区域
    // const modalTitle = document.querySelector('#recordDetailModal .modal-title');
    if (modalTitle) {
        modalTitle.innerHTML = '<i class="fas fa-edit me-2"></i>编辑随访记录';
    }

    // 更新保存按钮
    const saveBtn = document.getElementById('saveFollowupRecord');
    if (saveBtn) {
        saveBtn.innerHTML = '<i class="fas fa-edit me-1"></i>更新记录';
        saveBtn.setAttribute('data-record-id', recordId);
    }

    // 显示删除按钮
    const deleteBtn = document.getElementById('deleteFollowupRecord');
    if (deleteBtn) {
        deleteBtn.style.display = 'inline-block';
    }
}

// ============= 内联表单功能（已废弃，现在直接在任务卡片内添加记录） =============

// 清空内联表单
function clearInlineForm() {
    const form = document.getElementById('inlineFollowupRecordForm');
    if (form) {
        form.reset();

        // 设置默认值
        document.getElementById('inline-contact-method').value = 'phone';
        document.getElementById('inline-contact-result').value = '已接通';
    }
}

// 加载内联表单数据
async function loadInlineFormData() {
    try {
        // 加载关联任务
        await loadInlineRelatedTasks();

        // 加载执行人员
        await loadInlineStaffMembers();

    } catch (error) {
        console.error('加载内联表单数据失败:', error);
    }
}

// 加载内联表单的关联任务
async function loadInlineRelatedTasks() {
    try {
        const customerId = getCustomerIdFromUrl();
        if (!customerId) return;

        const response = await fetch(`/followup-task/by-customer?customerId=${customerId}`);
        if (response.ok) {
            const tasks = await response.json();
            const select = document.getElementById('inline-record-task');
            if (select) {
                select.innerHTML = '<option value="">选择任务（可选）</option>';
                tasks.filter(task => task.status === 'pending' || task.status === 'processing').forEach(task => {
                    const option = document.createElement('option');
                    option.value = task.id;
                    const startTime = task.startDateTime ?
                        new Date(task.startDateTime).toLocaleDateString('zh-CN') : '';
                    option.textContent = `${task.followup_type_name || '随访任务'} - ${startTime}`;
                    select.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('加载内联关联任务失败:', error);
    }
}

// 加载内联表单的执行人员
async function loadInlineStaffMembers() {
    try {
        const response = await fetch('/api/users/health-managers');
        if (response.ok) {
            const users = await response.json();
            const select = document.getElementById('inline-staff');
            if (select) {
                select.innerHTML = '<option value="">选择人员</option>';
                users.forEach(user => {
                    const option = document.createElement('option');
                    const valueId = user.ID || user.id;
                    const displayName = user.name || user.username || user.Name;
                    option.value = valueId != null ? valueId : '';
                    option.textContent = displayName || '';
                    select.appendChild(option);
                });
                // 默认选中当前登录用户
                try {
                    const currentUser = await getCurrentUser();
                    const currentId = currentUser ? (currentUser.ID || currentUser.id) : null;
                    if (currentId != null && users.some(u => (u.ID || u.id) === currentId)) {
                        select.value = String(currentId);
                    }
                } catch (e) { }
            }
        }
    } catch (error) {
        console.error('加载内联执行人员失败:', error);
    }
}

// 加载内联任务信息
async function loadInlineTaskInfo() {
    // 简化版本，不需要显示完整信息
    console.log('loadInlineTaskInfo 被调用');
}

// 提交内联记录
async function submitInlineRecord() {
    console.log('submitInlineRecord 被调用');

    const customerId = getCustomerIdFromUrl();
    if (!customerId) {
        showMessage('无法获取客户ID', 'error');
        return;
    }

    // 获取表单数据
    const taskId = document.getElementById('inline-record-task').value;
    const staffId = document.getElementById('inline-staff').value;
    const contactMethod = document.getElementById('inline-contact-method').value;
    const contactResult = document.getElementById('inline-contact-result').value;
    const callDuration = document.getElementById('inline-call-duration').value;
    const cooperation = document.getElementById('inline-cooperation').value;
    const content = document.getElementById('inline-record-content').value.trim();

    // 验证必填字段
    if (!staffId) {
        showMessage('请选择执行人员', 'error');
        return;
    }

    if (!content) {
        showMessage('请填写随访内容', 'error');
        return;
    }

    // 构建数据
    const formData = {
        customer_id: parseInt(customerId),
        staff_id: parseInt(staffId),
        content: content,
        contact_method: contactMethod,
        contact_result: contactResult,
        call_duration: callDuration ? parseInt(callDuration) * 60 : null, // 转换为秒
        customer_cooperation: cooperation ? parseInt(cooperation) : null
    };

    // 如果选择了任务，添加任务ID
    if (taskId) {
        formData.task_id = parseInt(taskId);
    }

    console.log('准备提交的内联记录数据:', formData);

    try {
        const response = await fetch('/api/followup-record', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            const result = await response.json();
            console.log('内联随访记录创建成功:', result);
            showMessage('随访记录创建成功', 'success');

            // 隐藏表单
            hideInlineRecordForm();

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
    } catch (error) {
        console.error('创建内联随访记录失败:', error);
        showMessage(`创建随访记录失败: ${error.message}`, 'error');
    }
}

// ============= 内联编辑功能 =============

// 显示编辑表单
function showEditForm(recordId) {
    console.log('showEditForm 被调用:', recordId);

    // 先隐藏添加表单和其他编辑表单
    hideInlineRecordForm();
    hideAllEditForms();

    // 找到对应的记录项
    const recordItem = document.querySelector(`[data-record-id="${recordId}"]`);
    if (recordItem) {
        recordItem.classList.add('editing');

        // 加载记录数据到编辑表单
        loadRecordDataToEditForm(recordId, recordItem);

        showMessage('正在编辑随访记录', 'info');
    }
}

// 隐藏编辑表单
function hideEditForm(recordId) {
    console.log('hideEditForm 被调用:', recordId);

    const recordItem = document.querySelector(`[data-record-id="${recordId}"]`);
    if (recordItem) {
        recordItem.classList.remove('editing');
    }
}

// 隐藏所有编辑表单
function hideAllEditForms() {
    const editingItems = document.querySelectorAll('.record-item.editing');
    editingItems.forEach(item => {
        item.classList.remove('editing');
    });
}

// 加载记录数据到编辑表单
async function loadRecordDataToEditForm(recordId, recordItem) {
    try {
        // 这里可以从DOM中获取现有数据，或者重新从API获取
        // 为了简化，我们从DOM中获取现有数据
        const content = recordItem.querySelector('.record-content')?.textContent || '';
        const editForm = recordItem.querySelector('.edit-form');

        if (editForm) {
            const textarea = editForm.querySelector('textarea');
            if (textarea) {
                textarea.value = content;
            }
        }
    } catch (error) {
        console.error('加载编辑数据失败:', error);
    }
}

// 保存编辑的记录
async function saveEditRecord(recordId) {
    console.log('saveEditRecord 被调用:', recordId);

    const recordItem = document.querySelector(`[data-record-id="${recordId}"]`);
    if (!recordItem) {
        showMessage('无法找到记录', 'error');
        return;
    }

    const editForm = recordItem.querySelector('.edit-form');
    if (!editForm) {
        showMessage('无法找到编辑表单', 'error');
        return;
    }

    const textarea = editForm.querySelector('textarea');
    const content = textarea ? textarea.value.trim() : '';

    if (!content) {
        showMessage('请填写随访内容', 'error');
        return;
    }

    try {
        const response = await fetch(`/api/followup-record/${recordId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                content: content
            })
        });

        if (response.ok) {
            const result = await response.json();
            console.log('随访记录更新成功:', result);
            showMessage('随访记录更新成功', 'success');

            // 隐藏编辑表单
            hideEditForm(recordId);

            // 刷新数据
            if (typeof window.refreshFollowupData === 'function') {
                setTimeout(async () => {
                    await window.refreshFollowupData();
                }, 500);
            }

        } else {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `更新随访记录失败，状态码: ${response.status}`);
        }
    } catch (error) {
        console.error('更新随访记录失败:', error);
        showMessage(`更新随访记录失败: ${error.message}`, 'error');
    }
}

// 删除记录
async function deleteInlineRecord(recordId) {
    console.log('deleteInlineRecord 被调用:', recordId);

    if (!confirm('确定要删除这条随访记录吗？此操作不可恢复。')) {
        return;
    }

    try {
        const response = await fetch(`/api/followup-record/${recordId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const result = await response.json();
            console.log('随访记录删除成功:', result);
            showMessage('随访记录删除成功', 'success');

            // 刷新数据
            if (typeof window.refreshFollowupData === 'function') {
                setTimeout(async () => {
                    await window.refreshFollowupData();
                }, 500);
            }

        } else {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `删除随访记录失败，状态码: ${response.status}`);
        }
    } catch (error) {
        console.error('删除随访记录失败:', error);
        showMessage(`删除随访记录失败: ${error.message}`, 'error');
    }
}

// 导出新函数
window.loadTaskInfo = loadTaskInfo;
window.submitFollowupRecord = submitFollowupRecord;
window.deleteFollowupRecord = deleteFollowupRecord;
window.resetFollowupRecordModal = resetFollowupRecordModal;
window.setFollowupRecordModalEditMode = setFollowupRecordModalEditMode;

// 导出内联功能函数（已废弃的功能）
// window.showInlineRecordForm = showInlineRecordForm; // 已废弃
// window.hideInlineRecordForm = hideInlineRecordForm; // 已废弃
// window.loadInlineTaskInfo = loadInlineTaskInfo; // 已废弃  
// window.submitInlineRecord = submitInlineRecord; // 已废弃，现在使用任务卡片内的提交
window.showEditForm = showEditForm;
window.hideEditForm = hideEditForm;
window.saveEditRecord = saveEditRecord;
window.deleteInlineRecord = deleteInlineRecord;

console.log('创建随访记录和任务功能已加载');
console.log('内联编辑功能已加载');

// 页面加载完成后自动生成二维码
document.addEventListener('DOMContentLoaded', function () {
    // 延迟一点时间确保页面完全加载
    setTimeout(() => {
        const qrContainer = document.getElementById('phone-qr-code');
        if (qrContainer && qrContainer.innerHTML.trim() === '') {
            console.log('页面加载完成，自动生成二维码');
            generatePhoneQR();
        }
    }, 1000);
});

/**
 * 随访操作JavaScript功能
 * 包括联系客户、转诊管理、随访记录等功能
 */

// 全局变量
let currentCustomerId = null;
let callRecordsData = [];
let followupRecords = [];
let currentExecutingTask = null;
let currentPhoneNumber = '';

// 初始化函数
function initFollowupOperations(customerId) {
    currentCustomerId = customerId;
    loadCustomerData();
    initContactFeatures();
    initReferralFeatures();
    initFollowupRecords();
    initEventListeners();
}

// ============= 客户数据加载 =============
function loadCustomerData() {
    // 模拟客户数据
    const customerData = {
        id: currentCustomerId,
        name: '张丽',
        phone: '13800138000',
        lastContact: '2024-01-15 14:30',
        complianceScore: 4.5,
        wechatStatus: 'added',
        assignedStaff: {
            name: '李医生',
            role: '健康管理师',
            avatar: 'LY',
            assignedTime: '2024-01-10 09:00'
        }
    };
    
    updateCustomerInfo(customerData);
}

function updateCustomerInfo(customer) {
    // 更新客户信息显示
    const nameEl = document.getElementById('customer-name-display');
    const phoneEl = document.getElementById('customer-phone-display');
    const lastContactEl = document.getElementById('last-contact-time');
    const complianceEl = document.getElementById('compliance-score-value');
    const complianceStarsEl = document.getElementById('compliance-score-stars');
    
    if (nameEl) nameEl.textContent = customer.name;
    if (phoneEl) phoneEl.textContent = formatPhone(customer.phone);
    if (lastContactEl) lastContactEl.textContent = customer.lastContact;
    if (complianceEl) complianceEl.textContent = customer.complianceScore;
    if (complianceStarsEl) {
        complianceStarsEl.innerHTML = generateStars(customer.complianceScore);
    }
    
    // 更新微信状态
    updateWechatStatus(customer.wechatStatus);
    
    // 更新指派人员信息
    updateAssignedStaff(customer.assignedStaff);
    
    currentPhoneNumber = customer.phone;
}

function formatPhone(phone) {
    if (!phone) return '';
    return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1****$3');
}

function generateStars(score) {
    const fullStars = Math.floor(score);
    const hasHalfStar = score % 1 >= 0.5;
    let html = '';
    
    for (let i = 0; i < fullStars; i++) {
        html += '<i class="fas fa-star"></i>';
    }
    
    if (hasHalfStar) {
        html += '<i class="fas fa-star-half-alt"></i>';
    }
    
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    for (let i = 0; i < emptyStars; i++) {
        html += '<i class="far fa-star"></i>';
    }
    
    return html;
}

function updateWechatStatus(status) {
    const statusEl = document.getElementById('wechat-status');
    if (!statusEl) return;
    
    const statusConfig = {
        'added': { text: '已添加微信', class: 'added', icon: 'fas fa-check-circle' },
        'not_added': { text: '未添加微信', class: 'not_added', icon: 'fas fa-times-circle' },
        'pending': { text: '微信待验证', class: 'pending', icon: 'fas fa-clock' }
    };
    
    const config = statusConfig[status] || statusConfig['not_added'];
    statusEl.innerHTML = `
        <div class="status-item">
            <span class="wechat-status-indicator ${config.class}"></span>
            <span class="status-text">${config.text}</span>
        </div>
    `;
}

function updateAssignedStaff(staff) {
    const staffEl = document.getElementById('assigned-staff-info');
    if (!staffEl || !staff) return;
    
    staffEl.innerHTML = `
        <div class="assigned-staff">
            <div class="staff-avatar">${staff.avatar}</div>
            <div class="staff-info">
                <div class="staff-name">${staff.name}</div>
                <div class="staff-role">${staff.role}</div>
                <div class="assignment-time">指派时间：${staff.assignedTime}</div>
            </div>
        </div>
    `;
}

// ============= 联系客户功能 =============
function initContactFeatures() {
    // 初始化外呼系统状态
    updateOutboundSystemStatus('online');
}

function updateOutboundSystemStatus(status) {
    const statusEl = document.getElementById('outbound-system-status');
    if (!statusEl) return;
    
    const statusConfig = {
        'online': { text: '系统在线', class: 'online' },
        'offline': { text: '系统离线', class: 'offline' },
        'recording': { text: '随访中', class: 'recording' }
    };
    
    const config = statusConfig[status] || statusConfig['offline'];
    statusEl.innerHTML = `
        <span class="status-indicator ${config.class}"></span>
        <span class="status-text">${config.text}</span>
    `;
}

function makeOutboundCall() {
    showMessage('正在连接外呼系统...', 'info');
    
    // 模拟外呼过程
    setTimeout(() => {
        showMessage('外呼系统连接成功，正在拨打客户电话...', 'info');
        
        setTimeout(() => {
            if (Math.random() > 0.3) { // 70% 概率接通
                showMessage('通话已接通，正在记录通话内容...', 'success');
                startCallRecording();
            } else {
                showMessage('客户未接听，已自动记录未接随访记录', 'warning');
                addCallRecord('no_answer', 0, '客户未接听电话');
            }
        }, 2000);
    }, 1000);
}

function startCallRecording() {
    // 更新外呼系统状态
    updateOutboundSystemStatus('recording');
    
    // 模拟随访过程
    const callDuration = Math.floor(Math.random() * 20) + 8; // 8-28分钟
    let currentDuration = 0;
    
    const callTimer = setInterval(() => {
        currentDuration++;
        const statusEl = document.getElementById('outbound-system-status');
        if (statusEl) {
            const minutes = Math.floor(currentDuration/60);
            const seconds = (currentDuration%60).toString().padStart(2, '0');
            statusEl.innerHTML = `
                <span class="status-indicator recording"></span>
                <span class="status-text">随访中 ${minutes}:${seconds}</span>
            `;
        }
        
        if (currentDuration >= callDuration) {
            clearInterval(callTimer);
            endCall(callDuration);
        }
    }, 1000);
}

function endCall(duration) {
    // 恢复外呼系统状态
    updateOutboundSystemStatus('online');
    
    // 添加随访记录
    const callRecord = addCallRecord('completed', duration, '随访记录已自动生成，包含录音转文字内容');
    
    // 刷新随访记录显示
    refreshCallRecords();
    
    showMessage(`随访结束，时长：${duration}分钟`, 'success');
    
    // 提示创建随访记录
    setTimeout(() => {
        if (confirm('随访已结束，是否基于此次随访创建随访记录？')) {
            createFollowupFromCall();
        }
    }, 1500);
}

function addCallRecord(status, duration, content) {
    const newRecord = {
        id: Date.now(),
        customerId: currentCustomerId,
        callTime: new Date().toLocaleString('zh-CN'),
        duration: duration,
        callType: 'outbound',
        status: status,
        content: content,
        transcription: status === 'completed' ? generateMockTranscription() : '',
        complianceRating: status === 'completed' ? generateRandomRating() : null,
        operatorName: '李医生',
        followupCreated: false,
        hasRecording: status === 'completed',
        recordingId: status === 'completed' ? `REC_${Date.now()}` : null
    };
    
    callRecordsData.unshift(newRecord);
    return newRecord;
}

function generateMockTranscription() {
    const transcriptions = [
        '医生：张女士您好，这边是康宁医院的健康管理师李医生。\\n客户：您好李医生。\\n医生：我这边看到您的体检报告，血脂方面有些异常，想和您详细沟通一下。\\n客户：好的，请您详细说一下情况。\\n医生：您的低密度脂蛋白胆固醇偏高，这个指标如果长期偏高的话，容易引起动脉硬化...',
        '医生：您好张女士，我是您的健康管理师。\\n客户：您好。\\n医生：想了解一下您最近的身体状况怎么样？\\n客户：还可以，就是有时候感觉有点累。\\n医生：嗯，这可能和您的血脂异常有关系，我们建议您注意饮食调理...',
        '医生：张女士，您的复查时间到了，需要安排一下检查。\\n客户：好的，我什么时候过来比较合适？\\n医生：建议您下周二上午空腹来检查，记得前一天晚上8点后不要进食。\\n客户：明白了，我会按时过来的。'
    ];
    return transcriptions[Math.floor(Math.random() * transcriptions.length)];
}

function generateRandomRating() {
    return {
        communication: Math.floor(Math.random() * 2) + 4, // 4-5分
        attitude: Math.floor(Math.random() * 2) + 4,
        cooperation: Math.floor(Math.random() * 2) + 4
    };
}

function showFullPhone() {
    const phoneDisplay = document.getElementById('customer-phone-display');
    
    if (phoneDisplay && currentPhoneNumber) {
        if (phoneDisplay.textContent.includes('*')) {
            phoneDisplay.textContent = currentPhoneNumber;
            showMessage('已显示完整手机号码', 'info');
        } else {
            phoneDisplay.textContent = formatPhone(currentPhoneNumber);
        }
    }
}

function copyPhoneNumber() {
    if (currentPhoneNumber) {
        navigator.clipboard.writeText(currentPhoneNumber).then(() => {
            showMessage('手机号码已复制到剪贴板', 'success');
        }).catch(() => {
            showMessage('复制失败，请手动复制', 'error');
        });
    }
}

function generatePhoneQR() {
    if (!currentPhoneNumber) {
        showMessage('客户手机号码信息不完整', 'error');
        return;
    }

    const qrContainer = document.getElementById('phone-qr-code');
    const qrDownloadBtn = document.querySelector('.btn-qr-download');
    
    // 清空容器
    qrContainer.innerHTML = '';
    
    // 创建拨号链接
    const dialUrl = `tel:${currentPhoneNumber}`;
    
    try {
        // 使用本地QRCode库
        if (typeof QRCode !== 'undefined') {
            new QRCode(qrContainer, {
                text: dialUrl,
                width: 120,
                height: 120,
                colorDark: '#000000',
                colorLight: '#ffffff',
                correctLevel: QRCode.CorrectLevel ? QRCode.CorrectLevel.M : 0
            });
            
            if (qrDownloadBtn) {
                qrDownloadBtn.style.display = 'inline-block';
            }
        } else {
            throw new Error('QRCode库未加载');
        }
    } catch (error) {
        qrContainer.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 120px; color: #6c757d;">
                <i class="fas fa-exclamation-triangle fa-2x mb-2"></i>
                <div style="font-size: 12px; text-align: center;">二维码生成失败<br/>请检查网络连接</div>
            </div>
        `;
        showMessage('二维码生成失败: ' + error.message, 'error');
    }
}

function downloadQRCode() {
    const canvas = document.querySelector('#phone-qr-code canvas');
    if (canvas) {
        const link = document.createElement('a');
        link.download = `客户电话二维码_${new Date().getTime()}.png`;
        link.href = canvas.toDataURL();
        link.click();
        showMessage('二维码已下载', 'success');
    } else {
        showMessage('请先生成二维码', 'warning');
    }
}

// ============= 转诊管理功能 =============
function initReferralFeatures() {
    loadReferralData();
}

function loadReferralData() {
    // 模拟转诊数据
    const referralData = {
        suggestion: '建议转诊至心血管科进行进一步检查',
        abnormalItems: [
            { name: '低密度脂蛋白胆固醇', value: '4.2 mmol/L', normal: '< 3.4', status: 'high' },
            { name: '总胆固醇', value: '6.8 mmol/L', normal: '< 5.2', status: 'high' }
        ],
        history: [
            { date: '2024-01-10', department: '内分泌科', doctor: '王医生', status: '已完成', result: '调整用药方案' },
            { date: '2023-12-15', department: '心血管科', doctor: '李医生', status: '已完成', result: '建议定期复查' }
        ]
    };
    
    updateReferralDisplay(referralData);
}

function updateReferralDisplay(data) {
    // 更新转诊建议
    const suggestionEl = document.getElementById('referral-suggestion-content');
    if (suggestionEl && data.suggestion) {
        suggestionEl.textContent = data.suggestion;
        document.getElementById('referral-indicator').style.display = 'inline';
    }
    
    // 更新异常指标
    const abnormalItemsEl = document.getElementById('abnormal-items-list');
    if (abnormalItemsEl && data.abnormalItems) {
        abnormalItemsEl.innerHTML = data.abnormalItems.map(item => `
            <div class="abnormal-item mb-2">
                <div class="d-flex justify-content-between">
                    <span class="fw-bold">${item.name}</span>
                    <span class="text-danger">${item.value}</span>
                </div>
                <div class="small text-muted">正常范围: ${item.normal}</div>
            </div>
        `).join('');
    }
    
    // 更新转诊历史
    const historyEl = document.getElementById('referral-history-list');
    if (historyEl && data.history) {
        historyEl.innerHTML = data.history.map(record => `
            <div class="referral-history-item mb-3">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <div class="fw-bold">${record.department}</div>
                        <div class="small text-muted">${record.date} - ${record.doctor}</div>
                    </div>
                    <span class="badge bg-success">${record.status}</span>
                </div>
                <div class="small mt-1">${record.result}</div>
            </div>
        `).join('');
    }
}

function createReferral() {
    showMessage('转诊单创建功能开发中...', 'info');
}

function viewReferralHistory() {
    showMessage('转诊历史详情功能开发中...', 'info');
}

// ============= 随访记录功能 =============
function initFollowupRecords() {
    loadFollowupRecords();
    initCalendar();
}

function loadFollowupRecords() {
    // 模拟随访记录数据
    followupRecords = [
        {
            id: 1,
            date: '2024-01-15',
            type: 'phone',
            result: 'success',
            content: '与客户沟通血脂异常问题，客户表示愿意配合治疗',
            operator: '李医生',
            duration: 15
        },
        {
            id: 2,
            date: '2024-01-10',
            type: 'wechat',
            result: 'success',
            content: '通过微信发送健康教育资料',
            operator: '李医生',
            duration: 5
        }
    ];
    
    updateRecordsDisplay();
    updateRecordsStats();
}

function updateRecordsDisplay() {
    const listEl = document.getElementById('unified-tasks-list');
    if (!listEl) return;
    
    listEl.innerHTML = followupRecords.map(record => `
        <div class="task-item mb-3">
            <div class="d-flex justify-content-between align-items-start">
                <div class="flex-grow-1">
                    <div class="d-flex align-items-center mb-2">
                        <i class="fas fa-${getTypeIcon(record.type)} me-2"></i>
                        <span class="fw-bold">${getTypeName(record.type)}</span>
                        <span class="badge bg-success ms-2">${getResultName(record.result)}</span>
                    </div>
                    <div class="task-content">${record.content}</div>
                    <div class="task-meta small text-muted mt-1">
                        ${record.date} • ${record.operator} • 时长: ${record.duration}分钟
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn btn-sm btn-outline-primary" onclick="viewRecordDetail(${record.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function updateRecordsStats() {
    const stats = {
        total: followupRecords.length,
        thisMonth: followupRecords.filter(r => new Date(r.date).getMonth() === new Date().getMonth()).length,
        success: followupRecords.filter(r => r.result === 'success').length
    };
    
    const totalEl = document.getElementById('total-calls-count');
    const monthEl = document.getElementById('month-calls-count');
    const successEl = document.getElementById('success-calls-count');
    
    if (totalEl) totalEl.textContent = stats.total;
    if (monthEl) monthEl.textContent = stats.thisMonth;
    if (successEl) successEl.textContent = stats.success;
}

function getTypeIcon(type) {
    const icons = {
        'phone': 'phone',
        'wechat': 'weixin',
        'sms': 'sms',
        'email': 'envelope'
    };
    return icons[type] || 'phone';
}

function getTypeName(type) {
    const names = {
        'phone': '电话随访',
        'wechat': '微信随访',
        'sms': '短信随访',
        'email': '邮件随访'
    };
    return names[type] || '电话随访';
}

function getResultName(result) {
    const names = {
        'success': '成功',
        'no_answer': '未接听',
        'busy': '占线',
        'failed': '失败'
    };
    return names[result] || '成功';
}

function viewRecordDetail(recordId) {
    const record = followupRecords.find(r => r.id === recordId);
    if (record) {
        showMessage(`查看随访记录详情: ${record.content}`, 'info');
    }
}

function refreshCallRecords() {
    updateRecordsDisplay();
    updateRecordsStats();
    showMessage('随访记录已刷新', 'success');
}

function createFollowupFromCall() {
    showMessage('基于通话创建随访记录功能开发中...', 'info');
}

// ============= 日历功能 =============
let calendarInstance = null;

function initCalendar() {
    // 确保FullCalendar已加载
    if (typeof FullCalendar !== 'undefined') {
        const calendarEl = document.getElementById('fullcalendar-container');
        if (calendarEl) {
            // 如果日历已存在，先销毁
            if (calendarInstance) {
                calendarInstance.destroy();
            }
            
            calendarInstance = new FullCalendar.Calendar(calendarEl, {
                initialView: 'dayGridMonth',
                locale: 'zh-cn',
                height: 600,
                headerToolbar: {
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,listWeek'
                },
                events: generateCalendarEvents(),
                eventClick: function(info) {
                    showMessage(`点击了事件: ${info.event.title}`, 'info');
                },
                dateClick: function(info) {
                    showMessage(`点击了日期: ${info.dateStr}`, 'info');
                }
            });
            calendarInstance.render();
        }
    } else {
        // 如果FullCalendar还未加载，延迟初始化
        setTimeout(initCalendar, 500);
    }
}

function generateCalendarEvents() {
    // 生成模拟日历事件
    const events = [];
    const today = new Date();
    
    for (let i = 0; i < 10; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + Math.floor(Math.random() * 30) - 15);
        
        events.push({
            id: i,
            title: `随访任务 ${i + 1}`,
            start: date.toISOString().split('T')[0],
            backgroundColor: '#007bff',
            borderColor: '#007bff'
        });
    }
    
    return events;
}

// ============= 视图切换功能 =============
function switchToRecordsListView() {
    const listView = document.getElementById('followup-records-list-view');
    const calendarView = document.getElementById('followup-records-calendar-view');
    const listBtn = document.getElementById('records-list-view-btn');
    const calendarBtn = document.getElementById('records-calendar-view-btn');
    
    if (listView && calendarView && listBtn && calendarBtn) {
        listView.style.display = 'block';
        calendarView.style.display = 'none';
        listBtn.classList.add('active');
        calendarBtn.classList.remove('active');
    }
}

function switchToRecordsCalendarView() {
    const listView = document.getElementById('followup-records-list-view');
    const calendarView = document.getElementById('followup-records-calendar-view');
    const listBtn = document.getElementById('records-list-view-btn');
    const calendarBtn = document.getElementById('records-calendar-view-btn');
    
    if (listView && calendarView && listBtn && calendarBtn) {
        listView.style.display = 'none';
        calendarView.style.display = 'block';
        listBtn.classList.remove('active');
        calendarBtn.classList.add('active');
        
        // 延迟重新渲染日历，确保容器可见
        setTimeout(() => {
            initCalendar();
        }, 100);
    }
}

// ============= 事件监听器 =============
function initEventListeners() {
    // 联系客户按钮
    const callBtn = document.getElementById('make-outbound-call-btn');
    if (callBtn) {
        callBtn.addEventListener('click', makeOutboundCall);
    }
    
    // 手机号码相关按钮
    const showPhoneBtn = document.getElementById('show-full-phone-btn');
    if (showPhoneBtn) {
        showPhoneBtn.addEventListener('click', showFullPhone);
    }
    
    const copyPhoneBtn = document.getElementById('copy-phone-btn');
    if (copyPhoneBtn) {
        copyPhoneBtn.addEventListener('click', copyPhoneNumber);
    }
    
    const generateQRBtn = document.getElementById('generate-qr-btn');
    if (generateQRBtn) {
        generateQRBtn.addEventListener('click', generatePhoneQR);
    }
    
    const downloadQRBtn = document.getElementById('download-qr-btn');
    if (downloadQRBtn) {
        downloadQRBtn.addEventListener('click', downloadQRCode);
    }
    
    // 视图切换按钮
    const listViewBtn = document.getElementById('records-list-view-btn');
    if (listViewBtn) {
        listViewBtn.addEventListener('click', switchToRecordsListView);
    }
    
    const calendarViewBtn = document.getElementById('records-calendar-view-btn');
    if (calendarViewBtn) {
        calendarViewBtn.addEventListener('click', switchToRecordsCalendarView);
    }
    
    // 刷新按钮
    const refreshBtn = document.querySelector('.btn-refresh');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshCallRecords);
    }
}

// ============= 工具函数 =============
function showMessage(message, type = 'info') {
    // 使用现有的消息显示系统
    if (typeof window.showMessage === 'function') {
        window.showMessage(message, type);
    } else {
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    // 从URL获取客户ID
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = urlParams.get('customerId');
    
    if (customerId) {
        initFollowupOperations(customerId);
    }
});

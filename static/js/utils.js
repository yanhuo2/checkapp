// 工具函数
function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    // 使用本地时间格式化，避免时区问题
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
}

function formatDateChinese(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const weekDay = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()];
    return `${year}年${month}月${day}日 星期${weekDay}`;
}

function formatDateShort(dateString) {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const weekDay = weekDays[date.getDay()];

    // 判断是否为今年
    const currentYear = new Date().getFullYear();
    const dateYear = date.getFullYear();

    if (currentYear === dateYear) {
        return `${month}月${day}日 ${weekDay}`;
    } else {
        return `${dateYear}年${month}月${day}日 ${weekDay}`;
    }
}

function getNextCallTime(task) {
    // 模拟下次拨打时间逻辑
    const baseTime = new Date(task.scheduledDateTime);
    baseTime.setMinutes(baseTime.getMinutes() + Math.floor(Math.random() * 120) + 30);
    return baseTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

function getLastCallTime(task) {
    // 模拟上次拨打时间逻辑
    const baseTime = new Date(task.lastContactedDateTime);
    baseTime.setMinutes(baseTime.getMinutes() - Math.floor(Math.random() * 240) - 15);
    return baseTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

function getCallDuration(task) {
    // 模拟随访时长，更符合实际随访通话的时长
    const durations = ['未接通', '8分25秒', '12分15秒', '15分30秒', '18分45秒', '22分10秒', '25分50秒', '28分35秒', '未拨打'];
    return durations[Math.floor(Math.random() * durations.length)];
}

function getLastCallStatus(task) {
    // 模拟上次接入状态
    const statuses = [
        { text: '接通成功', class: 'text-success' },
        { text: '未接听', class: 'text-warning' },
        { text: '忙线', class: 'text-info' },
        { text: '拒绝接听', class: 'text-danger' }
    ];
    return statuses[Math.floor(Math.random() * statuses.length)];
}

function hasCriticalPositiveDiagnosis(customer) {
    const criticalDiagnoses = [
        '血压偏高', '血脂异常', '冠心病', '糖尿病前期', '高血压',
        '甲状腺功能减退', '前列腺增生', '肺结节', '血尿酸高',
        'HPV阳性', '子宫肌瘤', '乳腺增生', '宫颈糜烂'
    ];

    return customer.diagnosisResult.some(diagnosis =>
        criticalDiagnoses.includes(diagnosis)
    );
}

function generateStarsHtml(level) {
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= level) {
            starsHtml += '<i class="fas fa-star star-active"></i>';
        } else {
            starsHtml += '<i class="far fa-star star-inactive"></i>';
        }
    }
    return starsHtml;
}

function showSuccessMessage(message) {
    // 创建成功提示元素
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-success position-fixed';
    alertDiv.style.cssText = `
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        border: none;
        border-radius: 8px;
    `;
    alertDiv.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-check-circle me-2 text-success"></i>
            <span>${message}</span>
        </div>
    `;

    // 添加到页面
    document.body.appendChild(alertDiv);

    // 添加进入动画
    alertDiv.style.transform = 'translateX(100%)';
    alertDiv.style.transition = 'transform 0.3s ease';

    setTimeout(() => {
        alertDiv.style.transform = 'translateX(0)';
    }, 10);

    // 3秒后自动移除
    setTimeout(() => {
        alertDiv.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.parentNode.removeChild(alertDiv);
            }
        }, 300);
    }, 3000);
}

// 计算年龄
function calculateAge(birthday) {
    if (!birthday) return 0;
    const birth = new Date(birthday);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
}

// 计算天数差
function daysDiff(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
}

// 获取当前日期字符串
const currentDate = new Date().toISOString().split('T')[0];

// 模拟数据生成
function generateRandomData() {
    // 生成随机客户数据的函数
    return {
        id: Math.floor(Math.random() * 10000),
        name: `客户${Math.floor(Math.random() * 1000)}`,
        phone: `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
        gender: Math.random() > 0.5 ? '男' : '女',
        age: Math.floor(Math.random() * 60) + 20
    };
}

// 显示消息提示
function showMessage(message, type = 'info', duration = 3000) {
    // 创建消息元素
    const messageEl = document.createElement('div');
    messageEl.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show message-toast`;
    messageEl.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        max-width: 500px;
    `;

    messageEl.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    // 添加到页面
    document.body.appendChild(messageEl);

    // 自动移除
    setTimeout(() => {
        if (messageEl.parentNode) {
            messageEl.parentNode.removeChild(messageEl);
        }
    }, duration);
}

// 成功提示
function showSuccess(message) {
    showMessage(message, 'success');
}

// 错误提示
function showError(message) {
    showMessage(message, 'error');
}

// 信息提示
function showInfo(message) {
    showMessage(message, 'info');
}

// 打开客户健康管理页面         
function openCustomerHealth(customerId, fromPage = 'customers', rawId, jobId) {
    console.log(customerId, 'customerId')
    const url = `customer-health?customerId=${customerId}&from=${fromPage}&rawId=${rawId}&jobId=${jobId}`;
    window.open(url, '_blank');
}

// 暴露关键函数到全局
window.formatDate = formatDate;
window.addDays = addDays;
window.formatDateChinese = formatDateChinese;
window.formatDateShort = formatDateShort;
window.openCustomerHealth = openCustomerHealth; // 将健康管理函数暴露到全局 
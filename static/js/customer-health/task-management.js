/**
 * 任务管理相关的JS功能
 * 用于客户健康管理系统中的任务状态更新操作
 */

// 当前任务和客户ID
let currentJobId = null;
let currentCustomerId = null;

/**
 * 设置当前客户和任务ID
 * @param {string} jobId - 任务ID
 * @param {string} customerId - 客户ID
 */
function setCurrentTaskIds(jobId, customerId) {
    currentJobId = jobId;
    currentCustomerId = customerId;
    console.log(`当前任务ID: ${currentJobId}, 客户ID: ${currentCustomerId}`);
}

/**
 * 完成当前任务
 */
async function completeCurrentTask() {
    if (!validateTaskIds('完成任务')) return;

    try {
        const remarks = await promptForInput('请输入任务完成备注:', '任务已完成，客户已确认');
        if (remarks === null) return; // 用户取消了操作

        const coopLevel = await promptForCooperationLevel('请评价客户配合度 (1-5):', 4);
        if (coopLevel === null) return; // 用户取消了操作

        // 显示确认对话框
        if (!confirm(`确认要完成该任务吗？\n客户ID: ${currentCustomerId}\n任务ID: ${currentJobId}\n备注: ${remarks}\n配合度: ${coopLevel}/5`)) {
            return;
        }

        // 显示加载状态
        showLoading('正在更新任务状态...');

        // 调用CallCenter API完成任务
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) throw new Error('CallCenter API未初始化');

        const response = await callCenter.completeJob(currentJobId, null, remarks, coopLevel);
        console.log('任务完成结果:', response);

        // 隐藏加载状态，显示成功消息
        hideLoading();
        showMessage('任务已成功标记为完成', 'success');

        // 刷新任务列表（如果在任务列表页面）
        if (typeof refreshTasks === 'function') {
            setTimeout(() => refreshTasks(), 1000);
        }
    } catch (error) {
        hideLoading();
        console.error('完成任务失败:', error);
        showMessage(`完成任务失败: ${error.message}`, 'error');
    }
}

/**
 * 延迟当前任务
 */
async function delayCurrentTask() {
    if (!validateTaskIds('延迟任务')) return;

    try {
        const remarks = await promptForInput('请输入延迟原因:', '客户要求稍后再联系');
        if (remarks === null) return; // 用户取消了操作

        const coopLevel = await promptForCooperationLevel('请评价客户配合度 (1-5):', 3);
        if (coopLevel === null) return; // 用户取消了操作

        // 获取延迟时间
        const scheduledDate = await promptForDate('请选择延迟日期 (YYYY-MM-DD):');
        if (scheduledDate === null) return; // 用户取消了操作

        const scheduledTime = await promptForInput('请输入延迟时间 (HH:MM):', '09:00');
        if (scheduledTime === null) return; // 用户取消了操作

        // 组合日期和时间
        const scheduledDateTime = `${scheduledDate}T${scheduledTime}:00`;

        // 显示确认对话框
        if (!confirm(`确认要延迟该任务吗？\n客户ID: ${currentCustomerId}\n任务ID: ${currentJobId}\n备注: ${remarks}\n配合度: ${coopLevel}/5\n延迟到: ${scheduledDate} ${scheduledTime}`)) {
            return;
        }

        // 显示加载状态
        showLoading('正在更新任务状态...');

        // 调用CallCenter API延迟任务
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) throw new Error('CallCenter API未初始化');

        const response = await callCenter.delayJob(currentJobId, scheduledDateTime, null, remarks, coopLevel);
        console.log('任务延迟结果:', response);

        // 隐藏加载状态，显示成功消息
        hideLoading();
        showMessage(`任务已成功延迟到 ${scheduledDate} ${scheduledTime}`, 'success');

        // 刷新任务列表（如果在任务列表页面）
        if (typeof refreshTasks === 'function') {
            setTimeout(() => refreshTasks(), 1000);
        }
    } catch (error) {
        hideLoading();
        console.error('延迟任务失败:', error);
        showMessage(`延迟任务失败: ${error.message}`, 'error');
    }
}

/**
 * 取消当前任务
 */
async function cancelCurrentTask() {
    if (!validateTaskIds('取消任务')) return;

    try {
        const reason = await promptForInput('请输入取消原因:', '客户不配合');
        if (reason === null) return; // 用户取消了操作

        // 显示确认对话框
        if (!confirm(`确认要取消该任务吗？\n客户ID: ${currentCustomerId}\n任务ID: ${currentJobId}\n取消原因: ${reason}`)) {
            return;
        }

        // 显示加载状态
        showLoading('正在更新任务状态...');

        // 调用CallCenter API取消任务
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) throw new Error('CallCenter API未初始化');

        const response = await callCenter.cancelJob(currentJobId, null, reason);
        console.log('任务取消结果:', response);

        // 隐藏加载状态，显示成功消息
        hideLoading();
        showMessage('任务已成功取消', 'success');

        // 刷新任务列表（如果在任务列表页面）
        if (typeof refreshTasks === 'function') {
            setTimeout(() => refreshTasks(), 1000);
        }
    } catch (error) {
        hideLoading();
        console.error('取消任务失败:', error);
        showMessage(`取消任务失败: ${error.message}`, 'error');
    }
}

/**
 * 批量取消任务
 * @param {Array<string>} jobIds - 任务ID数组
 */
async function batchCancelTasks(jobIds) {
    if (!jobIds || !Array.isArray(jobIds) || jobIds.length === 0) {
        showMessage('请先选择要取消的任务', 'warning');
        return;
    }

    try {
        const reason = await promptForInput('请输入批量取消原因:', '批量取消任务');
        if (reason === null) return; // 用户取消了操作

        // 显示确认对话框
        if (!confirm(`确认要批量取消 ${jobIds.length} 个任务吗？\n取消原因: ${reason}`)) {
            return;
        }

        // 显示加载状态
        showLoading(`正在批量取消 ${jobIds.length} 个任务...`);

        // 调用CallCenter API批量取消任务
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) throw new Error('CallCenter API未初始化');

        const response = await callCenter.cancelJobs(jobIds, reason);
        console.log('批量取消结果:', response);

        // 隐藏加载状态，显示成功消息
        hideLoading();
        showMessage(`成功取消了 ${jobIds.length} 个任务`, 'success');

        // 刷新任务列表（如果在任务列表页面）
        if (typeof refreshTasks === 'function') {
            setTimeout(() => refreshTasks(), 1000);
        }
    } catch (error) {
        hideLoading();
        console.error('批量取消任务失败:', error);
        showMessage(`批量取消任务失败: ${error.message}`, 'error');
    }
}

/**
 * 验证任务ID是否有效
 * @param {string} actionName - 操作名称，用于显示错误信息
 * @returns {boolean} 是否有效
 */
function validateTaskIds(actionName) {
    if (!currentJobId) {
        showMessage(`${actionName}失败：未指定任务ID`, 'error');
        return false;
    }

    if (!currentCustomerId) {
        showMessage(`${actionName}失败：未指定客户ID`, 'error');
        return false;
    }

    return true;
}

/**
 * 提示用户输入信息
 * @param {string} message - 提示消息
 * @param {string} defaultValue - 默认值
 * @returns {Promise<string|null>} 用户输入的值，或null表示取消
 */
function promptForInput(message, defaultValue = '') {
    return new Promise((resolve) => {
        const input = prompt(message, defaultValue);
        resolve(input); // input可能是null（用户点击取消）
    });
}

/**
 * 提示用户输入日期
 * @param {string} message - 提示消息
 * @returns {Promise<string|null>} 用户输入的日期，格式：YYYY-MM-DD
 */
function promptForDate(message) {
    return new Promise((resolve) => {
        // 获取明天的日期作为默认值
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const defaultDate = formatDateForInput(tomorrow);

        const input = prompt(message, defaultDate);
        resolve(input); // input可能是null（用户点击取消）
    });
}

/**
 * 提示用户输入配合度等级
 * @param {string} message - 提示消息
 * @param {number} defaultLevel - 默认等级
 * @returns {Promise<number|null>} 用户输入的配合度等级
 */
function promptForCooperationLevel(message, defaultLevel = 3) {
    return new Promise((resolve) => {
        let level = prompt(message, defaultLevel);

        if (level === null) {
            resolve(null); // 用户取消了操作
            return;
        }

        // 转换为数字并验证范围
        level = parseInt(level);
        if (isNaN(level) || level < 1 || level > 5) {
            alert('请输入1到5之间的数字');
            resolve(promptForCooperationLevel(message, defaultLevel)); // 重试
            return;
        }

        resolve(level);
    });
}

/**
 * 格式化日期为输入框格式：YYYY-MM-DD
 * @param {Date} date - 日期对象
 * @returns {string} 格式化的日期字符串
 */
function formatDateForInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * 显示加载状态
 * @param {string} message - 加载消息
 */
function showLoading(message = '加载中...') {
    // 检查是否已存在loading元素
    let loadingEl = document.getElementById('task-loading-overlay');
    if (!loadingEl) {
        loadingEl = document.createElement('div');
        loadingEl.id = 'task-loading-overlay';
        loadingEl.className = 'loading-overlay';
        loadingEl.innerHTML = `
            <div class="loading-spinner"></div>
            <div class="loading-message">${message}</div>
        `;
        document.body.appendChild(loadingEl);
    } else {
        loadingEl.querySelector('.loading-message').textContent = message;
        loadingEl.style.display = 'flex';
    }
}

/**
 * 隐藏加载状态
 */
function hideLoading() {
    const loadingEl = document.getElementById('task-loading-overlay');
    if (loadingEl) {
        loadingEl.style.display = 'none';
    }
}

// 初始化监听器
document.addEventListener('DOMContentLoaded', () => {
    // 当URL中包含任务ID和客户ID参数时，自动设置当前ID
    const urlParams = new URLSearchParams(window.location.search);
    const jobId = urlParams.get('jobId');
    const customerId = urlParams.get('rawId');

    if (jobId && customerId) {
        setCurrentTaskIds(jobId, customerId);
    }
});

// 如果页面中已有showMessage函数，就使用现有的；否则定义一个简单版本
if (typeof showMessage !== 'function') {
    /**
     * 显示消息提示
     * @param {string} message - 消息内容
     * @param {string} type - 消息类型：success, info, warning, error
     */
    function showMessage(message, type = 'info') {
        // 创建消息提示元素
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show`;
        alertDiv.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        document.body.appendChild(alertDiv);

        // 3秒后自动移除
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.parentNode.removeChild(alertDiv);
            }
        }, 3000);
    }
}

// 导出函数（如果使用模块化）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        setCurrentTaskIds,
        completeCurrentTask,
        delayCurrentTask,
        cancelCurrentTask,
        batchCancelTasks
    };
}
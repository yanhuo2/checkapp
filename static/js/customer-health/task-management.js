/**
 * 任务管理相关的JS功能
 * 用于客户健康管理系统中的任务状态更新操作
 */

// 当前任务和客户ID
let currentJobId = null;
let currentCustomerId = null;

// 依赖的全局函数引用
let globalFunctions = {
    getCustomerData: null,
    formatPhone: null
};

/**
 * 初始化全局函数引用
 */
function initGlobalFunctions() {
    // 检查并获取全局函数引用
    globalFunctions.getCustomerData = typeof window.getCustomerData === 'function' ?
        window.getCustomerData : null;

    globalFunctions.formatPhone = typeof window.formatPhone === 'function' ?
        window.formatPhone : null;

    console.log('全局函数初始化状态：', {
        getCustomerData: !!globalFunctions.getCustomerData,
        formatPhone: !!globalFunctions.formatPhone
    });
}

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

// 全局变量存储任务完成相关的数据
let taskCompletionData = null;

/**
 * 处理任务完成确认按钮点击事件
 */
async function executeTaskCompletion() {
    console.log('执行任务完成操作');

    if (!taskCompletionData) {
        console.error('任务完成数据不存在');
        showMessage('操作失败：任务数据不完整', 'error');
        return;
    }

    // 隐藏模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('taskConfirmModal'));
    if (modal) modal.hide();

    try {
        // 显示加载状态
        showLoading('正在更新任务状态...');

        // 提取任务数据
        const { jobId, remarks, coopLevel } = taskCompletionData;

        // 调用CallCenter API完成任务
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) throw new Error('CallCenter API未初始化');

        const response = await callCenter.completeJob(jobId, null, remarks, coopLevel);
        console.log('任务完成结果:', response);

        // 隐藏加载状态，显示成功消息
        hideLoading();
        showMessage('任务已成功标记为完成', 'success');

        // 刷新任务列表（如果在任务列表页面）
        if (typeof refreshTasks === 'function') {
            setTimeout(() => refreshTasks(), 1000);
        }

        // 清理数据
        taskCompletionData = null;

        return true;
    } catch (error) {
        hideLoading();
        console.error('完成任务失败:', error);
        showMessage(`完成任务失败: ${error.message}`, 'error');
        return false;
    }
}

/**
 * 完成当前任务
 */
async function completeCurrentTask() {
    console.log('完成当前任务');
    if (!validateTaskIds('完成任务')) return;

    try {
        const remarks = await promptForInput('请输入任务完成备注:', '任务已完成，客户已确认');
        if (remarks === null) return; // 用户取消了操作

        const coopLevel = await promptForCooperationLevel('请评价客户配合度 (1-5):', 4);
        if (coopLevel === null) return; // 用户取消了操作

        // 获取客户信息
        let customer = { name: '客户', id: currentCustomerId };
        try {
            if (typeof window.getCustomerData === 'function') {
                const customerData = window.getCustomerData(currentCustomerId);
                if (customerData) {
                    customer = customerData;
                } else {
                    console.warn('客户数据不存在，使用默认值');
                }
            } else {
                console.warn('getCustomerData 函数不存在，使用默认值');
            }
        } catch (err) {
            console.error('获取客户数据时出错:', err);
        }

        // 保存任务完成数据到全局变量
        taskCompletionData = {
            jobId: currentJobId,
            customerId: currentCustomerId,
            customerName: customer.name || `客户 ${currentCustomerId}`,
            remarks: remarks,
            coopLevel: coopLevel
        };

        console.log('任务完成数据:', taskCompletionData);

        // 填充模态框内容
        document.getElementById('confirm-customer-name').textContent = customer.name || `客户 ${currentCustomerId}`;
        document.getElementById('confirm-task-id').textContent = currentJobId;
        document.getElementById('confirm-task-remarks').textContent = remarks;

        // 设置星星评分显示
        const starsContainer = document.getElementById('confirm-task-cooperation');
        if (starsContainer) {
            const starsHtml = Array.from({ length: 5 }, (_, i) =>
                `<i class="${i < coopLevel ? 'fas' : 'far'} fa-star"></i>`
            ).join('');
            starsContainer.innerHTML = `
                <div class="cooperation-stars">
                    ${starsHtml}
                    <span class="ms-2">${coopLevel}/5</span>
                </div>
            `;
        }

        // 确保模态框确认按钮绑定了执行函数
        const confirmBtn = document.getElementById('confirm-complete-task-btn');
        if (confirmBtn) {
            confirmBtn.onclick = executeTaskCompletion;
        } else {
            console.error('未找到确认按钮');
            throw new Error('模态框未正确加载');
        }

        // 创建并显示模态框
        const taskConfirmModal = new bootstrap.Modal(document.getElementById('taskConfirmModal'));
        taskConfirmModal.show();

        // 返回true表示流程已开始
        return true;
    } catch (error) {
        console.error('准备完成任务时出错:', error);
        showMessage(`操作失败: ${error.message}`, 'error');
        return false;
    }
}

// 全局变量存储任务延迟相关数据
let taskDelayData = null;

/**
 * 执行任务延迟操作
 */
async function executeTaskDelay() {
    console.log('执行任务延迟操作');

    if (!taskDelayData) {
        console.error('任务延迟数据不存在');
        showMessage('操作失败：任务数据不完整', 'error');
        return;
    }

    // 隐藏模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('delayTaskConfirmModal'));
    if (modal) modal.hide();

    try {
        // 显示加载状态
        showLoading('正在更新任务状态...');

        // 提取任务数据
        const { jobId, scheduledDateTime, remarks, coopLevel, scheduledDate, scheduledTime } = taskDelayData;

        // 调用CallCenter API延迟任务
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) throw new Error('CallCenter API未初始化');

        const response = await callCenter.delayJob(jobId, scheduledDateTime, null, remarks, coopLevel);
        console.log('任务延迟结果:', response);

        // 隐藏加载状态，显示成功消息
        hideLoading();
        showMessage(`任务已成功延迟到 ${scheduledDate} ${scheduledTime}`, 'success');

        // 刷新任务列表（如果在任务列表页面）
        if (typeof refreshTasks === 'function') {
            setTimeout(() => refreshTasks(), 1000);
        }

        // 清理数据
        taskDelayData = null;

        return true;
    } catch (error) {
        hideLoading();
        console.error('延迟任务失败:', error);
        showMessage(`延迟任务失败: ${error.message}`, 'error');
        return false;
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

        // 获取客户信息
        let customer = { name: '客户', id: currentCustomerId };
        try {
            if (typeof window.getCustomerData === 'function') {
                const customerData = window.getCustomerData(currentCustomerId);
                if (customerData) {
                    customer = customerData;
                } else {
                    console.warn('客户数据不存在，使用默认值');
                }
            } else {
                console.warn('getCustomerData 函数不存在，使用默认值');
            }
        } catch (err) {
            console.error('获取客户数据时出错:', err);
        }

        // 保存任务延迟数据到全局变量
        taskDelayData = {
            jobId: currentJobId,
            customerId: currentCustomerId,
            customerName: customer.name || `客户 ${currentCustomerId}`,
            remarks: remarks,
            coopLevel: coopLevel,
            scheduledDate: scheduledDate,
            scheduledTime: scheduledTime,
            scheduledDateTime: scheduledDateTime
        };

        console.log('任务延迟数据:', taskDelayData);

        // 填充模态框内容
        document.getElementById('delay-customer-name').textContent = customer.name || `客户 ${currentCustomerId}`;
        document.getElementById('delay-task-id').textContent = currentJobId;
        document.getElementById('delay-task-remarks').textContent = remarks;
        document.getElementById('delay-task-datetime').textContent = `${scheduledDate} ${scheduledTime}`;

        // 设置星星评分显示
        const starsContainer = document.getElementById('delay-task-cooperation');
        if (starsContainer) {
            const starsHtml = Array.from({ length: 5 }, (_, i) =>
                `<i class="${i < coopLevel ? 'fas' : 'far'} fa-star"></i>`
            ).join('');
            starsContainer.innerHTML = `
                <div class="cooperation-stars">
                    ${starsHtml}
                    <span class="ms-2">${coopLevel}/5</span>
                </div>
            `;
        }

        // 确保模态框确认按钮绑定了执行函数
        const confirmBtn = document.getElementById('confirm-delay-task-btn');
        if (confirmBtn) {
            confirmBtn.onclick = executeTaskDelay;
        } else {
            console.error('未找到确认按钮');
            throw new Error('模态框未正确加载');
        }

        // 创建并显示模态框
        const taskConfirmModal = new bootstrap.Modal(document.getElementById('delayTaskConfirmModal'));
        taskConfirmModal.show();

        // 返回true表示流程已开始
        return true;
    } catch (error) {
        console.error('准备延迟任务时出错:', error);
        showMessage(`操作失败: ${error.message}`, 'error');
        return false;
    }
}

// 全局变量存储任务取消相关数据
let taskCancelData = null;

/**
 * 执行任务取消操作
 */
async function executeTaskCancel() {
    console.log('执行任务取消操作');

    if (!taskCancelData) {
        console.error('任务取消数据不存在');
        showMessage('操作失败：任务数据不完整', 'error');
        return;
    }

    // 隐藏模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('cancelTaskConfirmModal'));
    if (modal) modal.hide();

    try {
        // 显示加载状态
        showLoading('正在更新任务状态...');

        // 提取任务数据
        const { jobId, reason } = taskCancelData;

        // 调用CallCenter API取消任务
        const callCenter = window.CallCenter ? window.CallCenter.getInstance() : null;
        if (!callCenter) throw new Error('CallCenter API未初始化');

        const response = await callCenter.cancelJob(jobId, null, reason);
        console.log('任务取消结果:', response);

        // 隐藏加载状态，显示成功消息
        hideLoading();
        showMessage('任务已成功取消', 'success');

        // 刷新任务列表（如果在任务列表页面）
        if (typeof refreshTasks === 'function') {
            setTimeout(() => refreshTasks(), 1000);
        }

        // 清理数据
        taskCancelData = null;

        return true;
    } catch (error) {
        hideLoading();
        console.error('取消任务失败:', error);
        showMessage(`取消任务失败: ${error.message}`, 'error');
        return false;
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

        // 获取客户信息
        let customer = { name: '客户', id: currentCustomerId };
        try {
            if (typeof window.getCustomerData === 'function') {
                const customerData = window.getCustomerData(currentCustomerId);
                if (customerData) {
                    customer = customerData;
                } else {
                    console.warn('客户数据不存在，使用默认值');
                }
            } else {
                console.warn('getCustomerData 函数不存在，使用默认值');
            }
        } catch (err) {
            console.error('获取客户数据时出错:', err);
        }

        // 保存任务取消数据到全局变量
        taskCancelData = {
            jobId: currentJobId,
            customerId: currentCustomerId,
            customerName: customer.name || `客户 ${currentCustomerId}`,
            reason: reason
        };

        console.log('任务取消数据:', taskCancelData);

        // 填充模态框内容
        document.getElementById('cancel-customer-name').textContent = customer.name || `客户 ${currentCustomerId}`;
        document.getElementById('cancel-task-id').textContent = currentJobId;
        document.getElementById('cancel-task-reason').textContent = reason;

        // 确保模态框确认按钮绑定了执行函数
        const confirmBtn = document.getElementById('confirm-cancel-task-btn');
        if (confirmBtn) {
            confirmBtn.onclick = executeTaskCancel;
        } else {
            console.error('未找到确认按钮');
            throw new Error('模态框未正确加载');
        }

        // 创建并显示模态框
        const taskConfirmModal = new bootstrap.Modal(document.getElementById('cancelTaskConfirmModal'));
        taskConfirmModal.show();

        // 返回true表示流程已开始
        return true;
    } catch (error) {
        console.error('准备取消任务时出错:', error);
        showMessage(`操作失败: ${error.message}`, 'error');
        return false;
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
 * 使用模态框提示用户输入文本
 * @param {string} message - 提示消息
 * @param {string} defaultValue - 默认值
 * @returns {Promise<string|null>} 用户输入的文本
 */
function promptForInput(message, defaultValue = '') {
    return new Promise((resolve) => {
        // 设置模态框内容
        const titleEl = document.getElementById('inputPromptTitle');
        const labelEl = document.getElementById('inputPromptLabel');
        const inputEl = document.getElementById('inputPromptField');
        const confirmBtn = document.getElementById('inputPromptConfirmBtn');
        const cancelBtn = document.getElementById('inputPromptCancelBtn');

        if (!titleEl || !labelEl || !inputEl || !confirmBtn || !cancelBtn) {
            console.error('输入模态框元素不存在，回退到原生prompt');
            const input = prompt(message, defaultValue);
            resolve(input);
            return;
        }

        // 设置标题和标签
        titleEl.textContent = '输入信息';
        labelEl.textContent = message;
        inputEl.value = defaultValue;

        // 创建并显示模态框
        const modal = new bootstrap.Modal(document.getElementById('inputPromptModal'));

        // 处理确认按钮点击
        const handleConfirm = () => {
            const value = inputEl.value.trim();
            modal.hide();
            resolve(value);

            // 清理事件监听
            confirmBtn.removeEventListener('click', handleConfirm);
            cancelBtn.removeEventListener('click', handleCancel);
        };

        // 处理取消按钮点击
        const handleCancel = () => {
            modal.hide();
            resolve(null);

            // 清理事件监听
            confirmBtn.removeEventListener('click', handleConfirm);
            cancelBtn.removeEventListener('click', handleCancel);
        };

        // 绑定事件监听
        confirmBtn.addEventListener('click', handleConfirm);
        cancelBtn.addEventListener('click', handleCancel);

        // 处理模态框关闭事件
        const handleModalHidden = () => {
            resolve(null);

            // 清理事件监听
            document.getElementById('inputPromptModal').removeEventListener('hidden.bs.modal', handleModalHidden);
            confirmBtn.removeEventListener('click', handleConfirm);
            cancelBtn.removeEventListener('click', handleCancel);
        };

        document.getElementById('inputPromptModal').addEventListener('hidden.bs.modal', handleModalHidden, { once: true });

        // 显示模态框
        modal.show();

        // 自动聚焦输入框
        inputEl.focus();
    });
}

/**
 * 使用模态框提示用户输入日期
 * @param {string} message - 提示消息
 * @returns {Promise<string|null>} 用户输入的日期，格式：YYYY-MM-DD
 */
function promptForDate(message) {
    return new Promise((resolve) => {
        // 获取明天的日期作为默认值
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const defaultDate = formatDateForInput(tomorrow);

        // 设置模态框内容
        const titleEl = document.getElementById('datePromptTitle');
        const labelEl = document.getElementById('datePromptLabel');
        const inputEl = document.getElementById('datePromptField');
        const confirmBtn = document.getElementById('datePromptConfirmBtn');
        const cancelBtn = document.getElementById('datePromptCancelBtn');

        if (!titleEl || !labelEl || !inputEl || !confirmBtn || !cancelBtn) {
            console.error('日期模态框元素不存在，回退到原生prompt');
            const input = prompt(message, defaultDate);
            resolve(input);
            return;
        }

        // 设置标题和标签
        titleEl.textContent = '选择日期';
        labelEl.textContent = message;
        inputEl.value = defaultDate;

        // 创建并显示模态框
        const modal = new bootstrap.Modal(document.getElementById('datePromptModal'));

        // 处理确认按钮点击
        const handleConfirm = () => {
            const value = inputEl.value;
            modal.hide();
            resolve(value);

            // 清理事件监听
            confirmBtn.removeEventListener('click', handleConfirm);
            cancelBtn.removeEventListener('click', handleCancel);
        };

        // 处理取消按钮点击
        const handleCancel = () => {
            modal.hide();
            resolve(null);

            // 清理事件监听
            confirmBtn.removeEventListener('click', handleConfirm);
            cancelBtn.removeEventListener('click', handleCancel);
        };

        // 绑定事件监听
        confirmBtn.addEventListener('click', handleConfirm);
        cancelBtn.addEventListener('click', handleCancel);

        // 处理模态框关闭事件
        const handleModalHidden = () => {
            resolve(null);

            // 清理事件监听
            document.getElementById('datePromptModal').removeEventListener('hidden.bs.modal', handleModalHidden);
            confirmBtn.removeEventListener('click', handleConfirm);
            cancelBtn.removeEventListener('click', handleCancel);
        };

        document.getElementById('datePromptModal').addEventListener('hidden.bs.modal', handleModalHidden, { once: true });

        // 显示模态框
        modal.show();
    });
}

/**
 * 使用模态框提示用户输入配合度等级
 * @param {string} message - 提示消息
 * @param {number} defaultLevel - 默认等级
 * @returns {Promise<number|null>} 用户输入的配合度等级
 */
function promptForCooperationLevel(message, defaultLevel = 3) {
    return new Promise((resolve) => {
        // 设置模态框内容
        const titleEl = document.getElementById('ratingPromptTitle');
        const labelEl = document.getElementById('ratingPromptLabel');
        const confirmBtn = document.getElementById('ratingPromptConfirmBtn');
        const cancelBtn = document.getElementById('ratingPromptCancelBtn');
        const ratingTextEl = document.getElementById('selectedRatingText');

        if (!titleEl || !labelEl || !confirmBtn || !cancelBtn || !ratingTextEl) {
            console.error('评分模态框元素不存在，回退到原生prompt');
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
            return;
        }

        // 设置标题和标签
        titleEl.textContent = '评价客户配合度';
        labelEl.textContent = message;

        // 当前选中的评分
        let selectedRating = defaultLevel;
        ratingTextEl.textContent = `已选择: ${selectedRating} 星`;

        // 更新星星显示
        const updateStars = (rating) => {
            const stars = document.querySelectorAll('.rating-star');
            stars.forEach((star, index) => {
                if (index < rating) {
                    star.classList.remove('far');
                    star.classList.add('fas');
                    star.classList.add('selected');
                } else {
                    star.classList.remove('fas');
                    star.classList.add('far');
                    star.classList.remove('selected');
                }
            });

            ratingTextEl.textContent = `已选择: ${rating} 星`;
            selectedRating = rating;
        };

        // 初始化星星显示
        updateStars(defaultLevel);

        // 绑定星星点击事件
        const stars = document.querySelectorAll('.rating-star');
        stars.forEach(star => {
            star.onclick = function () {
                const rating = parseInt(this.getAttribute('data-rating'));
                updateStars(rating);
            };
        });

        // 创建并显示模态框
        const modal = new bootstrap.Modal(document.getElementById('ratingPromptModal'));

        // 处理确认按钮点击
        const handleConfirm = () => {
            modal.hide();
            resolve(selectedRating);

            // 清理事件监听
            confirmBtn.removeEventListener('click', handleConfirm);
            cancelBtn.removeEventListener('click', handleCancel);
        };

        // 处理取消按钮点击
        const handleCancel = () => {
            modal.hide();
            resolve(null);

            // 清理事件监听
            confirmBtn.removeEventListener('click', handleConfirm);
            cancelBtn.removeEventListener('click', handleCancel);
        };

        // 绑定事件监听
        confirmBtn.addEventListener('click', handleConfirm);
        cancelBtn.addEventListener('click', handleCancel);

        // 处理模态框关闭事件
        const handleModalHidden = () => {
            resolve(null);

            // 清理事件监听
            document.getElementById('ratingPromptModal').removeEventListener('hidden.bs.modal', handleModalHidden);
            confirmBtn.removeEventListener('click', handleConfirm);
            cancelBtn.removeEventListener('click', handleCancel);
        };

        document.getElementById('ratingPromptModal').addEventListener('hidden.bs.modal', handleModalHidden, { once: true });

        // 显示模态框
        modal.show();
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

// 初始化模态框确认按钮事件
function initTaskConfirmModal() {
    console.log('初始化任务确认模态框...');

    // 检查模态框是否存在
    const modalElement = document.getElementById('taskConfirmModal');
    if (!modalElement) {
        console.error('任务确认模态框元素不存在！');
        return;
    }

    // 确保模态框加载后绑定确认按钮事件
    modalElement.addEventListener('shown.bs.modal', function () {
        const confirmBtn = document.getElementById('confirm-complete-task-btn');
        if (confirmBtn && taskCompletionData) {
            console.log('模态框显示后，重新绑定确认按钮事件');
            confirmBtn.onclick = executeTaskCompletion;
        }
    });

    console.log('任务确认模态框初始化完成');
}

// 初始化监听器
document.addEventListener('DOMContentLoaded', () => {
    console.log('任务管理模块加载完成');

    // 初始化全局函数引用
    initGlobalFunctions();

    // 当URL中包含任务ID和客户ID参数时，自动设置当前ID
    const urlParams = new URLSearchParams(window.location.search);
    const jobId = urlParams.get('jobId');
    const customerId = urlParams.get('rawId');

    if (jobId && customerId) {
        setCurrentTaskIds(jobId, customerId);
    }

    // 初始化模态框
    setTimeout(() => {
        initTaskConfirmModal();

        // 延迟再次尝试初始化全局函数，确保 customer-health.js 已加载
        setTimeout(() => {
            initGlobalFunctions();
            console.log('重新检查全局函数可用性');
        }, 1000);
    }, 500); // 延迟初始化，确保DOM元素已加载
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
} else {
    window.setCurrentTaskIds = setCurrentTaskIds;
    window.completeCurrentTask = completeCurrentTask;
    window.delayCurrentTask = delayCurrentTask;
    window.cancelCurrentTask = cancelCurrentTask;
    window.batchCancelTasks = batchCancelTasks;
}
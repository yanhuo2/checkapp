/**
 * 导航和事件管理模块
 * 负责页面导航、事件委托和全局事件处理
 */

/**
 * 全局导航函数
 */
window.goToPage = function (pageName) {
    try {
        switch (pageName) {
            case 'tasks':
                window.location.href = '/followup-tasks';
                break;
            case 'customers':
                window.location.href = '/CustomerList';
                break;
            case 'statistics':
                window.location.href = '/statistics';
                break;
            default:
                window.location.href = '/followup-tasks';
        }
    } catch (error) {
        console.error('导航错误:', error);
        // 降级处理，直接跳转到首页
        window.location.href = '/followup-tasks';
    }
};

/**
 * 初始化事件监听器
 */
function initializeEventListeners() {
    // 使用事件委托处理任务操作按钮
    document.body.addEventListener('click', function(event) {
        const button = event.target.closest('[data-action]');
        if (button) {
            event.preventDefault();
            const action = button.getAttribute('data-action');
            const taskId = button.getAttribute('data-task-id');
            
            switch(action) {
                case 'view-details':
                    if (typeof viewTaskDetails === 'function') {
                        try {
                            const result = viewTaskDetails(taskId);
                            if (result && typeof result.catch === 'function') {
                                result.catch(error => {
                                    console.error('viewTaskDetails Promise 失败:', error);
                                    showMessage('查看任务详情失败：' + error.message, 'error');
                                });
                            }
                        } catch (error) {
                            console.error('viewTaskDetails 调用异常:', error);
                            showMessage('查看任务详情异常：' + error.message, 'error');
                        }
                    } else {
                        console.error('viewTaskDetails 函数不存在');
                        showMessage('viewTaskDetails 函数不存在', 'error');
                    }
                    break;
                    
                case 'execute':
                    if (typeof executeTaskInPlace === 'function') {
                        executeTaskInPlace(taskId);
                    } else {
                        console.error('executeTaskInPlace 函数不存在');
                    }
                    break;

                case 'export':
                    if (typeof exportTaskRecord === 'function') {
                        exportTaskRecord(taskId);
                    } else {
                        console.error('exportTaskRecord 函数不存在');
                    }
                    break;
                    
                default:
                    console.warn('未知操作:', action);
            }
        }
    });

    // 随访方式选择事件
    window.selectFollowupMethod = function(method) {
        const modal = document.getElementById('followupExecutionModal');
        const taskId = modal.getAttribute('data-task-id');
        
        executeFollowupWithMethod(taskId, method);
    };

    // 键盘事件监听
    document.addEventListener('keydown', function(event) {
        // ESC键关闭模态框
        if (event.key === 'Escape') {
            const openModals = document.querySelectorAll('.modal.show');
            openModals.forEach(modal => {
                const bootstrapModal = bootstrap.Modal.getInstance(modal);
                if (bootstrapModal) {
                    bootstrapModal.hide();
                }
            });
        }
    });
}

/**
 * 执行随访任务
 */
async function executeFollowupWithMethod(taskId, method) {
    try {
        await updateTaskStatus(taskId, 'processing');

        // 关闭执行模态框
        const executionModal = document.getElementById('followupExecutionModal');
        const bootstrapModal = bootstrap.Modal.getInstance(executionModal);
        bootstrapModal.hide();

        // 根据方式执行不同的随访操作
        switch(method) {
            case 'phone':
                await executePhoneFollowup(taskId);
                break;
            case 'wechat':
                await executeWechatFollowup(taskId);
                break;
            case 'message':
                await executeMessageFollowup(taskId);
                break;
            case 'video':
                await executeVideoFollowup(taskId);
                break;
            default:
                await executeOtherFollowup(taskId);
        }
    } catch (error) {
        console.error('执行随访失败:', error);
        showMessage('执行随访失败：' + error.message, 'error');
    }
}

/**
 * 执行电话随访
 */
async function executePhoneFollowup(taskId) {
    // 直接显示随访记录模态框，让用户填写随访内容
    showFollowupRecordModal(taskId, 'phone');
}

/**
 * 执行视频随访
 */
async function executeVideoFollowup(taskId) {
    showFollowupRecordModal(taskId, 'video');
}

/**
 * 执行短信随访
 */
async function executeMessageFollowup(taskId) {
    showFollowupRecordModal(taskId, 'message');
}

/**
 * 执行微信随访
 */
async function executeWechatFollowup(taskId) {
    showFollowupRecordModal(taskId, 'wechat');
}

/**
 * 执行其他随访
 */
async function executeOtherFollowup(taskId) {
    showFollowupRecordModal(taskId, 'other');
}

/**
 * 更新任务状态
 */
async function updateTaskStatus(taskId, status) {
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
        let url = `/followup-task/${taskId}/status?status=${status}`;
        if (sessionId) {
            url += `&sessionId=${encodeURIComponent(sessionId)}`;
            console.log('🔗 将 SessionId 添加到请求参数');
        }

        const response = await fetch(url, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error('更新任务状态失败');
        }

        return await response.json();
    } catch (error) {
        console.error('更新任务状态失败:', error);
        throw error;
    }
}

/**
 * 显示消息提示
 */
function showMessage(message, type = 'info') {
    // 创建消息提示元素
    const messageDiv = document.createElement('div');
    messageDiv.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show position-fixed`;
    messageDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    messageDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(messageDiv);

    // 自动消失
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 5000);
}

/**
 * 页面加载完成后的初始化
 */
function initializeNavigation() {
    // 初始化事件监听器
    initializeEventListeners();

    // 检查Bootstrap是否正确加载
    if (typeof bootstrap === 'undefined') {
        console.error('Bootstrap未正确加载');
        showMessage('页面加载不完整，请刷新页面重试', 'error');
        return;
    }

    // 延迟执行初始化任务
    setTimeout(() => {
        // 初始化打卡管理
        if (typeof initializeCheckinManagement === 'function') {
            initializeCheckinManagement();
        }
        
        // 加载随访任务列表
        if (typeof loadFollowupTasks === 'function') {
            loadFollowupTasks();
        }
        
        // 初始化随访话术管理器
        if (window.followupScriptManager) {
            if (window.currentCustomerId) {
                window.followupScriptManager.setCustomerId(window.currentCustomerId);
            }
        }
    }, 1000);
}

// 导出函数
window.initializeNavigation = initializeNavigation;
window.executeFollowupWithMethod = executeFollowupWithMethod;
window.updateTaskStatus = updateTaskStatus;
window.showMessage = showMessage;
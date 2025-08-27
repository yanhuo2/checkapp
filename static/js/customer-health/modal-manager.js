/**
 * 模态框管理模块
 * 负责各种模态框的显示、隐藏和数据填充
 */

/**
 * 显示任务详情模态框
 */
function showTaskDetailModal(task, isEdit = false) {
    const modal = document.getElementById('taskDetailModal');
    if (!modal) {
        console.error('任务详情模态框未找到');
        return;
    }

    const form = modal.querySelector('#taskDetailForm');
    
    if (task && form) {
        // 填充表单数据
        const taskIdInput = form.querySelector('#taskId');
        if (taskIdInput) taskIdInput.value = task.id || '';
        
        const taskTypeSelect = form.querySelector('#taskType');
        if (taskTypeSelect) taskTypeSelect.value = task.dict_id || '';
        
        const taskStatusSelect = form.querySelector('#taskStatus');
        if (taskStatusSelect) taskStatusSelect.value = task.status || '';
        
        const taskPrioritySelect = form.querySelector('#taskPriority');
        if (taskPrioritySelect) taskPrioritySelect.value = task.priority || '';
        
        const contactMethodSelect = form.querySelector('#contactMethod');
        if (contactMethodSelect) contactMethodSelect.value = task.contact_method || '';
        
        const taskNotesInput = form.querySelector('#taskNotes');
        if (taskNotesInput) taskNotesInput.value = task.notes || '';
        
        const customerIdInput = form.querySelector('#customerId');
        if (customerIdInput) customerIdInput.value = task.customer_id || getCustomerIdFromUrl();
        
        const orderIdInput = form.querySelector('#orderId');
        if (orderIdInput) orderIdInput.value = task.order_id || '';
        
        // 时间字段处理
        if (task.startDateTime) {
            const startDate = new Date(task.startDateTime);
            const startTimeInput = form.querySelector('#startDateTime');
            if (startTimeInput) {
                startTimeInput.value = formatDateTimeForInput(startDate);
            }
        }
        if (task.endDateTime) {
            const endDate = new Date(task.endDateTime);
            const endTimeInput = form.querySelector('#endDateTime');
            if (endTimeInput) {
                endTimeInput.value = formatDateTimeForInput(endDate);
            }
        }
    } else if (form) {
        // 新建任务的默认值
        form.reset();
        const customerIdInput = form.querySelector('#customerId');
        if (customerIdInput) {
            customerIdInput.value = getCustomerIdFromUrl();
        }
        const statusInput = form.querySelector('#taskStatus');
        if (statusInput) {
            statusInput.value = 'pending';
        }
        const priorityInput = form.querySelector('#taskPriority');
        if (priorityInput) {
            priorityInput.value = 'normal';
        }
        const contactMethodInput = form.querySelector('#contactMethod');
        if (contactMethodInput) {
            contactMethodInput.value = 'phone';
        }
    }
    
    // 加载动态选项
    loadTaskTypeOptionsForDetail();
    loadStaffOptionsForDetail();
    
    // 显示模态框
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
}

/**
 * 显示随访记录模态框
 */
function showFollowupRecordModal(taskId, contactMethod = 'phone') {
    const modal = document.getElementById('followupRecordModal');
    if (!modal) {
        console.error('随访记录模态框未找到');
        return;
    }

    // 预填充随访记录表单
    prefillFollowupRecordForm(taskId, contactMethod);

    // 显示模态框
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
}

/**
 * 预填充随访记录表单
 */
async function prefillFollowupRecordForm(taskId, contactMethod) {
    try {
        // 获取任务详情
        const task = currentTasksData.find(t => t.id == taskId);
        if (!task) {
            const response = await fetch(`/followup-task/${taskId}`);
            if (!response.ok) throw new Error('获取任务详情失败');
            task = await response.json();
        }
        
        // 预填充联系方式
        const contactMethodSelect = document.getElementById('detail-contact-method');
        if (contactMethodSelect) {
            const methodMap = {
                'phone': 'phone',
                'wechat': 'wechat', 
                'message': 'sms',
                'video': 'video'
            };
            contactMethodSelect.value = methodMap[contactMethod] || 'phone';
        }
        
        // 预填充客户ID
        const customerIdInput = document.getElementById('detail-customer-id');
        if (customerIdInput) {
            customerIdInput.value = task.customer_id;
        }
        
        // 预填充任务ID
        const taskIdInput = document.getElementById('detail-task-id');
        if (taskIdInput) {
            taskIdInput.value = taskId;
        }
        
        // 预填充随访时间为当前时间
        const followupTimeInput = document.getElementById('detail-followup-time');
        if (followupTimeInput) {
            followupTimeInput.value = formatDateTimeForInput(new Date());
        }
        
        // 存储任务ID到模态框
        modal.setAttribute('data-task-id', taskId);
        
    } catch (error) {
        console.error('预填充随访记录表单失败:', error);
    }
}

/**
 * 创建随访执行模态框
 */
function createFollowupExecutionModal() {
    const modalHTML = `
    <!-- 随访执行模态框 -->
    <div class="modal fade" id="followupExecutionModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">
                        <i class="fas fa-play-circle me-2"></i>执行随访任务
                    </h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <!-- 任务信息 -->
                    <div class="task-info-section mb-3">
                        <div class="alert alert-light border-start border-primary border-4 mb-3">
                            <div class="row g-2">
                                <div class="col-12">
                                    <div class="d-flex align-items-center">
                                        <i class="fas fa-tasks text-primary me-2"></i>
                                        <strong class="text-primary">任务类型：</strong>
                                        <span class="ms-2" id="execution-task-type">随访任务</span>
                                    </div>
                                </div>
                                <div class="col-12">
                                    <div class="d-flex align-items-center">
                                        <i class="fas fa-sticky-note text-info me-2"></i>
                                        <strong class="text-info">任务备注：</strong>
                                        <span class="ms-2 text-muted" id="execution-task-notes">无备注</span>
                                    </div>
                                </div>
                                <div class="col-sm-6">
                                    <div class="d-flex align-items-center">
                                        <i class="fas fa-play-circle text-success me-2"></i>
                                        <strong class="text-success">开始时间：</strong>
                                        <small class="ms-2" id="execution-task-start-time">未设置</small>
                                    </div>
                                </div>
                                <div class="col-sm-6">
                                    <div class="d-flex align-items-center">
                                        <i class="fas fa-stop-circle text-danger me-2"></i>
                                        <strong class="text-danger">结束时间：</strong>
                                        <small class="ms-2" id="execution-task-end-time">未设置</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 随访方式选择 -->
                    <div class="followup-method-section">
                        <h6 class="text-muted mb-3">选择随访方式</h6>
                        <div class="row g-3">
                            <div class="col-md-6">
                                <div class="method-card" onclick="selectFollowupMethod('phone')">
                                    <div class="method-icon phone">
                                        <i class="fas fa-phone"></i>
                                    </div>
                                    <div class="method-info">
                                        <div class="method-title">电话随访</div>
                                        <div class="method-desc">拨打客户电话进行随访</div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="method-card" onclick="selectFollowupMethod('wechat')">
                                    <div class="method-icon wechat">
                                        <i class="fab fa-weixin"></i>
                                    </div>
                                    <div class="method-info">
                                        <div class="method-title">微信随访</div>
                                        <div class="method-desc">通过微信联系客户</div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="method-card" onclick="selectFollowupMethod('message')">
                                    <div class="method-icon message">
                                        <i class="fas fa-sms"></i>
                                    </div>
                                    <div class="method-info">
                                        <div class="method-title">短信随访</div>
                                        <div class="method-desc">发送短信给客户</div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="method-card" onclick="selectFollowupMethod('video')">
                                    <div class="method-icon video">
                                        <i class="fas fa-video"></i>
                                    </div>
                                    <div class="method-info">
                                        <div class="method-title">视频随访</div>
                                        <div class="method-desc">视频通话随访</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                        <i class="fas fa-times me-1"></i>取消
                    </button>
                </div>
            </div>
        </div>
    </div>`;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

/**
 * 关闭模态框
 */
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        const bootstrapModal = bootstrap.Modal.getInstance(modal);
        if (bootstrapModal) {
            bootstrapModal.hide();
        }
    }
}

/**
 * 显示确认对话框
 */
function showConfirmDialog(title, message, onConfirm, onCancel) {
    // 创建确认对话框HTML
    const confirmHTML = `
        <div class="modal fade" id="confirmModal" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${title}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p>${message}</p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="confirmCancel">取消</button>
                        <button type="button" class="btn btn-primary" id="confirmOk">确定</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 移除已存在的确认对话框
    const existingModal = document.getElementById('confirmModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // 添加新的确认对话框
    document.body.insertAdjacentHTML('beforeend', confirmHTML);
    
    const modal = document.getElementById('confirmModal');
    const bootstrapModal = new bootstrap.Modal(modal);
    
    // 绑定事件
    document.getElementById('confirmOk').addEventListener('click', () => {
        bootstrapModal.hide();
        if (onConfirm) onConfirm();
    });
    
    document.getElementById('confirmCancel').addEventListener('click', () => {
        bootstrapModal.hide();
        if (onCancel) onCancel();
    });
    
    // 显示模态框
    bootstrapModal.show();
    
    // 模态框关闭后移除DOM
    modal.addEventListener('hidden.bs.modal', () => {
        modal.remove();
    });
}

// 工具函数
function formatDateTimeForInput(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function getCustomerIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return parseInt(urlParams.get('customerId')) || window.currentCustomerId;
}

// 导出函数
window.showTaskDetailModal = showTaskDetailModal;
window.showFollowupRecordModal = showFollowupRecordModal;
window.createFollowupExecutionModal = createFollowupExecutionModal;
window.showConfirmDialog = showConfirmDialog;
window.closeModal = closeModal;

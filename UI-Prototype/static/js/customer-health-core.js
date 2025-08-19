/**
 * customer-health.html 核心功能
 */

// QRCode 库加载检查
window.addEventListener('load', function() {
    if (typeof QRCode === 'undefined') {
        console.error('QRCode库加载失败，请检查本地文件');
    }
});

// 显示创建任务模态框
function showCreateTaskModal() {
    console.log('创建随访任务被点击');
    // 关闭下拉菜单
    const menu = document.getElementById('addDropdownMenu');
    if (menu) menu.style.display = 'none';
    
    const modal = new bootstrap.Modal(document.getElementById('createFollowupTaskModal'));
    modal.show();
}

// 创建随访记录函数
function createFollowupRecord() {
    console.log('创建随访记录被点击');
    // 关闭下拉菜单
    const menu = document.getElementById('addDropdownMenu');
    if (menu) menu.style.display = 'none';
    
    // 检查外部JS文件中的函数是否存在
    if (typeof window.showCreateFollowupModal === 'function') {
        window.showCreateFollowupModal();
    } else {
        alert('创建随访记录功能被点击！\n功能正在开发中...');
    }
}

// 提交随访任务
function submitFollowupTask() {
    const form = document.getElementById('createTaskForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const taskData = {
        type: document.getElementById('taskType').value,
        priority: document.getElementById('taskPriority').value,
        scheduleTime: document.getElementById('taskScheduleTime').value,
        assignee: document.getElementById('taskAssignee').value,
        weight: document.getElementById('taskWeight').value,
        expectedDuration: document.getElementById('taskExpectedDuration').value,
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        requirements: document.getElementById('taskRequirements').value,
        notes: document.getElementById('taskNotes').value
    };
    
    console.log('创建随访任务:', taskData);
    
    // 这里应该调用API创建任务
    alert('随访任务创建成功！\n\n任务类型：' + taskData.type + '\n优先级：' + taskData.priority);
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('createFollowupTaskModal'));
    modal.hide();
    
    // 切换到近期任务视图
    if (typeof window.switchTaskView === 'function') {
        window.switchTaskView('recent');
    }
}

// 自定义下拉菜单控制
function toggleAddMenu() {
    const menu = document.getElementById('addDropdownMenu');
    if (menu) {
        menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    }
}

// 点击页面其他地方时关闭下拉菜单
document.addEventListener('click', function(event) {
    const menu = document.getElementById('addDropdownMenu');
    const button = document.querySelector('[onclick="toggleAddMenu()"]');
    if (menu && button && !button.contains(event.target) && !menu.contains(event.target)) {
        menu.style.display = 'none';
    }
});

// 通用模态框清理函数
window.cleanupModalBackdrop = function() {
    // 强制清理所有backdrop
    const backdrops = document.querySelectorAll('.modal-backdrop');
    backdrops.forEach(backdrop => {
        backdrop.remove();
    });
    
    // 确保body类被清理
    document.body.classList.remove('modal-open');
    document.body.style.removeProperty('overflow');
    document.body.style.removeProperty('padding-right');
    
    console.log('模态框backdrop已清理');
};

// 安全关闭模态框
window.safeCloseModal = function(modalId) {
    const modalElement = document.getElementById(modalId);
    if (modalElement) {
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
            modal.hide();
            
            // 监听模态框完全隐藏事件
            modalElement.addEventListener('hidden.bs.modal', function handleModalHidden() {
                modalElement.removeEventListener('hidden.bs.modal', handleModalHidden);
                window.cleanupModalBackdrop();
            }, { once: true });
        } else {
            // 如果没有Bootstrap Modal实例，直接清理
            modalElement.style.display = 'none';
            window.cleanupModalBackdrop();
        }
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('客户健康档案页面加载完成');
    
    // 初始化日期输入框
    const scheduleDateInput = document.getElementById('taskScheduleTime');
    if (scheduleDateInput) {
        const now = new Date();
        const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        scheduleDateInput.min = tomorrow.toISOString().slice(0, 16);
    }
    
    // 为所有模态框的关闭按钮添加清理事件监听器
    document.addEventListener('hidden.bs.modal', function(event) {
        // 延迟执行清理，确保Bootstrap的清理完成
        setTimeout(window.cleanupModalBackdrop, 100);
    });
});

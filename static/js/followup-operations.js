/**
 * 随访操作JavaScript功能
 * 使用简单直接的方法避免变量冲突
 */

// ============= 全局函数定义 =============

// 外呼功能
function makeOutboundCall() {
    console.log('makeOutboundCall 被调用');
    showMessage('正在连接外呼系统...', 'info');
    
    setTimeout(() => {
        showMessage('外呼系统连接成功，正在拨打客户电话...', 'info');
        
        setTimeout(() => {
            if (Math.random() > 0.3) {
                showMessage('通话已接通，正在记录通话内容...', 'success');
            } else {
                showMessage('客户未接听，已自动记录未接随访记录', 'warning');
            }
        }, 2000);
    }, 1000);
}

// 显示完整手机号
function showFullPhone() {
    console.log('showFullPhone 被调用');
    const phoneDisplay = document.getElementById('customer-phone-display');
    
    if (phoneDisplay) {
        const currentPhone = '13800138000'; // 模拟数据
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
    const currentPhone = '13800138000'; // 模拟数据
    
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
    const currentPhone = '13800138000'; // 模拟数据
    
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
            
            showMessage('拨号二维码生成成功', 'success');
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
            
            showMessage('拨号二维码生成成功', 'success');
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
        if (window.sampleData && window.sampleData.tasks) {
            window.sampleData.tasks.forEach(task => {
                let eventColor = '#007bff'; // 默认蓝色
                let textColor = '#fff';
                
                // 根据状态设置颜色
                switch(task.status) {
                    case 'completed':
                        eventColor = '#28a745';
                        break;
                    case 'in_progress':
                        eventColor = '#ffc107';
                        textColor = '#000';
                        break;
                    case 'overdue':
                        eventColor = '#dc3545';
                        break;
                    case 'pending':
                        eventColor = '#6c757d';
                        break;
                }
                
                events.push({
                    id: task.id,
                    title: task.type || '随访任务',
                    start: `${task.date}T${task.dueTime || '09:00'}`,
                    backgroundColor: eventColor,
                    textColor: textColor,
                    extendedProps: {
                        type: 'task',
                        status: task.status,
                        description: task.taskDetails?.description || '请联系客户进行随访'
                    }
                });
            });
        }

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
            moreLinkClick: 'day',
            events: events,
            dateClick: function(info) {
                selectCalendarDay(info.dateStr);
            },
            eventClick: function(info) {
                info.jsEvent.preventDefault();
                const eventId = info.event.id;
                const eventType = info.event.extendedProps.type;
                
                if (eventType === 'task') {
                    // 查看任务详情
                    if (typeof window.viewTaskDetails === 'function') {
                        window.viewTaskDetails(eventId);
                    }
                }
            },
            eventDidMount: function(info) {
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
    
    // 显示该日期的任务详情
    if (typeof window.showDayTasksModal === 'function') {
        window.showDayTasksModal(dateStr);
    } else {
        // 简单的日期任务显示
        const dayTasks = window.sampleData?.tasks?.filter(task => task.date === dateStr) || [];
        if (dayTasks.length > 0) {
            let message = `${dateStr} 的任务：\n`;
            dayTasks.forEach(task => {
                message += `• ${task.type} (${task.dueTime || '09:00'})\n`;
            });
            alert(message);
        } else {
            alert(`${dateStr} 暂无任务`);
        }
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
    
    // 显示模态框
    try {
        const modal = new bootstrap.Modal(referralModal);
        modal.show();
        console.log('转诊模态框已显示');
    } catch (error) {
        console.error('转诊模态框显示失败:', error);
        showMessage('转诊功能暂时不可用', 'error');
    }
}

// 切换添加菜单 - 完全按照原型实现
function toggleAddMenu() {
    const menu = document.getElementById('addDropdownMenu');
    if (menu) {
        menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    }
}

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
    const targetPanel = document.getElementById(`${viewType}-panel`);
    if (targetPanel) {
        targetPanel.classList.add('active');
    }
    
    // 激活对应按钮
    const targetButton = document.querySelector(`[onclick*="switchTaskView('${viewType}')"]`);
    if (targetButton) {
        targetButton.classList.add('active');
    }
    
    showMessage(`切换到${viewType}视图`, 'info');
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
    
    // 显示随访记录详情模态框（新建模式）
    const modal = new bootstrap.Modal(document.getElementById('recordDetailModal'));
    
    // 清空表单数据
    clearRecordForm();
    
    // 设置为新建模式
    document.querySelector('#recordDetailModal .modal-title').innerHTML = '<i class="fas fa-plus me-2"></i>新建随访记录';
    
    modal.show();
}

// 显示创建任务模态框
function showCreateTaskModal() {
    console.log('showCreateTaskModal 被调用');
    
    const modal = new bootstrap.Modal(document.getElementById('createFollowupTaskModal'));
    
    // 清空表单数据
    clearTaskForm();
    
    modal.show();
}

// 提交随访任务
function submitFollowupTask() {
    console.log('submitFollowupTask 被调用');
    
    const form = document.getElementById('createTaskForm');
    const formData = new FormData(form);
    
    // 验证必填字段
    const requiredFields = ['taskType', 'taskPriority', 'taskScheduleTime', 'taskAssignee', 'taskTitle'];
    for (let field of requiredFields) {
        const value = formData.get(field) || document.getElementById(field).value;
        if (!value) {
            showMessage(`请填写${document.querySelector(`label[for="${field}"]`).textContent}`, 'error');
            return;
        }
    }
    
    // 创建新任务对象
    const newTask = {
        id: 'T' + Date.now(),
        type: formData.get('taskType') || document.getElementById('taskType').value,
        priority: formData.get('taskPriority') || document.getElementById('taskPriority').value,
        date: (formData.get('taskScheduleTime') || document.getElementById('taskScheduleTime').value).split('T')[0],
        dueTime: (formData.get('taskScheduleTime') || document.getElementById('taskScheduleTime').value).split('T')[1],
        assignee: formData.get('taskAssignee') || document.getElementById('taskAssignee').value,
        title: formData.get('taskTitle') || document.getElementById('taskTitle').value,
        description: formData.get('taskDescription') || document.getElementById('taskDescription').value,
        requirements: formData.get('taskRequirements') || document.getElementById('taskRequirements').value,
        notes: formData.get('taskNotes') || document.getElementById('taskNotes').value,
        weight: parseInt(formData.get('taskWeight') || document.getElementById('taskWeight').value) || 5,
        expectedDuration: parseInt(formData.get('taskExpectedDuration') || document.getElementById('taskExpectedDuration').value) || 20,
        status: 'pending',
        createdAt: new Date().toLocaleString()
    };
    
    // 添加到任务列表
    if (window.sampleData && window.sampleData.tasks) {
        window.sampleData.tasks.push(newTask);
    }
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('createFollowupTaskModal'));
    modal.hide();
    
    // 刷新任务显示
    if (typeof window.switchTaskView === 'function') {
        window.switchTaskView('recent');
    }
    
    showMessage('随访任务创建成功', 'success');
}

// 清空记录表单
function clearRecordForm() {
    const form = document.querySelector('#recordDetailModal form') || document.querySelector('#recordDetailModal');
    if (form) {
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            if (!input.readOnly && !input.disabled) {
                if (input.type === 'checkbox') {
                    input.checked = false;
                } else {
                    input.value = '';
                }
            }
        });
    }
    
    // 设置默认值
    const now = new Date();
    const datetimeString = now.toISOString().slice(0, 16);
    
    const contactTimeInput = document.getElementById('detail-contact-time');
    if (contactTimeInput) contactTimeInput.value = datetimeString;
    
    const operatorInput = document.getElementById('detail-operator');
    if (operatorInput) operatorInput.value = '当前用户';
}

// 清空任务表单
function clearTaskForm() {
    const form = document.getElementById('createTaskForm');
    if (form) {
        form.reset();
        
        // 设置默认值
        const prioritySelect = document.getElementById('taskPriority');
        if (prioritySelect) prioritySelect.value = 'medium';
        
        const weightInput = document.getElementById('taskWeight');
        if (weightInput) weightInput.value = '5';
        
        const durationInput = document.getElementById('taskExpectedDuration');
        if (durationInput) durationInput.value = '20';
        
        // 设置默认时间为1小时后
        const scheduleTimeInput = document.getElementById('taskScheduleTime');
        if (scheduleTimeInput) {
            const futureTime = new Date();
            futureTime.setHours(futureTime.getHours() + 1);
            scheduleTimeInput.value = futureTime.toISOString().slice(0, 16);
        }
}

// 添加新函数的导出
window.showCreateTaskModal = showCreateTaskModal;
window.submitFollowupTask = submitFollowupTask;
window.clearRecordForm = clearRecordForm;
window.clearTaskForm = clearTaskForm;

console.log('创建随访记录和任务功能已加载');
}

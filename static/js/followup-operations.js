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

// 打开转诊模态框
function openReferralModal() {
    console.log('openReferralModal 被调用');
    showReferralModalContent();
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

// 创建任务模态框
function showCreateTaskModal() {
    console.log('showCreateTaskModal 被调用');
    
    // 创建简单的任务创建表单
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'createTaskModal';
    modal.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">创建随访任务</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form>
                        <div class="mb-3">
                            <label class="form-label">任务类型</label>
                            <select class="form-select">
                                <option>电话随访</option>
                                <option>微信随访</option>
                                <option>复查提醒</option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">计划时间</label>
                            <input type="datetime-local" class="form-control">
                        </div>
                        <div class="mb-3">
                            <label class="form-label">任务描述</label>
                            <textarea class="form-control" rows="3"></textarea>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                    <button type="button" class="btn btn-primary" onclick="saveTask()">创建任务</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const modalInstance = new bootstrap.Modal(modal);
    modalInstance.show();
    
    // 模态框关闭时移除
    modal.addEventListener('hidden.bs.modal', () => {
        modal.remove();
    });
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
    
    // 创建随访记录模态框
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'createRecordModal';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">创建随访记录</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form>
                        <div class="row">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">随访方式</label>
                                    <select class="form-select">
                                        <option>电话随访</option>
                                        <option>微信随访</option>
                                        <option>短信随访</option>
                                        <option>邮件随访</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">随访时间</label>
                                    <input type="datetime-local" class="form-control">
                                </div>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">随访结果</label>
                                    <select class="form-select">
                                        <option>成功</option>
                                        <option>未接听</option>
                                        <option>占线</option>
                                        <option>拒接</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">时长(分钟)</label>
                                    <input type="number" class="form-control" min="0">
                                </div>
                            </div>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">随访内容</label>
                            <textarea class="form-control" rows="4" placeholder="请输入随访的具体内容..."></textarea>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">客户反馈</label>
                            <textarea class="form-control" rows="3" placeholder="请输入客户的反馈信息..."></textarea>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                    <button type="button" class="btn btn-primary" onclick="saveFollowupRecord()">保存记录</button>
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

// 保存随访记录
function saveFollowupRecord() {
    console.log('saveFollowupRecord 被调用');
    showMessage('随访记录保存成功', 'success');
    const modal = bootstrap.Modal.getInstance(document.getElementById('createRecordModal'));
    modal.hide();
}

// 显示事件详情
function showEventDetails(event) {
    console.log('showEventDetails 被调用', event);
    
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'eventDetailsModal';
    modal.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">随访任务详情</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="event-details">
                        <div class="mb-3">
                            <strong>任务标题：</strong>${event.title}
                        </div>
                        <div class="mb-3">
                            <strong>计划时间：</strong>${new Date(event.start).toLocaleString('zh-CN')}
                        </div>
                        <div class="mb-3">
                            <strong>任务描述：</strong>${event.extendedProps?.description || '暂无描述'}
                        </div>
                        <div class="mb-3">
                            <strong>任务类型：</strong>
                            <span class="badge bg-${getTypeColor(event.extendedProps?.type)}">${getTypeName(event.extendedProps?.type)}</span>
                        </div>
                        <div class="mb-3">
                            <strong>优先级：</strong>
                            <span class="badge bg-${getStatusColor(event.extendedProps?.status)}">${getStatusName(event.extendedProps?.status)}</span>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                    <button type="button" class="btn btn-primary" onclick="editEventFromModal('${event.id}')">编辑任务</button>
                    <button type="button" class="btn btn-success" onclick="executeEventFromModal('${event.id}')">执行任务</button>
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

// 点击日期创建任务
// 按照原型的 selectCalendarDay 实现
function selectCalendarDay(dateStr) {
    const dayTasks = sampleData.tasks.filter(task => task.date === dateStr);
    
    if (dayTasks.length === 0) {
        if (confirm(`${dateStr} 当天没有安排的随访任务，是否要创建新任务？`)) {
            showCreateTaskModal();
            // 设置创建表单的默认日期
            setTimeout(() => {
                const dateInput = document.getElementById('taskScheduleTime');
                if (dateInput) {
                    dateInput.value = dateStr + 'T09:00';
                }
            }, 100);
        }
    } else {
        showDayTasksModal(dateStr, dayTasks);
    }
}

// 显示某一天的任务模态框
function showDayTasksModal(dateStr, tasks) {
    const modalHtml = `
        <div class="modal fade" id="dayTasksModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-calendar-day me-2 text-primary"></i>
                            ${dateStr} 的随访任务
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        ${tasks.map(task => `
                            <div class="task-card mb-3 p-3 border rounded">
                                <div class="d-flex justify-content-between align-items-start">
                                    <div class="flex-grow-1">
                                        <h6 class="mb-2">
                                            <i class="fas fa-tasks me-2 text-primary"></i>
                                            ${task.type}
                                        </h6>
                                        <p class="text-muted mb-2">${task.description || '请联系客户进行随访'}</p>
                                        <div class="task-meta">
                                            <small class="text-info">
                                                <i class="fas fa-clock me-1"></i>
                                                ${task.dueTime || '全天'}
                                            </small>
                                            <small class="text-muted ms-3">
                                                <i class="fas fa-flag me-1"></i>
                                                ${task.priority}
                                            </small>
                                        </div>
                                    </div>
                                    <div class="task-actions">
                                        <span class="badge bg-${task.status === '已完成' ? 'success' : task.status === '逾期' ? 'danger' : 'primary'} me-2">
                                            ${task.status}
                                        </span>
                                        ${task.status !== '已完成' ? `
                                            <button class="btn btn-primary btn-sm" onclick="executeTask('${task.id}')">
                                                <i class="fas fa-play me-1"></i>执行
                                            </button>
                                        ` : ''}
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                        
                        <div class="text-center mt-3">
                            <button class="btn btn-outline-primary" onclick="showCreateTaskModal(); bootstrap.Modal.getInstance(document.getElementById('dayTasksModal')).hide();">
                                <i class="fas fa-plus me-1"></i>添加新任务
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 移除旧模态框
    const oldModal = document.getElementById('dayTasksModal');
    if (oldModal) {
        oldModal.remove();
    }
    
    // 添加新模态框
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('dayTasksModal'));
    modal.show();
}

function showCreateTaskOnDate(dateStr) {
    console.log('showCreateTaskOnDate 被调用', dateStr);
    
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'createTaskOnDateModal';
    modal.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">在 ${dateStr} 创建随访任务</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form>
                        <div class="mb-3">
                            <label class="form-label">任务类型</label>
                            <select class="form-select" id="taskType">
                                <option value="phone">电话随访</option>
                                <option value="wechat">微信随访</option>
                                <option value="checkup">复查提醒</option>
                                <option value="medication">用药随访</option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">任务标题</label>
                            <input type="text" class="form-control" id="taskTitle" placeholder="请输入任务标题">
                        </div>
                        <div class="mb-3">
                            <label class="form-label">计划时间</label>
                            <input type="datetime-local" class="form-control" id="taskDateTime" value="${dateStr}T09:00">
                        </div>
                        <div class="mb-3">
                            <label class="form-label">任务描述</label>
                            <textarea class="form-control" id="taskDescription" rows="3" placeholder="请输入任务描述"></textarea>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">优先级</label>
                            <select class="form-select" id="taskPriority">
                                <option value="normal">普通</option>
                                <option value="urgent">紧急</option>
                                <option value="planned">计划中</option>
                            </select>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                    <button type="button" class="btn btn-primary" onclick="saveTaskOnDate()">创建任务</button>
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

// 保存日期任务
function saveTaskOnDate() {
    const taskType = document.getElementById('taskType').value;
    const taskTitle = document.getElementById('taskTitle').value;
    const taskDateTime = document.getElementById('taskDateTime').value;
    const taskDescription = document.getElementById('taskDescription').value;
    const taskPriority = document.getElementById('taskPriority').value;
    
    if (!taskTitle.trim()) {
        showMessage('请输入任务标题', 'warning');
        return;
    }
    
    console.log('saveTaskOnDate 被调用', {
        type: taskType,
        title: taskTitle,
        datetime: taskDateTime,
        description: taskDescription,
        priority: taskPriority
    });
    
    showMessage(`${taskTitle} 任务创建成功`, 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('createTaskOnDateModal'));
    modal.hide();
    
    // 这里可以添加刷新日历的逻辑
    // initCalendar();
}

// 辅助函数：获取类型颜色
function getTypeColor(type) {
    const colors = {
        'phone': 'primary',
        'wechat': 'success',
        'checkup': 'info',
        'medication': 'warning'
    };
    return colors[type] || 'secondary';
}

// 辅助函数：获取类型名称
function getTypeName(type) {
    const names = {
        'phone': '电话随访',
        'wechat': '微信随访',
        'checkup': '复查提醒',
        'medication': '用药随访'
    };
    return names[type] || '未知类型';
}

// 辅助函数：获取状态颜色
function getStatusColor(status) {
    const colors = {
        'urgent': 'danger',
        'normal': 'warning',
        'planned': 'info',
        'scheduled': 'primary'
    };
    return colors[status] || 'secondary';
}

// 辅助函数：获取状态名称
function getStatusName(status) {
    const names = {
        'urgent': '紧急',
        'normal': '普通',
        'planned': '计划中',
        'scheduled': '已计划'
    };
    return names[status] || '未知状态';
}

// 从模态框编辑事件
function editEventFromModal(eventId) {
    console.log('editEventFromModal 被调用', eventId);
    showMessage('编辑任务功能开发中...', 'info');
    const modal = bootstrap.Modal.getInstance(document.getElementById('eventDetailsModal'));
    modal.hide();
}

// 从模态框执行事件
function executeEventFromModal(eventId) {
    console.log('executeEventFromModal 被调用', eventId);
    showMessage('开始执行任务...', 'success');
    const modal = bootstrap.Modal.getInstance(document.getElementById('eventDetailsModal'));
    modal.hide();
}

// 执行任务 - 完全按照原型逻辑实现
function executeTask(taskId) {
    const task = sampleData.tasks.find(t => t.id === taskId);
    if (!task) {
        showMessage('任务不存在', 'error');
        return;
    }
    
    // 显示随访方式选择模态框
    if (typeof showTaskExecutionModal === 'function') {
        showTaskExecutionModal(task);
    } else {
        showFollowupMethodSelection(task);
    }
}

// 在当前页面内执行任务（按原型的函数名）
window.executeTaskInPlace = function(taskId) {
    const task = sampleData.tasks.find(t => t.id === taskId);
    if (!task) {
        showMessage('任务不存在', 'error');
        return;
    }
    
    // 显示随访方式选择模态框
    if (typeof showTaskExecutionModal === 'function') {
        showTaskExecutionModal(task);
    } else {
        showFollowupMethodSelection(task);
    }
};

// 查看任务详情 - 调用customer-health.js中的函数
function viewTaskDetails(taskId) {
    // 直接调用customer-health.js中的实现
    const task = sampleData.tasks.find(t => t.id === taskId);
    if (!task) {
        showMessage('任务不存在', 'error');
        return;
    }
    
    // 调用详情模态框函数
    if (typeof showTaskDetailsModal === 'function') {
        showTaskDetailsModal(task);
    } else {
        showMessage('查看任务详情功能开发中...', 'info');
    }
}

// 显示随访方式选择模态框 - 完全按照原型实现
function showFollowupMethodSelection(task) {
    const modalHtml = `
        <div class="modal fade" id="followupMethodModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-play-circle me-2"></i>
                            执行随访任务
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="task-info-summary mb-3">
                            <h6><i class="fas fa-tasks me-2"></i>${task.type}</h6>
                            <p class="text-muted mb-1">${task.taskDetails?.description || '请联系客户进行随访'}</p>
                            <small class="text-info">
                                <i class="fas fa-clock me-1"></i>计划时间：${task.date} ${task.dueTime || ''}
                            </small>
                        </div>
                        
                        <div class="method-selection">
                            <h6 class="mb-3">请选择随访方式：</h6>
                            <div class="method-options">
                                <div class="method-option" onclick="executeTaskWithMethod('${task.id}', 'phone')">
                                    <div class="method-icon">
                                        <i class="fas fa-phone text-success"></i>
                                    </div>
                                    <div class="method-info">
                                        <div class="method-name">电话随访</div>
                                        <div class="method-desc">通过电话进行随访</div>
                                    </div>
                                    <i class="fas fa-chevron-right"></i>
                                </div>
                                
                                <div class="method-option" onclick="executeTaskWithMethod('${task.id}', 'video')">
                                    <div class="method-icon">
                                        <i class="fas fa-video text-primary"></i>
                                    </div>
                                    <div class="method-info">
                                        <div class="method-name">视频随访</div>
                                        <div class="method-desc">通过视频通话进行随访</div>
                                    </div>
                                    <i class="fas fa-chevron-right"></i>
                                </div>
                                
                                <div class="method-option" onclick="executeTaskWithMethod('${task.id}', 'message')">
                                    <div class="method-icon">
                                        <i class="fas fa-comment text-info"></i>
                                    </div>
                                    <div class="method-info">
                                        <div class="method-name">短信随访</div>
                                        <div class="method-desc">通过短信进行随访</div>
                                    </div>
                                    <i class="fas fa-chevron-right"></i>
                                </div>
                                
                                <div class="method-option" onclick="executeTaskWithMethod('${task.id}', 'visit')">
                                    <div class="method-icon">
                                        <i class="fas fa-user-md text-warning"></i>
                                    </div>
                                    <div class="method-info">
                                        <div class="method-name">面访随访</div>
                                        <div class="method-desc">面对面进行随访</div>
                                    </div>
                                    <i class="fas fa-chevron-right"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 移除旧模态框
    const oldModal = document.getElementById('followupMethodModal');
    if (oldModal) {
        oldModal.remove();
    }
    
    // 添加新模态框
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('followupMethodModal'));
    modal.show();
}

// 使用指定方式执行任务
function executeTaskWithMethod(taskId, method) {
    const task = sampleData.tasks.find(t => t.id === taskId);
    if (!task) {
        showMessage('任务不存在', 'error');
        return;
    }
    
    // 关闭方式选择模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('followupMethodModal'));
    if (modal) {
        modal.hide();
    }
    
    const methodNames = {
        'phone': '电话随访',
        'video': '视频随访', 
        'message': '短信随访',
        'visit': '面访随访'
    };
    
    // 模拟执行任务
    setTimeout(() => {
        showMessage(`正在启动${methodNames[method]}...`, 'info');
        
        // 可以在这里根据不同方式执行不同操作
        setTimeout(() => {
            showMessage(`${methodNames[method]}已启动，请按照系统提示进行操作`, 'success');
            
            // 更新任务状态为已完成
            task.status = '已完成';
            task.completedTime = new Date().toLocaleString();
            
            // 刷新任务列表
            if (typeof window.switchTaskView === 'function') {
                window.switchTaskView(window.currentTaskView || 'pending');
            }
        }, 1500);
    }, 300);
}

// 编辑任务
function editTask(taskId) {
    console.log('editTask 被调用', taskId);
    showMessage(`编辑任务 #${taskId}`, 'info');
    // 这里可以打开编辑任务的模态框
}

// 重新安排任务
function rescheduleTask(taskId) {
    console.log('rescheduleTask 被调用', taskId);
    showMessage(`重新安排任务 #${taskId}`, 'info');
    // 这里可以打开时间选择器
}

// 查看记录详情
function viewRecordDetail(recordId) {
    console.log('viewRecordDetail 被调用', recordId);
    
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'recordDetailModal';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">随访记录详情 #${recordId}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="record-detail">
                        <div class="row">
                            <div class="col-md-6">
                                <strong>随访方式：</strong>电话随访<br/>
                                <strong>执行人：</strong>李医生<br/>
                                <strong>开始时间：</strong>2024-01-20 15:30<br/>
                                <strong>结束时间：</strong>2024-01-20 15:55<br/>
                                <strong>通话时长：</strong>25分钟
                            </div>
                            <div class="col-md-6">
                                <strong>随访结果：</strong>成功<br/>
                                <strong>客户配合度：</strong>良好<br/>
                                <strong>后续计划：</strong>1周后电话回访<br/>
                                <strong>评估等级：</strong>A级
                            </div>
                        </div>
                        <hr>
                        <div>
                            <strong>随访内容：</strong><br/>
                            <p>详细解读了客户的体检报告，重点说明了血压、血糖、血脂等关键指标的含义和正常范围。针对客户的具体情况，制定了个性化的健康改善计划，包括饮食调整、运动建议和用药指导。</p>
                        </div>
                        <div>
                            <strong>客户反馈：</strong><br/>
                            <p>客户对体检结果表示关注，认真听取了健康建议，承诺会按照制定的计划执行。询问了一些用药相关的问题，已给予详细解答。客户表示满意，同意后续定期随访。</p>
                        </div>
                        <div>
                            <strong>下次随访安排：</strong><br/>
                            <p>计划1周后进行电话回访，了解健康计划执行情况，特别关注血压控制效果。</p>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                    <button type="button" class="btn btn-primary" onclick="editRecord(${recordId})">编辑记录</button>
                    <button type="button" class="btn btn-info" onclick="printRecord(${recordId})">打印记录</button>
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

// 导出记录
function exportRecord(recordId) {
    console.log('exportRecord 被调用', recordId);
    showMessage(`导出记录 #${recordId}`, 'success');
}

// 重新联系
function retryContact(recordId) {
    console.log('retryContact 被调用', recordId);
    showMessage(`安排重新联系 #${recordId}`, 'info');
}

// 编辑记录
function editRecord(recordId) {
    console.log('editRecord 被调用', recordId);
    showMessage(`编辑记录 #${recordId}`, 'info');
}

// 删除记录
function deleteRecord(recordId) {
    if (confirm('确定要删除这条记录吗？')) {
        console.log('deleteRecord 被调用', recordId);
        showMessage(`记录 #${recordId} 已删除`, 'success');
    }
}

// 复制记录
function copyRecord(recordId) {
    console.log('copyRecord 被调用', recordId);
    showMessage(`记录 #${recordId} 已复制`, 'success');
}

// 打印记录
function printRecord(recordId) {
    console.log('printRecord 被调用', recordId);
    showMessage(`打印记录 #${recordId}`, 'info');
}

// 显示转诊模态框内容 - 完全按照原型实现
function showReferralModalContent() {
    // 检查是否存在 ReferralManager
    if (typeof window.referralManager !== 'undefined' && window.referralManager) {
        window.referralManager.openReferralModal();
        return;
    }
    
    // 如果没有 ReferralManager，创建一个简化版本
    console.log('showReferralModalContent 被调用 - 使用简化版本');
    
    // 模拟转诊数据分析
    const referralAnalysis = {
        needsReferral: true,
        urgency: 'suggested',
        reasons: [
            {
                item: '血压',
                value: '160/95 mmHg',
                reference: '< 140/90 mmHg',
                severity: 'moderate'
            },
            {
                item: '总胆固醇',
                value: '6.2 mmol/L',
                reference: '< 5.2 mmol/L',
                severity: 'moderate'
            }
        ],
        recommendedDepartments: [
            { name: '心血管内科', reason: '高血压需要专科评估和用药指导' },
            { name: '内分泌科', reason: '血脂异常需要综合治疗' }
        ]
    };
    
    const modalHtml = `
        <div class="modal fade" id="referralModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-xl">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-hospital-alt me-2 text-primary"></i>
                            一键转诊 - 智能分析结果
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <div class="card border-0 shadow-sm mb-3">
                                    <div class="card-header bg-light">
                                        <h6 class="mb-0">
                                            <i class="fas fa-exclamation-triangle text-warning me-2"></i>
                                            异常项目分析
                                        </h6>
                                    </div>
                                    <div class="card-body">
                                        ${referralAnalysis.reasons.map(reason => `
                                            <div class="clinical-finding-item mb-3 p-3 border rounded">
                                                <div class="d-flex justify-content-between align-items-start">
                                                    <div>
                                                        <strong>${reason.item}异常</strong>
                                                        <div class="small text-muted">检查结果：${reason.value}</div>
                                                        <div class="small text-muted">参考范围：${reason.reference}</div>
                                                    </div>
                                                    <span class="badge bg-warning">中度异常</span>
                                                </div>
                                                <div class="mt-2 small">
                                                    <i class="fas fa-info-circle text-warning"></i>
                                                    建议专科进一步评估
                                                </div>
                                            </div>
                                        `).join('')}
                                        
                                        <div class="alert alert-info small mb-0">
                                            <i class="fas fa-robot"></i>
                                            <strong>AI建议：</strong>根据检查结果分析，建议优先转诊${referralAnalysis.recommendedDepartments[0].name}进行专业评估和治疗
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="col-md-6">
                                <div class="card border-0 shadow-sm mb-3">
                                    <div class="card-header bg-light">
                                        <h6 class="mb-0">
                                            <i class="fas fa-clinic-medical text-primary me-2"></i>
                                            推荐科室选择
                                        </h6>
                                    </div>
                                    <div class="card-body">
                                        <div class="row">
                                            ${referralAnalysis.recommendedDepartments.map((dept, index) => `
                                                <div class="col-md-6 mb-3">
                                                    <div class="dept-card card ${index === 0 ? 'border-primary selected' : ''}" onclick="selectDepartmentForReferral(this, '${dept.name}')" data-department="${dept.name}">
                                                        <div class="card-body text-center py-3">
                                                            <i class="fas fa-clinic-medical text-primary fa-2x mb-2"></i>
                                                            <h6 class="mb-1">${dept.name}</h6>
                                                            ${index === 0 ? '<span class="badge bg-danger">首选</span>' : '<span class="badge bg-info">备选</span>'}
                                                            <p class="small text-muted mt-2">${dept.reason}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            `).join('')}
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="card border-0 shadow-sm">
                                    <div class="card-header bg-light">
                                        <h6 class="mb-0">
                                            <i class="fas fa-edit text-success me-2"></i>
                                            转诊信息
                                        </h6>
                                    </div>
                                    <div class="card-body">
                                        <div class="mb-3">
                                            <label class="form-label">优先级</label>
                                            <select class="form-select" id="referral-priority">
                                                <option value="high">高优先级</option>
                                                <option value="normal" selected>正常</option>
                                                <option value="urgent">紧急</option>
                                            </select>
                                        </div>
                                        
                                        <div class="mb-3">
                                            <label class="form-label">期望就诊时间</label>
                                            <input type="date" class="form-control" id="referral-date" min="${new Date().toISOString().split('T')[0]}">
                                        </div>
                                        
                                        <div class="mb-3">
                                            <label class="form-label">转诊描述</label>
                                            <textarea class="form-control" id="referral-description" rows="3">患者检查发现血压升高和血脂异常，建议专科进一步评估和治疗指导。</textarea>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                        <button type="button" class="btn btn-primary" onclick="previewReferral()">预览转诊单</button>
                        <button type="button" class="btn btn-danger" onclick="submitReferral()">确认转诊</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 移除旧模态框
    const oldModal = document.getElementById('referralModal');
    if (oldModal) {
        oldModal.remove();
    }
    
    // 添加新模态框
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 设置默认日期为明天
    setTimeout(() => {
        const dateInput = document.getElementById('referral-date');
        if (dateInput) {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            dateInput.value = tomorrow.toISOString().split('T')[0];
        }
    }, 100);
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('referralModal'));
    modal.show();
}

// 创建转诊模态框HTML
function createReferralModalHTML() {
    const today = new Date().toISOString().split('T')[0];
    return `
        <div class="modal-dialog modal-xl">
            <div class="modal-content">
                <div class="modal-header border-0 pb-0">
                    <h5 class="modal-title text-dark fw-bold">
                        <i class="fas fa-hospital-alt text-danger me-2"></i>一键转诊
                    </h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                
                <div class="modal-body">
                    <div class="row">
                        <!-- 左侧：转诊分析 -->
                        <div class="col-md-6">
                            <div class="card mb-3">
                                <div class="card-header bg-light">
                                    <h6 class="mb-0">
                                        <i class="fas fa-stethoscope"></i> 转诊原因分析
                                    </h6>
                                </div>
                                <div class="card-body">
                                    <div class="alert alert-warning">
                                        <h6><i class="fas fa-exclamation-triangle"></i> 血压控制不佳</h6>
                                        <p class="mb-1">最近3次测量均超过正常范围：</p>
                                        <ul class="mb-0">
                                            <li>收缩压: 160-180 mmHg (正常<140)</li>
                                            <li>舒张压: 95-105 mmHg (正常<90)</li>
                                            <li>用药依从性不佳，需专科调整方案</li>
                                        </ul>
                                    </div>
                                    <div class="alert alert-info">
                                        <h6><i class="fas fa-heart"></i> 心律异常</h6>
                                        <p class="mb-1">体检发现：</p>
                                        <ul class="mb-0">
                                            <li>心电图显示房性早搏</li>
                                            <li>建议进一步心脏专科检查</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="card mb-3">
                                <div class="card-header bg-light">
                                    <h6 class="mb-0">
                                        <i class="fas fa-clinic-medical"></i> 推荐科室选择
                                    </h6>
                                </div>
                                <div class="card-body">
                                    <div class="row g-2">
                                        <div class="col-6">
                                            <button class="btn btn-outline-primary w-100 department-btn active" data-dept="cardiology">
                                                <i class="fas fa-heart"></i><br>
                                                <small>心血管科</small><br>
                                                <span class="badge bg-success">推荐</span>
                                            </button>
                                        </div>
                                        <div class="col-6">
                                            <button class="btn btn-outline-secondary w-100 department-btn" data-dept="endocrinology">
                                                <i class="fas fa-syringe"></i><br>
                                                <small>内分泌科</small><br>
                                                <span class="badge bg-info">备选</span>
                                            </button>
                                        </div>
                                        <div class="col-6">
                                            <button class="btn btn-outline-secondary w-100 department-btn" data-dept="nephrology">
                                                <i class="fas fa-kidneys"></i><br>
                                                <small>肾内科</small><br>
                                                <span class="badge bg-secondary">相关</span>
                                            </button>
                                        </div>
                                        <div class="col-6">
                                            <button class="btn btn-outline-secondary w-100 department-btn" data-dept="neurology">
                                                <i class="fas fa-brain"></i><br>
                                                <small>神经内科</small><br>
                                                <span class="badge bg-secondary">相关</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- 右侧：转诊信息 -->
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-header bg-light">
                                    <h6 class="mb-0">
                                        <i class="fas fa-file-medical"></i> 转诊信息填写
                                    </h6>
                                </div>
                                <div class="card-body">
                                    <form>
                                        <div class="mb-3">
                                            <label class="form-label fw-bold">
                                                <i class="fas fa-hospital"></i> 目标医院 <span class="text-danger">*</span>
                                            </label>
                                            <select class="form-select" id="targetHospital">
                                                <option value="central">市中心医院</option>
                                                <option value="peoples">人民医院</option>
                                                <option value="first">第一人民医院</option>
                                                <option value="tcm">中医院</option>
                                            </select>
                                        </div>
                                        
                                        <div class="mb-3">
                                            <label class="form-label fw-bold">
                                                <i class="fas fa-user-md"></i> 接诊医生
                                            </label>
                                            <select class="form-select" id="referralDoctor">
                                                <option value="">系统自动分配</option>
                                                <option value="zhang">张主任（心血管科）</option>
                                                <option value="li">李教授（心血管科）</option>
                                                <option value="wang">王医生（心血管科）</option>
                                            </select>
                                        </div>
                                        
                                        <div class="mb-3">
                                            <label class="form-label fw-bold">
                                                <i class="fas fa-calendar-alt"></i> 期望就诊时间
                                            </label>
                                            <input type="date" class="form-control" id="preferredDate" value="${today}">
                                        </div>
                                        
                                        <div class="mb-3">
                                            <label class="form-label fw-bold">
                                                <i class="fas fa-exclamation-circle"></i> 紧急程度
                                            </label>
                                            <select class="form-select" id="urgencyLevel">
                                                <option value="normal">普通</option>
                                                <option value="urgent" selected>紧急</option>
                                                <option value="emergency">急诊</option>
                                            </select>
                                        </div>
                                        
                                        <div class="mb-3">
                                            <label class="form-label fw-bold">
                                                <i class="fas fa-notes-medical"></i> 转诊说明 <span class="text-danger">*</span>
                                            </label>
                                            <textarea class="form-control" id="referralNote" rows="3" placeholder="请详细描述转诊原因">患者血压控制不佳，最近3次测量均超标（160-180/95-105 mmHg），现有用药方案效果不理想。体检发现心电图异常（房性早搏），建议心血管专科进一步评估并调整治疗方案。</textarea>
                                        </div>
                                        
                                        <div class="border-top pt-3">
                                            <label class="form-label fw-bold">附加操作</label>
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" id="autoAppointment" checked>
                                                <label class="form-check-label" for="autoAppointment">
                                                    自动预约挂号
                                                </label>
                                            </div>
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" id="sendSms" checked>
                                                <label class="form-check-label" for="sendSms">
                                                    发送短信通知患者
                                                </label>
                                            </div>
                                            <div class="form-check">
                                                <input class="form-check-input" type="checkbox" id="setFollowup" checked>
                                                <label class="form-check-label" for="setFollowup">
                                                    设置随访提醒
                                                </label>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="modal-footer border-0">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                        <i class="fas fa-times me-1"></i>取消
                    </button>
                    <button type="button" class="btn btn-primary" onclick="previewReferral()">
                        <i class="fas fa-eye me-1"></i>预览转诊单
                    </button>
                    <button type="button" class="btn btn-success" onclick="confirmReferral()">
                        <i class="fas fa-paper-plane me-1"></i>确认转诊
                    </button>
                </div>
            </div>
        </div>
    `;
}

// 预览转诊单
function previewReferral() {
    console.log('previewReferral 被调用');
    showMessage('转诊单预览功能开发中...', 'info');
}

// 确认转诊
function confirmReferral() {
    console.log('confirmReferral 被调用');
    
    const referralNote = document.getElementById('referralNote')?.value;
    if (!referralNote || referralNote.trim() === '') {
        showMessage('请填写转诊说明', 'warning');
        return;
    }
    
    // 显示转诊成功消息
    showMessage('转诊单创建成功！转诊单号：REF' + Date.now(), 'success');
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('referralModal'));
    if (modal) {
        modal.hide();
    }
}

// 筛选通话记录
function filterCallRecords() {
    console.log('filterCallRecords 被调用');
    showMessage('通话记录筛选功能开发中...', 'info');
}

// 刷新通话记录
function refreshCallRecords() {
    console.log('refreshCallRecords 被调用');
    showMessage('通话记录已刷新', 'success');
}

// 初始化日历
function initCalendar() {
    console.log('initCalendar 被调用');
    const calendarEl = document.getElementById('fullcalendar-container');
    
    if (!calendarEl) {
        console.log('日历容器未找到');
        return;
    }
    
    if (typeof FullCalendar === 'undefined') {
        console.log('FullCalendar 未加载，显示占位内容');
        calendarEl.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; height: 400px; background: #f8f9fa; border: 2px dashed #dee2e6; border-radius: 8px; flex-direction: column;">
                <i class="fas fa-calendar-alt fa-3x text-muted mb-3"></i>
                <p class="text-muted">日历组件加载中...</p>
                <small class="text-muted">FullCalendar 库未完全加载</small>
            </div>
        `;
        return;
    }
    
    try {
        // 清空容器
        calendarEl.innerHTML = '';
        
        const calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth',
            locale: 'zh-cn',
            height: 'auto',
            firstDay: 1, // 周一为第一天
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: ''
            },
            buttonText: {
                today: '今天'
            },
            events: [
                {
                    id: '1',
                    title: '血压监测随访',
                    start: '2024-01-25T14:00:00',
                    backgroundColor: '#dc3545',
                    borderColor: '#dc3545',
                    extendedProps: {
                        type: 'phone',
                        status: 'urgent',
                        description: '紧急血压监测随访'
                    }
                },
                {
                    id: '2',
                    title: '饮食指导',
                    start: '2024-01-26T10:00:00',
                    backgroundColor: '#28a745',
                    borderColor: '#28a745',
                    extendedProps: {
                        type: 'wechat',
                        status: 'normal',
                        description: '微信饮食指导咨询'
                    }
                },
                {
                    id: '3',
                    title: '心电图复查',
                    start: '2024-02-01T09:00:00',
                    backgroundColor: '#17a2b8',
                    borderColor: '#17a2b8',
                    extendedProps: {
                        type: 'checkup',
                        status: 'scheduled',
                        description: '心电图复查提醒'
                    }
                },
                {
                    id: '4',
                    title: '用药随访',
                    start: '2024-02-05T15:00:00',
                    backgroundColor: '#ffc107',
                    borderColor: '#ffc107',
                    extendedProps: {
                        type: 'medication',
                        status: 'planned',
                        description: '降压药效果评估'
                    }
                }
            ],
            eventClick: function(info) {
                info.jsEvent.preventDefault();
                const eventId = info.event.id;
                const eventType = info.event.extendedProps.type;
                
                if (eventType === 'task') {
                    viewTaskDetails(parseInt(eventId));
                } else {
                    showEventDetails(info.event);
                }
            },
            dateClick: function(info) {
                selectCalendarDay(info.dateStr);
            },
            dayMaxEvents: 3, // 每天最多显示3个事件
            moreLinkClick: 'popover' // 点击"更多"显示浮窗
        });
        
        calendar.render();
        console.log('日历渲染成功');
    } catch (error) {
        console.error('日历初始化失败:', error);
        calendarEl.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; height: 400px; background: #f8f9fa; border: 2px dashed #dc3545; border-radius: 8px; flex-direction: column;">
                <i class="fas fa-exclamation-triangle fa-3x text-danger mb-3"></i>
                <p class="text-danger">日历初始化失败</p>
                <small class="text-muted">${error.message}</small>
            </div>
        `;
    }
}

// 消息显示函数
function showMessage(message, type = 'info') {
    // 避免无限递归，直接使用console和toast显示
    console.log(`[${type.toUpperCase()}] ${message}`);
    
    // 尝试使用Bootstrap toast或其他现有的消息系统
    if (typeof window.showToast === 'function') {
        window.showToast(message, type);
    } else if (typeof window.showNotification === 'function') {
        window.showNotification(message, type);
    } else {
        // 创建简单的消息提示
        const toast = document.createElement('div');
        toast.className = `alert alert-${type === 'info' ? 'info' : type === 'success' ? 'success' : type === 'warning' ? 'warning' : 'danger'} position-fixed`;
        toast.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        toast.innerHTML = `
            <div class="d-flex align-items-center">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : type === 'error' ? 'times-circle' : 'info-circle'} me-2"></i>
                ${message}
                <button type="button" class="btn-close ms-auto" onclick="this.parentElement.parentElement.remove()"></button>
            </div>
        `;
        document.body.appendChild(toast);
        
        // 3秒后自动消失
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 3000);
    }
}

// ============= 立即绑定到全局 =============
console.log('随访操作模块: 开始绑定函数到全局对象');

// 立即将所有函数绑定到全局window对象
window.makeOutboundCall = makeOutboundCall;
window.showFullPhone = showFullPhone;
window.copyPhoneNumber = copyPhoneNumber;
window.generatePhoneQR = generatePhoneQR;
window.downloadQRCode = downloadQRCode;
window.switchToRecordsListView = switchToRecordsListView;
window.switchToRecordsCalendarView = switchToRecordsCalendarView;
window.openReferralModal = openReferralModal;
window.toggleAddMenu = toggleAddMenu;
window.switchTaskView = switchTaskView;
window.generateAIScript = generateAIScript;
window.useAIScript = useAIScript;
window.loadPresetScripts = loadPresetScripts;
window.previewPresetScript = previewPresetScript;
window.useSelectedPresetScript = useSelectedPresetScript;
window.saveCustomScript = saveCustomScript;
window.useCustomScript = useCustomScript;
window.saveRelation = saveRelation;
window.exportRecordDetail = exportRecordDetail;
window.editRecordDetail = editRecordDetail;
window.directCall = directCall;
window.copyCurrentScript = copyCurrentScript;
window.clearCurrentScript = clearCurrentScript;
window.showCreateTaskModal = showCreateTaskModal;
window.showReferralHistory = showReferralHistory;
window.refreshReferralHistory = refreshReferralHistory;
window.createFollowupRecord = createFollowupRecord;
window.filterCallRecords = filterCallRecords;
window.refreshCallRecords = refreshCallRecords;
window.initCalendar = initCalendar;
window.saveTask = saveTask;
window.saveFollowupRecord = saveFollowupRecord;
window.initCustomerAssignment = initCustomerAssignment;
window.updateAssignmentDisplay = updateAssignmentDisplay;
window.showEventDetails = showEventDetails;
window.showCreateTaskOnDate = showCreateTaskOnDate;
window.saveTaskOnDate = saveTaskOnDate;
window.getTypeColor = getTypeColor;
window.getTypeName = getTypeName;
window.getStatusColor = getStatusColor;
window.getStatusName = getStatusName;
window.editEventFromModal = editEventFromModal;
window.executeEventFromModal = executeEventFromModal;
window.executeTask = executeTask;
window.editTask = editTask;
window.rescheduleTask = rescheduleTask;
window.viewRecordDetail = viewRecordDetail;
window.exportRecord = exportRecord;
window.retryContact = retryContact;
window.editRecord = editRecord;
window.deleteRecord = deleteRecord;
window.copyRecord = copyRecord;
window.printRecord = printRecord;
window.showReferralModalContent = showReferralModalContent;
window.createReferralModalHTML = createReferralModalHTML;
window.previewReferral = previewReferral;
window.confirmReferral = confirmReferral;

console.log('随访操作模块: 函数绑定完成');

// 验证关键函数
const testFunctions = ['makeOutboundCall', 'showFullPhone', 'switchToRecordsListView', 'openReferralModal', 'toggleAddMenu', 'switchTaskView'];
const working = testFunctions.filter(name => typeof window[name] === 'function');
const missing = testFunctions.filter(name => typeof window[name] !== 'function');

console.log('✅ 可用函数:', working);
if (missing.length > 0) {
    console.log('❌ 缺失函数:', missing);
}

// 添加调试函数
window.debugFollowupOperations = function() {
    console.log('=== 随访操作模块调试信息 ===');
    testFunctions.forEach(funcName => {
        const status = typeof window[funcName] === 'function' ? '✅' : '❌';
        console.log(`${status} ${funcName}`);
    });
    console.log('========================');
};

// 初始化客户归属信息
function initCustomerAssignment() {
    console.log('initCustomerAssignment 被调用');
    
    // 模拟客户归属数据
    const assignmentData = {
        assignedStaff: {
            name: '李医生',
            role: '健康管理师',
            avatar: 'LY',
            assignedTime: '2024-01-10 09:00'
        },
        wechatStatus: 'added' // added, not_added, pending
    };
    
    // 更新归属信息显示
    updateAssignmentDisplay(assignmentData);
}

// 更新归属信息显示
function updateAssignmentDisplay(data) {
    const assignedStaffEl = document.getElementById('assigned-staff-info');
    const wechatStatusEl = document.getElementById('wechat-status-info');
    
    if (!data) {
        console.log('updateAssignmentDisplay: 没有数据传入');
        return;
    }
    
    if (assignedStaffEl && data.assignedStaff) {
        assignedStaffEl.innerHTML = `
            <div class="assigned-staff">
                <div class="staff-avatar">${data.assignedStaff.avatar}</div>
                <div class="staff-info">
                    <div class="staff-name">${data.assignedStaff.name}</div>
                    <div class="staff-role">${data.assignedStaff.role}</div>
                    <div class="assignment-time">指派时间：${data.assignedStaff.assignedTime}</div>
                </div>
            </div>
        `;
    }
    
    if (wechatStatusEl && data.wechatStatus) {
        const statusConfig = {
            'added': { text: '已添加微信', class: 'added', icon: 'fas fa-check-circle' },
            'not_added': { text: '未添加微信', class: 'not_added', icon: 'fas fa-times-circle' },
            'pending': { text: '微信待验证', class: 'pending', icon: 'fas fa-clock' }
        };
        
        const config = statusConfig[data.wechatStatus] || statusConfig['not_added'];
        wechatStatusEl.innerHTML = `
            <div class="status-item">
                <span class="wechat-status-indicator ${config.class}"></span>
                <span class="status-text">${config.text}</span>
            </div>
        `;
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('随访操作模块: DOM 加载完成，开始初始化');
    
    // 验证关键函数是否已绑定
    console.log('验证关键函数绑定状态:');
    console.log('createFollowupRecord:', typeof window.createFollowupRecord);
    console.log('showCreateTaskModal:', typeof window.showCreateTaskModal);
    console.log('changeAssignment:', typeof window.changeAssignment);
    console.log('updateWechatStatus:', typeof window.updateWechatStatus);
    console.log('currentCustomerId:', window.currentCustomerId);
    
    // 初始化客户归属信息
    setTimeout(() => {
        initCustomerAssignment();
        // 自动生成二维码
        generatePhoneQR();
    }, 500);
    
    // 点击外部关闭下拉菜单
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.custom-dropdown')) {
            const dropdowns = document.querySelectorAll('.custom-dropdown-menu');
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('show');
            });
        }
    });
    
    console.log('随访操作模块: 初始化完成');
});

// 调整客户归属
function changeAssignment() {
    console.log('changeAssignment 被调用');
    
    // 创建归属调整模态框
    const modalHtml = `
        <div class="modal fade" id="changeAssignmentModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-user-cog me-2"></i>
                            调整客户归属
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label">当前归属</label>
                            <div class="current-assignment p-2 bg-light rounded">
                                <div class="d-flex align-items-center">
                                    <div class="staff-avatar me-2">LY</div>
                                    <div>
                                        <div class="fw-bold">李医生</div>
                                        <small class="text-muted">健康管理师</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="mb-3">
                            <label class="form-label">选择新的负责人</label>
                            <select class="form-select" id="newAssignee">
                                <option value="">请选择负责人</option>
                                <option value="张医生">张医生 - 健康管理师</option>
                                <option value="王医生">王医生 - 主治医师</option>
                                <option value="赵护士">赵护士 - 护理师</option>
                                <option value="陈医生">陈医生 - 健康管理师</option>
                            </select>
                        </div>
                        
                        <div class="mb-3">
                            <label class="form-label">调整原因</label>
                            <textarea class="form-control" id="assignmentReason" rows="3" placeholder="请输入调整原因..."></textarea>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                        <button type="button" class="btn btn-primary" onclick="confirmAssignmentChange()">确认调整</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 移除旧模态框
    const oldModal = document.getElementById('changeAssignmentModal');
    if (oldModal) {
        oldModal.remove();
    }
    
    // 添加新模态框
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('changeAssignmentModal'));
    modal.show();
}

// 确认归属调整
function confirmAssignmentChange() {
    const newAssignee = document.getElementById('newAssignee').value;
    const reason = document.getElementById('assignmentReason').value;
    
    if (!newAssignee) {
        showMessage('请选择新的负责人', 'warning');
        return;
    }
    
    if (!reason.trim()) {
        showMessage('请输入调整原因', 'warning');
        return;
    }
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('changeAssignmentModal'));
    modal.hide();
    
    // 模拟调整过程
    showMessage('正在调整客户归属...', 'info');
    
    setTimeout(() => {
        showMessage(`客户归属已调整给 ${newAssignee}`, 'success');
        
        // 更新显示
        const assignmentData = {
            assignedStaff: {
                name: newAssignee,
                role: '健康管理师',
                avatar: newAssignee.charAt(0),
                assignedTime: new Date().toLocaleString()
            },
            wechatStatus: 'not_added'
        };
        
        updateAssignmentDisplay(assignmentData);
    }, 1500);
}

// 更新微信状态
function updateWechatStatus() {
    console.log('updateWechatStatus 被调用');
    
    showMessage('正在更新微信状态...', 'info');
    
    // 模拟更新过程
    setTimeout(() => {
        const currentStatus = Math.random() > 0.5 ? 'added' : 'not_added';
        const statusText = currentStatus === 'added' ? '已添加' : '未添加';
        
        showMessage(`微信状态已更新为: ${statusText}`, 'success');
        
        // 更新显示
        const statusElement = document.querySelector('.wechat-status .status-text');
        const statusBadge = document.querySelector('.wechat-status .badge');
        
        if (statusElement && statusBadge) {
            statusElement.textContent = statusText;
            statusBadge.className = `badge bg-${currentStatus === 'added' ? 'success' : 'warning'}`;
            statusBadge.textContent = statusText;
        }
    }, 1000);
}

// 选择转诊科室
function selectDepartmentForReferral(element, deptName) {
    // 移除所有选中状态
    document.querySelectorAll('.dept-card').forEach(card => {
        card.classList.remove('border-primary', 'selected');
    });
    
    // 添加选中状态
    element.classList.add('border-primary', 'selected');
    
    console.log('选择科室:', deptName);
}

// 预览转诊单
function previewReferral() {
    showMessage('正在生成转诊单预览...', 'info');
    setTimeout(() => {
        showMessage('转诊单预览功能开发中', 'warning');
    }, 1000);
}

// 提交转诊
function submitReferral() {
    const priority = document.getElementById('referral-priority')?.value;
    const date = document.getElementById('referral-date')?.value;
    const description = document.getElementById('referral-description')?.value;
    const selectedDept = document.querySelector('.dept-card.selected')?.dataset.department;
    
    if (!selectedDept) {
        showMessage('请选择转诊科室', 'warning');
        return;
    }
    
    if (!date) {
        showMessage('请选择期望就诊时间', 'warning');
        return;
    }
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('referralModal'));
    modal.hide();
    
    // 显示提交进度
    showMessage('正在提交转诊申请...', 'info');
    
    setTimeout(() => {
        showMessage(`转诊申请已提交至${selectedDept}，请等待医院确认`, 'success');
        
        // 可以在这里添加刷新转诊历史的逻辑
        if (typeof refreshReferralHistory === 'function') {
            refreshReferralHistory();
        }
    }, 2000);
}

// 绑定新增的函数到 window 对象
window.changeAssignment = changeAssignment;
window.updateWechatStatus = updateWechatStatus;
window.confirmAssignmentChange = confirmAssignmentChange;
window.selectCalendarDay = selectCalendarDay;
window.showDayTasksModal = showDayTasksModal;
window.showFollowupMethodSelection = showFollowupMethodSelection;
window.executeTaskWithMethod = executeTaskWithMethod;
window.selectDepartmentForReferral = selectDepartmentForReferral;
window.previewReferral = previewReferral;
window.submitReferral = submitReferral;

console.log('随访操作模块: 脚本加载完成');
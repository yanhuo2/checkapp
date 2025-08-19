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
    showMessage('转诊管理功能开发中...', 'info');
}

// 切换添加菜单
function toggleAddMenu() {
    console.log('toggleAddMenu 被调用');
    const dropdown = document.querySelector('.custom-dropdown-menu');
    if (dropdown) {
        dropdown.classList.toggle('show');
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
            height: 500,
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,listWeek'
            },
            events: [
                {
                    title: '随访任务 1',
                    start: '2024-01-20',
                    backgroundColor: '#007bff',
                    borderColor: '#007bff'
                },
                {
                    title: '随访任务 2', 
                    start: '2024-01-25',
                    backgroundColor: '#28a745',
                    borderColor: '#28a745'
                },
                {
                    title: '复查提醒',
                    start: '2024-01-28',
                    backgroundColor: '#ffc107',
                    borderColor: '#ffc107'
                }
            ],
            eventClick: function(info) {
                showMessage(`点击了事件: ${info.event.title}`, 'info');
            },
            dateClick: function(info) {
                showMessage(`点击了日期: ${info.dateStr}`, 'info');
            }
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
    
    // 初始化客户归属信息
    setTimeout(() => {
        initCustomerAssignment();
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

console.log('随访操作模块: 脚本加载完成');
/**
 * 话术审核功能
 * 用于在customer-health界面对话术进行审核
 */

/**
 * 清理模态框相关元素（backdrop和body样式）
 */
function cleanupModalElements() {
    // 移除所有backdrop
    const backdrops = document.querySelectorAll('.modal-backdrop');
    backdrops.forEach(backdrop => backdrop.remove());

    // 移除body上的modal-open类和样式
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
}

/**
 * 创建话术审核记录
 * @param {object} auditData - 审核数据
 * @returns {Promise} 审核记录创建结果
 */
async function createScriptAudit(auditData) {
    try {
        console.log('📤 发送审核数据到后端:', JSON.stringify(auditData, null, 2));
        console.log('📤 followupTaskId:', auditData.followupTaskId, '类型:', typeof auditData.followupTaskId);

        const response = await fetch('/api/script-audit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(auditData),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('创建审核记录失败:', error);
        throw error;
    }
}

/**
 * 获取话术的审核记录
 * @param {number} scriptId - 话术ID
 * @returns {Promise} 审核记录列表
 */
async function getScriptAudits(scriptId) {
    try {
        const response = await fetch(`/api/script-audit/by-script/${scriptId}`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('获取审核记录失败:', error);
        throw error;
    }
}

/**
 * 获取话术的最新审核记录
 * @param {number} scriptId - 话术ID
 * @returns {Promise} 最新审核记录
 */
async function getLatestScriptAudit(scriptId) {
    try {
        const response = await fetch(`/api/script-audit/latest/by-script/${scriptId}`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('获取最新审核记录失败:', error);
        throw error;
    }
}

/**
 * 显示话术审核模态框
 * @param {object} scriptData - 话术数据
 */
function showScriptAuditModal(scriptData) {
    const { scriptId, scriptContent, taskId } = scriptData;

    // 创建模态框HTML
    const modalHtml = `
        <div class="modal fade" id="scriptAuditModal" tabindex="-1">
            <div class="modal-dialog" style="max-width: 600px;">
                <div class="modal-content">
                    <div class="modal-header bg-primary text-white">
                        <h5 class="modal-title">
                            <i class="fas fa-clipboard-check me-2"></i>话术审核
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body" style="padding: 1.5rem;">
                        
                        <!-- 最近审批人信息（只在未重新生成话术时显示） -->
                        <div id="latestAuditInfo" class="mb-4" style="display: none;">
                            <div class="d-flex align-items-center">
                                <i class="fas fa-spinner fa-spin text-muted me-2"></i>
                                <span class="text-muted">加载最近审批信息...</span>
                            </div>
                        </div>
                        
                        <!-- 审核结果 - 卡片式设计 -->
                        <div class="mb-4">
                            <label class="form-label fw-bold mb-3" style="font-size: 1.1rem;">
                                <i class="fas fa-check-double me-2 text-primary"></i>审核结果
                            </label>
                            <div class="row g-3">
                                <div class="col-6">
                                    <input type="radio" class="btn-check" name="auditResult" id="auditApproved" value="true" checked autocomplete="off">
                                    <label class="btn btn-outline-success w-100 py-3 d-flex align-items-center justify-content-center" for="auditApproved" style="border-width: 2px;">
                                        <i class="fas fa-check-circle me-2" style="font-size: 1.5rem;"></i>
                                        <span class="fw-bold" style="font-size: 1.1rem;">通过</span>
                                    </label>
                                </div>
                                <div class="col-6">
                                    <input type="radio" class="btn-check" name="auditResult" id="auditRejected" value="false" autocomplete="off">
                                    <label class="btn btn-outline-danger w-100 py-3 d-flex align-items-center justify-content-center" for="auditRejected" style="border-width: 2px;">
                                        <i class="fas fa-times-circle me-2" style="font-size: 1.5rem;"></i>
                                        <span class="fw-bold" style="font-size: 1.1rem;">不通过</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                        
                        <!-- 审核意见 -->
                        <div class="mb-4">
                            <label class="form-label fw-bold mb-2" style="font-size: 1.1rem;">
                                <i class="fas fa-comment-dots me-2 text-primary"></i>审核意见
                            </label>
                            <textarea class="form-control" id="auditComments" rows="3" placeholder="请输入审核意见（可选）" style="resize: none; font-size: 0.95rem;"></textarea>
                        </div>
                        
                        <!-- 审核历史按钮 -->
                        <div class="text-center">
                            <button type="button" class="btn btn-outline-secondary btn-sm" onclick="loadAuditTimeline(${scriptId})" style="min-width: 150px;">
                                <i class="fas fa-history me-2"></i>查看审核历史
                            </button>
                        </div>
                        
                        <!-- 审核历史时间线 -->
                        <div id="auditTimelineSection" style="display: none;">
                            <hr class="my-4">
                            <h6 class="fw-bold mb-3">
                                <i class="fas fa-stream me-2 text-primary"></i>审核历史时间线
                            </h6>
                            <div id="auditTimeline" style="max-height: 400px; overflow-y: auto; padding: 0 10px;">
                                <!-- 时间线将在这里动态加载 -->
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer" style="padding: 1rem 1.5rem;">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" style="min-width: 100px;">
                            <i class="fas fa-times me-1"></i>取消
                        </button>
                        <button type="button" class="btn btn-primary" onclick="submitAudit(${scriptId}, ${taskId})" style="min-width: 120px;">
                            <i class="fas fa-paper-plane me-1"></i>提交审核
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // 移除已存在的模态框
    const existingModal = document.getElementById('scriptAuditModal');
    if (existingModal) {
        existingModal.remove();
    }

    // 添加模态框到页面
    document.body.insertAdjacentHTML('beforeend', modalHtml);

    // 初始化模态框
    const modalElement = document.getElementById('scriptAuditModal');
    const modal = new bootstrap.Modal(modalElement);

    // 添加模态框关闭完成事件监听，确保 backdrop 被正确清理
    modalElement.addEventListener('hidden.bs.modal', function cleanupModal() {
        cleanupModalElements();
        // 移除模态框元素
        modalElement.remove();
    }, { once: true });

    modal.show();

    // 加载最近审批人信息
    loadLatestAuditInfo(scriptId);

    // 不再需要绑定事件，使用简单的单选按钮
}

/**
 * 加载最近审批人信息
 * @param {number} scriptId - 话术ID
 */
async function loadLatestAuditInfo(scriptId) {
    const infoDiv = document.getElementById('latestAuditInfo');
    if (!infoDiv) return;

    try {
        // 首先获取审批状态，判断是否需要重新审批
        const statusResponse = await fetch(`/api/script-audit/status/${scriptId}`);
        const statusResult = await statusResponse.json();

        // 如果需要重新审批，不显示最近审批信息
        if (statusResult.success && statusResult.data.status === 'need_reaudit') {
            infoDiv.style.display = 'none';
            return;
        }

        // 否则显示最近审批信息
        infoDiv.style.display = 'block';
        const result = await getLatestScriptAudit(scriptId);

        if (result.success && result.data) {
            const audit = result.data;
            const statusClass = audit.isApproved ? 'success' : 'danger';
            const statusIcon = audit.isApproved ? 'fa-check-circle' : 'fa-times-circle';
            const statusText = audit.isApproved ? '通过' : '不通过';
            const statusBg = audit.isApproved ? 'bg-success' : 'bg-danger';

            infoDiv.innerHTML = `
                <div class="alert alert-${statusClass} alert-dismissible fade show mb-0 d-flex align-items-center" role="alert" style="border-left: 4px solid var(--bs-${statusClass});">
                    <div class="flex-grow-1">
                        <div class="d-flex align-items-center mb-2">
                            <span class="badge ${statusBg} me-2" style="font-size: 0.9rem; padding: 0.4rem 0.8rem;">
                                <i class="fas ${statusIcon} me-1"></i>${statusText}
                            </span>
                            <span class="fw-bold" style="font-size: 1rem;">最近审批</span>
                        </div>
                        <div class="d-flex flex-wrap gap-3 small">
                            <div>
                                <i class="fas fa-user me-1"></i>
                                <strong>审批人：</strong>${audit.auditorName}
                            </div>
                            <div>
                                <i class="fas fa-clock me-1"></i>
                                <strong>时间：</strong>${new Date(audit.auditTime).toLocaleString('zh-CN')}
                            </div>
                        </div>
                        ${audit.auditComments ? `
                            <div class="mt-2 small">
                                <i class="fas fa-comment me-1"></i>
                                <strong>审核意见：</strong>${audit.auditComments}
                            </div>
                        ` : ''}
                    </div>
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            `;
        } else {
            // 没有审批记录
            infoDiv.innerHTML = `
                <div class="alert alert-info mb-0 d-flex align-items-center" role="alert">
                    <i class="fas fa-info-circle me-2"></i>
                    <span>暂无审批记录</span>
                </div>
            `;
        }
    } catch (error) {
        console.error('加载最近审批信息失败:', error);
        infoDiv.innerHTML = `
            <div class="alert alert-warning mb-0 d-flex align-items-center" role="alert">
                <i class="fas fa-exclamation-triangle me-2"></i>
                <span>无法加载审批信息</span>
            </div>
        `;
    }
}

/**
 * 提交审核
 * @param {number} scriptId - 话术ID
 * @param {number} taskId - 随访任务ID
 */
async function submitAudit(scriptId, taskId) {
    try {
        // 获取当前用户信息（需要从全局变量或session中获取）
        const auditorId = window.user?.id || 1; // 默认使用1，实际应该从用户session获取
        const auditorName = window.user?.name || '系统管理员';

        // 获取表单数据
        const isApproved = document.querySelector('input[name="auditResult"]:checked').value === 'true';
        const auditComments = document.getElementById('auditComments').value;

        // 构建审核数据
        const auditData = {
            scriptId: scriptId,
            auditorId: auditorId,
            auditorName: auditorName,
            isApproved: isApproved,
            auditComments: auditComments
        };

        // 只在taskId有效时才包含followupTaskId字段
        if (taskId) {
            auditData.followupTaskId = taskId;
        }

        // 显示加载状态
        const submitBtn = document.querySelector('#scriptAuditModal .btn-primary');
        const originalBtnText = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>提交中...';
            submitBtn.disabled = true;
        }

        // 提交审核
        const result = await createScriptAudit(auditData);

        if (result.success) {
            // 显示成功提示
            if (typeof showToast === 'function') {
                showToast('审核提交成功', 'success');
            } else {
                alert('审核提交成功');
            }

            // 关闭模态框（清理工作由showScriptAuditModal中的监听器处理）
            const modalElement = document.getElementById('scriptAuditModal');
            if (modalElement) {
                const modal = bootstrap.Modal.getInstance(modalElement);
                if (modal) {
                    modal.hide(); // 触发hidden.bs.modal事件，自动清理
                } else {
                    // 如果实例不存在，手动清理
                    modalElement.remove();
                    cleanupModalElements();
                }
            }

            // 触发审核完成事件，通知其他组件刷新
            document.dispatchEvent(new CustomEvent('scriptAudited', {
                detail: { scriptId, taskId, auditData: result.data }
            }));
        } else {
            throw new Error(result.message || '审核提交失败');
        }

        // 恢复按钮状态
        if (submitBtn) {
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
        }

    } catch (error) {
        console.error('提交审核失败:', error);
        if (typeof showToast === 'function') {
            showToast('审核提交失败: ' + error.message, 'error');
        } else {
            alert('审核提交失败: ' + error.message);
        }

        // 恢复按钮状态（重新查找以确保能找到）
        const btn = document.querySelector('#scriptAuditModal .btn-primary');
        if (btn) {
            btn.innerHTML = '<i class="fas fa-check me-1"></i>提交审核';
            btn.disabled = false;
        }
    }
}

/**
 * 加载审核历史时间线
 * @param {number} scriptId - 话术ID
 */
async function loadAuditTimeline(scriptId) {
    try {
        const timelineSection = document.getElementById('auditTimelineSection');
        const timeline = document.getElementById('auditTimeline');

        // 显示加载状态
        timeline.innerHTML = '<div class="text-center py-3"><i class="fas fa-spinner fa-spin"></i> 加载中...</div>';
        timelineSection.style.display = 'block';

        // 获取审核历史时间线
        const response = await fetch(`/api/script-audit/timeline/${scriptId}`);
        const result = await response.json();

        if (result.success && result.data && result.data.length > 0) {
            // 调试：输出原始数据
            console.log('📊 后端返回的原始时间线数据:', result.data);

            // 按scriptId分组（而不是按遍历顺序）
            const scriptGroups = new Map();

            // 先遍历一遍，建立scriptId到话术和审核记录的映射
            result.data.forEach((item, idx) => {
                console.log(`处理第${idx}条数据:`, {
                    type: item.type,
                    scriptId: item.data.scriptId,
                    scriptId类型: typeof item.data.scriptId,
                    time: item.time
                });

                if (item.type === 'generate') {
                    // 统一转为字符串作为Map的key
                    const itemScriptId = String(item.data.scriptId);
                    console.log(`  -> 话术生成记录，scriptId=${itemScriptId} (类型: ${typeof item.data.scriptId})`);
                    if (!scriptGroups.has(itemScriptId)) {
                        scriptGroups.set(itemScriptId, {
                            generate: item,
                            audits: []
                        });
                        console.log(`  -> 创建新组`);
                    } else {
                        // 如果组已存在，更新generate
                        scriptGroups.get(itemScriptId).generate = item;
                        console.log(`  -> 更新已存在的组，当前审核数=${scriptGroups.get(itemScriptId).audits.length}`);
                    }
                } else if (item.type === 'audit') {
                    // 统一转为字符串作为Map的key
                    const itemScriptId = String(item.data.scriptId);
                    console.log(`  -> 审核记录，scriptId=${itemScriptId} (类型: ${typeof item.data.scriptId})`);
                    if (!scriptGroups.has(itemScriptId)) {
                        scriptGroups.set(itemScriptId, {
                            generate: null,
                            audits: []
                        });
                        console.log(`  -> 创建新组（无生成记录）`);
                    }
                    scriptGroups.get(itemScriptId).audits.push(item);
                    console.log(`  -> 添加到组，当前审核数=${scriptGroups.get(itemScriptId).audits.length}`);
                }
            });

            console.log('📦 分组后的 Map:', scriptGroups);

            // 将Map转为数组，按话术生成时间排序（最老的在前）
            const groups = Array.from(scriptGroups.values())
                .filter(g => g.generate);


            // 调试日志
            console.log('📊 审核时间线分组结果:', groups);
            groups.forEach((group, index) => {
                console.log(`第${index + 1}次话术 [ID=${group.generate.data.scriptId}]:`, {
                    生成时间: group.generate.time,
                    审核记录数: group.audits.length,
                    审核记录: group.audits.map(a => ({
                        scriptId: a.data.scriptId,
                        时间: a.time,
                        结果: a.data.isApproved ? '通过' : '不通过',
                        审核人: a.data.auditor
                    }))
                });
            });

            // 构建时间线HTML（卡片式设计）
            let tableHtml = `
                <style>
                    .timeline-container { position: relative; }
                    .timeline-item { margin-bottom: 1.5rem; }
                    .timeline-card { 
                        background: #fff;
                        border-radius: 12px;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.08);
                        overflow: hidden;
                        transition: all 0.3s ease;
                    }
                    .timeline-card:hover { 
                        box-shadow: 0 4px 16px rgba(0,0,0,0.12);
                        transform: translateY(-2px);
                    }
                    .timeline-header {
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        padding: 1rem 1.25rem;
                    }
                    .timeline-body { padding: 1.25rem; }
                    .audit-item {
                        padding: 0.875rem;
                        border-left: 3px solid #e9ecef;
                        margin-bottom: 0.75rem;
                        background: #f8f9fa;
                        border-radius: 0 8px 8px 0;
                        transition: all 0.2s ease;
                    }
                    .audit-item:hover {
                        border-left-color: #667eea;
                        background: #fff;
                        box-shadow: 0 2px 6px rgba(102,126,234,0.1);
                    }
                    .audit-item.approved { border-left-color: #28a745; }
                    .audit-item.rejected { border-left-color: #dc3545; }
                    .badge-round {
                        border-radius: 20px;
                        padding: 0.4rem 0.8rem;
                        font-weight: 600;
                        font-size: 0.8rem;
                    }
                    .timeline-empty {
                        text-align: center;
                        padding: 2rem;
                        color: #adb5bd;
                        font-style: italic;
                    }
                </style>
                <div class="timeline-container">
            `;

            groups.forEach((group, index) => {
                const generateTime = new Date(group.generate.time).toLocaleString('zh-CN', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                });

                // 倒序序号：最新的是第1次
                const displayIndex = groups.length - index;

                // 话术生成卡片
                tableHtml += `
                    <div class="timeline-item">
                        <div class="timeline-card">
                            <div class="timeline-header">
                                <div class="d-flex align-items-center justify-content-between">
                                    <div class="d-flex align-items-center">
                                        <span class="badge badge-round bg-white text-primary me-2" style="font-size: 0.85rem;">
                                            <i class="fas fa-robot me-1"></i>第 ${displayIndex} 次生成
                                        </span>
                                        <span style="font-size: 0.9rem; opacity: 0.95;">
                                            <i class="far fa-clock me-1"></i>${generateTime}
                                        </span>
                                    </div>
                                    <span class="badge badge-round bg-white bg-opacity-25" style="font-size: 0.8rem;">
                                        <i class="fas fa-user me-1"></i>${group.generate.data.operator}
                                    </span>
                                </div>
                            </div>
                            <div class="timeline-body">
                `;

                if (group.audits.length > 0) {
                    tableHtml += `<div style="margin-top: -0.5rem;">`;

                    // 所有审核记录
                    group.audits.forEach((audit, auditIndex) => {
                        const auditTime = new Date(audit.time).toLocaleString('zh-CN', {
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit'
                        });
                        const isApproved = audit.data.isApproved;
                        const statusClass = isApproved ? 'approved' : 'rejected';
                        const statusBadge = isApproved
                            ? '<span class="badge badge-round bg-success"><i class="fas fa-check-circle me-1"></i>通过</span>'
                            : '<span class="badge badge-round bg-danger"><i class="fas fa-times-circle me-1"></i>不通过</span>';

                        tableHtml += `
                            <div class="audit-item ${statusClass}">
                                <div class="d-flex justify-content-between align-items-start mb-2">
                                    ${statusBadge}
                                    <small class="text-muted">
                                        <i class="far fa-clock me-1"></i>${auditTime}
                                    </small>
                                </div>
                                <div class="d-flex align-items-center mb-1" style="color: #495057; font-size: 0.9rem;">
                                    <i class="fas fa-user-check me-2" style="color: #6c757d;"></i>
                                    <strong>审核人：</strong>
                                    <span class="ms-1">${audit.data.auditor}</span>
                                </div>
                                ${audit.data.comments ? `
                                    <div class="mt-2 p-2" style="background: white; border-radius: 6px; border-left: 3px solid ${isApproved ? '#28a745' : '#dc3545'}; font-size: 0.875rem;">
                                        <div class="d-flex align-items-start">
                                            <i class="fas fa-comment-dots me-2 mt-1" style="color: ${isApproved ? '#28a745' : '#dc3545'};"></i>
                                            <div>
                                                <strong class="d-block mb-1" style="color: #495057;">审核意见：</strong>
                                                <div style="color: #6c757d;">${audit.data.comments}</div>
                                            </div>
                                        </div>
                                    </div>
                                ` : ''}
                            </div>
                        `;
                    });

                    tableHtml += `</div>`;

                } else {
                    // 没有审核记录
                    tableHtml += `
                        <div class="timeline-empty">
                            <i class="fas fa-inbox fa-2x mb-2" style="opacity: 0.5;"></i>
                            <div>暂无审核记录</div>
                        </div>
                    `;
                }

                tableHtml += `
                            </div>
                        </div>
                    </div>
                `;
            });

            tableHtml += `</div>`;

            timeline.innerHTML = tableHtml;
        } else {
            timeline.innerHTML = '<div class="text-center text-muted py-3">暂无审核历史</div>';
        }
    } catch (error) {
        console.error('加载审核历史时间线失败:', error);
        document.getElementById('auditTimeline').innerHTML =
            '<div class="text-center text-danger py-3"><i class="fas fa-exclamation-circle me-1"></i>加载失败</div>';
    }
}

// 导出函数供外部使用
if (typeof window !== 'undefined') {
    window.scriptAudit = {
        showAuditModal: showScriptAuditModal,
        createAudit: createScriptAudit,
        getAudits: getScriptAudits,
        getLatestAudit: getLatestScriptAudit
    };
}

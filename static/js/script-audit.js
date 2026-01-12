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
                        
                        <!-- 最近审批人信息 -->
                        <div id="latestAuditInfo" class="mb-4">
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
                            <button type="button" class="btn btn-outline-secondary btn-sm" onclick="loadAuditHistory(${scriptId})" style="min-width: 150px;">
                                <i class="fas fa-history me-2"></i>查看审核历史
                            </button>
                        </div>
                        
                        <!-- 审核历史列表 -->
                        <div id="auditHistorySection" style="display: none;">
                            <hr class="my-4">
                            <h6 class="fw-bold mb-3">
                                <i class="fas fa-list me-2 text-primary"></i>审核历史
                            </h6>
                            <div id="auditHistoryList" class="list-group" style="max-height: 300px; overflow-y: auto;">
                                <!-- 审核历史记录将在这里动态加载 -->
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
 * 加载审核历史
 * @param {number} scriptId - 话术ID
 */
async function loadAuditHistory(scriptId) {
    try {
        const historySection = document.getElementById('auditHistorySection');
        const historyList = document.getElementById('auditHistoryList');

        // 显示加载状态
        historyList.innerHTML = '<div class="text-center py-3"><i class="fas fa-spinner fa-spin"></i> 加载中...</div>';
        historySection.style.display = 'block';

        // 获取审核历史
        const result = await getScriptAudits(scriptId);

        if (result.success && result.data && result.data.length > 0) {
            // 显示审核记录
            const historyHtml = result.data.map(audit => `
                <div class="list-group-item">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h6 class="mb-1">
                                <i class="fas fa-user me-1"></i>${audit.auditorName}
                                ${audit.isApproved ? '<span class="badge bg-success ms-2"><i class="fas fa-check me-1"></i>通过</span>' : '<span class="badge bg-danger ms-2"><i class="fas fa-times me-1"></i>不通过</span>'}
                            </h6>
                            <p class="mb-1 text-muted small">
                                <i class="fas fa-clock me-1"></i>
                                ${new Date(audit.auditTime).toLocaleString('zh-CN')}
                            </p>
                            ${audit.auditComments ? `<p class="mb-0 mt-2"><strong>审核意见：</strong>${audit.auditComments}</p>` : ''}
                        </div>
                    </div>
                </div>
            `).join('');

            historyList.innerHTML = historyHtml;
        } else {
            historyList.innerHTML = '<div class="text-center text-muted py-3">暂无审核历史</div>';
        }
    } catch (error) {
        console.error('加载审核历史失败:', error);
        document.getElementById('auditHistoryList').innerHTML =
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

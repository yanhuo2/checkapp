let __SYSTEM_CONFIG_AUDIT_STATUS = false;

async function loadSystemConfigAuditStatus() {
    try {
        const response = await fetch('/system-config/key/followup.audit');
        console.log(response, 'responseSystemCOnfig')
        const result = await response.json();
        __SYSTEM_CONFIG_AUDIT_STATUS = result.configValue == 'true';
        window.scriptApprovalStatus.__SYSTEM_CONFIG_AUDIT_STATUS = __SYSTEM_CONFIG_AUDIT_STATUS;

    } catch (error) {
        hideSystemConfigAuditStatus();
    }
}

/**
 * 话术审批状态管理
 * 用于显示和更新话术的审批状态徽章
 */

/**
 * 加载并显示最新话术的审批状态
 * @param {number} customerId - 客户ID
 */
async function loadScriptApprovalStatus(customerId) {
    await loadSystemConfigAuditStatus();
    if (!__SYSTEM_CONFIG_AUDIT_STATUS) {
        hideApprovalStatusBadge();
        return;
    }
    try {
        // 获取客户最新的话术记录
        const response = await fetch(`/ai-script/customer/${customerId}/scripts`);
        const result = await response.json();

        if (!result.success || !result.data || !result.data.id) {
            // 没有话术记录，隐藏徽章
            hideApprovalStatusBadge();
            return;
        }

        const scriptId = result.data.id;

        // 获取审批状态
        const statusResponse = await fetch(`/api/script-audit/status/${scriptId}`);
        const statusResult = await statusResponse.json();
        console.log(statusResult, 'statusResult')
        if (statusResult.success && statusResult.data) {
            displayApprovalStatusBadge(statusResult.data);
        } else {
            hideApprovalStatusBadge();
        }
    } catch (error) {
        console.error('加载审批状态失败:', error);
        hideApprovalStatusBadge();
    }
}

/**
 * 显示审批状态徽章
 * @param {object} statusData - 审批状态数据
 */
function displayApprovalStatusBadge(statusData) {
    if (!__SYSTEM_CONFIG_AUDIT_STATUS) {
        hideApprovalStatusBadge();
        return;
    }
    console.log('🎯 [displayApprovalStatusBadge] 开始显示审批状态徽章');
    console.log('🎯 [displayApprovalStatusBadge] 状态数据:', statusData);

    const badge = document.getElementById('script-approval-status-badge');
    console.log('🎯 [displayApprovalStatusBadge] 徽章元素:', badge);

    if (!badge) {
        console.error('❌ [displayApprovalStatusBadge] 找不到徽章元素 #script-approval-status-badge');
        console.log('🔍 [displayApprovalStatusBadge] 当前页面所有ID元素:', Array.from(document.querySelectorAll('[id]')).map(el => el.id));
        return;
    }

    const { status, statusText } = statusData;
    let badgeClass = '';
    let icon = '';

    switch (status) {
        case 'pending':
            badgeClass = 'badge bg-warning text-dark';
            icon = '<i class="fas fa-clock me-1"></i>';
            break;
        case 'approved':
            badgeClass = 'badge bg-success';
            icon = '<i class="fas fa-check-circle me-1"></i>';
            break;
        case 'rejected':
            badgeClass = 'badge bg-danger';
            icon = '<i class="fas fa-times-circle me-1"></i>';
            break;
        case 'need_reaudit':
            badgeClass = 'badge bg-warning text-dark';
            icon = '<i class="fas fa-exclamation-triangle me-1"></i>';
            break;
        default:
            hideApprovalStatusBadge();
            return;
    }

    badge.className = badgeClass;
    badge.innerHTML = `${icon}${statusText}`;
    badge.style.display = 'inline-block';
}

/**
 * 隐藏审批状态徽章
 */
function hideApprovalStatusBadge() {
    const badge = document.getElementById('script-approval-status-badge');
    if (badge) {
        badge.style.display = 'none';
    }
}

/**
 * 加载并显示AI话术模态框中的审批状态
 * @param {number} scriptId - 话术ID
 */
async function loadModalApprovalStatus(scriptId) {
    if (!__SYSTEM_CONFIG_AUDIT_STATUS) {
        hideModalApprovalStatus();
        return;
    }
    try {
        const response = await fetch(`/api/script-audit/status/${scriptId}`);
        const result = await response.json();

        if (result.success && result.data) {
            displayModalApprovalStatus(result.data);
        } else {
            hideModalApprovalStatus();
        }
    } catch (error) {
        console.error('加载模态框审批状态失败:', error);
        hideModalApprovalStatus();
    }
}

/**
 * 在AI话术模态框中显示审批状态
 * @param {object} statusData - 审批状态数据
 */
function displayModalApprovalStatus(statusData) {
    const statusDisplay = document.getElementById('script-approval-status-display');
    const statusAlert = document.getElementById('approval-status-alert');
    const statusText = document.getElementById('approval-status-text');
    const auditBtnContainer = document.getElementById('script-audit-btn-container');

    if (!statusDisplay || !statusAlert || !statusText) {
        console.warn('找不到审批状态显示元素');
        return;
    }

    console.log('显示模态框审批状态:', statusData);

    const { status, statusText: text, latestAudit } = statusData;

    // 根据状态设置不同的样式
    let alertClass = 'alert-info';
    let icon = 'fa-info-circle';
    let message = text;
    let showAuditBtn = true;  // 默认显示审核按钮

    switch (status) {
        case 'pending':
            alertClass = 'alert-warning';
            icon = 'fa-clock';
            message = `审批状态：${text}`;
            break;
        case 'approved':
            alertClass = 'alert-success';
            icon = 'fa-check-circle';
            message = `审批状态：${text}`;
            if (latestAudit) {
                const auditTime = new Date(latestAudit.auditTime).toLocaleString('zh-CN');
                message += ` - 审批人：${latestAudit.auditorName} (${auditTime})`;
            }
            break;
        case 'rejected':
            alertClass = 'alert-danger';
            icon = 'fa-times-circle';
            message = `审批状态：${text}`;
            if (latestAudit) {
                const auditTime = new Date(latestAudit.auditTime).toLocaleString('zh-CN');
                message += ` - 审批人：${latestAudit.auditorName} (${auditTime})`;
            }
            break;
        case 'need_reaudit':
            alertClass = 'alert-warning';
            icon = 'fa-exclamation-triangle';
            message = `审批状态：${text}（话术已修改）`;
            break;
    }

    statusAlert.className = `alert ${alertClass} mb-0 d-flex align-items-center`;
    const iconElement = statusAlert.querySelector('i');
    if (iconElement) {
        iconElement.className = `fas ${icon} me-2`;
    }
    statusText.textContent = message;
    statusDisplay.style.display = 'block';

    // 显示审核按钮
    if (auditBtnContainer) {
        auditBtnContainer.style.display = showAuditBtn ? 'block' : 'none';
    }

    console.log('✅ 审批状态已显示');
}

/**
 * 隐藏模态框中的审批状态
 */
function hideModalApprovalStatus() {
    const statusDisplay = document.getElementById('script-approval-status-display');
    const auditBtnContainer = document.getElementById('script-audit-btn-container');

    if (statusDisplay) {
        statusDisplay.style.display = 'none';
    }
    if (auditBtnContainer) {
        auditBtnContainer.style.display = 'none';
    }
}

/**
 * 刷新审批状态徽章
 * @param {number} customerId - 客户ID
 */
async function refreshApprovalStatusBadge(customerId) {
    console.log('🔄 刷新审批状态徽章, customerId:', customerId);
    if (customerId) {
        await loadScriptApprovalStatus(customerId);
    }
}

/**
 * 刷新模态框中的审批状态
 * @param {number} scriptId - 话术ID
 */
async function refreshModalApprovalStatus(scriptId) {
    console.log('🔄 刷新模态框审批状态, scriptId:', scriptId);
    if (scriptId) {
        await loadModalApprovalStatus(scriptId);
    }
}

/**
 * 刷新审批状态显示（同时刷新徽章和模态框）
 * 用于审核提交后更新状态
 */
async function refreshApprovalStatus(customerId, scriptId) {
    if (customerId) {
        await loadScriptApprovalStatus(customerId);
    }
    if (scriptId) {
        await loadModalApprovalStatus(scriptId);
    }
}

// 监听审核完成事件，自动刷新状态
document.addEventListener('scriptAudited', async function (event) {
    const { scriptId, taskId } = event.detail;
    console.log('检测到审核完成事件，刷新审批状态', { scriptId, taskId });

    // 获取当前客户ID
    const customerId = getCurrentCustomerId ? getCurrentCustomerId() : null;

    // 刷新状态显示
    await refreshApprovalStatus(customerId, scriptId);
});

// 导出函数供外部使用
if (typeof window !== 'undefined') {
    window.scriptApprovalStatus = {
        load: loadScriptApprovalStatus,
        refresh: refreshApprovalStatusBadge,
        loadModal: loadModalApprovalStatus,
        refreshModal: refreshModalApprovalStatus,
        __SYSTEM_CONFIG_AUDIT_STATUS
    };

    console.log('✅ 话术审批状态管理模块已加载');

    // 自动加载审批状态（当页面已经有客户ID时）
    (function () {
        // 尝试从URL获取客户ID
        const urlParams = new URLSearchParams(window.location.search);
        const customerId = parseInt(urlParams.get('customerId'));

        console.log('🔍 [自动加载IIFE] URL参数:', window.location.search);
        console.log('🔍 [自动加载IIFE] 解析的客户ID:', customerId);

        if (customerId && !isNaN(customerId) && customerId > 0) {
            console.log('🔍 [自动加载IIFE] 检测到有效客户ID，准备加载审批状态:', customerId);

            // 延迟加载，确保DOM已就绪
            setTimeout(() => {
                const badge = document.getElementById('script-approval-status-badge');
                console.log('🔍 [自动加载IIFE] 查找徽章元素:', badge);

                if (!badge) {
                    console.warn('⚠️ [自动加载IIFE] 徽章元素未找到，DOM可能还未渲染完成');
                    // 再等一会儿重试
                    setTimeout(() => {
                        console.log('🔄 [自动加载IIFE] 重试加载审批状态');
                        loadScriptApprovalStatus(customerId).catch(error => {
                            console.error('❌ [自动加载IIFE] 重试后仍失败:', error);
                        });
                    }, 1000);
                } else {
                    console.log('✅ [自动加载IIFE] 徽章元素已找到，开始加载审批状态');
                    loadScriptApprovalStatus(customerId).catch(error => {
                        console.error('❌ [自动加载IIFE] 加载失败:', error);
                    });
                }
            }, 500);
        } else {
            console.log('⏭️ [自动加载IIFE] 客户ID无效或不存在，跳过自动加载');
        }
    })();

    // 监听Tab切换事件，当切换到随访报告Tab时加载审批状态
    document.addEventListener('shown.bs.tab', function (event) {
        console.log('🔄 [Tab切换] 检测到Tab切换事件:', event.target);

        // 检查是否切换到随访报告Tab
        if (event.target && event.target.getAttribute('href') === '#followup-script-tab') {
            console.log('✅ [Tab切换] 切换到随访报告Tab，加载审批状态');

            const urlParams = new URLSearchParams(window.location.search);
            const customerId = parseInt(urlParams.get('customerId'));

            if (customerId && !isNaN(customerId) && customerId > 0 && window.currentCustomerId) {
                setTimeout(() => {
                    loadScriptApprovalStatus(customerId).catch(error => {
                        console.error('❌ [Tab切换] 加载审批状态失败:', error);
                    });
                }, 200);
            }
        }
    });

    document.addEventListener('DOMContentLoaded', function () {
        const urlParams = new URLSearchParams(window.location.search);
        const customerId = parseInt(urlParams.get('customerId'));

        if (customerId && !isNaN(customerId) && customerId > 0) {
            console.log('🔄 [DOMContentLoaded] 页面加载完成，尝试加载审批状态');
            setTimeout(() => {
                loadScriptApprovalStatus(customerId).catch(error => {
                    console.error('❌ [DOMContentLoaded] 加载失败:', error);
                });
            }, 800);
        }
    });
}

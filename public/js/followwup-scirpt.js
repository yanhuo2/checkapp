/**
 * 随访话术管理模块
 * 包含AI生成话术、预设话术、自定义话术等功能
 */

// 全局变量
let currentCustomer = null;
let currentScript = null;
let presetScripts = [];
let customScripts = [];

/**
 * 初始化随访话术模块
 */
function initializeFollowupScript() {
    console.log('初始化随访话术模块');
    loadPresetScripts();
    loadCustomScripts();
}

/**
 * AI生成话术 - 主要功能
 */
function generateFollowUpScript() {
    console.log('开始AI生成话术');
    
    // 验证客户信息
    if (!validateCustomerInfo()) {
        showMessage('未找到客户信息，请先加载客户数据', 'error');
        return;
    }
    
    // 显示加载状态
    showLoadingState('正在生成AI话术...');
    
    // 调用AI生成话术
    generateAIScript();
}

/**
 * 使用预设话术 - 主要功能
 */
function usePresetScript() {
    console.log('使用预设话术');
    
    if (!validateCustomerInfo()) {
        showMessage('未找到客户信息，请先加载客户数据', 'error');
        return;
    }
    
    showPresetScriptModal();
}

/**
 * 自定义话术 - 主要功能
 */
function customScript() {
    console.log('自定义话术');
    
    if (!validateCustomerInfo()) {
        showMessage('未找到客户信息，请先加载客户数据', 'error');
        return;
    }
    
    showCustomScriptModal();
}

/**
 * 验证客户信息是否存在
 */
function validateCustomerInfo() {
    const customerId = getCurrentCustomerId();
    if (!customerId) {
        console.error('客户ID不存在');
        showCustomerInfoStatus('未找到客户ID，请检查页面参数', 'error');
        return false;
    }
    
    // 尝试从全局获取客户信息
    if (window.currentCustomer && window.currentCustomer.id === customerId) {
        currentCustomer = window.currentCustomer;
        showCustomerInfoStatus(`已加载客户信息：${currentCustomer.name}`, 'success');
        return true;
    }
    
    // 从DOM中获取客户信息
    const customerName = document.getElementById('customer-name')?.textContent?.trim();
    const customerPhone = document.getElementById('customer-phone')?.textContent?.trim();
    
    if (customerName && customerPhone) {
        currentCustomer = {
            id: customerId,
            name: customerName,
            phone: customerPhone
        };
        showCustomerInfoStatus(`已加载客户信息：${customerName}`, 'success');
        return true;
    }
    
    // 从隐藏的客户信息标识中获取
    const hiddenName = document.querySelector('.customer-info-identifier .customer-name')?.textContent?.trim();
    const hiddenPhone = document.querySelector('.customer-info-identifier .customer-phone')?.textContent?.trim();
    
    if (hiddenName && hiddenPhone) {
        currentCustomer = {
            id: customerId,
            name: hiddenName,
            phone: hiddenPhone
        };
        showCustomerInfoStatus(`已加载客户信息：${hiddenName}`, 'success');
        return true;
    }
    
    // 如果都没有找到，显示错误状态
    showCustomerInfoStatus('未找到客户信息，请先加载客户数据', 'error');
    return false;
}

/**
 * 显示客户信息状态
 */
function showCustomerInfoStatus(message, type = 'info') {
    const statusElement = document.getElementById('customer-info-status');
    const statusTextElement = document.getElementById('customer-status-text');
    
    if (statusElement && statusTextElement) {
        statusElement.style.display = 'block';
        
        // 更新样式类
        statusElement.className = `mt-3`;
        const alertElement = statusElement.querySelector('.alert');
        if (alertElement) {
            alertElement.className = `alert alert-${type === 'error' ? 'danger' : type}`;
        }
        
        statusTextElement.textContent = message;
        
        // 如果是成功状态，3秒后自动隐藏
        if (type === 'success') {
            setTimeout(() => {
                statusElement.style.display = 'none';
            }, 3000);
        }
    }
}

/**
 * 获取当前客户ID
 */
function getCurrentCustomerId() {
    // 首先尝试从URL参数获取
    const urlParams = new URLSearchParams(window.location.search);
    const customerIdFromUrl = urlParams.get('customerId');
    
    if (customerIdFromUrl) {
        return customerIdFromUrl;
    }
    
    // 尝试从全局变量获取
    if (window.currentCustomer && window.currentCustomer.id) {
        return window.currentCustomer.id;
    }
    
    // 尝试从DOM元素获取
    const customerIdElement = document.querySelector('[data-customer-id]');
    if (customerIdElement && customerIdElement.dataset.customerId) {
        return customerIdElement.dataset.customerId;
    }
    
    // 尝试从隐藏的客户信息标识获取
    const hiddenCustomerId = document.querySelector('.customer-info-identifier .customer-id')?.textContent?.trim();
    if (hiddenCustomerId) {
        return hiddenCustomerId;
    }
    
    // 如果都没有找到，返回默认值
    return '1646'; // 默认客户ID
}

/**
 * AI话术生成核心逻辑
 */
async function generateAIScript() {
    try {
        if (!currentCustomer) {
            throw new Error('客户信息不存在');
        }
        
        // 构建AI请求参数
        const aiRequestData = {
            customerId: currentCustomer.id,
            customerName: currentCustomer.name,
            customerPhone: currentCustomer.phone,
            purpose: 'followup',
            context: '健康管理随访'
        };
        
        // 调用AI接口生成话术
        const response = await fetch('/api/ai/generate-script', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(aiRequestData)
        });
        
        if (!response.ok) {
            throw new Error('AI服务请求失败');
        }
        
        const result = await response.json();
        
        if (result.success && result.data) {
            currentScript = {
                type: 'ai',
                content: result.data.script,
                timestamp: new Date().toISOString(),
                customerId: currentCustomer.id
            };
            
            displayCurrentScript(currentScript.content, 'AI生成话术');
            showMessage('AI话术生成成功！', 'success');
        } else {
            throw new Error(result.message || 'AI话术生成失败');
        }
        
    } catch (error) {
        console.error('AI话术生成错误:', error);
        
        // 生成模拟话术作为备选方案
        const fallbackScript = generateFallbackScript();
        currentScript = {
            type: 'fallback',
            content: fallbackScript,
            timestamp: new Date().toISOString(),
            customerId: currentCustomer.id
        };
        
        displayCurrentScript(currentScript.content, '备选话术');
        showMessage('AI服务暂时不可用，已生成备选话术', 'warning');
    } finally {
        hideLoadingState();
    }
}

/**
 * 生成备选话术
 */
function generateFallbackScript() {
    const templates = [
        `您好，${currentCustomer.name}！我是您的健康管理师。根据您最近的体检报告，我想了解一下您的健康状况，并为您提供一些健康建议。请问您现在方便接听电话吗？`,
        
        `${currentCustomer.name}，您好！我是健康管理中心的李医生。我们注意到您需要进行定期健康随访，以确保您的健康状况良好。请问您什么时候比较方便，我们可以安排一次详细的健康咨询。`,
        
        `您好${currentCustomer.name}！我是您的专属健康顾问。为了持续关注您的健康状况，我们建议进行一次随访沟通。这将帮助我们更好地了解您的健康需求，并为您提供个性化的健康管理方案。您觉得怎么样？`
    ];
    
    return templates[Math.floor(Math.random() * templates.length)];
}

/**
 * 加载预设话术列表
 */
function loadPresetScripts() {
    presetScripts = [
        {
            id: 'preset_001',
            title: '常规随访话术',
            content: '您好！我是您的健康管理师，想了解一下您最近的健康状况。请问您现在方便接听电话吗？',
            category: '常规随访',
            tags: ['通用', '友好']
        },
        {
            id: 'preset_002',
            title: '体检后随访话术',
            content: '您好！根据您最近的体检报告，我想为您详细解读一下检查结果，并提供相应的健康建议。请问您什么时候比较方便？',
            category: '体检随访',
            tags: ['专业', '详细']
        },
        {
            id: 'preset_003',
            title: '健康提醒话术',
            content: '您好！我是您的健康顾问，想提醒您注意保持良好的生活习惯，定期进行健康检查。有什么健康问题需要咨询吗？',
            category: '健康提醒',
            tags: ['关怀', '提醒']
        },
        {
            id: 'preset_004',
            title: 'VIP客户话术',
            content: '尊敬的客户您好！我是您的专属健康管理师，为您提供一对一的健康管理服务。请问您对哪些健康方面比较关注？',
            category: 'VIP服务',
            tags: ['尊贵', '专属']
        }
    ];
}

/**
 * 显示预设话术选择模态框
 */
function showPresetScriptModal() {
    const modalHtml = `
        <div class="modal fade" id="presetScriptModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-list me-2"></i>选择预设话术
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            ${presetScripts.map(script => `
                                <div class="col-md-6 mb-3">
                                    <div class="card h-100 script-card" data-script-id="${script.id}">
                                        <div class="card-body">
                                            <h6 class="card-title">${script.title}</h6>
                                            <p class="card-text small text-muted">${script.content.substring(0, 80)}...</p>
                                            <div class="d-flex justify-content-between align-items-center">
                                                <span class="badge bg-primary">${script.category}</span>
                                                <button class="btn btn-sm btn-outline-primary" onclick="previewPresetScript('${script.id}')">
                                                    预览
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 移除已存在的模态框
    const existingModal = document.getElementById('presetScriptModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // 添加新模态框
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('presetScriptModal'));
    modal.show();
}

/**
 * 预览预设话术
 */
function previewPresetScript(scriptId) {
    const script = presetScripts.find(s => s.id === scriptId);
    if (!script) {
        showMessage('话术不存在', 'error');
        return;
    }
    
    const previewHtml = `
        <div class="modal fade" id="scriptPreviewModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-eye me-2"></i>话术预览
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <h6>${script.title}</h6>
                        <p class="text-muted small mb-2">
                            <span class="badge bg-primary me-1">${script.category}</span>
                            ${script.tags.map(tag => `<span class="badge bg-secondary me-1">${tag}</span>`).join('')}
                        </p>
                        <div class="script-content p-3 bg-light rounded">
                            ${script.content}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                        <button type="button" class="btn btn-primary" onclick="useSelectedPresetScript('${scriptId}')">
                            <i class="fas fa-check me-1"></i>使用此话术
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 移除已存在的预览模态框
    const existingPreview = document.getElementById('scriptPreviewModal');
    if (existingPreview) {
        existingPreview.remove();
    }
    
    // 添加预览模态框
    document.body.insertAdjacentHTML('beforeend', previewHtml);
    
    // 显示预览模态框
    const previewModal = new bootstrap.Modal(document.getElementById('scriptPreviewModal'));
    previewModal.show();
}

/**
 * 使用选中的预设话术
 */
function useSelectedPresetScript(scriptId) {
    const script = presetScripts.find(s => s.id === scriptId);
    if (!script) {
        showMessage('话术不存在', 'error');
        return;
    }
    
    currentScript = {
        type: 'preset',
        content: script.content,
        timestamp: new Date().toISOString(),
        customerId: currentCustomer.id,
        scriptId: scriptId
    };
    
    displayCurrentScript(currentScript.content, '预设话术');
    
    // 关闭所有模态框
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        const bsModal = bootstrap.Modal.getInstance(modal);
        if (bsModal) {
            bsModal.hide();
        }
    });
    
    showMessage('已选择预设话术', 'success');
}

/**
 * 显示自定义话术模态框
 */
function showCustomScriptModal() {
    const modalHtml = `
        <div class="modal fade" id="customScriptModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-keyboard me-2"></i>自定义话术
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label">话术标题</label>
                            <input type="text" class="form-control" id="customScriptTitle" placeholder="请输入话术标题">
                        </div>
                        <div class="mb-3">
                            <label class="form-label">话术内容</label>
                            <textarea class="form-control" id="customScriptContent" rows="6" 
                                placeholder="请输入您的话术内容..."></textarea>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">话术分类</label>
                            <select class="form-select" id="customScriptCategory">
                                <option value="常规随访">常规随访</option>
                                <option value="体检随访">体检随访</option>
                                <option value="健康提醒">健康提醒</option>
                                <option value="VIP服务">VIP服务</option>
                                <option value="其他">其他</option>
                            </select>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                        <button type="button" class="btn btn-primary" onclick="saveCustomScript()">
                            <i class="fas fa-save me-1"></i>保存话术
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 移除已存在的模态框
    const existingModal = document.getElementById('customScriptModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // 添加新模态框
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('customScriptModal'));
    modal.show();
}

/**
 * 保存自定义话术
 */
function saveCustomScript() {
    const title = document.getElementById('customScriptTitle').value.trim();
    const content = document.getElementById('customScriptContent').value.trim();
    const category = document.getElementById('customScriptCategory').value;
    
    if (!title || !content) {
        showMessage('请填写话术标题和内容', 'error');
        return;
    }
    
    const customScript = {
        id: 'custom_' + Date.now(),
        title: title,
        content: content,
        category: category,
        tags: ['自定义'],
        timestamp: new Date().toISOString()
    };
    
    // 保存到本地存储
    customScripts.push(customScript);
    localStorage.setItem('customScripts', JSON.stringify(customScripts));
    
    // 使用自定义话术
    currentScript = {
        type: 'custom',
        content: content,
        timestamp: new Date().toISOString(),
        customerId: currentCustomer.id,
        scriptId: customScript.id
    };
    
    displayCurrentScript(currentScript.content, '自定义话术');
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('customScriptModal'));
    modal.hide();
    
    showMessage('自定义话术保存成功！', 'success');
}

/**
 * 加载自定义话术
 */
function loadCustomScripts() {
    const saved = localStorage.getItem('customScripts');
    if (saved) {
        try {
            customScripts = JSON.parse(saved);
        } catch (error) {
            console.error('加载自定义话术失败:', error);
            customScripts = [];
        }
    }
}

/**
 * 显示当前话术内容
 */
function displayCurrentScript(content, scriptType = '话术') {
    // 查找或创建话术显示区域
    let scriptDisplayArea = document.getElementById('script-display-area');
    
    if (!scriptDisplayArea) {
        // 在随访话术选项卡中创建显示区域
        const followupTab = document.getElementById('followup-script-tab');
        if (followupTab) {
            const displayHtml = `
                <div class="script-display-section mt-4">
                    <h5><i class="fas fa-comment-dots me-2"></i>当前话术</h5>
                    <div class="script-content-display p-3 bg-light rounded border" id="script-display-area">
                        <div class="text-muted text-center">暂无话术内容</div>
                    </div>
                    <div class="script-actions mt-3 d-flex gap-2">
                        <button class="btn btn-outline-primary btn-sm" onclick="copyCurrentScript()">
                            <i class="fas fa-copy me-1"></i>复制话术
                        </button>
                        <button class="btn btn-outline-secondary btn-sm" onclick="clearCurrentScript()">
                            <i class="fas fa-trash me-1"></i>清空话术
                        </button>
                    </div>
                </div>
            `;
            followupTab.insertAdjacentHTML('beforeend', displayHtml);
            scriptDisplayArea = document.getElementById('script-display-area');
        }
    }
    
    if (scriptDisplayArea) {
        scriptDisplayArea.innerHTML = `
            <div class="script-header mb-2">
                <span class="badge bg-info me-2">${scriptType}</span>
                <small class="text-muted">${new Date().toLocaleString()}</small>
            </div>
            <div class="script-text">
                ${content.replace(/\n/g, '<br>')}
            </div>
        `;
    }
}

/**
 * 复制当前话术到剪贴板
 */
function copyCurrentScript() {
    if (!currentScript || !currentScript.content) {
        showMessage('没有可复制的话术内容', 'warning');
        return;
    }
    
    navigator.clipboard.writeText(currentScript.content).then(() => {
        showMessage('话术已复制到剪贴板', 'success');
    }).catch(() => {
        // 降级方案
        const textArea = document.createElement('textarea');
        textArea.value = currentScript.content;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showMessage('话术已复制到剪贴板', 'success');
    });
}

/**
 * 清空当前话术
 */
function clearCurrentScript() {
    if (!currentScript) {
        showMessage('没有可清空的话术内容', 'warning');
        return;
    }
    
    if (confirm('确定要清空当前话术吗？')) {
        currentScript = null;
        const scriptDisplayArea = document.getElementById('script-display-area');
        if (scriptDisplayArea) {
            scriptDisplayArea.innerHTML = '<div class="text-muted text-center">暂无话术内容</div>';
        }
        showMessage('话术已清空', 'info');
    }
}

/**
 * 显示加载状态
 */
function showLoadingState(message) {
    // 创建或更新加载提示
    let loadingElement = document.getElementById('script-loading');
    
    if (!loadingElement) {
        loadingElement = document.createElement('div');
        loadingElement.id = 'script-loading';
        loadingElement.className = 'alert alert-info text-center';
        loadingElement.innerHTML = `
            <i class="fas fa-spinner fa-spin me-2"></i>${message}
        `;
        
        // 插入到随访话术选项卡中
        const followupTab = document.getElementById('followup-script-tab');
        if (followupTab) {
            const actionSection = followupTab.querySelector('.action-section');
            if (actionSection) {
                actionSection.insertAdjacentElement('afterend', loadingElement);
            }
        }
    } else {
        loadingElement.innerHTML = `
            <i class="fas fa-spinner fa-spin me-2"></i>${message}
        `;
    }
}

/**
 * 隐藏加载状态
 */
function hideLoadingState() {
    const loadingElement = document.getElementById('script-loading');
    if (loadingElement) {
        loadingElement.remove();
    }
}

/**
 * 显示消息提示
 */
function showMessage(message, type = 'info') {
    // 创建消息提示元素
    const messageElement = document.createElement('div');
    messageElement.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show`;
    messageElement.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    // 插入到页面顶部
    const container = document.querySelector('.container-fluid') || document.body;
    container.insertBefore(messageElement, container.firstChild);
    
    // 自动移除消息
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.remove();
        }
    }, 5000);
}

/**
 * 更新客户信息标识
 * 当客户信息加载完成后调用此函数
 */
function updateCustomerInfoIdentifier(customerData) {
    if (!customerData) return;
    
    const nameElement = document.querySelector('.customer-info-identifier .customer-name');
    const phoneElement = document.querySelector('.customer-info-identifier .customer-phone');
    const idElement = document.querySelector('.customer-info-identifier .customer-id');
    
    if (nameElement && customerData.name) {
        nameElement.textContent = customerData.name;
    }
    
    if (phoneElement && customerData.phone) {
        phoneElement.textContent = customerData.phone;
    }
    
    if (idElement && customerData.id) {
        idElement.textContent = customerData.id;
    }
    
    // 更新全局客户信息
    if (customerData.id && customerData.name) {
        window.currentCustomer = {
            id: customerData.id,
            name: customerData.name,
            phone: customerData.phone || ''
        };
    }
}

/**
 * 初始化随访话术模块
 * 页面加载完成后调用
 */
function initFollowupScriptModule() {
    // 等待DOM加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initFollowupScriptModule);
        return;
    }
    
    // 尝试从基本信息选项卡获取客户信息
    const customerName = document.getElementById('customer-name')?.textContent?.trim();
    const customerPhone = document.getElementById('customer-phone')?.textContent?.trim();
    const customerId = getCurrentCustomerId();
    
    if (customerName && customerId) {
        updateCustomerInfoIdentifier({
            id: customerId,
            name: customerName,
            phone: customerPhone || ''
        });
        
        // 显示成功状态
        showCustomerInfoStatus(`已加载客户信息：${customerName}`, 'success');
    } else {
        // 显示等待状态
        showCustomerInfoStatus('等待客户信息加载...', 'info');
        
        // 设置一个定时器，等待客户信息加载完成
        const checkInterval = setInterval(() => {
            const name = document.getElementById('customer-name')?.textContent?.trim();
            const phone = document.getElementById('customer-phone')?.textContent?.trim();
            
            if (name && customerId) {
                updateCustomerInfoIdentifier({
                    id: customerId,
                    name: name,
                    phone: phone || ''
                });
                
                showCustomerInfoStatus(`已加载客户信息：${name}`, 'success');
                clearInterval(checkInterval);
            }
        }, 1000);
        
        // 最多等待10秒
        setTimeout(() => {
            clearInterval(checkInterval);
            if (!window.currentCustomer) {
                showCustomerInfoStatus('客户信息加载超时，请刷新页面重试', 'error');
            }
        }, 10000);
    }
}

// 页面加载完成后自动初始化
if (typeof window !== 'undefined') {
    initFollowupScriptModule();
}

// 导出函数供外部调用
window.generateFollowUpScript = generateFollowUpScript;
window.usePresetScript = usePresetScript;
window.customScript = customScript;
window.previewPresetScript = previewPresetScript;
window.useSelectedPresetScript = useSelectedPresetScript;
window.saveCustomScript = saveCustomScript;
window.copyCurrentScript = copyCurrentScript;
window.clearCurrentScript = clearCurrentScript;

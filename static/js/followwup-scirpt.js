


let currentScript = null;
let scriptGenerator = null;
let currentAIScript = null;
let selectedPresetScript = null;

/**
 * 检查是否可以执行随访话术功能
 * @returns {boolean} 是否可以执行
 */
function canExecuteFollowupScript() {
    // 检查客户ID是否已设置
    if (!window.currentCustomerId) {
        console.log('客户ID未设置，跳过随访话术功能执行');
        return false;
    }
    
    // 检查页面是否完全加载
    if (document.readyState !== 'complete') {
        console.log('页面未完全加载，跳过随访话术功能执行');
        return false;
    }
    
    return true;
}

/**
 * 从页面元素中获取客户信息
 * @param {number} customerId - 客户ID
 * @returns {object|null} 客户信息对象，如果获取失败返回null
 */
function getCustomerInfoFromPage(customerId) {
    try {
        // 尝试从页面元素中获取客户信息
        const customerNameElement = document.querySelector('[data-customer-name], .customer-name, #customer-name');
        const customerAgeElement = document.querySelector('[data-customer-age], .customer-age, #customer-age');
        const customerHeightElement = document.querySelector('[data-customer-height], .customer-height, #customer-height');
        const customerWeightElement = document.querySelector('[data-customer-weight], .customer-weight, #customer-weight');
        
        if (customerNameElement) {
            const customer = {
                id: customerId,
                name: customerNameElement.textContent.trim() || customerNameElement.value || '客户',
                age: customerAgeElement ? parseInt(customerAgeElement.textContent || customerAgeElement.value) || 30 : 30,
                height: customerHeightElement ? parseInt(customerHeightElement.textContent || customerHeightElement.value) || 170 : 170,
                weight: customerWeightElement ? parseFloat(customerWeightElement.textContent || customerWeightElement.value) || 70.0 : 70.0,
                dataSource: '医院',
                healthManager: '李医生',
                orderTime: '近期',
                diagnosisResult: ['相关异常']
            };
            
            console.log('从页面元素获取到客户信息:', customer);
            return customer;
        }
        
        // 如果页面元素中没有找到，尝试从全局变量获取
        if (window.currentCustomerData) {
            console.log('从全局变量获取到客户信息:', window.currentCustomerData);
            return window.currentCustomerData;
        }
        
        // 如果都没有找到，返回默认客户信息
        console.warn('未找到客户信息，使用默认值');
        return {
            id: customerId,
            name: '客户',
            age: 30,
            height: 170,
            weight: 70.0,
            dataSource: '医院',
            healthManager: '李医生',
            orderTime: '近期',
            diagnosisResult: ['相关异常']
        };
    } catch (error) {
        console.error('获取客户信息失败:', error);
        return null;
    }
}

/**
 * 从URL中获取客户ID
 * @returns {number|null} 客户ID，如果获取失败返回null
 */
function getCustomerIdFromUrl() {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const customerId = urlParams.get('customerId');

        return customerId
        
        console.log('getCustomerIdFromUrl - 原始customerId值:', customerId);
        console.log('getCustomerIdFromUrl - customerId类型:', typeof customerId);
        console.log('getCustomerIdFromUrl - customerId是否为空:', !customerId);
        console.log('getCustomerIdFromUrl - customerId去除空格后:', customerId ? customerId.toString().trim() : 'undefined');
        console.log('getCustomerIdFromUrl - parseInt结果:', customerId ? parseInt(customerId) : 'undefined');
        console.log('getCustomerIdFromUrl - isNaN结果:', customerId ? isNaN(parseInt(customerId)) : 'undefined');
        
        if (customerId && customerId.toString().trim() !== '') {
            const parsedId = parseInt(customerId);
            console.log('解析后的ID:', parsedId);
            if (!isNaN(parsedId)) {
                console.log('✅ 从URL获取到客户ID:', parsedId);
                return parsedId;
            } else {
                console.warn('❌ URL参数解析失败，parseInt返回NaN');
            }
        } else {
            console.warn('❌ URL参数为空或不存在');
        }
        
        console.warn('❌ URL中未找到有效的客户ID参数:', customerId);
        return null;
    } catch (error) {
        console.error('❌ 获取URL客户ID失败:', error);
        return null;
    }
}

/**
 * 获取当前客户ID，优先从URL获取，如果没有则使用默认值
 * @returns {number} 客户ID
 */
function getCurrentCustomerId() {
    console.log('=== getCurrentCustomerId 开始执行 ===');
    
    // 1. 从URL参数获取
    console.log('步骤1: 尝试从URL获取客户ID');
    const urlCustomerId = getCustomerIdFromUrl();
    console.log('步骤1结果: URL客户ID =', urlCustomerId);
    if (urlCustomerId !== null) {
        console.log('✅ 成功从URL获取到客户ID:', urlCustomerId);
        return urlCustomerId;
    }
    
    // 2. 从全局变量获取
    console.log('步骤2: 尝试从全局变量获取客户ID');
    console.log('window.currentCustomerId =', window.currentCustomerId);
    console.log('window.currentCustomerId类型 =', typeof window.currentCustomerId);
    console.log('window.currentCustomerId是否为空 =', !window.currentCustomerId);
    console.log('window.currentCustomerId parseInt结果 =', window.currentCustomerId ? parseInt(window.currentCustomerId) : 'undefined');
    console.log('window.currentCustomerId isNaN结果 =', window.currentCustomerId ? isNaN(parseInt(window.currentCustomerId)) : 'undefined');
    
    if (window.currentCustomerId) {
        const parsedId = parseInt(window.currentCustomerId);
        console.log('解析后的ID:', parsedId);
        if (!isNaN(parsedId)) {
            console.log('✅ 成功从全局变量获取到客户ID:', parsedId);
            return parsedId;
        } else {
            console.warn('❌ 全局变量解析失败，parseInt返回NaN');
        }
    } else {
        console.warn('❌ 全局变量不存在');
    }
    
    // 3. 从页面元素获取
    console.log('步骤3: 尝试从页面元素获取客户ID');
    const customerIdElement = document.getElementById('customerId') || 
                             document.querySelector('[data-customer-id]') ||
                             document.querySelector('.customer-id');
    console.log('找到的客户ID元素:', customerIdElement);
    if (customerIdElement) {
        const elementValue = customerIdElement.value || customerIdElement.textContent || customerIdElement.dataset.customerId;
        console.log('元素值:', elementValue);
        if (elementValue && !isNaN(parseInt(elementValue))) {
            const id = parseInt(elementValue);
            console.log('✅ 成功从页面元素获取到客户ID:', id);
            return id;
        }
    }
    
    // 4. 从页面文本中提取（作为最后的备选方案）
    console.log('步骤4: 尝试从页面文本提取客户ID');
    const pageText = document.body.textContent;
    const match = pageText.match(/客户[：:]\s*(\d+)/);
    console.log('页面文本匹配结果:', match);
    if (match) {
        const id = parseInt(match[1]);
        console.log('✅ 成功从页面文本提取到客户ID:', id);
        return id;
    }
    
    // 5. 如果还是找不到，使用默认值
    console.warn('❌ 所有方法都失败，使用默认值3981');
    return 3981;
}

/**
 * 调试客户ID获取问题
 */
function debugCustomerId() {
    console.log('=== 客户ID调试信息 ===');
    
    // 1. URL参数
    const urlParams = new URLSearchParams(window.location.search);
    console.log('URL参数:', Object.fromEntries(urlParams));
    
    // 2. 全局变量
    console.log('window.currentCustomerId:', window.currentCustomerId);
    
    // 3. 页面元素
    const customerIdElement = document.getElementById('customerId') || 
                             document.querySelector('[data-customer-id]') ||
                             document.querySelector('.customer-id');
    console.log('客户ID元素:', customerIdElement);
    if (customerIdElement) {
        console.log('元素值:', {
            value: customerIdElement.value,
            textContent: customerIdElement.textContent,
            dataset: customerIdElement.dataset
        });
    }
    
    // 4. 页面文本
    const pageText = document.body.textContent;
    const match = pageText.match(/客户[：:]\s*(\d+)/);
    console.log('页面文本匹配:', match);
    
    // 5. 最终结果
    const finalId = getCurrentCustomerId();
    console.log('最终获取的客户ID:', finalId);
    
    return finalId;
}

/**
 * 获取当前用户信息
 */
function getCurrentUserInfo() {
    // 尝试多种方式获取当前用户信息
    let userInfo = null;
    
    // 1. 从全局变量获取
    if (window.currentUser) {
        userInfo = window.currentUser;
    }
    
    // 2. 从localStorage获取
    if (!userInfo) {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            try {
                userInfo = JSON.parse(storedUser);
            } catch (e) {
                console.warn('解析存储的用户信息失败:', e);
            }
        }
    }
    
    // 3. 从页面元素获取
    if (!userInfo) {
        const userNameElement = document.querySelector('.user-name, .current-user, [data-user-name]');
        if (userNameElement) {
            userInfo = {
                name: userNameElement.textContent || userNameElement.dataset.userName || '系统用户',
                id: userNameElement.dataset.userId || '1'
            };
        }
    }
    
    // 4. 从页面文本中提取
    if (!userInfo) {
        const pageText = document.body.textContent;
        const nameMatch = pageText.match(/系统管理员|管理员|用户[：:]\s*([^\s]+)/);
        if (nameMatch) {
            userInfo = {
                name: nameMatch[1] || '系统用户',
                id: '1'
            };
        }
    }
    
    // 5. 如果还是找不到，使用默认值
    if (!userInfo) {
        userInfo = {
            name: '系统用户',
            id: '1'
        };
        console.warn('未找到用户信息，使用默认值:', userInfo);
    }
    
    console.log('获取到的用户信息:', userInfo);
    return userInfo;
}

image.png// ==================== 从hm-ui-master移植的随访话术功能 ====================

// 初始化脚本生成器
function initializeScriptGenerator() {
    if (window.ScriptGenerator) {
        scriptGenerator = new window.ScriptGenerator();
    } else {
        console.error('ScriptGenerator 未加载');
    }
}

// 添加模态框事件监听器
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM加载完成，设置模态框事件监听器');
    
    // 监听AI话术模态框的显示事件
    const aiScriptModal = document.getElementById('aiScriptModal');
    if (aiScriptModal) {
        aiScriptModal.addEventListener('shown.bs.modal', function() {
            console.log('AI话术模态框已显示，开始加载随访类型');
            // 延迟一点时间确保DOM完全准备好
            setTimeout(() => {
                loadFollowupTypeOptions().catch(error => {
                    console.error('模态框显示时加载随访类型失败:', error);
                });
            }, 100);
        });
        
        console.log('AI话术模态框事件监听器已设置');
    } else {
        console.warn('找不到AI话术模态框元素');
    }
});

/**
 * 加载随访类型选项
 */
async function loadFollowupTypeOptions() {
    try {
        console.log('开始加载随访类型选项...');
        
        let followupTypes = [];
        
        // 只调用主要的随访类型接口
        try {
            const response = await fetch('/ai-script/followup-types', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                // 后端直接返回数组，不需要包装格式
                if (Array.isArray(data)) {
                    followupTypes = data;
                    console.log('成功获取随访类型:', followupTypes);
                } else if (data.success && data.data && Array.isArray(data.data)) {
                    // 兼容包装格式
                    followupTypes = data.data;
                    console.log('成功获取随访类型(包装格式):', followupTypes);
                } else {
                    console.warn('API返回数据格式不正确:', data);
                }
            } else {
                console.warn(`API调用失败，状态码: ${response.status}`);
                if (response.status === 404) {
                    console.warn('接口 /ai-script/followup-types 不存在');
                } else if (response.status === 500) {
                    console.warn('服务器内部错误，可能是数据库问题');
                }
            }
        } catch (error) {
            console.error('调用随访类型接口失败:', error);
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                console.warn('网络请求失败，可能是接口不存在或服务器未启动');
            }
        }
        
        // 如果API接口失败，使用默认选项
        if (followupTypes.length === 0) {
            followupTypes = [
                { id: 1, name: '重大阳性检后随访任务', value: '重大阳性检后随访任务' },
                { id: 2, name: '普通检后随访任务', value: '普通检后随访任务' }
            ];
            console.log('使用默认随访类型选项');
        }
        
        // 更新随访类型选择器
        const followupTypeSelect = document.getElementById('ai-script-followup-type');
        if (followupTypeSelect) {
            // 清空现有选项
            followupTypeSelect.innerHTML = '';
            
            // 添加默认选项
            followupTypeSelect.innerHTML = '<option value="">请选择随访类型</option>';
            
            // 添加随访类型选项
            followupTypes.forEach(type => {
                const option = document.createElement('option');
                // 后端返回的数据结构是 {id, name}，使用name作为value
                option.value = type.name;
                option.textContent = type.name;
                followupTypeSelect.appendChild(option);
            });
            
            console.log('随访类型选项已更新，共', followupTypes.length, '个选项');
        } else {
            console.warn('找不到随访类型选择器元素');
        }
        
        return followupTypes;
        
    } catch (error) {
        console.error('加载随访类型选项失败:', error);
        showToast('加载随访类型失败，请稍后重试', 'error');
        throw error;
    }
}

// 注意：currentScript变量已在文件开头声明，这里不再重复声明

/**
 * 生成随访话术
 */
function generateFollowUpScript() {
    console.log('generateFollowUpScript 被调用');
    
    // 从URL或全局变量获取客户ID
    const customerId = getCurrentCustomerId();
    console.log('使用客户ID:', customerId);
    
    // 从页面元素或API获取客户信息
    const customer = getCustomerInfoFromPage(customerId);
    console.log('找到的客户:', customer);
    
    if (!customer) {
        showToast('未找到客户信息，请检查页面数据', 'error');
        return;
    }

    // 使用已有的AI话术模态框
    const aiScriptModal = document.getElementById('aiScriptModal');
    if (aiScriptModal) {
        // 显示模态框
        const modal = new bootstrap.Modal(aiScriptModal);
        modal.show();
        
        // 预填充客户信息到表单（包括加载随访类型）
        prefillScriptForm(customer).then(() => {
            console.log('AI话术模态框已显示，表单已预填充');
        }).catch(error => {
            console.error('预填充表单失败:', error);
        });
        
        console.log('AI话术模态框已显示');
    } else {
        console.error('找不到AI话术模态框');
        showToast('页面元素未找到，请刷新页面重试', 'error');
    }
}

/**
 * 预填充话术表单
 */
async function prefillScriptForm(customer) {
    try {
        // 随访类型已经在模态框显示时加载，这里不需要重复加载
        // await loadFollowupTypeOptions();
        
        // 根据客户信息预填充表单
        const followupType = document.getElementById('ai-script-followup-type');
        const tone = document.getElementById('ai-script-tone');
        const length = document.getElementById('ai-script-length');
        const focus = document.getElementById('ai-script-focus');
        const requirements = document.getElementById('ai-script-requirements');
        
        if (followupType) {
            // 根据客户健康状况选择合适的随访类型
            if (customer.healthStatus && customer.healthStatus.includes('异常')) {
                followupType.value = '重大阳性检后随访';
            } else {
                followupType.value = '常规检后随访';
            }
        }
        
        if (tone) tone.value = 'professional';
        if (length) length.value = 'short';
        if (focus) focus.value = 'medical';
        
        if (requirements) {
            // 根据客户信息生成个性化要求
            let personalizedRequirements = `客户姓名：${customer.name}，年龄：${customer.age}岁`;
            if (customer.healthStatus) {
                personalizedRequirements += `，健康状况：${customer.healthStatus}`;
            }
            if (customer.height && customer.weight) {
                const bmi = (customer.weight / Math.pow(customer.height / 100, 2)).toFixed(1);
                personalizedRequirements += `，BMI：${bmi}`;
            }
            requirements.value = personalizedRequirements;
        }
    } catch (error) {
        console.error('预填充表单失败:', error);
        showToast('预填充表单失败，请稍后重试', 'error');
    }
}

/**
 * 生成AI话术
 */
function generateAIScript() {
    console.log('开始生成AI话术...');
    
    // 获取表单数据
    const followupType = document.getElementById('ai-script-followup-type').value;
    const tone = document.getElementById('ai-script-tone').value;
    const length = document.getElementById('ai-script-length').value;
    const focus = document.getElementById('ai-script-focus').value;
    const requirements = document.getElementById('ai-script-requirements').value;
    
    // 验证必填字段
    if (!followupType || !tone || !length || !focus) {
        showToast('请填写完整的生成参数', 'error');
        return;
    }
    
    // 显示生成中状态
    const generateBtn = document.getElementById('generate-ai-script-btn');
    const originalText = generateBtn.innerHTML;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>生成中...';
    generateBtn.disabled = true;
    
    // 显示预览区域
    const previewArea = document.getElementById('ai-script-preview');
    const scriptContent = document.getElementById('ai-script-content');
    previewArea.style.display = 'block';
    
    // 显示生成中状态
    scriptContent.innerHTML = '<div class="text-center text-muted"><i class="fas fa-spinner fa-spin me-2"></i>正在生成随访话术...</div>';
    
    // 模拟AI生成过程
    setTimeout(() => {
        // 生成个性化随访话术
        const script = generatePersonalizedScript({
            followupType,
            tone,
            length,
            focus,
            requirements
        });
        
        scriptContent.innerHTML = script;
        
        // 显示使用按钮和提交按钮
        const useBtn = document.getElementById('ai-script-use-btn');
        const submitBtn = document.getElementById('submit-ai-script-btn');
        if (useBtn) useBtn.style.display = 'inline-block';
        if (submitBtn) submitBtn.style.display = 'inline-block';
        
        // 恢复生成按钮
        generateBtn.innerHTML = originalText;
        generateBtn.disabled = false;
        
        showToast('随访话术生成成功！', 'success');
        console.log('话术生成完成:', script);
    }, 2000);
}

/**
 * 使用AI生成的话术
 */
function useAIScript() {
    const scriptContent = document.getElementById('ai-script-content');
    if (scriptContent && scriptContent.textContent.trim()) {
        // 复制话术到剪贴板
        navigator.clipboard.writeText(scriptContent.textContent.trim()).then(() => {
            showToast('话术已复制到剪贴板', 'success');
        }).catch(() => {
            showToast('复制失败，请手动复制', 'error');
        });
        
        // 显示提交按钮
        const submitBtn = document.getElementById('submit-ai-script-btn');
        if (submitBtn) {
            submitBtn.style.display = 'inline-block';
        }
    }
}

/**
 * 提交随访话术到数据库
 */
async function submitAIScript() {
    let originalText = '';
    let submitBtn = null;
    
    try {
        // 获取当前客户ID
        const customerId = getCustomerIdFromUrl();
        console.log('提交时获取到的客户ID:', customerId);

        
        // 获取话术内容
        const scriptContent = document.getElementById('ai-script-content');
        if (!scriptContent || !scriptContent.textContent.trim()) {
            showToast('没有可提交的话术内容', 'error');
            return;
        }

        debugger
        
        // 获取表单数据
        const followupTypeElement = document.getElementById('ai-script-followup-type');
        const toneElement = document.getElementById('ai-script-tone');
        const lengthElement = document.getElementById('ai-script-length');
        const focusElement = document.getElementById('ai-script-focus');
        const requirementsElement = document.getElementById('ai-script-requirements');
 debugger       
        // 验证表单元素是否存在
        if (!followupTypeElement || !toneElement || !lengthElement || !focusElement) {
            console.error('表单元素缺失:', {
                followupType: !!followupTypeElement,
                tone: !!toneElement,
                length: !!lengthElement,
                focus: !!focusElement
            });
            showToast('表单元素缺失，请刷新页面重试', 'error');
            return;
        }
        
        const followupType = followupTypeElement.value;
        const tone = toneElement.value;
        const length = lengthElement.value;
        const focus = focusElement.value;
        const requirements = requirementsElement ? requirementsElement.value : '';
        
        // 验证必填字段
        if (!followupType) {
            showToast('请选择随访类型', 'error');
            return;
        }
        if (!tone) {
            showToast('请选择话术语调', 'error');
            return;
        }
        if (!length) {
            showToast('请选择话术长度', 'error');
            return;
        }
        if (!focus) {
            showToast('请选择重点内容', 'error');
            return;
        }
        
        console.log('表单数据验证通过:', { followupType, tone, length, focus, requirements });
        
        // 显示提交中状态
        submitBtn = document.getElementById('submit-ai-script-btn');
        if (!submitBtn) {
            console.error('提交按钮未找到');
            showToast('提交按钮未找到，请刷新页面重试', 'error');
            return;
        }
        
        originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>提交中...';
        submitBtn.disabled = true;
        
        // 随访类型映射表 - 中文名称到数据库ID的映射
        const followupTypeMap = {
            '重大阳性检后随访': 1,
            '常规检后随访': 2,
            'VIP检后随访': 3,
            '重大阳性复查提醒': 4,
            '生活方式指导': 5,
            '用药随访': 6,
            '康复随访': 7
        };
        
        // 获取当前用户信息
        const currentUser = getCurrentUserInfo();
        
        // 验证客户ID
        if (!customerId || isNaN(parseInt(customerId))) {
            showToast('客户ID无效，请刷新页面重试', 'error');
            return;
        }
        
        // 准备提交数据，匹配新的后端DTO结构
        const submitData = {
            customerId: parseInt(customerId),
            followupTypeId: followupTypeMap[followupType] || 1, // 默认使用ID 1
            generatedContent: scriptContent.textContent.trim(),
            operatorId: currentUser?.id || '1',
            operatorName: currentUser?.name || '系统用户'
        };

        debugger
        
        console.log('准备提交随访话术:', submitData);
        
        // 调用保存接口
        const response = await fetch('/ai-script/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(submitData)
        });
        
        if (response.ok) {
            const result = await response.json();
            console.log('随访话术提交成功:', result);
            showToast('随访话术提交成功！', 'success');
            
            // 提交成功后可以关闭模态框或清空表单
            const modal = bootstrap.Modal.getInstance(document.getElementById('aiScriptModal'));
            if (modal) {
                modal.hide();
            }
        } else {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `提交失败，状态码: ${response.status}`);
        }
        
    } catch (error) {
        console.error('提交随访话术失败:', error);
        showToast(`提交失败: ${error.message}`, 'error');
    } finally {
        // 恢复按钮状态
        if (submitBtn && originalText) {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
}

/**
 * 生成个性化随访话术
 */
function generatePersonalizedScript(params) {
    const { followupType, tone, length, focus, requirements } = params;
    
    // 获取当前客户信息
    const customerId = getCurrentCustomerId();
    const customer = getCustomerInfoFromPage(customerId);
    
    if (!customer) {
        return '无法获取客户信息，请刷新页面重试。';
    }
    
    // 根据参数生成话术
    let script = '';
    
    // 问候语
    script += `您好${customer.name}，我是您的健康管理师。`;
    
    // 根据随访类型生成内容
    switch (followupType) {
        case '重大阳性检后随访':
            script += `根据您最近的体检报告，发现了一些需要关注的健康指标。我想了解一下您的身体状况恢复得如何？有什么不适的地方吗？`;
            break;
        case '重大阳性复查提醒':
            script += `根据您的体检结果，建议您进行复查。我想提醒您安排时间进行相关检查，确保及时发现和处理健康问题。`;
            break;
        case 'VIP检后随访':
            script += `作为我们的VIP客户，我想了解一下您最近的健康状况。有什么需要特别关注的地方吗？`;
            break;
        case '常规检后随访':
            script += `根据您最近的体检报告，我想了解一下您的身体状况。有什么需要咨询或关注的地方吗？`;
            break;
        default:
            script += `我想了解一下您最近的健康状况。有什么需要咨询的地方吗？`;
    }
    
    // 根据语调调整语言风格
    if (tone === 'friendly') {
        script += `\n\n我们一直很关心您的健康，希望您能保持良好的生活习惯。`;
    } else if (tone === 'reassuring') {
        script += `\n\n请不要太担心，我们会一起制定合适的健康管理方案。`;
    }
    
    // 根据重点内容添加建议
    if (focus === 'lifestyle') {
        script += `\n\n建议您注意饮食均衡，适量运动，保持充足的睡眠。`;
    } else if (focus === 'emotional') {
        script += `\n\n保持积极乐观的心态对健康也很重要，有什么困扰可以随时和我们沟通。`;
    }
    
    // 添加个性化要求
    if (requirements && requirements.trim()) {
        script += `\n\n${requirements}`;
    }
    
    // 结束语
    script += `\n\n如果您有任何问题或需要帮助，随时可以联系我们。祝您身体健康！`;
    
    return script;
}

// 使用预设话术
function usePresetScript() {
    if (!scriptGenerator) {
        initializeScriptGenerator();
    }

    // 显示预设话术模态框
    const modal = new bootstrap.Modal(document.getElementById('presetScriptModal'));
    modal.show();
    
    // 加载默认预设话术
    loadPresetScripts();
}

// 加载预设话术
function loadPresetScripts() {
    const type = document.getElementById('preset-script-type').value;
    
    // 从scriptGenerator获取模板
    let templates = [];
    if (scriptGenerator) {
        const scriptData = scriptGenerator.getTemplatesForType(type);
        templates = scriptData.templates || [];
    }
    
    if (templates.length === 0) {
        document.getElementById('preset-scripts-list').innerHTML = 
            '<div class="text-center text-muted py-3">该类型暂无预设话术</div>';
        return;
    }

    const listHtml = templates.map(template => `
        <div class="card mb-2">
            <div class="card-body p-3">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">${template.name}</h6>
                        <small class="text-muted">${template.category}</small>
                    </div>
                    <button class="btn btn-sm btn-outline-primary" onclick="previewPresetScript('${template.id}')">
                        <i class="fas fa-eye me-1"></i>预览
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    document.getElementById('preset-scripts-list').innerHTML = listHtml;
}

// 预览预设话术
function previewPresetScript(templateId) {
    const type = document.getElementById('preset-script-type').value;
    let template = null;
    
    // 从scriptGenerator中查找模板
    if (scriptGenerator) {
        const templates = scriptGenerator.getTemplatesForType(type);
        template = templates.templates.find(t => t.id === templateId);
    }
    
    if (!template) return;

    // 修复：使用实际存在的客户ID
    const customerId = getCurrentCustomerId();
    if (!customerId) {
        showMessage('未找到客户ID，请刷新页面重试', 'error');
        return;
    }
    
    // 从页面获取客户信息
    const customer = getCustomerInfoFromPage(customerId);
    if (!customer) {
        showMessage('未找到客户信息，请检查页面数据', 'error');
        return;
    }
    
    // 准备替换数据
    const replaceData = {
        customerName: customer.name || '客户',
        hospitalName: customer.dataSource || '医院',
        doctorName: customer.healthManager || '李医生',
        examDate: customer.orderTime || '近期',
        abnormalItems: customer.diagnosisResult ? customer.diagnosisResult.join('、') : '相关异常',
        bloodPressure: '140/90mmHg',
        followupDate: '一个月后'
    };

    // 使用scriptGenerator的替换功能
    if (scriptGenerator && template) {
        selectedPresetScript = scriptGenerator.replaceVariables(template, replaceData);
    } else {
        // 如果没有scriptGenerator，使用简单替换
        selectedPresetScript = template.content || '话术内容';
        for (const [key, value] of Object.entries(replaceData)) {
            selectedPresetScript = selectedPresetScript.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
        }
    }
    
    document.getElementById('preset-script-content').textContent = selectedPresetScript;
    document.getElementById('preset-script-preview').style.display = 'block';
    document.getElementById('use-preset-script-btn').disabled = false;
}

// 使用选中的预设话术
function useSelectedPresetScript() {
    if (selectedPresetScript) {
        // 显示话术到页面上
        displayCurrentScript(selectedPresetScript, '预设话术');
        
        // 复制到剪贴板
        navigator.clipboard.writeText(selectedPresetScript).then(() => {
            showMessage('话术已显示在页面上并复制到剪贴板', 'success');
            bootstrap.Modal.getInstance(document.getElementById('presetScriptModal')).hide();
        }).catch(() => {
            showMessage('话术已显示在页面上', 'success');
            bootstrap.Modal.getInstance(document.getElementById('presetScriptModal')).hide();
        });
    }
}

// 自定义话术
function customScript() {
    // 显示自定义话术模态框
    new bootstrap.Modal(document.getElementById('customScriptModal')).show();
    
    // 清空表单
    document.getElementById('custom-script-name').value = '';
    document.getElementById('custom-script-content').value = '';
    document.getElementById('custom-script-notes').value = '';
}

// 保存自定义话术
function saveCustomScript() {
    const name = document.getElementById('custom-script-name').value.trim();
    const content = document.getElementById('custom-script-content').value.trim();
    const category = document.getElementById('custom-script-category').value;
    const notes = document.getElementById('custom-script-notes').value.trim();

    if (!name || !content) {
        showMessage('请填写话术名称和内容', 'error');
        return;
    }

    // 模拟保存到本地存储
    const customScripts = JSON.parse(localStorage.getItem('customScripts') || '{}');
    if (!customScripts[category]) {
        customScripts[category] = [];
    }

    const newScript = {
        id: Date.now().toString(),
        name,
        content,
        category,
        notes,
        createdAt: new Date().toISOString(),
        createdBy: '当前用户'
    };

    customScripts[category].push(newScript);
    localStorage.setItem('customScripts', JSON.stringify(customScripts));

    showMessage('自定义话术保存成功', 'success');
    bootstrap.Modal.getInstance(document.getElementById('customScriptModal')).hide();
}

// 保存并使用自定义话术
function useCustomScript() {
    const content = document.getElementById('custom-script-content').value.trim();
    const name = document.getElementById('custom-script-name').value.trim() || '自定义话术';
    
    if (!content) {
        showMessage('请输入话术内容', 'error');
        return;
    }

    // 显示话术到页面上
    displayCurrentScript(content, name);

    // 保存话术
    saveCustomScript();
    
    // 复制内容
    navigator.clipboard.writeText(content).then(() => {
        showMessage('话术已显示在页面上并复制到剪贴板', 'success');
        bootstrap.Modal.getInstance(document.getElementById('customScriptModal')).hide();
    }).catch(() => {
        showMessage('话术已显示在页面上', 'success');
        bootstrap.Modal.getInstance(document.getElementById('customScriptModal')).hide();
    });
}

// 显示当前话术到页面上
function displayCurrentScript(content, scriptType = '话术') {
    currentScript = content;
    
    // 显示话术区域
    const section = document.getElementById('current-script-section');
    section.style.display = 'block';
    
    // 更新话术内容
    const contentDiv = document.getElementById('current-script-content');
    contentDiv.textContent = content;
    
    // 更新标题显示话术类型
    const title = section.querySelector('h4');
    title.innerHTML = `<i class="fas fa-comments me-2 text-info"></i>当前话术 <small class="text-muted">(${scriptType})</small>`;
    
    // 滚动到话术区域
    section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// 复制当前话术
function copyCurrentScript() {
    if (currentScript) {
        navigator.clipboard.writeText(currentScript).then(() => {
            showMessage('话术已复制到剪贴板', 'success');
        }).catch(() => {
            // 降级处理
            const textArea = document.createElement('textarea');
            textArea.value = currentScript;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            showMessage('话术已复制到剪贴板', 'success');
        });
    }
}

// 清除当前话术
function clearCurrentScript() {
    currentScript = '';
    const section = document.getElementById('current-script-section');
    section.style.display = 'none';
    
    // 清空内容
    document.getElementById('current-script-content').textContent = '';
    
    showMessage('话术已清除', 'info');
}

// ==================== 导出新添加的函数到全局作用域 ====================
window.generateFollowUpScript = generateFollowUpScript;
window.generateAIScript = generateAIScript;
window.useAIScript = useAIScript;
window.submitAIScript = submitAIScript;
window.usePresetScript = usePresetScript;
window.loadPresetScripts = loadPresetScripts;
window.previewPresetScript = previewPresetScript;
window.useSelectedPresetScript = useSelectedPresetScript;
window.customScript = customScript;
window.saveCustomScript = saveCustomScript;
window.useCustomScript = useCustomScript;
window.displayCurrentScript = displayCurrentScript;
window.initializeScriptGenerator = initializeScriptGenerator;

/**
 * 复制随访话术到剪贴板
 */
function copyScript() {
    const scriptContent = document.getElementById('script-content');
    if (scriptContent && scriptContent.textContent) {
        navigator.clipboard.writeText(scriptContent.textContent).then(() => {
            showToast('随访话术已复制到剪贴板', 'success');
        }).catch(err => {
            console.error('复制失败:', err);
            showToast('复制失败，请手动复制', 'error');
        });
    } else {
        showToast('没有可复制的话术内容', 'warning');
    }
}

/**
 * 使用当前生成的随访话术
 */
function useScript() {
    const scriptContent = document.getElementById('script-content');
    if (scriptContent && scriptContent.textContent) {
        // 这里可以添加使用话术的逻辑，比如记录到随访记录中
        showToast('随访话术已使用', 'success');
        
        // 可以触发其他相关功能，比如打开随访记录创建
        // 或者将话术内容传递给其他组件
        console.log('使用随访话术:', scriptContent.textContent);
    } else {
        showToast('没有可使用的随访话术', 'warning');
    }
}

/**
 * 重新生成随访话术
 */
function regenerateScript() {
    console.log('regenerateScript 被调用');
    
    // 隐藏当前显示的话术
    const scriptDisplayArea = document.getElementById('script-display-area');
    if (scriptDisplayArea) {
        scriptDisplayArea.style.display = 'none';
    }
    
    // 重新调用AI生成话术
    generateFollowUpScript();
}

/**
 * 显示提示消息
 * @param {string} message - 消息内容
 * @param {string} type - 消息类型 (success, error, warning, info)
 */
function showToast(message, type = 'info') {
    // 创建提示元素
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        padding: 12px 20px;
        border-radius: 4px;
        color: white;
        font-size: 14px;
        max-width: 300px;
        word-wrap: break-word;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease-out;
    `;
    
    // 根据类型设置样式
    switch (type) {
        case 'success':
            toast.style.backgroundColor = '#28a745';
            break;
        case 'error':
            toast.style.backgroundColor = '#dc3545';
            break;
        case 'warning':
            toast.style.backgroundColor = '#ffc107';
            toast.style.color = '#212529';
            break;
        default:
            toast.style.backgroundColor = '#17a2b8';
    }
    
    toast.textContent = message;
    document.body.appendChild(toast);
    
    // 3秒后自动移除
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 3000);
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// 随访话术管理
class FollowupScriptManager {
    constructor() {
        this.currentCustomerId = null;
        this.followupTypes = [];
        this.scripts = [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadFollowupTypes();
    }

    bindEvents() {
        // 绑定随访类型选择事件
        $(document).on('change', '#followupTypeSelect', (e) => {
            this.onFollowupTypeChange(e.target.value);
        });

        // 绑定AI生成按钮事件
        $(document).on('click', '#generateAIScriptBtn', (e) => {
            e.preventDefault();
            this.generateAIScript();
        });

        // 绑定保存按钮事件
        $(document).on('click', '#saveScriptBtn', (e) => {
            e.preventDefault();
            this.saveScript();
        });

        // 绑定删除按钮事件
        $(document).on('click', '.delete-script-btn', (e) => {
            e.preventDefault();
            const scriptId = $(e.target).data('script-id');
            this.deleteScript(scriptId);
        });

        // 绑定编辑按钮事件
        $(document).on('click', '.edit-script-btn', (e) => {
            e.preventDefault();
            const scriptId = $(e.target).data('script-id');
            this.editScript(scriptId);
        });
    }

    // 设置当前客户ID
    setCustomerId(customerId) {
        this.currentCustomerId = customerId;
        if (customerId) {
            this.loadCustomerScripts(customerId);
        }
    }

    // 1. 获取随访类型接口调用
    async loadFollowupTypes() {
        try {
            const response = await fetch('/ai-script/followup-types', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            this.followupTypes = data.data || [];
            this.renderFollowupTypeOptions();
        } catch (error) {
            console.error('获取随访类型失败:', error);
            this.showError('获取随访类型失败，请稍后重试');
        }
    }

    // 渲染随访类型选项
    renderFollowupTypeOptions() {
        // 更新主要的随访类型选择器
        const select = $('#followupTypeSelect');
        select.empty();
        select.append('<option value="">请选择随访类型</option>');
        
        // 更新AI模态框中的随访类型选择器
        const aiSelect = document.getElementById('ai-script-followup-type');
        if (aiSelect) {
            aiSelect.innerHTML = '';
            aiSelect.appendChild(document.createElement('option'));
            
            this.followupTypes.forEach(type => {
                // 为主要的随访类型选择器添加选项
                select.append(`<option value="${type.id}">${type.name}</option>`);
                
                // 为AI模态框的随访类型选择器添加选项
                const option = document.createElement('option');
                option.value = type.id;
                option.textContent = type.name;
                aiSelect.appendChild(option);
            });
        } else {
            // 如果AI模态框的选择器不存在，只更新主要的
            this.followupTypes.forEach(type => {
                select.append(`<option value="${type.id}">${type.name}</option>`);
            });
        }
    }

    // 2. 根据客户获取随访话术接口调用
    async loadCustomerScripts(customerId) {
        try {
            const response = await fetch(`/api/followup/scripts/customer/${customerId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            this.scripts = data.data || [];
            this.renderScriptsList();
        } catch (error) {
            console.error('获取客户随访话术失败:', error);
            this.showError('获取客户随访话术失败，请稍后重试');
        }
    }

    // 渲染随访话术列表
    renderScriptsList() {
        const container = $('#scriptsList');
        container.empty();

        if (this.scripts.length === 0) {
            container.html('<p class="text-muted">暂无随访话术</p>');
            return;
        }

        this.scripts.forEach(script => {
            const scriptHtml = `
                <div class="script-item mb-3 p-3 border rounded" data-script-id="${script.id}">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <h6 class="mb-2">${script.followupTypeName || '未知类型'}</h6>
                            <p class="mb-2 text-muted">${script.content}</p>
                            <small class="text-muted">
                                创建时间: ${this.formatDate(script.createdAt)}
                                ${script.updatedAt !== script.createdAt ? ` | 更新时间: ${this.formatDate(script.updatedAt)}` : ''}
                            </small>
                        </div>
                        <div class="btn-group ml-2">
                            <button class="btn btn-sm btn-outline-primary edit-script-btn" data-script-id="${script.id}">
                                <i class="fas fa-edit"></i> 编辑
                            </button>
                            <button class="btn btn-sm btn-outline-danger delete-script-btn" data-script-id="${script.id}">
                                <i class="fas fa-trash"></i> 删除
                            </button>
                        </div>
                    </div>
                </div>
            `;
            container.append(scriptHtml);
        });
    }

    // 3. AI生成随访话术接口调用
    async generateAIScript() {
        const followupTypeId = $('#followupTypeSelect').val();
        const customerInfo = $('#customerInfo').val();
        const additionalNotes = $('#additionalNotes').val();

        if (!followupTypeId) {
            this.showError('请先选择随访类型');
            return;
        }

        if (!customerInfo.trim()) {
            this.showError('请填写客户基本信息');
            return;
        }

        // 显示加载状态
        const generateBtn = $('#generateAIScriptBtn');
        const originalText = generateBtn.html();
        generateBtn.html('<i class="fas fa-spinner fa-spin"></i> 生成中...');
        generateBtn.prop('disabled', true);

        try {
            const response = await fetch('/api/followup/scripts/generate-ai', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getAuthToken()}`
                },
                body: JSON.stringify({
                    customerId: this.currentCustomerId,
                    followupTypeId: followupTypeId,
                    customerInfo: customerInfo,
                    additionalNotes: additionalNotes
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.success) {
                $('#generatedScript').val(data.data.script);
                this.showSuccess('AI随访话术生成成功！');
            } else {
                throw new Error(data.message || '生成失败');
            }
        } catch (error) {
            console.error('AI生成随访话术失败:', error);
            this.showError('AI生成随访话术失败: ' + error.message);
        } finally {
            // 恢复按钮状态
            generateBtn.html(originalText);
            generateBtn.prop('disabled', false);
        }
    }

    // 随访类型变化处理
    onFollowupTypeChange(typeId) {
        if (typeId) {
            // 可以在这里加载该类型的模板或示例
            console.log('选择的随访类型:', typeId);
        }
    }

    // 保存随访话术
    async saveScript() {
        const followupTypeId = $('#followupTypeSelect').val();
        const scriptContent = $('#generatedScript').val();

        if (!followupTypeId) {
            this.showError('请选择随访类型');
            return;
        }

        if (!scriptContent.trim()) {
            this.showError('请填写随访话术内容');
            return;
        }

        try {
            const response = await fetch('/api/followup/scripts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getAuthToken()}`
                },
                body: JSON.stringify({
                    customerId: this.currentCustomerId,
                    followupTypeId: followupTypeId,
                    content: scriptContent
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.success) {
                this.showSuccess('随访话术保存成功！');
                // 重新加载话术列表
                this.loadCustomerScripts(this.currentCustomerId);
                // 清空表单
                $('#generatedScript').val('');
            } else {
                throw new Error(data.message || '保存失败');
            }
        } catch (error) {
            console.error('保存随访话术失败:', error);
            this.showError('保存随访话术失败: ' + error.message);
        }
    }

    // 删除随访话术
    async deleteScript(scriptId) {
        if (!confirm('确定要删除这条随访话术吗？')) {
            return;
        }

        try {
            const response = await fetch(`/api/followup/scripts/${scriptId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getAuthToken()}`
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.success) {
                this.showSuccess('随访话术删除成功！');
                // 重新加载话术列表
                this.loadCustomerScripts(this.currentCustomerId);
            } else {
                throw new Error(data.message || '删除失败');
            }
        } catch (error) {
            console.error('删除随访话术失败:', error);
            this.showError('删除随访话术失败: ' + error.message);
        }
    }

    // 编辑随访话术
    editScript(scriptId) {
        const script = this.scripts.find(s => s.id === scriptId);
        if (!script) {
            this.showError('未找到要编辑的随访话术');
            return;
        }

        // 填充表单
        $('#followupTypeSelect').val(script.followupTypeId);
        $('#generatedScript').val(script.content);
        
        // 滚动到表单区域
        $('#scriptForm').get(0).scrollIntoView({ behavior: 'smooth' });
    }

    // 获取认证token
    getAuthToken() {
        // 从localStorage或cookie中获取token
        return localStorage.getItem('authToken') || '';
    }

    // 显示成功消息
    showSuccess(message) {
        // 使用Bootstrap toast或alert显示成功消息
        if (typeof toastr !== 'undefined') {
            toastr.success(message);
        } else {
            alert(message);
        }
    }

    // 显示错误消息
    showError(message) {
        // 使用Bootstrap toast或alert显示错误消息
        if (typeof toastr !== 'undefined') {
            toastr.error(message);
        } else {
            alert(message);
        }
    }

    // 格式化日期
    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleString('zh-CN');
    }
}

// 初始化随访话术管理器
$(document).ready(function() {
    window.followupScriptManager = new FollowupScriptManager();
    
    // 如果有客户ID，设置到管理器中
    const customerId = $('#customerId').val();
    if (customerId) {
        window.followupScriptManager.setCustomerId(customerId);
    }
});

// 导出供其他模块使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FollowupScriptManager;
}

/**
 * 测试弹窗显示功能
 */
function testScriptDisplay() {
    console.log('测试弹窗功能...');
    
    // 等待DOM完全加载
    if (document.readyState !== 'complete') {
        console.log('DOM未完全加载，等待加载完成...');
        setTimeout(testScriptDisplay, 100);
        return;
    }
    
    // 检查AI话术模态框
    const aiScriptModal = document.getElementById('aiScriptModal');
    if (aiScriptModal) {
        console.log('测试 - 找到AI话术模态框');
        
        // 显示模态框
        const modal = new bootstrap.Modal(aiScriptModal);
        modal.show();
        
        // 预填充测试数据
        const followupType = document.getElementById('ai-script-followup-type');
        const tone = document.getElementById('ai-script-tone');
        const length = document.getElementById('ai-script-length');
        const focus = document.getElementById('ai-script-focus');
        const requirements = document.getElementById('ai-script-requirements');
        
        if (followupType) followupType.value = '常规检后随访';
        if (tone) tone.value = 'friendly';
        if (length) length.value = 'short';
        if (focus) focus.value = 'lifestyle';
        if (requirements) requirements.value = '测试数据：重点关注客户健康状况';
        
        console.log('测试模态框已显示，预填充数据完成');
        showToast('AI话术模态框测试成功！', 'success');
    } else {
        console.error('测试 - 找不到AI话术模态框');
        showToast('找不到AI话术模态框，请检查页面元素', 'error');
    }
}

// 暴露测试函数到全局
window.testScriptDisplay = testScriptDisplay;

// 暴露调试函数到全局
window.debugCustomerId = debugCustomerId;
window.getCurrentCustomerId = getCurrentCustomerId;
window.getCurrentUserInfo = getCurrentUserInfo;
window.initializeCustomerId = initializeCustomerId;

// 页面加载完成后自动加载随访类型选项
document.addEventListener('DOMContentLoaded', function() {
    console.log('页面加载完成，开始加载随访类型选项...');
    
    // 初始化客户ID
    initializeCustomerId();
    
    loadFollowupTypeOptions().catch(error => {
        console.error('页面加载时加载随访类型选项失败:', error);
    });
    
    // 监听AI话术模态框显示事件，检查是否有默认话术
    const aiScriptModal = document.getElementById('aiScriptModal');
    if (aiScriptModal) {
        console.log('找到AI话术模态框，添加事件监听器');
        aiScriptModal.addEventListener('shown.bs.modal', function() {
            console.log('AI话术模态框已显示，检查默认话术...');
            // 延迟一点时间确保DOM完全渲染
            setTimeout(() => {
                checkDefaultScriptAndShowButtons();
            }, 100);
        });
        
        // 也监听模态框打开事件
        aiScriptModal.addEventListener('show.bs.modal', function() {
            console.log('AI话术模态框正在打开...');
        });
    } else {
        console.error('找不到AI话术模态框元素');
    }
});

/**
 * 检查是否有默认话术，如果有则显示按钮
 */
function checkDefaultScriptAndShowButtons() {
    const scriptContent = document.getElementById('ai-script-content');
    const useBtn = document.getElementById('use-ai-script-btn');
    const submitBtn = document.getElementById('submit-ai-script-btn');
    const previewArea = document.getElementById('ai-script-preview');
    
    console.log('=== 检查默认话术开始 ===');
    console.log('话术内容元素:', scriptContent);
    
    if (scriptContent) {
        const content = scriptContent.textContent || scriptContent.innerText || '';
        const trimmedContent = content.trim();
        console.log('话术内容:', content);
        console.log('话术内容长度:', content.length);
        console.log('去除空格后长度:', trimmedContent.length);
        console.log('话术内容是否为空:', !trimmedContent);
        
        if (trimmedContent) {
            console.log('✅ 发现默认话术，显示按钮和预览区域');
            // 确保预览区域可见
            if (previewArea) {
                previewArea.style.display = 'block';
                console.log('预览区域已设置为可见');
            }
            // 显示按钮
            if (useBtn) {
                useBtn.style.display = 'inline-block';
                console.log('✅ 使用按钮已显示');
            } else {
                console.error('❌ 找不到使用按钮元素');
            }
            if (submitBtn) {
                submitBtn.style.display = 'inline-block';
                console.log('✅ 提交按钮已显示');
            } else {
                console.error('❌ 找不到提交按钮元素');
            }
        } else {
            console.log('❌ 话术内容为空，隐藏按钮');
            if (useBtn) useBtn.style.display = 'none';
            if (submitBtn) submitBtn.style.display = 'none';
        }
    } else {
        console.error('❌ 找不到话术内容元素');
    }
    
    console.log('=== 检查默认话术结束 ===');
}

/**
 * 初始化客户ID
 */
function initializeCustomerId() {
    console.log('=== 初始化客户ID开始 ===');
    
    // 1. 检查全局变量
    if (window.currentCustomerId) {
        console.log('✅ 全局变量中已有客户ID:', window.currentCustomerId);
        return;
    }
    
    // 2. 从URL参数获取
    const urlParams = new URLSearchParams(window.location.search);
    const urlCustomerId = urlParams.get('customerId');
    if (urlCustomerId && !isNaN(parseInt(urlCustomerId))) {
        const id = parseInt(urlCustomerId);
        window.currentCustomerId = id;
        console.log('✅ 从URL设置全局客户ID:', id);
        return;
    }
    
    // 3. 从页面元素获取
    const customerIdElement = document.getElementById('customerId') || 
                             document.querySelector('[data-customer-id]') ||
                             document.querySelector('.customer-id');
    if (customerIdElement) {
        const elementValue = customerIdElement.value || customerIdElement.textContent || customerIdElement.dataset.customerId;
        if (elementValue && !isNaN(parseInt(elementValue))) {
            const id = parseInt(elementValue);
            window.currentCustomerId = id;
            console.log('✅ 从页面元素设置全局客户ID:', id);
            return;
        }
    }
    
    // 4. 从页面文本中提取
    const pageText = document.body.textContent;
    const match = pageText.match(/客户[：:]\s*(\d+)/);
    if (match) {
        const id = parseInt(match[1]);
        window.currentCustomerId = id;
        console.log('✅ 从页面文本设置全局客户ID:', id);
        return;
    }
    
    // 5. 使用默认值
    window.currentCustomerId = 3981;
    console.log('⚠️ 使用默认客户ID:', window.currentCustomerId);
    
    console.log('=== 初始化客户ID结束 ===');
}

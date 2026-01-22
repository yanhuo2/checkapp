// ==================== 全局工具函数 ====================

/**
 * 统一消息提示工具
 */
const MessageUtil = {
    /**
     * 显示消息
     * @param {string} message - 消息内容
     * @param {string} type - 消息类型 (info|success|warning|error)
     */
    show(message, type = 'info') {
        if (typeof showMessage === 'function') {
            showMessage(message, type);
        } else if (typeof showToast === 'function') {
            showToast(message, type);
        } else {
            const prefix = { info: 'ℹ️', success: '✅', warning: '⚠️', error: '❌' }[type] || 'ℹ️';
            console.log(`${prefix} ${message}`);
        }
    },

    info(message) { this.show(message, 'info'); },
    success(message) { this.show(message, 'success'); },
    warning(message) { this.show(message, 'warning'); },
    error(message) { this.show(message, 'error'); }
};

/**
 * 统一API调用工具
 */
const APIUtil = {
    /**
     * GET请求
     * @param {string} url - API地址
     * @param {object} options - 额外选项
     * @returns {Promise<any>}
     */
    async get(url, options = {}) {
        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`API GET Error [${url}]:`, error);
            if (!options.silent) {
                MessageUtil.error(`请求失败: ${error.message}`);
            }
            throw error;
        }
    },

    /**
     * POST请求
     * @param {string} url - API地址
     * @param {object} data - 请求数据
     * @param {object} options - 额外选项
     * @returns {Promise<any>}
     */
    async post(url, data, options = {}) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                body: JSON.stringify(data),
                ...options
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`API POST Error [${url}]:`, error);
            if (!options.silent) {
                MessageUtil.error(`请求失败: ${error.message}`);
            }
            throw error;
        }
    }
};

// ==================== 全局变量 ====================

let currentAIScript = null;
let selectedPresetScript = null;
let aiScriptModalInstance = null; // 存储AI话术模态框实例
let pendingFloatingContent = null; // 待传递的浮动编辑器内容

// ==================== 跨标签页同步相关常量和变量 ====================
// 跨标签页同步相关常量
const FLOATING_SCRIPT_STORAGE_KEY = 'floating-script-cross-tab-state';
const SYNC_DEBOUNCE_DELAY = 300; // 防抖延迟（毫秒）

// 跨标签页同步相关变量
let currentTabId = 'tab_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
let syncDebounceTimer = null;
let isRestoringFromStorage = false;
let storageEventListener = null;

// ==================== 浮动框安全边距控制变量 ====================
// 你可以在这里修改不同边的安全边距（单位：像素）
const FLOATING_BOX_MARGIN_LEFT = 40;    // 左边安全边距
const FLOATING_BOX_MARGIN_RIGHT = 40;   // 右边安全边距  
const FLOATING_BOX_MARGIN_TOP = 0;      // 上边安全边距
const FLOATING_BOX_MARGIN_BOTTOM = 0;   // 下边安全边距
// ================================================================

// 全局随访类型映射表
let globalFollowupTypeMap = {};

// 全局AI话术配置缓存
let globalAIScriptConfig = {
    isEnabled: true, // 默认启用（向后兼容）
    isLoaded: false,  // 是否已加载配置
    scriptDialogueGenEnabled: true // 工作台话术生成按钮是否启用，默认启用
};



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

        if (customerId && customerId.toString().trim()) {
            const parsedId = parseInt(customerId);
            if (!isNaN(parsedId)) {
                console.log('从URL获取到客户ID:', parsedId);
                return parsedId;
            }
        }

        return null;
    } catch (error) {
        console.error('获取URL客户ID失败:', error);
        return null;
    }
}

/**
 * 获取当前客户ID，优先从URL获取，如果没有则使用默认值
 * @returns {number} 客户ID
 */
function getCurrentCustomerId() {
    // 1. 从URL参数获取
    const urlCustomerId = getCustomerIdFromUrl();
    if (urlCustomerId !== null) {
        return urlCustomerId;
    }

    // 2. 从全局变量获取
    if (window.currentCustomerId) {
        const parsedId = parseInt(window.currentCustomerId);
        if (!isNaN(parsedId)) {
            console.log('从全局变量获取到客户ID:', parsedId);
            return parsedId;
        }
    }

    // 3. 从页面元素获取
    const customerIdElement = document.getElementById('customerId') ||
        document.querySelector('[data-customer-id]') ||
        document.querySelector('.customer-id');
    if (customerIdElement) {
        const elementValue = customerIdElement.value ||
            customerIdElement.textContent ||
            customerIdElement.dataset.customerId;
        const parsedId = parseInt(elementValue);
        if (!isNaN(parsedId)) {
            console.log('从页面元素获取到客户ID:', parsedId);
            return parsedId;
        }
    }

    // 4. 从页面文本中提取（作为最后的备选方案）
    const pageText = document.body.textContent;
    const match = pageText.match(/客户[：:]\s*(\d+)/);
    if (match) {
        const id = parseInt(match[1]);
        console.log('从页面文本提取到客户ID:', id);
        return id;
    }

    // 5. 如果还是找不到，使用默认值
    console.warn('未找到客户ID，使用默认值3981');
    return 3981;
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

// ==================== 跨标签页同步功能实现 ====================

/**
 * 保存浮动框状态到 localStorage
 * @param {Object} state - 浮动框状态对象
 */
function saveFloatingScriptState(state) {
    try {
        const stateToSave = {
            ...state,
            timestamp: Date.now(),
            activeTabId: currentTabId
        };
        localStorage.setItem(FLOATING_SCRIPT_STORAGE_KEY, JSON.stringify(stateToSave));
        console.log('✅ 浮动框状态已保存:', stateToSave);
    } catch (error) {
        console.error('❌ 保存浮动框状态失败:', error);
    }
}

/**
 * 从 localStorage 获取浮动框状态
 * @returns {Object|null} 浮动框状态对象
 */
function getFloatingScriptState() {
    try {
        const stateData = localStorage.getItem(FLOATING_SCRIPT_STORAGE_KEY);
        if (stateData) {
            const state = JSON.parse(stateData);
            console.log('📋 获取到浮动框状态:', state);
            return state;
        }
        return null;
    } catch (error) {
        console.error('❌ 获取浮动框状态失败:', error);
        return null;
    }
}

/**
 * 清除浮动框状态
 */
function clearFloatingScriptState() {
    try {
        localStorage.removeItem(FLOATING_SCRIPT_STORAGE_KEY);
        console.log('🗑️ 浮动框状态已清除');
    } catch (error) {
        console.error('❌ 清除浮动框状态失败:', error);
    }
}

/**
 * 从URL中提取客户ID
 */
function extractCustomerIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = urlParams.get('customerId') || urlParams.get('customer_id');

    // 如果URL参数中没有，尝试从路径中提取
    if (!customerId) {
        const pathMatch = window.location.pathname.match(/\/customer[s]?\/(\d+)/);
        if (pathMatch) {
            return pathMatch[1];
        }
    }

    return customerId;
}

/**
 * 收集当前浮动框的状态
 * @returns {Object|null} 当前浮动框状态
 */
function collectCurrentFloatingScriptState() {
    const floatingElement = document.getElementById('floating-script');
    if (!floatingElement) {
        return null;
    }

    const floatingEditor = tinymce.get('floating-script-editor');
    const content = floatingEditor ? floatingEditor.getContent() : '';

    // 🔥 新增：获取字体大小
    let fontSize = 14; // 默认值
    if (floatingEditor) {
        const editorBody = floatingEditor.getBody();
        if (editorBody) {
            fontSize = parseInt(window.getComputedStyle(editorBody).fontSize, 10) || 14;
        }
    }

    // 🔥 新增：获取当前客户ID
    const currentCustomerId = extractCustomerIdFromUrl();

    const computedStyle = window.getComputedStyle(floatingElement);

    return {
        isActive: true,
        content: content,
        position: {
            left: parseInt(computedStyle.left, 10) || 20,
            top: parseInt(computedStyle.top, 10) || 20
        },
        size: {
            width: parseInt(computedStyle.width, 10) || 350,
            height: parseInt(computedStyle.height, 10) || 500
        },
        fontSize: fontSize, // 🔥 新增：字体大小
        customerId: currentCustomerId, // 🔥 新增：客户ID
        timestamp: Date.now(),
        activeTabId: currentTabId
    };
}

/**
 * 防抖保存浮动框状态
 */
function debouncedSaveState() {
    if (isRestoringFromStorage) {
        return; // 避免恢复过程中触发保存
    }

    clearTimeout(syncDebounceTimer);
    syncDebounceTimer = setTimeout(() => {
        const currentState = collectCurrentFloatingScriptState();
        if (currentState) {
            saveFloatingScriptState(currentState);
        }
    }, SYNC_DEBOUNCE_DELAY);
}

/**
 * 立即保存浮动框状态（用于内容变化）
 */
function immediateSaveState() {
    if (isRestoringFromStorage) {
        return;
    }

    const currentState = collectCurrentFloatingScriptState();
    if (currentState) {
        saveFloatingScriptState(currentState);
    }
}

/**
 * 检测是否为允许自动恢复浮动话术框的页面（白名单模式）
 * 注意：这个函数只控制刷新后的自动恢复，不影响跨标签页实时同步
 */
function isAllowedFloatingScriptPage() {
    const currentPath = window.location.pathname;

    // 白名单：只有体检对比页面允许刷新后自动恢复浮动框
    if (currentPath.includes('/exam-comparison')) {
        console.log('✅ 体检对比页面，允许刷新后自动恢复浮动框');
        return true;
    }

    console.log('🚫 非体检对比页面，刷新后不自动恢复浮动框（但仍支持跨标签页实时同步）');
    return false;
}

/**
 * 初始化跨标签页监听
 */
function initializeCrossTabSync() {
    // 移除已存在的监听器
    if (storageEventListener) {
        window.removeEventListener('storage', storageEventListener);
    }

    // 创建新的监听器
    storageEventListener = function (e) {
        if (e.key === FLOATING_SCRIPT_STORAGE_KEY && e.newValue) {
            handleCrossTabStateChange(e.newValue);
        } else if (e.key === FLOATING_SCRIPT_STORAGE_KEY && !e.newValue) {
            // 状态被清除，关闭当前浮动框
            handleCrossTabStateClear();
        }
    };

    window.addEventListener('storage', storageEventListener);
    console.log('✅ 跨标签页监听已初始化');
}

/**
 * 处理跨标签页状态变化
 * @param {string} newStateData - 新的状态数据JSON字符串
 */
function handleCrossTabStateChange(newStateData) {
    try {
        const newState = JSON.parse(newStateData);

        // 避免处理自己触发的更新
        if (newState.activeTabId === currentTabId) {
            return;
        }

        console.log('🔄 检测到其他标签页状态变化:', newState);

        // 🔥 新增：验证客户ID是否一致
        if (!validateCustomerId(newState)) {
            console.log('🚫 客户ID不匹配，跳过跨标签页同步');
            return;
        }

        isRestoringFromStorage = true;

        // 如果当前没有浮动框，创建一个
        let floatingElement = document.getElementById('floating-script');
        if (!floatingElement && newState.isActive) {
            createFloatingScriptFromState(newState);
        } else if (floatingElement && newState.isActive) {
            // 更新现有浮动框
            updateFloatingScriptFromState(newState);
        } else if (floatingElement && !newState.isActive) {
            // 关闭浮动框
            closeFloatingScriptSilently();
        }

        setTimeout(() => {
            isRestoringFromStorage = false;
        }, 100);

    } catch (error) {
        console.error('❌ 处理跨标签页状态变化失败:', error);
        isRestoringFromStorage = false;
    }
}

/**
 * 处理跨标签页状态清除
 */
function handleCrossTabStateClear() {
    console.log('🔄 检测到状态被清除，关闭当前浮动框');
    const floatingElement = document.getElementById('floating-script');
    if (floatingElement) {
        closeFloatingScriptSilently();
    }
}

/**
 * 从状态创建浮动框
 * @param {Object} state - 浮动框状态
 */
async function createFloatingScriptFromState(state) {
    console.log('🔄 从状态创建浮动框:', state);

    // 使用现有的创建函数，传入保存的内容
    await createFloatingScript(state.content);

    // 等待创建完成后更新位置、尺寸和字体大小
    setTimeout(() => {
        updateFloatingScriptPositionAndSize(state);

        // 🔥 新增：恢复字体大小
        if (state.fontSize) {
            const floatingEditor = tinymce.get('floating-script-editor');
            if (floatingEditor) {
                const editorBody = floatingEditor.getBody();
                if (editorBody) {
                    floatingEditor.dom.setStyle(editorBody, 'font-size', state.fontSize + 'px');
                    console.log('✅ 浮动框字体大小已恢复:', state.fontSize + 'px');
                }
            }
        }
    }, 200);
}

/**
 * 从状态更新现有浮动框
 * @param {Object} state - 浮动框状态
 */
function updateFloatingScriptFromState(state) {
    console.log('🔄 更新现有浮动框状态:', state);

    // 更新内容
    const floatingEditor = tinymce.get('floating-script-editor');
    if (floatingEditor && state.content !== floatingEditor.getContent()) {
        floatingEditor.setContent(state.content);
        console.log('✅ 浮动框内容已更新');
    }

    // 🔥 新增：更新字体大小
    if (floatingEditor && state.fontSize) {
        const editorBody = floatingEditor.getBody();
        if (editorBody) {
            const currentFontSize = parseInt(window.getComputedStyle(editorBody).fontSize, 10) || 14;
            if (currentFontSize !== state.fontSize) {
                floatingEditor.dom.setStyle(editorBody, 'font-size', state.fontSize + 'px');
                console.log('✅ 浮动框字体大小已更新:', state.fontSize + 'px');
            }
        }
    }

    // 更新位置和尺寸
    updateFloatingScriptPositionAndSize(state);
}

/**
 * 更新浮动框位置和尺寸
 * @param {Object} state - 包含位置和尺寸信息的状态
 */
function updateFloatingScriptPositionAndSize(state) {
    const floatingElement = document.getElementById('floating-script');
    if (!floatingElement) return;

    // 🔥 跨标签页同步优先级最高，总是更新位置和大小
    // 更新位置
    if (state.position) {
        floatingElement.style.left = state.position.left + 'px';
        floatingElement.style.top = state.position.top + 'px';
        console.log('✅ 位置已更新:', state.position);
    }

    // 更新尺寸
    if (state.size) {
        floatingElement.style.width = state.size.width + 'px';
        floatingElement.style.height = state.size.height + 'px';
        console.log('✅ 尺寸已更新:', state.size);
    }

    console.log('✅ 浮动框位置和尺寸已更新（来自跨标签页同步）');
}

/**
 * 静默关闭浮动框（不触发状态同步）
 */
function closeFloatingScriptSilently() {
    const floatingElement = document.getElementById('floating-script');
    if (floatingElement) {
        isRestoringFromStorage = true;

        // 销毁编辑器实例
        const floatingEditor = tinymce.get('floating-script-editor');
        if (floatingEditor) {
            try {
                floatingEditor.destroy();
            } catch (error) {
                console.error('❌ 销毁编辑器实例失败:', error);
            }
        }

        // 移除元素
        floatingElement.remove();
        console.log('✅ 浮动框已静默关闭');

        setTimeout(() => {
            isRestoringFromStorage = false;
        }, 100);
    }
}

/**
 * 验证保存的客户ID是否与当前URL客户ID一致
 */
function validateCustomerId(savedState) {
    const currentCustomerId = extractCustomerIdFromUrl();

    // 如果没有客户ID，允许恢复（通用页面）
    if (!currentCustomerId) {
        console.log('✅ 当前页面无客户ID，允许恢复浮动框状态');
        return true;
    }

    // 如果保存的状态没有客户ID，且当前有客户ID，则不允许恢复
    if (!savedState.customerId && currentCustomerId) {
        console.log('🚫 保存的状态无客户ID，当前页面有客户ID，清除状态');
        return false;
    }

    // 如果客户ID不匹配，不允许恢复
    if (savedState.customerId && savedState.customerId !== currentCustomerId) {
        console.log(`🚫 客户ID不匹配: 保存的[${savedState.customerId}] vs 当前[${currentCustomerId}]，清除状态`);
        return false;
    }

    console.log(`✅ 客户ID匹配: [${currentCustomerId}]，允许恢复浮动框状态`);
    return true;
}

/**
 * 页面加载时检查并恢复浮动框状态
 */
function checkAndRestoreFloatingScriptOnPageLoad() {
    const savedState = getFloatingScriptState();

    if (savedState && savedState.isActive) {
        console.log('🔄 页面加载时发现浮动框状态，开始验证客户ID...');

        // 🔥 新增：验证客户ID
        if (!validateCustomerId(savedState)) {
            console.log('🗑️ 客户ID验证失败，清除保存的状态');
            clearFloatingScriptState();
            return;
        }

        console.log('✅ 客户ID验证通过，开始恢复浮动框...');

        isRestoringFromStorage = true;

        // 恢复浮动框
        createFloatingScriptFromState(savedState).then(() => {
            console.log('✅ 浮动框状态恢复完成');
            setTimeout(() => {
                isRestoringFromStorage = false;
            }, 500);
        }).catch(error => {
            console.error('❌ 恢复浮动框状态失败:', error);
            isRestoringFromStorage = false;
        });
    }
}

// ==================== 从hm-ui-master移植的随访话术功能 ====================

// 初始化脚本生成器
function initializeScriptGenerator() {
    if (window.ScriptGenerator) {
        scriptGenerator = new window.ScriptGenerator();
    } else {
        console.error('ScriptGenerator 未加载');
    }
}

/**
 * 加载工作流配置
 */
async function loadWorkflowConfig() {
    try {
        console.log('开始加载工作流配置...');

        const response = await fetch('/system-config/category/workflow', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const data = await response.json();
            console.log('工作流配置数据:', data);

            // 查找 workflow.script_dialogue_gen 配置项
            const scriptDialogueGenConfig = data.find(item =>
                item.configKey === 'workflow.script_dialogue_gen'
            );

            if (scriptDialogueGenConfig) {
                // 将字符串 "true" 或 "false" 转换为布尔值
                const isEnabled = scriptDialogueGenConfig.configValue === 'true';
                globalAIScriptConfig.scriptDialogueGenEnabled = isEnabled;
                globalAIScriptConfig.isLoaded = true;

                console.log('✅ 工作台话术生成按钮配置:', isEnabled);

                // 应用配置到界面
                applyScriptDialogueGenConfig();
            } else {
                console.warn('未找到 workflow.script_dialogue_gen 配置项，使用默认值 true');
                globalAIScriptConfig.scriptDialogueGenEnabled = true;
                globalAIScriptConfig.isLoaded = true;
                applyScriptDialogueGenConfig();
            }
        } else {
            console.warn('获取工作流配置失败，状态码:', response.status);
            // 失败时使用默认值
            globalAIScriptConfig.scriptDialogueGenEnabled = true;
            globalAIScriptConfig.isLoaded = true;
            applyScriptDialogueGenConfig();
        }
    } catch (error) {
        console.error('加载工作流配置失败:', error);
        // 失败时使用默认值
        globalAIScriptConfig.scriptDialogueGenEnabled = true;
        globalAIScriptConfig.isLoaded = true;
        applyScriptDialogueGenConfig();
    }
}

/**
 * 应用话术生成按钮配置到界面
 */
function applyScriptDialogueGenConfig() {
    // 使用更精确的选择器，选择包含"AI生成话术"文本的按钮
    const buttons = document.querySelectorAll('.btn-ai-generate-old');

    // 遍历找到真正的"AI生成话术"按钮（不是"打开浮动话术"）
    buttons.forEach(btn => {
        if (globalAIScriptConfig.scriptDialogueGenEnabled) {
            btn.style.display = '';
            console.log('✅ AI生成话术按钮已显示');
        } else {
            btn.style.display = 'none';
            console.log('🚫 AI生成话术按钮已隐藏');
        }
    });
}

// 添加模态框事件监听器
document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM加载完成，设置模态框事件监听器');

    // 🔥 加载工作流配置
    loadWorkflowConfig();

    // 🔥 初始化清理：确保页面加载时全局标志为空
    pendingFloatingContent = null;
    console.log('🧹 页面加载时清理全局标志');

    // 监听AI话术模态框的显示和隐藏事件
    const aiScriptModal = document.getElementById('aiScriptModal');
    if (aiScriptModal) {
        aiScriptModal.addEventListener('shown.bs.modal', async function () {
            console.log('AI话术模态框已显示，开始加载数据...');


            try {
                // 1. 立即应用AI话术配置（使用缓存，无延迟）
                console.log('步骤1: 应用AI话术配置');
                applyAIScriptConfig();

                // 2. 加载随访类型选项
                console.log('步骤2: 加载随访类型选项');

                // 3. 获取当前客户ID并加载最新记录
                console.log('步骤3: 加载最新随访记录');
                const customerId = getCustomerIdFromUrl();
                if (customerId) {
                    await loadLatestScriptRecord(customerId);

                    // 加载审批状态
                    if (window.scriptApprovalStatus && typeof window.scriptApprovalStatus.load === 'function') {
                        await window.scriptApprovalStatus.load(customerId);
                    }
                } else {
                    console.log('客户ID未设置，跳过加载最新记录');
                }

                // 4. 检查默认话术并显示按钮
                console.log('步骤4: 检查默认话术');
                setTimeout(() => {
                    checkDefaultScriptAndShowButtons();
                }, 100);

                console.log('✅ AI话术模态框数据加载完成');
            } catch (error) {
                console.error('❌ 模态框显示时加载数据失败:', error);
                showToast('加载数据失败，请刷新页面重试', 'error');
            }
        });

        // 监听模态框隐藏事件，用于清理资源
        aiScriptModal.addEventListener('hidden.bs.modal', function () {
            console.log('AI话术模态框已隐藏');

            // 🔥 安全清理：确保全局标志被清理，避免影响后续操作
            if (pendingFloatingContent) {
                console.log('🧹 模态框关闭时清理待传递内容标志');
                pendingFloatingContent = null;
            }

            // 清理全局实例引用（可选）
            // aiScriptModalInstance = null;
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

        // 调用AI话术模块的随访类型接口
        try {
            const response = await fetch('/ai-script/followup-types', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success && Array.isArray(data.data)) {
                    followupTypes = data.data.map(item => ({
                        id: item.id,
                        name: item.typeName || '未知类型',
                        value: item.typeName || '未知类型',
                        code: item.typeCode || 'unknown',
                        description: item.description || ''
                    }));
                    console.log('成功获取随访类型:', followupTypes);
                } else {
                    console.warn('API返回数据格式不正确:', data);
                }
            } else {
                console.warn(`AI话术API调用失败，状态码: ${response.status}`);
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
                { id: 1, name: '重大阳性检后随访', value: '重大阳性检后随访' },
                { id: 2, name: '常规检后随访', value: '常规检后随访' }
            ];
            console.log('使用默认随访类型选项');
        }

        // 更新全局随访类型映射表
        globalFollowupTypeMap = {};
        followupTypes.forEach(type => {
            globalFollowupTypeMap[type.name] = type.id;
        });
        console.log('全局随访类型映射表已更新:', globalFollowupTypeMap);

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
        // 创建或重用模态框实例
        if (!aiScriptModalInstance) {
            aiScriptModalInstance = new bootstrap.Modal(aiScriptModal);
        }
        aiScriptModalInstance.show();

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
        await loadFollowupTypeOptions();

        // 根据客户信息预填充表单
        const followupType = document.getElementById('ai-script-followup-type');
        const tone = document.getElementById('ai-script-tone');
        const length = document.getElementById('ai-script-length');
        const focus = document.getElementById('ai-script-focus');
        const requirements = document.getElementById('ai-script-requirements');

        if (followupType) {
            // 根据客户健康状况选择合适的随访类型
            const availableTypes = Object.keys(globalFollowupTypeMap);
            if (availableTypes.length > 0) {
                if (customer.healthStatus && customer.healthStatus.includes('异常')) {
                    // 查找包含"重大阳性"或"异常"的随访类型
                    const criticalType = availableTypes.find(type =>
                        type.includes('重大阳性') || type.includes('异常') || type.includes('阳性')
                    );
                    followupType.value = criticalType || availableTypes[0];
                } else {
                    // 查找包含"常规"或"普通"的随访类型
                    const regularType = availableTypes.find(type =>
                        type.includes('常规') || type.includes('普通') || type.includes('一般')
                    );
                    followupType.value = regularType || availableTypes[0];
                }
            }
        }

        if (tone) tone.value = 'professional';
        if (length) length.value = 'short';
        if (focus) focus.value = 'medical';

        if (requirements) {
            // 不再设置默认值，让用户自主填写补充要求
            requirements.value = '';
        }

        const customerId = getCustomerIdFromUrl()

        // 获取最新随访话术记录
        await loadLatestScriptRecord(customerId);

    } catch (error) {
        console.error('预填充表单失败:', error);
        showToast('预填充表单失败，请稍后重试', 'error');
    }
}

/**
 * 获取客户最新随访话术记录
 */
async function loadLatestScriptRecord(customerId) {
    try {
        console.log('开始获取客户最新随访话术记录，客户ID:', customerId);

        // 🔥 检查是否有待传递的浮动编辑器内容
        if (pendingFloatingContent) {
            console.log('🔄 检测到待传递的浮动编辑器内容，跳过接口调用');

            // 直接设置内容到编辑器
            const scriptEditor = tinymce.get('ai-script-content');
            if (scriptEditor) {
                scriptEditor.setContent(pendingFloatingContent);
                console.log('✅ 浮动编辑器内容已设置到弹窗编辑器');

                // 更新按钮状态
                checkDefaultScriptAndShowButtons();

                // 清理全局标志
                pendingFloatingContent = null;
                console.log('✅ 已清理待传递内容标志');
            } else {
                console.error('❌ 找不到 ai-script-content 元素');
                // 即使找不到编辑器也要清理标志，避免影响后续操作
                pendingFloatingContent = null;
                console.log('✅ 已清理待传递内容标志（编辑器未找到）');
            }
            return;
        }

        const response = await fetch(`/ai-script/customer/${customerId}/scripts`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const data = await response.json();
            console.log('获取到随访话术记录:', data);

            if (data.success && data.data) {
                // 获取最新的一条记录
                const latestRecord = data.data;
                console.log('最新随访话术记录:', latestRecord);


                // 检查是否有 generatedContent 字段
                if (latestRecord.generatedContent) {
                    try {
                        // 解析 generatedContent 中的 JSON 数据
                        const contentData = (latestRecord.generatedContent);

                        // 提取 script 字段
                        if (contentData) {
                            // 显示话术预览
                            const scriptEditor = tinymce.get('ai-script-content');
                            if (scriptEditor) {
                                scriptEditor.setContent(contentData);
                                console.log('✅ 话术预览已显示');

                                // 更新按钮状态
                                checkDefaultScriptAndShowButtons();

                                // 加载模态框中的审批状态
                                if (window.scriptApprovalStatus && typeof window.scriptApprovalStatus.loadModal === 'function') {
                                    await window.scriptApprovalStatus.loadModal(latestRecord.id);
                                }
                            } else {
                                console.error('❌ 找不到 ai-script-content 元素');
                            }
                        } else {
                            console.log('generatedContent 中没有 script 字段');
                            hideScriptPreview();
                        }
                    } catch (parseError) {
                        console.error('解析 generatedContent JSON 失败:', parseError);
                        console.log('generatedContent 内容:', latestRecord.generatedContent);
                        hideScriptPreview();
                    }
                } else {
                    console.log('记录中没有 generatedContent 字段');
                    hideScriptPreview();
                }
            } else {
                console.log('没有找到随访话术记录');
                hideScriptPreview();
            }
        } else {
            console.warn(`获取随访话术记录失败，状态码: ${response.status}`);
            hideScriptPreview();
        }
    } catch (error) {
        console.error('获取随访话术记录时发生错误:', error);
        hideScriptPreview();
    }
}

/**
 * 显示最新的话术记录
 * @param {object} record - 话术记录对象
 */
function displayLatestScriptRecord(record) {
    console.log('显示最新话术记录:', record);

    if (!record) {
        console.warn('没有可显示的话术记录');
        return;
    }

    try {
        // 如果有生成的内容，显示在话术预览区域
        if (record.generatedContent) {
            const scriptContent = document.getElementById('ai-script-content');
            if (scriptContent) {
                // 尝试解析内容
                let contentToShow = '';
                if (typeof record.generatedContent === 'string') {
                    try {
                        const parsed = JSON.parse(record.generatedContent);
                        contentToShow = parsed.script || parsed.content || record.generatedContent;
                    } catch (e) {
                        contentToShow = record.generatedContent;
                    }
                } else {
                    contentToShow = record.generatedContent.script || record.generatedContent.content || JSON.stringify(record.generatedContent);
                }

                scriptContent.value = contentToShow;
                console.log('话术记录已显示在预览区域');
            }
        }

        // 更新按钮状态
        if (typeof checkDefaultScriptAndShowButtons === 'function') {
            checkDefaultScriptAndShowButtons();
        }

        // 获取并显示最新审核信息
        if (record.id) {
            displayLatestAuditInfo(record.id);
        }
    } catch (error) {
        console.error('显示话术记录时发生错误:', error);
    }
}

/**
 * 显示最新审核信息
 * @param {number} scriptId - 话术ID
 */
async function displayLatestAuditInfo(scriptId) {
    try {
        // 查找或创建审核信息显示区域
        let auditInfoDiv = document.getElementById('latest-audit-info');
        if (!auditInfoDiv) {
            // 在话术内容下方创建审核信息区域
            const scriptPreview = document.getElementById('ai-script-preview');
            if (scriptPreview) {
                auditInfoDiv = document.createElement('div');
                auditInfoDiv.id = 'latest-audit-info';
                auditInfoDiv.className = 'mt-2';
                scriptPreview.appendChild(auditInfoDiv);
            } else {
                return;
            }
        }

        // 获取最新审核记录
        if (window.scriptAudit && typeof window.scriptAudit.getLatestAudit === 'function') {
            const result = await window.scriptAudit.getLatestAudit(scriptId);

            if (result.success && result.data) {
                const audit = result.data;
                const statusClass = audit.isApproved ? 'text-success' : 'text-danger';
                const statusIcon = audit.isApproved ? 'fa-check-circle' : 'fa-times-circle';
                const statusText = audit.isApproved ? '通过' : '不通过';

                auditInfoDiv.innerHTML = `
                    <div class="alert alert-info alert-sm mb-0">
                        <i class="fas fa-info-circle me-1"></i>
                        <strong>最新审核：</strong>
                        <span class="${statusClass} fw-bold">
                            <i class="fas ${statusIcon} me-1"></i>${audit.auditorName} - ${statusText}
                        </span>
                        <span class="text-muted ms-2">${new Date(audit.auditTime).toLocaleString('zh-CN')}</span>
                        ${audit.auditComments ? `<br><small class="text-muted">审核意见：${audit.auditComments}</small>` : ''}
                    </div>
                `;
            } else {
                auditInfoDiv.innerHTML = '';
            }
        }
    } catch (error) {
        console.error('显示审核信息失败:', error);
    }
}

/**
 * 格式化话术记录
 * @param {object} record - 话术记录对象
 * @returns {string} 格式化后的话术内容
 */
function formatScriptRecord(record) {
    if (!record) {
        return '';
    }

    try {
        // 如果有生成的内容，格式化显示
        if (record.generatedContent) {
            let content = '';

            if (typeof record.generatedContent === 'string') {
                try {
                    const parsed = JSON.parse(record.generatedContent);
                    content = parsed.script || parsed.content || record.generatedContent;
                } catch (e) {
                    content = record.generatedContent;
                }
            } else {
                content = record.generatedContent.script || record.generatedContent.content || JSON.stringify(record.generatedContent);
            }

            // 添加记录信息
            const recordInfo = `生成时间: ${record.createdAt || '未知'}\n随访类型: ${record.followupType || '未知'}\n\n`;
            return recordInfo + content;
        }

        return record.content || JSON.stringify(record);
    } catch (error) {
        console.error('格式化话术记录时发生错误:', error);
        return record.content || '无法格式化记录';
    }
}

/**
 * 隐藏话术预览区域
 */
function hideScriptPreview() {
    const scriptEditor = tinymce.get('ai-script-content');
    if (scriptEditor) {
        scriptEditor.setContent('');
        console.log('话术预览已清空');

        // 更新按钮状态
        checkDefaultScriptAndShowButtons();
    } else {
        console.error('❌ 找不到 ai-script-content 元素');
    }
}

/**
 * 清除话术预览
 */
function clearScriptPreview() {
    console.log('清除话术预览');

    // 清空话术内容区域
    const scriptEditor = tinymce.get('ai-script-content');
    if (scriptEditor) {
        scriptEditor.setContent('');
        console.log('话术内容已清空');
    }

    // 清空其他相关区域
    const scriptPreview = document.getElementById('script-preview');
    if (scriptPreview) {
        scriptPreview.style.display = 'none';
    }

    // 重置当前话术
    if (typeof window !== 'undefined') {
        window.currentAIScript = null;
    }

    // 更新按钮状态
    if (typeof checkDefaultScriptAndShowButtons === 'function') {
        checkDefaultScriptAndShowButtons();
    }

    console.log('话术预览已完全清除');
}

/**
 * 提交AI话术
 */
function submitAIScript() {
    console.log('提交AI话术');

    try {
        const scriptEditor = tinymce.get('ai-script-content');
        if (!scriptEditor || !scriptEditor.getContent().trim()) {
            console.warn('没有可提交的话术内容');
            if (typeof showMessage === 'function') {
                showMessage('请先生成话术内容', 'warning');
            }
            return;
        }

        const scriptText = scriptContent.value.trim();
        console.log('准备提交的话术内容:', scriptText);

        // 这里可以添加提交逻辑，比如保存到数据库
        // 目前只是模拟提交成功
        if (typeof showMessage === 'function') {
            showMessage('话术提交成功', 'success');
        }

        // 可以触发其他相关操作
        if (typeof useAIScript === 'function') {
            useAIScript();
        }

        console.log('AI话术提交完成');
        return true;

    } catch (error) {
        console.error('提交AI话术时发生错误:', error);
        if (typeof showMessage === 'function') {
            showMessage('提交失败: ' + error.message, 'error');
        }
        return false;
    }
}

/**
 * 调用AI生成话术接口（支持统一工作流和传统接口）
 * @param {object} params - 生成参数
 * @param {string} params.followupType - 随访类型
 * @param {string} params.tone - 话术语调
 * @param {string} params.length - 话术长度
 * @param {string} params.focus - 重点内容
 * @param {string} params.requirements - 补充要求
 * @param {boolean} params.useUnifiedWorkflow - 是否使用统一工作流（默认true）
 * @returns {Promise<string>} 生成的话术内容
 */
async function callAIGenerateScript(params) {
    // 默认使用统一工作流，可以通过参数控制
    const useUnifiedWorkflow = params.useUnifiedWorkflow !== false;

    if (useUnifiedWorkflow) {
        return await callUnifiedWorkflowScript(params);
    } else {
        return await callLegacyAIScript(params);
    }
}

/**
 * 调用统一工作流生成话术
 * @param {object} params - 生成参数
 * @returns {Promise<string>} 生成的话术内容
 */
async function callUnifiedWorkflowScript(params) {
    try {
        console.log('调用AI生成话术接口，参数:', params);

        // 获取当前客户信息
        const customerId = getCustomerIdFromUrl();
        const customer = getCustomerInfoFromPage(customerId);

        if (!customer) {
            throw new Error('无法获取客户信息');
        }

        // 使用全局随访类型映射表
        const followupTypeMap = globalFollowupTypeMap;

        // 获取最新订单ID（需要实现这个函数，或从页面获取）
        const orderId = await getLatestOrderId(customerId);
        if (!orderId) {
            throw new Error('无法获取客户的订单信息');
        }

        // 准备请求数据，调用统一工作流接口
        const requestData = {
            orderId: orderId,
            customerId: customerId,
            fieldsInfo: params.fieldsInfo, // 传递拼接后的字段信息给后端AI服务使用
            source: 'manual_click', //  manual_click ==> 手动点击界面调用
            features: {
                skipHealthAnalysis: true,  // 手动调用时跳过健康解读
                skipReferral: true         // 手动调用时跳过转诊建议
            }
        };

        console.log('发送到统一工作流接口的数据:', requestData);

        // 调用统一工作流接口
        const response = await fetch('/api/workflow/process-order', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `AI生成失败，状态码: ${response.status}`);
        }

        const result = await response.json();
        console.log('统一工作流接口返回结果:', result);

        // 检查统一工作流返回结果
        if (result.success) {
            // 优先使用随访话术结果
            if (result.followupScript && result.followupScript.success && result.followupScript.data) {
                console.log('从统一工作流获取随访话术:', result.followupScript.data);
                return result.followupScript.data;
            }
            // 如果随访话术生成失败，但健康分析成功，提示用户
            else if (result.healthAnalysis && result.healthAnalysis.success) {
                throw new Error('随访话术生成失败，但健康分析已完成');
            } else {
                throw new Error('统一工作流未返回有效的随访话术结果');
            }
        } else {
            throw new Error(result.message || result.error || '统一工作流处理失败');
        }

    } catch (error) {
        console.error('调用AI生成话术接口失败:', error);
        throw error;
    }
}

/**
 * 获取选中选项的显示文本
 * @param {string} selectId - select元素的ID
 * @returns {string} 选中选项的显示文本
 */
function getSelectedText(selectId) {
    const selectElement = document.getElementById(selectId);
    if (selectElement && selectElement.selectedIndex !== -1) {
        return selectElement.options[selectElement.selectedIndex].text;
    }
    return selectElement ? selectElement.value : '';
}

/**
 * 生成AI话术
 */
function generateAIScripta() {
    console.log('开始生成AI话术...');

    // 获取表单数据 - 对于语调、长度、重点内容获取显示文本而不是value
    const followupType = document.getElementById('ai-script-followup-type').value;
    const tone = getSelectedText('ai-script-tone');
    const length = getSelectedText('ai-script-length');
    const focus = getSelectedText('ai-script-focus');
    const requirements = document.getElementById('ai-script-requirements').value;

    // 验证必填字段
    if (!followupType || !tone || !length || !focus) {
        showToast('请填写完整的生成参数', 'error');
        return;
    }

    // 使用字段拼接函数
    const fieldsInfo = concatenateAIScriptFields({
        followupType: followupType,
        scriptTone: tone,
        scriptLength: length,
        keyContent: focus,
        supplementaryRequirements: requirements
    });

    console.log('字段拼接结果:', fieldsInfo);

    // 显示生成中状态
    const generateBtn = document.getElementById('generate-ai-script-btn');
    const originalText = generateBtn.innerHTML;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>生成中...';
    generateBtn.disabled = true;

    // 显示生成中状态
    const scriptEditor = tinymce.get('ai-script-content');
    if (scriptEditor) {
        scriptEditor.setContent('正在生成随访话术，请稍候...');
    }

    // 调用AI生成话术接口，传递拼接后的字段信息
    callAIGenerateScript({
        followupType,
        tone,
        length,
        focus,
        requirements,
        fieldsInfo // 传递拼接后的字段信息
    }).then(async (script) => {
        // 显示生成的话术在最新记录区域
        const scriptEditor = tinymce.get('ai-script-content');
        if (scriptEditor) {
            scriptEditor.setContent(script);
            console.log('✅ 话术预览已显示');
        }

        // 恢复生成按钮
        generateBtn.innerHTML = originalText;
        generateBtn.disabled = false;

        // 更新按钮状态
        checkDefaultScriptAndShowButtons();

        showToast('随访话术生成成功！', 'success');
        console.log('话术生成完成:', script);

        // 刷新最新记录
        try {
            const customerId = getCustomerIdFromUrl();
            if (customerId) {
                await loadLatestScriptRecord(customerId);
                console.log('✅ 最新记录已刷新');
            }
        } catch (error) {
            console.error('刷新最新记录失败:', error);
        }
    }).catch(error => {
        console.error('AI生成话术失败:', error);

        // 生成失败时，使用本地生成的话术作为备选
        const fallbackScript = generatePersonalizedScript({
            followupType,
            tone,
            length,
            focus,
            requirements
        });

        // 显示备选话术
        const scriptEditor = tinymce.get('ai-script-content');
        if (scriptEditor) {
            scriptEditor.setContent(fallbackScript);
        }

        // 恢复生成按钮
        generateBtn.innerHTML = originalText;
        generateBtn.disabled = false;

        // 更新按钮状态
        checkDefaultScriptAndShowButtons();

        showToast('AI生成失败，使用本地生成的话术', 'warning');
        console.log('使用本地生成的话术:', fallbackScript);
    });
}

/**
 * 使用AI生成的话术
 */
function useAIScript() {
    // 从最新记录区域获取话术内容
    const scriptEditor = tinymce.get('ai-script-content');
    if (scriptEditor && scriptEditor.getContent().trim()) {
        const scriptContent = scriptEditor.getContent(); // 🔥 保留完整内容，包括HTML格式

        console.log('📝 获取到的话术内容:', scriptContent);

        // 关闭模态框
        safeCloseModal('aiScriptModal');

        // 创建浮动话术元素
        createFloatingScript(scriptContent);

        console.log('✅ 话术已使用，模态框已关闭，浮动元素已创建');
    } else {
        showToast('没有可使用的话术内容', 'error');
        console.log('❌ 没有可使用的话术内容');
    }
}

/**
 * 创建浮动话术元素
 * @param {string} scriptContent - 话术内容
 */
async function createFloatingScript(scriptContent) {
    console.log('🔄 开始创建浮动话术元素，内容长度:', scriptContent.length);

    // 🔥 移除已存在的浮动话术元素，并清理TinyMCE实例
    const existingFloat = document.getElementById('floating-script');
    if (existingFloat) {
        console.log('🗑️ 发现已存在的浮动元素，先清理...');

        // 先销毁现有的TinyMCE实例
        const existingEditor = tinymce.get('floating-script-editor');
        if (existingEditor) {
            console.log('🗑️ 销毁现有的浮动编辑器实例...');
            try {
                existingEditor.destroy();
                console.log('✅ 现有浮动编辑器实例已销毁');
            } catch (error) {
                console.error('❌ 销毁现有编辑器实例失败:', error);
            }
        }

        existingFloat.remove();
        console.log('✅ 已移除现有浮动元素');

        // 🔥 等待一小段时间确保DOM完全清理
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    // 创建浮动元素
    const floatingElement = document.createElement('div');
    floatingElement.id = 'floating-script';

    // 🔥 优先检查跨标签页同步的数据，如果有就用它（优先级最高）
    const crossTabState = getFloatingScriptState();
    let layoutToUse = null;

    if (crossTabState && crossTabState.position && crossTabState.size) {
        // 使用跨标签页同步的布局（最新的）
        layoutToUse = {
            left: crossTabState.position.left,
            top: crossTabState.position.top,
            width: crossTabState.size.width,
            height: crossTabState.size.height
        };
        console.log('✅ 使用跨标签页同步的布局:', layoutToUse);
    } else {
        // 如果没有跨标签页同步数据，才使用手动保存的布局
        layoutToUse = getSavedFloatingScriptLayout();
        if (layoutToUse) {
            console.log('✅ 使用手动保存的布局:', layoutToUse);
        }
    }

    // 🔥 如果有保存的布局，使用淡入动画；否则使用从右滑入动画
    const animationStyle = layoutToUse
        ? 'fadeIn 0.3s ease-in-out'
        : 'slideInFromRight 0.4s cubic-bezier(0.4, 0, 0.2, 1)';

    // 使用行内样式确保样式生效
    floatingElement.style.cssText = `
        position: fixed;
        top: ${layoutToUse ? layoutToUse.top : 20}px;
        left: ${layoutToUse ? layoutToUse.left : 'auto'};
        right: ${layoutToUse ? 'auto' : '20px'};
        width: ${layoutToUse ? layoutToUse.width : 460}px;
        height: ${layoutToUse ? layoutToUse.height : 600}px;
        min-width: 460px;
        min-height: 200px;
        background: white;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        z-index: 9999;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 14px;
        animation: ${animationStyle};
    `;

    // 🔥 如果有保存的布局，需要单独设置left（因为cssText中的模板字符串可能有问题）
    if (layoutToUse) {
        floatingElement.style.left = layoutToUse.left + 'px';
        console.log('✅ 在创建时应用保存的布局:', layoutToUse);
    }

    // 设置HTML内容
    floatingElement.innerHTML = `
        <div id="floating-script-header" style="
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 10px 12px;
            border-radius: 8px 8px 0 0;
            cursor: move;
            user-select: none;
        ">
            <!-- 第一行 -->
            
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <!-- 左侧：主要操作按钮 -->
                <div style="display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-grip-vertical" style="opacity: 0.8; font-size: 12px;"></i>
                    <span style="font-weight: 600; font-size: 13px;">随访报告</span>
                </div>
                
                <!-- 右侧：辅助功能按钮 -->
                <div style="display: flex; align-items: center; gap: 4px;">
                    <!-- 提交修改按钮 -->
                    <button onclick="submitAIScriptFromFloating()" style="
                        background: rgba(76, 175, 80, 0.9);
                        border: none;
                        color: white;
                        padding: 5px 12px;
                        border-radius: 4px;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        transition: all 0.2s;
                        font-size: 11px;
                        white-space: nowrap;
                        font-weight: 500;
                    " onmouseover="this.style.background='rgba(76, 175, 80, 1)'; this.style.transform='scale(1.05)'" onmouseout="this.style.background='rgba(76, 175, 80, 0.9)'; this.style.transform='scale(1)'" title="提交修改">
                        <i class="fas fa-save" style="margin-right: 4px; font-size: 10px;"></i>提交修改
                    </button>
                    <!-- 记住位置 -->
                    <button onclick="saveFloatingScriptLayout()" style="
                        background: rgba(255, 255, 255, 0.2);
                        border: none;
                        color: white;
                        padding: 4px 8px;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 10px;
                        transition: all 0.2s;
                    " onmouseover="this.style.background='rgba(255, 255, 255, 0.3)'" onmouseout="this.style.background='rgba(255, 255, 255, 0.2)'" title="保存当前位置和大小">
                        <i class="fas fa-save"></i>
                    </button>
                    
                    <!-- 自动打开 -->
                    <button id="auto-open-toggle-btn" onclick="toggleAutoOpenFloatingScript()" style="
                        background: rgba(255, 255, 255, 0.2);
                        border: none;
                        color: white;
                        padding: 4px 8px;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 10px;
                        transition: all 0.2s;
                    " onmouseover="this.style.background='rgba(255, 255, 255, 0.3)'" onmouseout="this.style.background='rgba(255, 255, 255, 0.2)'" title="切换自动打开">
                        <i class="fas fa-toggle-off"></i>
                    </button>
                    
                    <!-- 字体缩小 -->
                    <button onclick="adjustFloatingScriptFontSize(-5)" style="
                        background: rgba(255, 255, 255, 0.2);
                        border: none;
                        color: white;
                        width: 22px;
                        height: 22px;
                        border-radius: 4px;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 11px;
                        transition: all 0.2s;
                    " onmouseover="this.style.background='rgba(255, 255, 255, 0.3)'" onmouseout="this.style.background='rgba(255, 255, 255, 0.2)'" title="缩小文字">
                        A-
                    </button>
                    
                    <!-- 字体放大 -->
                    <button onclick="adjustFloatingScriptFontSize(5)" style="
                        background: rgba(255, 255, 255, 0.2);
                        border: none;
                        color: white;
                        width: 22px;
                        height: 22px;
                        border-radius: 4px;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 11px;
                        transition: all 0.2s;
                    " onmouseover="this.style.background='rgba(255, 255, 255, 0.3)'" onmouseout="this.style.background='rgba(255, 255, 255, 0.2)'" title="放大文字">
                        A+
                    </button>
                    
                    <!-- 关闭按钮 -->
                    <button onclick="closeFloatingScript()" style="
                        background: rgba(255, 255, 255, 0.2);
                        border: none;
                        color: white;
                        width: 22px;
                        height: 22px;
                        border-radius: 4px;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 11px;
                        transition: all 0.2s;
                    " onmouseover="this.style.background='rgba(255, 255, 255, 0.3)'" onmouseout="this.style.background='rgba(255, 255, 255, 0.2)'" title="关闭">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        </div>
        
        <!-- 编辑器容器 -->
        <div style="
            padding: 16px;
            height: calc(100% - ${window.scriptApprovalStatus.__SYSTEM_CONFIG_AUDIT_STATUS ? '95px' : '57px'});
            overflow: hidden;
            background: #fafafa;
            border-radius: 0 0 8px 8px;
        ">
            <div id="floating-script-editor" style="
                background: white;
                border-radius: 6px;
                border: 1px solid #e8e8e8;
                height: 100%;
                box-sizing: border-box;
            "></div>
        </div>

        <!-- 第三行：审批人信息 -->
        ${window.scriptApprovalStatus.__SYSTEM_CONFIG_AUDIT_STATUS ? `
            <div style="
                display: flex;
                padding: 10px 12px;
                background-color: #6e67c9;
                justify-content: end;
                align-items: center;
                gap: 6px;
                font-size: 11px;
                border-radius: 0 0 8px 8px;
                ">
            <!-- 提交审核按钮 -->
                    <button onclick="auditAIScriptFromFloating()" style="
                        background: rgba(255, 152, 0, 0.9);
                        border: none;
                        color: white;
                        padding: 5px 12px;
                        border-radius: 4px;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        transition: all 0.2s;
                        font-size: 11px;
                        white-space: nowrap;
                        font-weight: 500;
                    " onmouseover="this.style.background='rgba(255, 152, 0, 1)'; this.style.transform='scale(1.05)'" onmouseout="this.style.background='rgba(255, 152, 0, 0.9)'; this.style.transform='scale(1)'" title="提交审核">
                        <i class="fas fa-clipboard-check" style="margin-right: 4px; font-size: 10px;"></i>提交审核
                    </button>
                    <div id="floating-audit-status" style="display: flex; align-items: center; gap: 6px; font-size: 11px;">
                        <!-- 最近审批人信息将在这里动态加载 -->
                    </div>
                </div>
        ` : ''}


        <!-- 调整尺寸的控制点 -->
        <!-- 边缘控制点 -->
        <div class="resize-handle resize-left" style="
            position: absolute;
            left: 0;
            top: 8px;
            bottom: 8px;
            width: 4px;
            cursor: w-resize;
            background: transparent;
        "></div>
        <div class="resize-handle resize-right" style="
            position: absolute;
            right: 0;
            top: 8px;
            bottom: 8px;
            width: 4px;
            cursor: e-resize;
            background: transparent;
        "></div>
        <div class="resize-handle resize-top" style="
            position: absolute;
            top: 0;
            left: 8px;
            right: 8px;
            height: 4px;
            cursor: n-resize;
            background: transparent;
        "></div>
        <div class="resize-handle resize-bottom" style="
            position: absolute;
            bottom: 0;
            left: 8px;
            right: 8px;
            height: 4px;
            cursor: s-resize;
            background: transparent;
        "></div>
        
        <!-- 角落控制点 -->
        <div class="resize-handle resize-top-left" style="
            position: absolute;
            top: 0;
            left: 0;
            width: 8px;
            height: 8px;
            cursor: nw-resize;
            background: transparent;
        "></div>
        <div class="resize-handle resize-top-right" style="
            position: absolute;
            top: 0;
            right: 0;
            width: 8px;
            height: 8px;
            cursor: ne-resize;
            background: transparent;
        "></div>
        <div class="resize-handle resize-bottom-left" style="
            position: absolute;
            bottom: 0;
            left: 0;
            width: 8px;
            height: 8px;
            cursor: sw-resize;
            background: transparent;
        "></div>
        <div class="resize-handle resize-bottom-right" style="
            position: absolute;
            bottom: 0;
            right: 0;
            width: 8px;
            height: 8px;
            cursor: se-resize;
            background: transparent;
        "></div>
    `;

    // 添加动画样式
    const style = document.createElement('style');
    style.textContent = `
    @keyframes slideInFromRight {
            from {
                transform: translateX(100%) scale(0.9);
            opacity: 0;
        }
            to {
            transform: translateX(0) scale(1);
            opacity: 1;
        }
    }

    @keyframes slideOutToRight {
            from {
            transform: translateX(0) scale(1);
            opacity: 1;
        }
            to {
                transform: translateX(100%) scale(0.9);
            opacity: 0;
        }
    }

    /* 淡入动画（用于有保存位置的情况） */
    @keyframes fadeIn {
            from {
            opacity: 0;
        }
            to {
            opacity: 1;
        }
    }

    /* 关闭动画类 */
        #floating-script.closing {
            animation: slideOutToRight 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards !important;
    }
        
        .resize-handle:hover {
            background: rgba(102, 126, 234, 0.3) !important;
    }
    `;
    document.head.appendChild(style);

    // 添加到页面
    document.body.appendChild(floatingElement);

    // 🔥 更新自动打开按钮状态（延迟确保DOM完全渲染）
    setTimeout(() => {
        const autoOpenState = getAutoOpenState();
        console.log('🔄 初始化按钮状态，自动打开状态:', autoOpenState);
        updateAutoOpenButtonState(autoOpenState);
    }, 300);

    // 初始化拖拽功能
    initializeDragFunctionality(floatingElement);

    // 初始化调整尺寸功能
    initializeResizeFunctionality(floatingElement);

    // 🔥 初始化浮动元素富文本编辑器，增强内容传递逻辑
    setTimeout(() => {
        console.log('🔧 开始初始化浮动编辑器，内容长度:', scriptContent.length);
        console.log('🔧 传递的内容预览:', scriptContent.substring(0, 100) + '...');

        initializeFloatingEditor(scriptContent).then(() => {
            console.log('✅ 浮动元素富文本编辑器已初始化完成');

            // 🔥 增强内容设置逻辑，多次尝试确保内容正确传递
            let retryCount = 0;
            const maxRetries = 5;

            const ensureContent = () => {
                const floatingEditor = tinymce.get('floating-script-editor');
                if (floatingEditor && scriptContent) {
                    const currentContent = floatingEditor.getContent() || '';
                    console.log(`🔄 第${retryCount + 1}次检查内容，当前长度:`, currentContent.length);

                    // 如果内容为空或与期望内容不匹配，重新设置
                    if (currentContent.trim() === '' || currentContent.length < scriptContent.length * 0.8) {
                        console.log('🔄 内容不匹配，重新设置...');
                        floatingEditor.setContent(scriptContent);

                        // 等待一小段时间后再次检查
                        if (retryCount < maxRetries) {
                            retryCount++;
                            setTimeout(ensureContent, 200);
                        } else {
                            console.log('✅ 内容设置完成（达到最大重试次数）');
                        }
                    } else {
                        console.log('✅ 浮动编辑器内容已正确设置，长度:', currentContent.length);
                    }
                } else {
                    console.error('❌ 无法获取浮动编辑器实例或内容为空');
                }
            };

            // 立即开始内容设置
            ensureContent();

            // 加载审批状态到浮动框标题栏
            const customerId = getCustomerIdFromUrl();
            if (customerId && window.scriptApprovalStatus) {
                loadFloatingScriptApprovalStatus(customerId);
            }

        }).catch(error => {
            console.error('❌ 浮动编辑器初始化失败:', error);
        });
    }, 100);

    console.log('✅ 浮动话术元素已创建');

    // 🔥 新增：保存初始状态到跨标签页存储
    setTimeout(() => {
        const initialState = collectCurrentFloatingScriptState();
        if (initialState) {
            saveFloatingScriptState(initialState);
        }
    }, 500);
}

/**
 * 关闭浮动话术元素
 */
function closeFloatingScript() {
    // 🔥 新增：清除跨标签页状态
    clearFloatingScriptState();

    const floatingElement = document.getElementById('floating-script');
    if (floatingElement) {
        console.log('🔄 开始关闭浮动话术元素...');

        // 🔥 在关闭前获取浮动编辑器中的内容
        let floatingContent = '';
        const floatingEditor = tinymce.get('floating-script-editor');
        if (floatingEditor) {
            floatingContent = floatingEditor.getContent() || '';
            console.log('📝 获取浮动编辑器内容，长度:', floatingContent.length);
        }

        // 🔥 设置全局标志，表示要传递内容
        if (floatingContent.trim()) {
            pendingFloatingContent = floatingContent;
            console.log('✅ 已设置待传递内容标志');
        }

        // 添加关闭动画
        floatingElement.classList.add('closing');

        // 等待动画完成后移除元素
        setTimeout(() => {
            floatingElement.remove();

            // 🔥 销毁TinyMCE编辑器实例
            if (floatingEditor) {
                console.log('🗑️ 销毁浮动编辑器TinyMCE实例...');
                try {
                    floatingEditor.destroy();
                    console.log('✅ 浮动编辑器TinyMCE实例已销毁');
                } catch (error) {
                    console.error('❌ 销毁浮动编辑器实例失败:', error);
                }
            } else {
                console.log('⚠️ 没有找到浮动编辑器实例');
            }

            console.log('✅ 浮动话术元素已关闭');

            // 🔥 已禁用：关闭浮动框后自动打开AI随访话术弹窗
            // console.log('🔄 准备打开AI随访话术弹窗...');
            // openAIScriptModalWithContent();

        }, 300); // 与动画时长一致
    } else {
        console.log('⚠️ 没有找到浮动话术元素');
    }
}

/**
 * 打开AI随访话术弹窗
 */
function openAIScriptModalWithContent() {
    console.log('🔄 开始打开AI随访话术弹窗...');

    // 使用已有的AI话术模态框
    const aiScriptModal = document.getElementById('aiScriptModal');
    if (aiScriptModal) {
        // 创建或重用模态框实例
        if (!aiScriptModalInstance) {
            aiScriptModalInstance = new bootstrap.Modal(aiScriptModal);
        }
        aiScriptModalInstance.show();

        console.log('✅ AI随访话术弹窗已打开');

    } else {
        console.log('❌ 没有找到AI随访话术弹窗元素');
    }
}

/**
 * 初始化拖拽功能
 * @param {HTMLElement} element - 要拖拽的元素
 */
function initializeDragFunctionality(element) {
    const handle = element.querySelector('#floating-script-header');

    // 安全检查：如果找不到拖拽手柄，直接返回
    if (!handle) {
        console.error('❌ 找不到拖拽手柄元素 #floating-script-header');
        return;
    }

    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;
    let xOffset = 0;
    let yOffset = 0;

    // 安全边距：使用顶部定义的控制变量
    const safeMarginLeft = FLOATING_BOX_MARGIN_LEFT;
    const safeMarginRight = FLOATING_BOX_MARGIN_RIGHT;
    const safeMarginTop = FLOATING_BOX_MARGIN_TOP;
    const safeMarginBottom = FLOATING_BOX_MARGIN_BOTTOM;

    // 确保初始位置正确设置
    element.style.position = 'fixed';
    element.style.zIndex = '9999';

    // 🔥 只在元素没有设置位置时才设置默认位置（避免覆盖保存的布局）
    if (!element.style.left || !element.style.top) {
        console.log('🔧 元素未设置位置，使用默认位置（右上角）');
        // 设置初始位置在右上角，考虑安全边距
        const initialTop = safeMarginTop; // 上边距
        const initialRight = safeMarginRight; // 右边距
        const initialLeft = window.innerWidth - element.offsetWidth - initialRight;

        element.style.top = initialTop + 'px';
        element.style.left = initialLeft + 'px';
        element.style.right = 'auto';
    } else {
        console.log('✅ 元素已有位置设置，保持不变:', element.style.left, element.style.top);
        element.style.right = 'auto'; // 确保使用left定位而不是right
    }

    handle.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);

    // 触摸事件支持
    handle.addEventListener('touchstart', dragStart);
    document.addEventListener('touchmove', drag);
    document.addEventListener('touchend', dragEnd);

    function dragStart(e) {
        // 获取当前元素的位置
        const rect = element.getBoundingClientRect();

        if (e.type === 'touchstart') {
            initialX = e.touches[0].clientX - rect.left;
            initialY = e.touches[0].clientY - rect.top;
        } else {
            initialX = e.clientX - rect.left;
            initialY = e.clientY - rect.top;
        }

        if (e.target === handle || handle.contains(e.target)) {
            isDragging = true;
            handle.style.cursor = 'grabbing';
        }
    }

    function drag(e) {
        if (isDragging) {
            e.preventDefault();

            if (e.type === 'touchmove') {
                currentX = e.touches[0].clientX - initialX;
                currentY = e.touches[0].clientY - initialY;
            } else {
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
            }

            // 确保元素不会拖拽到视窗外，保持安全边距
            const elementWidth = element.offsetWidth;
            const elementHeight = element.offsetHeight;
            const maxX = window.innerWidth - elementWidth - safeMarginRight;
            const maxY = window.innerHeight - elementHeight - safeMarginBottom;

            currentX = Math.max(safeMarginLeft, Math.min(currentX, maxX));
            currentY = Math.max(safeMarginTop, Math.min(currentY, maxY));

            // 使用left和top定位，清除right定位
            element.style.left = currentX + 'px';
            element.style.top = currentY + 'px';
            element.style.right = 'auto';

            // 🔥 拖拽过程中防抖保存状态（仅保存内容，不保存位置）
            debouncedSaveState();
        }
    }

    function dragEnd() {
        if (isDragging) {
            isDragging = false;
            handle.style.cursor = 'grab';

            // 🔥 拖拽结束立即保存状态（仅保存内容，不保存位置）
            immediateSaveState();

            // ❌ 不自动保存位置，需要用户点击"记住位置"按钮
            console.log('💡 拖拽结束，位置未保存。请点击"记住位置"按钮保存当前布局。');
        }
    }
}

/**
 * 初始化调整尺寸功能
 * @param {HTMLElement} element - 要调整尺寸的元素
 */
function initializeResizeFunctionality(element) {
    const resizeHandles = element.querySelectorAll('.resize-handle');
    let isResizing = false;
    let currentHandle = null;
    let startX, startY;
    let startWidth, startHeight;
    let startLeft, startTop;

    // 最小尺寸限制
    const minWidth = 250;
    const minHeight = 200;

    // 安全边距
    const safeMarginLeft = FLOATING_BOX_MARGIN_LEFT;
    const safeMarginRight = FLOATING_BOX_MARGIN_RIGHT;
    const safeMarginTop = FLOATING_BOX_MARGIN_TOP;
    const safeMarginBottom = FLOATING_BOX_MARGIN_BOTTOM;

    // 添加全局鼠标状态跟踪
    let globalMouseDown = false;

    resizeHandles.forEach(handle => {
        handle.addEventListener('mousedown', resizeStart);
    });

    // 使用更可靠的事件监听方式
    document.addEventListener('mousemove', resize);
    document.addEventListener('mouseup', resizeEnd);

    // 添加全局鼠标状态跟踪
    document.addEventListener('mousedown', () => {
        globalMouseDown = true;
    });

    document.addEventListener('mouseup', () => {
        globalMouseDown = false;
    });

    // 添加鼠标离开窗口的处理
    document.addEventListener('mouseleave', () => {
        if (isResizing) {
            resizeEnd();
        }
    });

    function resizeStart(e) {
        // 确保点击的是调整手柄
        if (!e.target.classList.contains('resize-handle')) {
            return;
        }

        isResizing = true;
        currentHandle = e.target;
        globalMouseDown = true;

        // 设置调整手柄的样式，提供视觉反馈
        currentHandle.style.cursor = 'grabbing';
        currentHandle.style.backgroundColor = 'rgba(0, 123, 255, 0.3)';

        // 记录初始状态
        startX = e.clientX;
        startY = e.clientY;
        startWidth = parseInt(window.getComputedStyle(element).width, 10);
        startHeight = parseInt(window.getComputedStyle(element).height, 10);
        startLeft = parseInt(window.getComputedStyle(element).left, 10);
        startTop = parseInt(window.getComputedStyle(element).top, 10);

        // 添加激活状态类
        element.classList.add('resizing');

        e.preventDefault();
        e.stopPropagation();

        // 强制捕获鼠标事件
        if (currentHandle.setCapture) {
            currentHandle.setCapture();
        }
    }

    function resize(e) {
        // 更严格的resize条件检查
        if (!isResizing || !currentHandle || !globalMouseDown) {
            // 如果应该不在resize状态但之前的状态未清理，强制清理
            if (isResizing) {
                resizeEnd();
            }
            return;
        }

        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;

        let newWidth = startWidth;
        let newHeight = startHeight;
        let newLeft = startLeft;
        let newTop = startTop;

        // 根据不同的控制点进行不同的调整
        if (currentHandle.classList.contains('resize-right')) {
            // 右边缘：调整宽度，需要考虑右边界限制
            const maxAllowedWidth = window.innerWidth - startLeft - safeMarginRight;
            newWidth = Math.max(minWidth, Math.min(startWidth + deltaX, maxAllowedWidth));
        } else if (currentHandle.classList.contains('resize-left')) {
            // 左边缘：调整宽度和位置，需要考虑左边界和最小宽度限制
            const tentativeWidth = Math.max(minWidth, startWidth - deltaX);
            const tentativeLeft = startLeft + (startWidth - tentativeWidth);

            // 确保左边不会超出安全边距
            const actualLeft = Math.max(safeMarginLeft, tentativeLeft);

            // 根据实际左边距重新计算宽度，确保右边也不会超出安全边距
            const maxAllowedWidth = window.innerWidth - actualLeft - safeMarginRight;
            newWidth = Math.min(tentativeWidth, maxAllowedWidth);
            newLeft = actualLeft;
        } else if (currentHandle.classList.contains('resize-bottom')) {
            // 下边缘：调整高度，需要考虑下边界限制
            const maxAllowedHeight = window.innerHeight - startTop - safeMarginBottom;
            newHeight = Math.max(minHeight, Math.min(startHeight + deltaY, maxAllowedHeight));
        } else if (currentHandle.classList.contains('resize-top')) {
            // 上边缘：调整高度和位置，需要考虑上边界限制
            const tentativeHeight = Math.max(minHeight, startHeight - deltaY);
            const tentativeTop = startTop + (startHeight - tentativeHeight);

            // 确保上边不会超出安全边距
            const actualTop = Math.max(safeMarginTop, tentativeTop);

            // 根据实际上边距重新计算高度，确保下边也不会超出安全边距
            const maxAllowedHeight = window.innerHeight - actualTop - safeMarginBottom;
            newHeight = Math.min(tentativeHeight, maxAllowedHeight);
            newTop = actualTop;
        } else if (currentHandle.classList.contains('resize-bottom-right')) {
            // 右下角：同时调整宽度和高度，需要考虑边界限制
            const maxAllowedWidth = window.innerWidth - startLeft - safeMarginRight;
            const maxAllowedHeight = window.innerHeight - startTop - safeMarginBottom;
            newWidth = Math.max(minWidth, Math.min(startWidth + deltaX, maxAllowedWidth));
            newHeight = Math.max(minHeight, Math.min(startHeight + deltaY, maxAllowedHeight));
        } else if (currentHandle.classList.contains('resize-bottom-left')) {
            // 左下角：调整宽度、高度和左侧位置，需要考虑边界限制
            const tentativeWidth = Math.max(minWidth, startWidth - deltaX);
            const tentativeLeft = startLeft + (startWidth - tentativeWidth);
            const maxAllowedHeight = window.innerHeight - startTop - safeMarginBottom;

            // 确保左边不会超出安全边距
            const actualLeft = Math.max(safeMarginLeft, tentativeLeft);

            // 根据实际左边距重新计算宽度，确保右边也不会超出安全边距
            const maxAllowedWidth = window.innerWidth - actualLeft - safeMarginRight;
            newWidth = Math.min(tentativeWidth, maxAllowedWidth);
            newHeight = Math.max(minHeight, Math.min(startHeight + deltaY, maxAllowedHeight));
            newLeft = actualLeft;
        } else if (currentHandle.classList.contains('resize-top-right')) {
            // 右上角：调整宽度、高度和上侧位置，需要考虑边界限制
            const maxAllowedWidth = window.innerWidth - startLeft - safeMarginRight;
            newWidth = Math.max(minWidth, Math.min(startWidth + deltaX, maxAllowedWidth));

            const tentativeHeight = Math.max(minHeight, startHeight - deltaY);
            const tentativeTop = startTop + (startHeight - tentativeHeight);

            // 确保上边不会超出安全边距
            const actualTop = Math.max(safeMarginTop, tentativeTop);
            const maxAllowedHeight = window.innerHeight - actualTop - safeMarginBottom;

            newHeight = Math.min(tentativeHeight, maxAllowedHeight);
            newTop = actualTop;
        } else if (currentHandle.classList.contains('resize-top-left')) {
            // 左上角：同时调整宽度、高度和位置，需要考虑边界限制
            const tentativeWidth = Math.max(minWidth, startWidth - deltaX);
            const tentativeLeft = startLeft + (startWidth - tentativeWidth);
            const tentativeHeight = Math.max(minHeight, startHeight - deltaY);
            const tentativeTop = startTop + (startHeight - tentativeHeight);

            // 确保左边和上边不会超出安全边距
            const actualLeft = Math.max(safeMarginLeft, tentativeLeft);
            const actualTop = Math.max(safeMarginTop, tentativeTop);

            // 根据实际位置重新计算尺寸，确保右边和下边也不会超出安全边距
            const maxAllowedWidth = window.innerWidth - actualLeft - safeMarginRight;
            const maxAllowedHeight = window.innerHeight - actualTop - safeMarginBottom;
            newWidth = Math.min(tentativeWidth, maxAllowedWidth);
            newHeight = Math.min(tentativeHeight, maxAllowedHeight);
            newLeft = actualLeft;
            newTop = actualTop;
        }

        // 最终边界检查
        newLeft = Math.max(safeMarginLeft, Math.min(newLeft, window.innerWidth - newWidth - safeMarginRight));
        newTop = Math.max(safeMarginTop, Math.min(newTop, window.innerHeight - newHeight - safeMarginBottom));

        // 确保尺寸在合理范围内
        newWidth = Math.max(minWidth, Math.min(newWidth, window.innerWidth - newLeft - safeMarginRight));
        newHeight = Math.max(minHeight, Math.min(newHeight, window.innerHeight - newTop - safeMarginBottom));

        // 立即应用新的尺寸和位置（不使用requestAnimationFrame）
        element.style.width = newWidth + 'px';
        element.style.height = newHeight + 'px';
        element.style.left = newLeft + 'px';
        element.style.top = newTop + 'px';
    }

    function resizeEnd() {
        if (isResizing) {
            isResizing = false;
            globalMouseDown = false;

            // 重置当前调整手柄的样式
            if (currentHandle) {
                currentHandle.style.cursor = '';
                currentHandle.style.backgroundColor = '';

                // 释放鼠标捕获
                if (currentHandle.releaseCapture) {
                    currentHandle.releaseCapture();
                }
            }

            // 移除激活状态类
            element.classList.remove('resizing');

            currentHandle = null;

            // 🔥 调整尺寸结束立即保存状态（仅保存内容，不保存位置和大小）
            immediateSaveState();

            // ❌ 不自动保存位置和大小，需要用户点击"记住位置"按钮
            console.log('💡 调整大小结束，布局未保存。请点击"记住位置"按钮保存当前布局。');
        }
    }

    // 添加CSS样式来改善拖拽体验
    const style = document.createElement('style');
    style.textContent = `
        .resizing {
            user-select: none;
            -webkit-user-select: none;
    }
        .resizing * {
            pointer-events: none;
}
`;
    document.head.appendChild(style);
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
        const scriptPreview = document.getElementById('ai-script-preview');
        if (!scriptPreview) {
            showToast('找不到话术预览区域', 'error');
            return;
        }

        const scriptEditor = tinymce.get('ai-script-content');

        if (!scriptEditor || !scriptEditor.getContent().trim()) {
            showToast('没有可提交的话术内容', 'error');
            return;
        }

        const scriptContent = scriptEditor.getContent().trim();

        // 获取表单数据
        const followupTypeElement = document.getElementById('ai-script-followup-type');
        const toneElement = document.getElementById('ai-script-tone');
        const lengthElement = document.getElementById('ai-script-length');
        const focusElement = document.getElementById('ai-script-focus');
        const requirementsElement = document.getElementById('ai-script-requirements');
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
        const tone = getSelectedText('ai-script-tone');
        const length = getSelectedText('ai-script-length');
        const focus = getSelectedText('ai-script-focus');
        const requirements = requirementsElement ? requirementsElement.value : '';

        // 🔥 修改：暂时不验证followupType，因为可能从订单自动获取
        // 只验证其他必填字段（如果需要的话，可以设为可选）
        // if (!tone) {
        //     showToast('请选择话术语调', 'error');
        //     return;
        // }
        // if (!length) {
        //     showToast('请选择话术长度', 'error');
        //     return;
        // }
        // if (!focus) {
        //     showToast('请选择重点内容', 'error');
        //     return;
        // }

        console.log('表单数据:', { followupType, tone, length, focus, requirements });

        // 使用字段拼接函数
        const fieldsInfo = concatenateAIScriptFields({
            followupType: followupType,
            scriptTone: tone,
            scriptLength: length,
            keyContent: focus,
            supplementaryRequirements: requirements
        });

        console.log('字段拼接结果:', fieldsInfo);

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

        // 使用全局随访类型映射表
        const followupTypeMap = globalFollowupTypeMap;

        // 获取当前用户信息
        const currentUser = getCurrentUserInfo();

        // 验证客户ID
        if (!customerId || isNaN(parseInt(customerId))) {
            showToast('客户ID无效，请刷新页面重试', 'error');
            return;
        }

        // 🔥 新增：尝试获取客户最新订单的随访任务信息
        let finalFollowupTypeId = null; // 初始为null

        // 如果表单有选择类型，先使用表单的
        if (followupType && followupTypeMap[followupType]) {
            finalFollowupTypeId = followupTypeMap[followupType];
            console.log(`📝 表单选择的随访类型ID: ${finalFollowupTypeId}`);
        }

        try {
            console.log('🔍 正在获取客户最新订单的随访任务信息...');
            const taskResponse = await fetch(`/followup-task/latest-by-customer/${customerId}`);

            if (taskResponse.ok) {
                const taskData = await taskResponse.json();
                console.log('📦 获取到的随访任务信息:', taskData);

                // 如果有关联的随访任务，优先使用任务的dictId
                if (taskData.dictId) {
                    finalFollowupTypeId = taskData.dictId;
                    console.log(`✅ 使用订单关联的随访任务类型ID: ${finalFollowupTypeId} (${taskData.taskName})`);
                } else {
                    console.log('⚠️ 订单没有关联随访任务');
                    if (!finalFollowupTypeId) {
                        console.log('❌ 表单也没有选择类型，将提示用户');
                    } else {
                        console.log(`📝 使用表单选择的类型ID: ${finalFollowupTypeId}`);
                    }
                }
            } else {
                console.warn('⚠️ 获取随访任务信息失败（状态码: ' + taskResponse.status + '）');
                if (!finalFollowupTypeId) {
                    console.log('❌ 表单也没有选择类型，将提示用户');
                }
            }
        } catch (error) {
            console.error('❌ 获取随访任务信息出错:', error);
            if (!finalFollowupTypeId) {
                console.log('❌ 表单也没有选择类型，将提示用户');
            }
        }

        // 🔥 最终验证：确保有有效的随访类型ID
        if (!finalFollowupTypeId) {
            showToast('无法确定随访类型：订单没有关联任务，且表单未选择类型。请先打开AI话术模态框选择随访类型。', 'error');
            return;
        }

        console.log(`📋 最终使用的随访类型ID: ${finalFollowupTypeId}`);

        // 准备提交数据，匹配新的后端DTO结构
        const submitData = {
            customerId: parseInt(customerId),
            followupTypeId: finalFollowupTypeId, // 使用自动获取的或表单选择的类型ID
            generatedContent: scriptContent,
            operatorId: currentUser?.id || '1',
            operatorName: currentUser?.name || '系统用户',
            fieldsInfo: fieldsInfo // 添加拼接后的字段信息
        };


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

            // 🔥 刷新审核状态 - 等待500ms确保数据库updated_at字段已更新
            await new Promise(resolve => setTimeout(resolve, 500));

            // 检查浮动框是否存在
            const floatingElement = document.getElementById('floating-script');
            if (floatingElement && !floatingElement.classList.contains('closing')) {
                console.log('🔄 话术保存成功，刷新浮动框审批状态');
                try {
                    await loadFloatingScriptApprovalStatus(customerId);
                    console.log('✅ 浮动框审批状态已刷新');
                } catch (error) {
                    console.error('❌ 刷新浮动框审批状态失败:', error);
                }
            }

            // 🔥 刷新外部徽章的审批状态
            if (window.scriptApprovalStatus && window.scriptApprovalStatus.refresh) {
                console.log('🔄 刷新外部徽章审批状态');
                try {
                    await window.scriptApprovalStatus.refresh(customerId);
                    console.log('✅ 外部徽章审批状态已刷新');
                } catch (error) {
                    console.error('❌ 刷新外部徽章审批状态失败:', error);
                }
            }

            // 🔥 刷新模态框中的审批状态（如果scriptId可用）
            if (result.data && result.data.id && window.scriptApprovalStatus) {
                try {
                    await window.scriptApprovalStatus.refreshModal(result.data.id);
                    console.log('✅ 模态框审批状态已刷新');
                } catch (error) {
                    console.error('❌ 刷新模态框审批状态失败:', error);
                }
            }

            // 提交成功后可以关闭模态框或清空表单
            console.log('准备关闭AI话术模态框');
            safeCloseModal('aiScriptModal');
            console.log('已调用safeCloseModal');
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
 * 从浮动话术框提交随访话术
 * 这是一个包装函数，从浮动编辑器获取内容后调用主提交函数
 */
async function submitAIScriptFromFloating() {
    console.log('从浮动话术框提交随访话术');

    try {
        // 获取浮动编辑器中的内容
        const floatingEditor = tinymce.get('floating-script-editor');
        if (!floatingEditor || !floatingEditor.getContent().trim()) {
            showToast('浮动话术框中没有内容，无法提交', 'warning');
            return;
        }

        const floatingContent = floatingEditor.getContent().trim();
        console.log('浮动编辑器内容长度:', floatingContent.length);

        // 将浮动编辑器的内容同步到AI话术模态框编辑器
        const modalEditor = tinymce.get('ai-script-content');
        if (modalEditor) {
            modalEditor.setContent(floatingContent);
            console.log('✅ 内容已同步到模态框编辑器');
        } else {
            console.warn('⚠️ 模态框编辑器未找到，将直接使用浮动编辑器内容');
        }

        // 调用主提交函数
        await submitAIScript();

    } catch (error) {
        console.error('从浮动话术框提交失败:', error);
        showToast('提交失败: ' + error.message, 'error');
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
    const availableTypes = Object.keys(globalFollowupTypeMap);
    if (availableTypes.length > 0) {
        if (followupType.includes('重大阳性') || followupType.includes('异常') || followupType.includes('阳性')) {
            script += `根据您最近的体检报告，发现了一些需要关注的健康指标。我想了解一下您的身体状况恢复得如何？有什么不适的地方吗？`;
        } else if (followupType.includes('复查') || followupType.includes('提醒')) {
            script += `根据您的体检结果，建议您进行复查。我想提醒您安排时间进行相关检查，确保及时发现和处理健康问题。`;
        } else if (followupType.includes('VIP') || followupType.includes('vip')) {
            script += `作为我们的VIP客户，我想了解一下您最近的健康状况。有什么需要特别关注的地方吗？`;
        } else if (followupType.includes('常规') || followupType.includes('普通') || followupType.includes('一般')) {
            script += `根据您最近的体检报告，我想了解一下您的身体状况。有什么需要咨询或关注的地方吗？`;
        } else {
            script += `我想了解一下您最近的健康状况。有什么需要咨询的地方吗？`;
        }
    } else {
        script += `我想了解一下您最近的健康状况。有什么需要咨询的地方吗？`;
    }

    // 根据语调调整语言风格
    if (tone === '亲切友好') {
        script += `\n\n我们一直很关心您的健康，希望您能保持良好的生活习惯。`;
    } else if (tone === '安抚鼓励') {
        script += `\n\n请不要太担心，我们会一起制定合适的健康管理方案。`;
    } else if (tone === '专业医学') {
        script += `\n\n根据医学建议，建议您按照医嘱进行相关检查和治疗。`;
    } else if (tone === '通俗易懂') {
        script += `\n\n用简单的话来说，就是要注意身体健康，有问题及时处理。`;
    }

    // 根据重点内容添加建议
    if (focus === '生活方式') {
        script += `\n\n建议您注意饮食均衡，适量运动，保持充足的睡眠。`;
    } else if (focus === '情绪关怀') {
        script += `\n\n保持积极乐观的心态对健康也很重要，有什么困扰可以随时和我们沟通。`;
    } else if (focus === '医学重点') {
        script += `\n\n从医学角度来看，建议您定期复查，密切关注相关指标变化。`;
    } else if (focus === '实用建议') {
        script += `\n\n给您一些实用的建议：注意日常保健，有异常情况及时就医。`;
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
    // 显示待开发中提示
    showToast('预设话术功能待开发中，敬请期待！', 'info');
    return;

    // TODO: 以下为预设话术的完整实现代码，待后续开发完成后启用
    /*
    if (!scriptGenerator) {
        initializeScriptGenerator();
    }

    // 显示预设话术模态框
    const modal = new bootstrap.Modal(document.getElementById('presetScriptModal'));
    modal.show();
    
    // 加载默认预设话术
    loadPresetScripts();
    */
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
            selectedPresetScript = selectedPresetScript.replace(new RegExp(`\\{${key} \\ } `, 'g'), value);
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
            safeCloseModal('presetScriptModal');
        }).catch(() => {
            showMessage('话术已显示在页面上', 'success');
            safeCloseModal('presetScriptModal');
        });
    }
}

// 自定义话术
function customScript() {
    // 显示待开发中提示
    showToast('自定义话术功能待开发中，敬请期待！', 'info');
    return;

    // TODO: 以下为自定义话术的完整实现代码，待后续开发完成后启用
    /*
    // 显示自定义话术模态框
    new bootstrap.Modal(document.getElementById('customScriptModal')).show();
    
    // 清空表单
    document.getElementById('custom-script-name').value = '';
    document.getElementById('custom-script-content').value = '';
    document.getElementById('custom-script-notes').value = '';
    */
}

/**
 * 直接打开浮动话术编辑器
 * 从后端获取最新话术记录并显示在浮动编辑器中
 */
async function openFloatingScriptDirectly() {
    console.log('直接打开浮动话术编辑器');

    try {
        // 获取客户ID
        const customerId = getCurrentCustomerId();
        console.log('客户ID:', customerId);

        if (!customerId) {
            showToast('无法获取客户ID', 'error');
            return;
        }

        // 从后端获取最新话术记录
        const response = await fetch(`/ai-script/customer/${customerId}/scripts`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        let scriptContent = '';

        if (response.ok) {
            const data = await response.json();
            console.log('获取到的话术记录:', data);

            if (data.success && data.data && data.data.generatedContent) {
                // 提取话术内容
                scriptContent = data.data.generatedContent;
                console.log('提取到话术内容，长度:', scriptContent.length);
            } else {
                console.log('没有找到话术记录');
                showToast('暂无话术记录，将显示空白编辑器', 'info');
            }
        } else {
            console.warn('获取话术记录失败，状态码:', response.status);
            showToast('暂无话术记录，将显示空白编辑器', 'info');
        }

        // 创建浮动编辑器（无论是否有内容）
        await createFloatingScript(scriptContent);
        console.log('浮动话术编辑器已打开');

        // 加载审批人信息
        loadFloatingAuditStatus();

    } catch (error) {
        console.error('打开浮动话术编辑器失败:', error);
        showToast('打开浮动话术编辑器失败: ' + error.message, 'error');
    }
}

/**
 * 加载浮动框的审批人信息
 */
async function loadFloatingAuditStatus() {
    const statusDiv = document.getElementById('floating-audit-status');
    if (!statusDiv) return;

    try {
        // 获取客户ID
        const customerId = getCurrentCustomerId();
        if (!customerId) return;

        // 获取最新话术记录
        const response = await fetch(`/ai-script/customer/${customerId}/scripts`);
        if (!response.ok) return;

        const result = await response.json();
        if (!result.success || !result.data || !result.data.id) return;

        const scriptId = result.data.id;

        // 获取最新审核记录
        if (window.scriptAudit && typeof window.scriptAudit.getLatestAudit === 'function') {
            const auditResult = await window.scriptAudit.getLatestAudit(scriptId);

            if (auditResult.success && auditResult.data) {
                const audit = auditResult.data;
                const statusColor = audit.isApproved ? '#4caf50' : '#f44336';
                const statusIcon = audit.isApproved ? 'fa-check-circle' : 'fa-times-circle';
                const statusText = audit.isApproved ? '通过' : '不通过';

                statusDiv.innerHTML = `
                    <div style="
                        display: flex;
                        align-items: center;
                        gap: 4px;
                        background: rgba(255, 255, 255, 0.2);
                        padding: 3px 8px;
                        border-radius: 12px;
                    ">
                        <i class="fas ${statusIcon}" style="color: ${statusColor}; font-size: 10px;"></i>
                        <span style="color: ${statusColor}; font-weight: 600;">${audit.auditorName}</span>
                        <span style="opacity: 0.8;">-</span>
                        <span style="color: ${statusColor}; font-weight: 500;">${statusText}</span>
                    </div>
                `;
            } else {
                // 无审批记录
                statusDiv.innerHTML = `
                    <span style="
                        font-size: 10px;
                        opacity: 0.7;
                        background: rgba(255, 255, 255, 0.1);
                        padding: 3px 8px;
                        border-radius: 10px;
                    ">未审核</span>
                `;
            }
        }
    } catch (error) {
        console.error('加载审批人信息失败:', error);
        // 静默失败，不影响用户体验
    }
}

/**
 * 保存浮动话术框的布局（位置和大小）
 */
function saveFloatingScriptLayout() {
    const floatingElement = document.getElementById('floating-script');
    if (!floatingElement) {
        showToast('浮动话术框未打开', 'warning');
        return;
    }

    // 🔥 直接从 style 属性读取，因为拖拽和调整大小都是直接设置 style
    const layout = {
        left: parseInt(floatingElement.style.left, 10) || 20,
        top: parseInt(floatingElement.style.top, 10) || 20,
        width: parseInt(floatingElement.style.width, 10) || 350,
        height: parseInt(floatingElement.style.height, 10) || 500
    };

    console.log('💾 准备保存布局:', layout);
    console.log('📍 当前元素 style.left:', floatingElement.style.left);
    console.log('📍 当前元素 style.top:', floatingElement.style.top);
    console.log('📐 当前元素 style.width:', floatingElement.style.width);
    console.log('📐 当前元素 style.height:', floatingElement.style.height);

    try {
        // 保存到手动布局存储
        localStorage.setItem('floating-script-layout', JSON.stringify(layout));

        // 🔥 同时更新跨标签页同步的位置和大小，避免跳动
        const currentState = collectCurrentFloatingScriptState();
        if (currentState) {
            // 更新跨标签页同步状态中的位置和大小
            currentState.position = {
                left: layout.left,
                top: layout.top
            };
            currentState.size = {
                width: layout.width,
                height: layout.height
            };
            saveFloatingScriptState(currentState);
            console.log('✅ 跨标签页同步状态也已更新');
        }

        showToast('布局已保存', 'success');
        console.log('✅ 浮动话术框布局已保存到localStorage:', layout);
    } catch (error) {
        console.error('❌ 保存布局失败:', error);
        showToast('保存布局失败', 'error');
    }
}

/**
 * 获取保存的浮动话术框布局
 */
function getSavedFloatingScriptLayout() {
    try {
        const savedLayout = localStorage.getItem('floating-script-layout');
        if (savedLayout) {
            const layout = JSON.parse(savedLayout);
            console.log('📋 获取到保存的布局:', layout);
            return layout;
        }
    } catch (error) {
        console.error('❌ 获取保存的布局失败:', error);
    }
    return null;
}

/**
 * 切换自动打开浮动话术框的状态
 */
function toggleAutoOpenFloatingScript() {
    try {
        const currentState = localStorage.getItem('floating-script-auto-open') === 'true';
        const newState = !currentState;

        console.log('🔄 切换自动打开状态: 当前状态=', currentState, ', 新状态=', newState);

        localStorage.setItem('floating-script-auto-open', newState.toString());

        // 验证保存
        const savedValue = localStorage.getItem('floating-script-auto-open');
        console.log('💾 localStorage 保存的值:', savedValue);
        console.log('✅ 验证保存结果:', savedValue === newState.toString());

        // 更新按钮显示
        updateAutoOpenButtonState(newState);

        const message = newState ? '已开启自动打开' : '已关闭自动打开';
        showToast(message, 'success');
        console.log(`✅ 自动打开状态已切换为: ${newState}`);
    } catch (error) {
        console.error('❌ 切换自动打开状态失败:', error);
        showToast('切换失败', 'error');
    }
}

/**
 * 更新自动打开按钮的显示状态
 */
function updateAutoOpenButtonState(isEnabled) {
    const btn = document.getElementById('auto-open-toggle-btn');
    if (!btn) return;

    const icon = btn.querySelector('i');
    const textNode = btn.childNodes[btn.childNodes.length - 1];

    if (isEnabled) {
        // 状态为true：显示"关闭自动打开"，绿色
        icon.className = 'fas fa-toggle-on';
        textNode.textContent = '关闭自动打开';
        btn.style.background = 'rgba(76, 175, 80, 0.8)'; // 绿色
        btn.onmouseover = function () { this.style.background = 'rgba(76, 175, 80, 1)'; };
        btn.onmouseout = function () { this.style.background = 'rgba(76, 175, 80, 0.8)'; };
    } else {
        // 状态为false：显示"开启自动打开"，灰色
        icon.className = 'fas fa-toggle-off';
        textNode.textContent = '开启自动打开';
        btn.style.background = 'rgba(255, 255, 255, 0.2)';
        btn.onmouseover = function () { this.style.background = 'rgba(255, 255, 255, 0.3)'; };
        btn.onmouseout = function () { this.style.background = 'rgba(255, 255, 255, 0.2)'; };
    }
}

/**
 * 获取自动打开状态
 */
function getAutoOpenState() {
    const value = localStorage.getItem('floating-script-auto-open');
    const result = value === 'true';
    console.log('📖 getAutoOpenState: localStorage值=', value, ', 返回结果=', result);
    return result;
}

/**
 * 检查并自动打开浮动话术框（在客户数据加载完成后调用）
 */
async function checkAndAutoOpenFloatingScript() {
    const autoOpenEnabled = getAutoOpenState();
    console.log('🔍 检查自动打开状态:', autoOpenEnabled);

    if (!autoOpenEnabled) {
        console.log('❌ 自动打开未启用，跳过');
        return;
    }

    // 检查是否已经有浮动框打开
    const existingFloat = document.getElementById('floating-script');
    if (existingFloat) {
        console.log('✅ 浮动话术框已存在，跳过自动打开');
        return;
    }

    console.log('✅ 自动打开已启用，开始打开浮动话术框...');

    try {
        // 调用打开浮动话术的函数
        await openFloatingScriptDirectly();
        console.log('✅ 浮动话术框已自动打开');
    } catch (error) {
        console.error('❌ 自动打开浮动话术框失败:', error);
    }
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
    safeCloseModal('customScriptModal');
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
        try {
            const modalElement = document.getElementById('customScriptModal');
            if (modalElement && typeof bootstrap !== 'undefined' && bootstrap.Modal) {
                const modal = bootstrap.Modal.getInstance(modalElement);
                if (modal) {
                    modal.hide();
                } else {
                    const newModal = new bootstrap.Modal(modalElement);
                    newModal.hide();
                }
            }
        } catch (error) {
            console.error('关闭自定义话术模态框失败:', error);
        }
    }).catch(() => {
        showMessage('话术已显示在页面上', 'success');
        try {
            const modalElement = document.getElementById('customScriptModal');
            if (modalElement && typeof bootstrap !== 'undefined' && bootstrap.Modal) {
                const modal = bootstrap.Modal.getInstance(modalElement);
                if (modal) {
                    modal.hide();
                } else {
                    const newModal = new bootstrap.Modal(modalElement);
                    newModal.hide();
                }
            }
        } catch (error) {
            console.error('关闭自定义话术模态框失败:', error);
        }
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
window.generateAIScripta = generateAIScripta;
window.useAIScript = useAIScript;
window.submitAIScript = submitAIScript;
window.adjustFloatingScriptFontSize = adjustFloatingScriptFontSize;
window.initializeRichTextEditor = initializeRichTextEditor;
window.syncEditorContent = syncEditorContent;
window.initializeModalEditor = initializeModalEditor;
window.initializeFloatingEditor = initializeFloatingEditor;
window.usePresetScript = usePresetScript;
window.loadPresetScripts = loadPresetScripts;
window.previewPresetScript = previewPresetScript;
window.useSelectedPresetScript = useSelectedPresetScript;
window.customScript = customScript;
window.saveCustomScript = saveCustomScript;
window.useCustomScript = useCustomScript;
window.displayCurrentScript = displayCurrentScript;
window.initializeScriptGenerator = initializeScriptGenerator;
window.callAIGenerateScript = callAIGenerateScript;
window.loadLatestScriptRecord = loadLatestScriptRecord;
window.displayLatestScriptRecord = displayLatestScriptRecord;
window.formatScriptRecord = formatScriptRecord;
window.clearScriptPreview = clearScriptPreview;
window.createFloatingScript = createFloatingScript;
window.closeFloatingScript = closeFloatingScript;
window.initializeDragFunctionality = initializeDragFunctionality;
window.initializeResizeFunctionality = initializeResizeFunctionality;
window.safeCloseModal = safeCloseModal;
window.getSelectedText = getSelectedText;
window.checkAndAutoOpenFloatingScript = checkAndAutoOpenFloatingScript;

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
 * 安全关闭Bootstrap模态框
 * @param {string} modalId - 模态框ID
 */
function safeCloseModal(modalId) {
    console.log(`尝试关闭模态框: ${modalId}`);
    try {
        const modalElement = document.getElementById(modalId);
        console.log('模态框元素:', modalElement);

        if (!modalElement) {
            console.log('模态框元素不存在');
            return;
        }

        // 方法1: 尝试使用Bootstrap Modal API
        if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
            console.log('Bootstrap可用，尝试使用Modal API');

            let modal = null;

            // 如果是AI话术模态框，优先使用全局存储的实例
            if (modalId === 'aiScriptModal' && aiScriptModalInstance) {
                console.log('使用全局存储的AI话术模态框实例');
                modal = aiScriptModalInstance;
            } else {
                // 尝试获取现有实例
                modal = bootstrap.Modal.getInstance(modalElement);
                console.log('获取到的现有实例:', modal);

                if (!modal) {
                    // 如果没有现有实例，创建一个新的
                    console.log('没有现有实例，创建新实例');
                    modal = new bootstrap.Modal(modalElement);
                }
            }

            // 尝试隐藏模态框
            modal.hide();
            console.log('已调用modal.hide()');

            // 等待一小段时间后检查是否成功关闭
            setTimeout(() => {
                if (modalElement.classList.contains('show')) {
                    console.log('Bootstrap方法失败，使用备用方案');
                    forceCloseModal(modalElement);
                }
            }, 300);

        } else {
            console.log('Bootstrap不可用，直接使用备用方案');
            forceCloseModal(modalElement);
        }

    } catch (error) {
        console.error(`关闭模态框 ${modalId} 失败:`, error);
        const modalElement = document.getElementById(modalId);
        if (modalElement) {
            console.log('异常处理：使用强制关闭方案');
            forceCloseModal(modalElement);
        }
    }
}

/**
 * 强制关闭模态框（备用方案）
 * @param {HTMLElement} modalElement - 模态框元素
 */
function forceCloseModal(modalElement) {
    console.log('执行强制关闭模态框');

    // 移除Bootstrap相关的类
    modalElement.classList.remove('show');
    modalElement.classList.remove('fade');
    modalElement.style.display = 'none';
    modalElement.setAttribute('aria-hidden', 'true');
    modalElement.removeAttribute('aria-modal');

    // 清理body类
    document.body.classList.remove('modal-open');

    // 移除backdrop
    const backdrops = document.querySelectorAll('.modal-backdrop');
    backdrops.forEach(backdrop => {
        console.log('移除backdrop:', backdrop);
        backdrop.remove();
    });

    // 重置body样式
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';

    console.log('强制关闭完成');
}

/**
 * 显示提示消息
 * @param {string} message - 消息内容
 * @param {string} type - 消息类型 (success, error, warning, info)
 */
function showToast(message, type = 'info') {
    // 创建提示元素
    const toast = document.createElement('div');
    toast.className = `custom-toast custom-toast-${type}`;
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
        display: block !important;
        opacity: 1 !important;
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
            this.generateAIScripta();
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
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            if (data.success && Array.isArray(data.data)) {
                this.followupTypes = data.data;
                console.log('成功获取随访类型:', this.followupTypes);
                this.renderFollowupTypeOptions();
            } else {
                console.warn('API返回数据格式不正确:', data);
                this.useDefaultFollowupTypes();
            }
        } catch (error) {
            console.error('获取随访类型失败:', error);
            console.log('使用默认随访类型选项');
            this.useDefaultFollowupTypes();
        }
    }

    // 使用默认的随访类型选项
    useDefaultFollowupTypes() {
        this.followupTypes = [
            { id: 1, typeName: '健康咨询', typeCode: 'health_consultation', description: '健康相关咨询', isActive: true },
            { id: 2, typeName: '用药指导', typeCode: 'medication_guidance', description: '用药相关指导', isActive: true },
            { id: 3, typeName: '复诊提醒', typeCode: 'follow_up_reminder', description: '复诊时间提醒', isActive: true },
            { id: 4, typeName: '生活方式指导', typeCode: 'lifestyle_guidance', description: '生活方式相关建议', isActive: true },
            { id: 5, typeName: '病情随访', typeCode: 'condition_followup', description: '病情变化随访', isActive: true }
        ];
        console.log('使用默认随访类型:', this.followupTypes);
        this.renderFollowupTypeOptions();
    }

    // 根据随访类型ID获取类型名称
    getFollowupTypeName(followupTypeId) {
        if (!followupTypeId || !this.followupTypes) {
            return '未知类型';
        }

        const followupType = this.followupTypes.find(type => type.id == followupTypeId);
        return followupType ? followupType.typeName : '未知类型';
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
            const response = await fetch(`/ai-script/customer/${customerId}/scripts`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            if (data.success && data.data) {
                // 后端返回的是单个对象，需要转换为数组
                this.scripts = Array.isArray(data.data) ? data.data : [data.data];
            } else {
                this.scripts = [];
            }
            console.log('加载的话术数据:', this.scripts);
            this.renderScriptsList();
        } catch (error) {
            console.error('获取客户随访话术失败:', error);
            this.scripts = []; // 确保scripts是数组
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
            // 处理内容显示，限制长度以便预览
            const content = script.generatedContent || script.content || '无内容';
            const displayContent = content.length > 100 ? content.substring(0, 100) + '...' : content;

            // 获取随访类型名称
            const followupTypeName = this.getFollowupTypeName(script.followupTypeId) || '未知类型';

            const scriptHtml = `
                <div class="script-item mb-3 p-3 border rounded" data-script-id="${script.id}">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <h6 class="mb-2">${followupTypeName}</h6>
                            <p class="mb-2 text-muted">${displayContent}</p>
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
            const response = await fetch('/ai-script/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    customerId: this.currentCustomerId,
                    followupTypeId: followupTypeId,
                    generatedContent: scriptContent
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
            // 注意：后端暂时没有提供删除接口，这里提示用户
            console.log('删除话术ID:', scriptId);
            throw new Error('删除功能暂未实现，请联系管理员');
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
$(document).ready(function () {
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
 * 拼接AI话术字段信息
 * @param {Object} fields - 字段对象
 * @param {string} fields.followupType - 随访类型
 * @param {string} fields.scriptTone - 话术语调
 * @param {string} fields.scriptLength - 话术长度
 * @param {string} fields.keyContent - 重点内容
 * @param {string} fields.supplementaryRequirements - 补充要求
 * @returns {string} 拼接后的字符串
 */
function concatenateAIScriptFields(fields) {
    const fieldMappings = [
        { key: 'followupType', label: '随访类型是' },
        { key: 'scriptTone', label: '话术语调是' },
        { key: 'scriptLength', label: '话术长度是' },
        { key: 'keyContent', label: '重点内容是' },
        { key: 'supplementaryRequirements', label: '补充要求是' }
    ];

    const result = [];

    fieldMappings.forEach(mapping => {
        const value = fields[mapping.key];
        // 检查字段是否有值（不为空、null、undefined或纯空格）
        if (value && typeof value === 'string' && value.trim() !== '') {
            result.push(`${mapping.label}: ${value.trim()}`);
        }
    });

    return result.join(', ');
}

window.concatenateAIScriptFields = concatenateAIScriptFields;

// 暴露函数到全局
window.getCurrentCustomerId = getCurrentCustomerId;
window.getCurrentUserInfo = getCurrentUserInfo;
window.initializeCustomerId = initializeCustomerId;

// 页面加载完成后自动加载随访类型选项
document.addEventListener('DOMContentLoaded', async function () {
    console.log('页面加载完成，开始初始化...');

    // 1. 预加载AI话术配置并立即应用（避免按钮闪现）
    await preloadAIScriptConfig();
    // 立即应用配置到按钮，避免用户看到按钮后消失的闪现
    applyAIScriptConfig();

    // 2. 初始化客户ID
    initializeCustomerId();

    // 3. 随访类型选项将在AI话术模态框显示时加载，无需在页面加载时重复调用

    // 4. 初始化最新记录区域
    initializeLatestRecordArea();

    // 🔥 修改：所有页面都初始化跨标签页监听（支持实时同步）
    initializeCrossTabSync();
    console.log('✅ 跨标签页实时同步已启用（所有页面）');

    // 🔥 修改：只有白名单页面才在刷新后自动恢复浮动框
    if (isAllowedFloatingScriptPage()) {
        console.log('✅ 当前页面允许刷新后自动恢复浮动框');
        setTimeout(() => {
            checkAndRestoreFloatingScriptOnPageLoad();
        }, 1000);
    } else {
        // 🔥 新增：非白名单页面刷新时，清除跨标签页状态
        // 这样可以防止：
        // 1. 跳转到白名单页面时自动恢复浮动框
        // 2. 位置和大小被意外保留
        console.log('ℹ️ 非白名单页面刷新，清除跨标签页状态（防止跳转到白名单页面时自动恢复）');
        clearFloatingScriptState();
    }

    // AI话术模态框的事件监听器已在上面的DOMContentLoaded中统一处理
});

// 🔥 新增：页面卸载时清理监听器
window.addEventListener('beforeunload', function () {
    if (storageEventListener) {
        window.removeEventListener('storage', storageEventListener);
        console.log('🗑️ 页面卸载，清理跨标签页监听器');
    }
});

/**
 * 初始化最新记录区域
 */
function initializeLatestRecordArea() {
    console.log('=== 初始化最新记录区域开始 ===');

    // 初始化模态框编辑器
    setTimeout(() => {
        initializeModalEditor('');
        console.log('✅ 模态框富文本编辑器已初始化');
    }, 100);

    console.log('=== 初始化最新记录区域结束 ===');
}

/**
 * 检查是否有默认话术，如果有则显示按钮
 */
function checkDefaultScriptAndShowButtons() {
    const useBtn = document.getElementById('use-ai-script-btn');
    const submitBtn = document.getElementById('submit-ai-script-btn');
    const auditBtn = document.getElementById('audit-ai-script-btn');
    const scriptEditor = tinymce.get('ai-script-content');

    console.log('=== 检查默认话术开始 ===');

    // 检查话术内容区域是否有有效内容
    if (scriptEditor) {
        const content = scriptEditor.getContent() || '';
        const hasContent = content.trim() &&
            content.trim() !== '' &&
            !content.includes('暂无记录') &&
            !content.includes('正在生成随访话术，请稍候...');

        console.log('话术内容检查:', {
            hasContent: hasContent,
            contentLength: content.length,
            contentPreview: content.substring(0, 100) + '...'
        });

        if (hasContent) {
            console.log('✅ 发现话术内容，显示使用按钮和审核按钮');
            // 显示使用按钮
            if (useBtn) {
                useBtn.style.display = 'inline-block';
                console.log('✅ 使用按钮已显示');
            } else {
                console.error('❌ 找不到使用按钮元素');
            }
            // 显示审核按钮
            if (auditBtn) {
                auditBtn.style.display = 'inline-block';
                console.log('✅ 审核按钮已显示');
            } else {
                console.error('❌ 找不到审核按钮元素');
            }
        } else {
            console.log('❌ 话术内容为空或为默认状态，隐藏使用按钮和审核按钮');
            if (useBtn) useBtn.style.display = 'none';
            if (auditBtn) auditBtn.style.display = 'none';
        }

        // 提交按钮始终显示（根据用户要求）
        if (submitBtn) {
            submitBtn.style.display = 'inline-block';
            console.log('✅ 提交按钮始终显示');
        } else {
            console.error('❌ 找不到提交按钮元素');
        }
    } else {
        console.error('❌ 找不到话术内容元素 (ai-script-content)');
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

    // 5. 无法获取客户ID，记录警告
    console.warn('⚠️ 无法获取客户ID，请确保URL中包含customerId参数');
    window.currentCustomerId = null;

    console.log('=== 初始化客户ID结束 ===');
}

// ==================== 富文本编辑器功能 ====================

/**
 * 初始化富文本编辑器
 * @param {string} elementId - 编辑器容器ID
 * @param {string} content - 初始内容
 * @param {Function} onContentChange - 内容变化回调函数
 * @returns {Promise} TinyMCE编辑器初始化Promise
 */
function initializeRichTextEditor(elementId, content = '', onContentChange = null) {
    return tinymce.init({
        selector: `#${elementId}`,
        height: 380,
        menubar: false,
        plugins: ['textcolor'],
        toolbar: 'bold forecolor',
        toolbar_mode: 'wrap',
        skin: 'oxide',
        content_css: 'default',
        language: 'zh_CN',
        branding: false,
        resize: false,
        statusbar: false,
        content_style: 'body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 14px; margin: 8px; }',
        // 自定义颜色面板，将红色置顶作为默认颜色
        color_map: [
            '#FF0000', '红色 (默认)',
            '#000000', '黑色',
            '#FF6600', '橙色',
            '#FFFF00', '黄色',
            '#008000', '绿色',
            '#0000FF', '蓝色',
            '#800080', '紫色',
            '#FFC0CB', '粉色',
            '#A52A2A', '棕色',
            '#808080', '灰色'
        ],
        // 设置默认文字颜色为红色
        color_default_foreground: '#FF0000',
        setup: function (editor) {
            editor.on('input change', function () {
                if (onContentChange) {
                    onContentChange(editor.getContent());
                }
                // 同步内容到其他编辑器
                syncEditorContent(elementId, editor.getContent());
            });
        },
        init_instance_callback: function (editor) {
            if (content) {
                editor.setContent(content);
            }
        }
    });
}

/**
 * 调整浮动话术字体大小
 * @param {number} delta - 字体大小变化量（正数放大，负数缩小）
 */
function adjustFloatingScriptFontSize(delta) {
    const editor = tinymce.get('floating-script-editor');
    if (!editor) {
        console.log('⚠️ 浮动编辑器未找到');
        return;
    }

    const body = editor.getBody();
    const currentFontSize = parseInt(window.getComputedStyle(body).fontSize) || 14;
    const newFontSize = Math.max(10, Math.min(24, currentFontSize + delta));

    editor.dom.setStyle(body, 'font-size', newFontSize + 'px');

    console.log(`字体大小调整为: ${newFontSize}px`);

    // 🔥 新增：字体大小变化时立即保存状态到跨标签页存储
    immediateSaveState();
}

/**
 * 同步模态框和浮动元素的内容
 * @param {string} sourceEditor - 源编辑器ID
 * @param {string} content - 要同步的内容
 */
function syncEditorContent(sourceEditor, content) {
    console.log('🔄 开始同步编辑器内容:', { sourceEditor, contentLength: content.length });

    const modalEditor = tinymce.get('ai-script-content');
    const floatingEditor = tinymce.get('floating-script-editor');

    // 从模态框同步到浮动编辑器
    if (sourceEditor === 'ai-script-content' && floatingEditor) {
        floatingEditor.setContent(content);
        console.log('✅ 内容已从模态框同步到浮动编辑器');
    }
    // 从浮动编辑器同步到模态框
    else if (sourceEditor === 'floating-script-editor' && modalEditor) {
        modalEditor.setContent(content);
        console.log('✅ 内容已从浮动编辑器同步到模态框');
    }
    else {
        console.log('⚠️ 同步跳过:', {
            modalEditor: !!modalEditor,
            floatingEditor: !!floatingEditor,
            sourceEditor
        });
    }
}

/**
 * 模态框编辑器初始化
 * @param {string} content - 初始内容
 */
function initializeModalEditor(content = '') {
    return initializeRichTextEditor('ai-script-content', content, function (newContent) {
        // 🔥 修复参数顺序：第一个参数是sourceEditor，第二个是content
        syncEditorContent('ai-script-content', newContent);
    });
}

/**
 * 浮动元素编辑器初始化
 * @param {string} content - 初始内容
 */
function initializeFloatingEditor(content = '') {
    return tinymce.init({
        selector: '#floating-script-editor',
        height: '100%',  // 浮动编辑器使用100%高度
        menubar: false,
        plugins: ['textcolor'],
        toolbar: 'bold forecolor',
        toolbar_mode: 'wrap',
        skin: 'oxide',
        content_css: 'default',
        language: 'zh_CN',
        branding: false,
        resize: false,
        statusbar: false,
        // 🔥 修复颜色选择器z-index问题
        ui_mode: 'modern',
        promotion: false,
        content_style: 'body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 14px; margin: 8px; }',
        // 自定义颜色面板，将红色置顶作为默认颜色
        color_map: [
            '#FF0000', '红色 (默认)',
            '#000000', '黑色',
            '#FF6600', '橙色',
            '#FFFF00', '黄色',
            '#008000', '绿色',
            '#0000FF', '蓝色',
            '#800080', '紫色',
            '#FFC0CB', '粉色',
            '#A52A2A', '棕色',
            '#808080', '灰色'
        ],
        // 设置默认文字颜色为红色
        color_default_foreground: '#FF0000',
        setup: function (editor) {
            // 🔥 监听内容变化，同步到模态框编辑器
            editor.on('input change', function () {
                const currentContent = editor.getContent();
                console.log('📝 浮动编辑器内容变化，长度:', currentContent.length);
                syncEditorContent('floating-script-editor', currentContent);

                // 🔥 新增：立即保存到跨标签页存储
                immediateSaveState();
            });

            editor.on('init', function () {
                console.log('🔧 浮动编辑器初始化完成，设置内容...');

                // 🔥 改进内容设置逻辑，确保编辑器完全准备好
                if (content) {
                    // 延迟设置内容，确保编辑器完全准备好
                    setTimeout(() => {
                        try {
                            editor.setContent(content);
                            console.log('✅ 浮动编辑器内容已设置，长度:', content.length);

                            // 🔥 验证内容是否正确设置
                            setTimeout(() => {
                                const actualContent = editor.getContent() || '';
                                console.log('🔍 验证设置的内容，实际长度:', actualContent.length);
                                if (actualContent.trim() === '') {
                                    console.log('⚠️ 内容设置可能失败，重新尝试...');
                                    editor.setContent(content);
                                }
                            }, 100);

                        } catch (error) {
                            console.error('❌ 设置浮动编辑器内容失败:', error);
                        }
                    }, 50);
                } else {
                    console.log('⚠️ 没有内容需要设置');
                }

                // 🔥 动态调整TinyMCE弹出层的z-index
                const editorContainer = editor.getContainer();
                if (editorContainer) {
                    // 设置编辑器容器的z-index样式
                    const style = document.createElement('style');
                    style.textContent = `
                        /* 确保TinyMCE弹出层在浮动窗口之上 */
                        .tox-tinymce-aux {
                            z-index: 10001 !important;
                        }
                        .tox-menu {
                            z-index: 10001 !important;
                        }
                        .tox-collection {
                            z-index: 10001 !important;
                        }
                        .tox-pop {
                            z-index: 10001 !important;
                        }
                        .tox-dialog-wrap {
                            z-index: 10001 !important;
                        }
                        /* 特别针对颜色选择器 */
                        .tox-swatches,
                        .tox-swatches__picker,
                        .tox-color-picker-container {
                            z-index: 10001 !important;
                        }
                    `;
                    document.head.appendChild(style);
                }
            });
        }
    });
}

/**
 * 根据客户ID获取最新订单ID
 * @param {string|number} customerId - 客户ID
 * @returns {Promise<number|null>} 最新订单ID
 */
async function getLatestOrderId(customerId) {
    try {
        console.log('获取客户最新订单ID，客户ID:', customerId);

        // 调用后端接口获取客户订单信息
        const response = await fetch(`/api/orders/latest-by-customer/${customerId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            console.error('获取客户订单失败，状态码:', response.status);
            return null;
        }

        const result = await response.json();
        console.log('客户订单信息:', result);

        // 检查是否有订单数据
        if (result && result.data) {
            // 取第一个订单（通常已按时间排序）
            const latestOrder = result.data;
            console.log('最新订单:', latestOrder);
            return latestOrder?.orderId;
        } else {
            console.warn('客户没有订单记录');
            return null;
        }

    } catch (error) {
        console.error('获取客户最新订单ID失败:', error);
        return null;
    }
}

/**
 * 调用传统AI生成话术接口（备用方案）
 * @param {object} params - 生成参数
 * @returns {Promise<string>} 生成的话术内容
 */
async function callLegacyAIScript(params) {
    try {
        console.log('调用传统AI生成话术接口，参数:', params);

        // 获取当前客户信息
        const customerId = getCustomerIdFromUrl();
        const customer = getCustomerInfoFromPage(customerId);

        if (!customer) {
            throw new Error('无法获取客户信息');
        }

        // 使用全局随访类型映射表
        const followupTypeMap = globalFollowupTypeMap;

        // 准备请求数据，匹配后端DTO结构
        const requestData = {
            customerId: customerId,
            followupType: params.followupType,
            typeId: followupTypeMap[params.followupType] || 1,
            scriptTone: params.tone,
            scriptLength: params.length,
            keyContent: params.focus,
            supplementaryRequirements: params.requirements,
            fieldsInfo: params.fieldsInfo
        };

        console.log('发送到传统AI接口的数据:', requestData);

        // 调用传统AI生成接口
        const response = await fetch('/ai-script/generate-followup-script', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `AI生成失败，状态码: ${response.status}`);
        }

        const result = await response.json();
        console.log('传统AI接口返回结果:', result);

        // 处理传统接口的返回格式
        if (result.success && result.data) {
            if (typeof result.data === 'string') {
                return result.data;
            } else if (result.data.generatedContent) {
                try {
                    const contentData = JSON.parse(result.data.generatedContent);
                    if (contentData.script) {
                        return contentData.script;
                    }
                } catch (parseError) {
                    console.warn('解析generatedContent失败，尝试直接返回:', parseError);
                    return result.data.generatedContent;
                }
            }
        }

        throw new Error(result.message || '传统AI接口返回格式不正确');

    } catch (error) {
        console.error('调用传统AI生成话术接口失败:', error);
        throw error;
    }
}

// ==================== AI话术配置控制功能 ====================

/**
 * 从服务器获取AI话术生成配置（内部函数）
 * @returns {Promise<boolean>} 是否启用AI话术生成
 */
async function fetchAIScriptConfig() {
    try {
        console.log('🔍 从服务器获取AI话术生成配置...');

        // 调用全局配置查询接口
        const response = await fetch('/api/ai-script-config?configType=global', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            console.warn(`⚠️ 查询AI话术配置失败，状态码: ${response.status}`);
            // 如果接口失败，默认启用（保持向后兼容）
            return true;
        }

        const result = await response.json();
        console.log('📊 AI话术配置查询结果:', result);

        // 检查是否有全局配置
        if (Array.isArray(result) && result.length > 0) {
            const globalConfig = result[0];
            const isEnabled = globalConfig.isEnabled === 1;
            console.log(`✅ 全局AI话术配置: ${isEnabled ? '启用' : '禁用'}`);
            return isEnabled;
        } else {
            console.log('⚠️ 未找到全局配置，默认启用');
            return true;
        }

    } catch (error) {
        console.error('❌ 获取AI话术配置失败:', error);
        // 出错时默认启用（保持向后兼容）
        return true;
    }
}

/**
 * 检查AI话术生成配置（使用缓存）
 * @param {boolean} forceRefresh - 是否强制刷新缓存
 * @returns {Promise<boolean>} 是否启用AI话术生成
 */
async function checkAIScriptConfig(forceRefresh = false) {
    // 如果已有缓存且不强制刷新，直接返回缓存值
    if (globalAIScriptConfig.isLoaded && !forceRefresh) {
        console.log('📋 使用缓存的AI话术配置:', globalAIScriptConfig.isEnabled ? '启用' : '禁用');
        return globalAIScriptConfig.isEnabled;
    }

    try {
        // 从服务器获取最新配置
        const isEnabled = await fetchAIScriptConfig();

        // 更新缓存
        globalAIScriptConfig.isEnabled = isEnabled;
        globalAIScriptConfig.isLoaded = true;

        console.log('💾 AI话术配置已缓存:', isEnabled ? '启用' : '禁用');
        return isEnabled;

    } catch (error) {
        console.error('❌ 检查AI话术配置失败:', error);
        // 出错时如果有缓存则使用缓存，否则默认启用
        if (globalAIScriptConfig.isLoaded) {
            return globalAIScriptConfig.isEnabled;
        }
        return true;
    }
}

/**
 * 控制生成话术按钮的显示/隐藏
 * @param {boolean} isEnabled - 是否启用AI话术生成
 */
function controlGenerateButton(isEnabled) {
    const generateBtn = document.getElementById('generate-ai-script-btn');
    if (!generateBtn) {
        console.warn('⚠️ 找不到生成话术按钮元素');
        return;
    }

    if (isEnabled) {
        // 启用：显示按钮
        generateBtn.style.display = 'inline-block';
        generateBtn.disabled = false;
        console.log('✅ 生成话术按钮已启用');
    } else {
        // 禁用：隐藏按钮
        generateBtn.style.display = 'none';
        generateBtn.disabled = true;
        console.log('❌ 生成话术按钮已禁用');

        // 移除：不显示禁用提示
        // showDisabledMessage();
    }
}

/**
 * 显示AI话术生成已禁用的提示信息
 */
function showDisabledMessage() {
    // 在生成话术按钮位置显示提示信息
    const buttonContainer = document.querySelector('#generate-ai-script-btn').parentElement;
    if (buttonContainer) {
        // 检查是否已存在提示信息
        let disabledMessage = buttonContainer.querySelector('.ai-script-disabled-message');
        if (!disabledMessage) {
            disabledMessage = document.createElement('div');
            disabledMessage.className = 'ai-script-disabled-message alert alert-warning mt-2';
            disabledMessage.innerHTML = `
                <i class="fas fa-exclamation-triangle me-2"></i>
                <small>AI话术生成功能已被管理员禁用</small>
            `;
            buttonContainer.appendChild(disabledMessage);
        }
    }
}

/**
 * 移除AI话术生成禁用的提示信息
 */
function removeDisabledMessage() {
    const disabledMessage = document.querySelector('.ai-script-disabled-message');
    if (disabledMessage) {
        disabledMessage.remove();
    }
}

/**
 * 预加载AI话术配置
 * 在页面加载时调用，避免模态框打开时的闪现问题
 */
async function preloadAIScriptConfig() {
    console.log('🚀 预加载AI话术配置...');

    try {
        // 预先获取并缓存配置
        await checkAIScriptConfig();
        console.log('✅ AI话术配置预加载完成');

    } catch (error) {
        console.error('❌ 预加载AI话术配置失败:', error);
        // 出错时设置默认值
        globalAIScriptConfig.isEnabled = true;
        globalAIScriptConfig.isLoaded = true;
    }
}

/**
 * 应用AI话术配置到按钮
 * 在模态框显示时调用，直接使用缓存的配置
 */
function applyAIScriptConfig() {
    console.log('🔧 应用AI话术配置到按钮...');

    try {
        // 直接使用缓存的配置值，无需异步调用
        const isEnabled = globalAIScriptConfig.isEnabled;

        console.log(`📋 使用缓存配置: ${isEnabled ? '启用' : '禁用'}`);

        // 立即控制按钮显示，无延迟
        controlGenerateButton(true);

        // 确保移除任何可能存在的禁用提示
        removeDisabledMessage();

        console.log('✅ AI话术配置应用完成');

    } catch (error) {
        console.error('❌ 应用AI话术配置失败:', error);
        // 出错时默认启用按钮
        controlGenerateButton(true);
    }
}



// 导出新添加的函数到全局作用域
window.checkAIScriptConfig = checkAIScriptConfig;
window.controlGenerateButton = controlGenerateButton;
window.preloadAIScriptConfig = preloadAIScriptConfig;
window.applyAIScriptConfig = applyAIScriptConfig;

// 导出跨标签页同步相关函数
window.isAllowedFloatingScriptPage = isAllowedFloatingScriptPage;
window.extractCustomerIdFromUrl = extractCustomerIdFromUrl;
window.validateCustomerId = validateCustomerId;
window.initializeCrossTabSync = initializeCrossTabSync;
window.checkAndRestoreFloatingScriptOnPageLoad = checkAndRestoreFloatingScriptOnPageLoad;
window.saveFloatingScriptState = saveFloatingScriptState;
window.getFloatingScriptState = getFloatingScriptState;
window.clearFloatingScriptState = clearFloatingScriptState;
window.collectCurrentFloatingScriptState = collectCurrentFloatingScriptState;
window.debouncedSaveState = debouncedSaveState;
window.immediateSaveState = immediateSaveState;
window.createFloatingScriptFromState = createFloatingScriptFromState;
window.updateFloatingScriptFromState = updateFloatingScriptFromState;
window.updateFloatingScriptPositionAndSize = updateFloatingScriptPositionAndSize;
window.closeFloatingScriptSilently = closeFloatingScriptSilently;

/**
 * 加载浮动框的审批状态
 * @param {number} customerId - 客户ID
 */
async function loadFloatingScriptApprovalStatus(customerId) {
    try {
        console.log('🔍 开始加载浮动框审批状态, customerId:', customerId);

        // 获取客户最新的话术记录
        const response = await fetch(`/ai-script/customer/${customerId}/scripts`);
        const result = await response.json();

        if (!result.success || !result.data || !result.data.id) {
            console.log('❌ 没有话术记录');
            return;
        }
        if (!window.scriptApprovalStatus.__SYSTEM_CONFIG_AUDIT_STATUS) {
            return;
        }

        const scriptId = result.data.id;

        // 获取审批状态
        const statusResponse = await fetch(`/api/script-audit/status/${scriptId}`);
        const statusResult = await statusResponse.json();

        if (statusResult.success && statusResult.data) {
            displayFloatingScriptApprovalStatus(statusResult.data);
        }
    } catch (error) {
        console.error('❌ 加载浮动框审批状态失败:', error);
    }
}

/**
 * 显示浮动框的审批状态
 * @param {object} statusData - 审批状态数据
 */
function displayFloatingScriptApprovalStatus(statusData) {
    const statusContainer = document.getElementById('floating-audit-status');
    if (!statusContainer) {
        console.warn('找不到审批状态容器');
        return;
    }

    console.log('✅ 显示浮动框审批状态:', statusData);

    const { status, statusText, latestAudit } = statusData;

    // 根据状态设置不同的颜色和图标
    let badgeColor = '#ffc107';
    let icon = 'fa-clock';

    switch (status) {
        case 'pending':
            badgeColor = '#ffc107';
            icon = 'fa-clock';
            break;
        case 'approved':
            badgeColor = '#28a745';
            icon = 'fa-check-circle';
            break;
        case 'rejected':
            badgeColor = '#dc3545';
            icon = 'fa-times-circle';
            break;
        case 'need_reaudit':
            badgeColor = '#ff9800';
            icon = 'fa-exclamation-triangle';
            break;
    }

    // 构建显示内容
    let content = `
        <div style="
            background: rgba(255, 255, 255, 0.95);
            padding: 4px 10px;
            border-radius: 6px;
            display: flex;
            align-items: center;
            gap: 4px;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.3);
        ">
            <i class="fas ${icon}" style="color: ${badgeColor}; font-size: 11px;"></i>
            <span style="color: #333; font-weight: 500;">${statusText}</span>
        </div>
    `;

    if (latestAudit) {
        content += `
            <div style="
                background: rgba(255, 255, 255, 0.95);
                padding: 4px 10px;
                border-radius: 6px;
                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.3);
            ">
                <span style="">
                    <i class="fas fa-user" style="margin-right: 3px;"></i>
                    ${latestAudit.auditorName}
                </span>
            </div>
        `;
    }

    statusContainer.innerHTML = content;
}

/**
 * 从浮动编辑器提交话术
 */
async function auditAIScriptFromFloating() {
    try {
        console.log('=== 从浮动编辑器开始审核话术 ===');

        // 获取浮动编辑器中的话术内容
        const floatingEditor = tinymce.get('floating-script-editor');
        if (!floatingEditor) {
            console.error('找不到浮动话术编辑器');
            if (typeof showToast === 'function') {
                showToast('找不到话术编辑器', 'error');
            }
            return;
        }

        const scriptContent = floatingEditor.getContent();
        if (!scriptContent || scriptContent.trim() === '') {
            console.error('话术内容为空');
            if (typeof showToast === 'function') {
                showToast('请先生成话术内容', 'warning');
            }
            return;
        }

        // 获取客户ID
        const customerId = getCurrentCustomerId();
        if (!customerId) {
            console.error('未找到客户ID');
            if (typeof showToast === 'function') {
                showToast('未找到客户ID', 'error');
            }
            return;
        }

        // 获取最新的话术记录ID
        let scriptId = null;
        var aa = new URLSearchParams(location.search)
        let taskId = aa.get('taskId');

        try {
            // 从服务器获取最新话术记录
            const response = await fetch(`/ai-script/customer/${customerId}/scripts`);
            if (response.ok) {
                const result = await response.json();
                if (result.success && result.data) {
                    scriptId = result.data.id;
                    console.log('获取到话术ID:', scriptId);
                }
            }
        } catch (error) {
            console.error('获取话术记录失败:', error);
        }

        // 如果没有获取到scriptId，说明话术还未保存
        if (!scriptId) {
            if (typeof showToast === 'function') {
                showToast('请先提交话术后再进行审核', 'warning');
            }
            return;
        }

        // 关闭浮动话术框
        console.log('📋 关闭浮动话术框...');
        closeFloatingScript();

        // 等待一小段时间确保浮动框关闭动画完成
        await new Promise(resolve => setTimeout(resolve, 100));

        // 调用审核模态框
        console.log('📋 审核参数 - scriptId:', scriptId, ', taskId:', taskId || null);

        if (window.scriptAudit && typeof window.scriptAudit.showAuditModal === 'function') {
            window.scriptAudit.showAuditModal({
                scriptId: scriptId,
                scriptContent: scriptContent,
                taskId: taskId || null  // 确保undefined转为null
            });
            console.log('✅ 审核模态框已打开');
        } else {
            console.error('审核功能未加载');
            if (typeof showToast === 'function') {
                showToast('审核功能未加载，请刷新页面重试', 'error');
            }
        }

    } catch (error) {
        console.error('审核话术时发生错误:', error);
        if (typeof showToast === 'function') {
            showToast('审核话术失败: ' + error.message, 'error');
        }
    }
}

// 导出浮动编辑器审核函数到全局作用域
window.auditAIScriptFromFloating = auditAIScriptFromFloating;
window.loadFloatingScriptApprovalStatus = loadFloatingScriptApprovalStatus;
window.displayFloatingScriptApprovalStatus = displayFloatingScriptApprovalStatus;

/**
 * 监听审核完成事件，刷新话术内容
 */
document.addEventListener('scriptAudited', async function (event) {
    try {
        console.log('=== 检测到话术审核完成事件 ===', event.detail);

        const { scriptId, taskId, auditData } = event.detail;

        // 显示审核成功提示
        const auditStatus = auditData && auditData.isApproved ? '通过' : '不通过';
        if (typeof showToast === 'function') {
            showToast(`话术审核完成（${auditStatus}）`, auditData && auditData.isApproved ? 'success' : 'warning');
        }

        // 只有浮动框存在且没有正在关闭时，才刷新审批状态
        const floatingElement = document.getElementById('floating-script');
        if (floatingElement && !floatingElement.classList.contains('closing')) {
            console.log('🔄 浮动框存在且未关闭，刷新审批状态');
            const customerId = getCustomerIdFromUrl();
            if (customerId) {
                await loadFloatingScriptApprovalStatus(customerId);
            }
        } else {
            console.log('⏭️ 浮动框不存在或正在关闭，跳过刷新审批状态');
        }

        console.log('=== 话术审核完成事件处理结束 ===');
    } catch (error) {
        console.error('处理审核完成事件时发生错误:', error);
    }
});

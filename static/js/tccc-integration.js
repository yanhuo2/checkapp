/**
 * 腾讯云呼叫中心 (TCCC) 集成模块
 * 提供与腾讯云呼叫中心的完整集成功能
 */

class TCCCIntegration {
    constructor() {
        this.isInitialized = false;
        this.tcccInstance = null;
        this.currentStatus = 'offline';
        this.currentUserId = null;
        this.eventListeners = new Map();
        this.statusMap = {
            offline: '已下线',
            disconnect: '网络断开，重连中',
            free: '空闲中',
            busy: '忙碌中',
            rest: '小休中',
            countdown: '话后倒计时',
            arrange: '话后整理中',
            notReady: '示忙中',
        };
    }

    /**
     * 初始化 TCCC SDK
     * @param {Object} options - 初始化选项
     * @param {string} options.userId - 用户ID（可选，如果不提供将从后端获取）
     * @param {Function} options.onReady - SDK 初始化完成回调
     * @param {Function} options.onStatusChange - 状态变化回调
     * @param {Function} options.onCallStart - 呼叫开始回调
     * @param {Function} options.onCallEnd - 呼叫结束回调
     */
    async initialize(options = {}) {
        try {
            console.log('正在初始化 TCCC SDK...');

            // 设置事件监听器
            if (options.onReady) this.on('ready', options.onReady);
            if (options.onStatusChange) this.on('statusChange', options.onStatusChange);
            if (options.onCallStart) this.on('callStart', options.onCallStart);
            if (options.onCallEnd) this.on('callEnd', options.onCallEnd);
            if (options.onSessionEnded) this.on('sessionEnded', options.onSessionEnded);

            // 从后端获取 TCCC Token 和配置
            const tcccConfig = await this.fetchTCCCConfig(options.userId);

            // 注入 TCCC SDK
            await this.injectTCCCScript(tcccConfig);

            console.log('TCCC SDK 初始化成功');
            return true;
        } catch (error) {
            console.error('TCCC SDK 初始化失败:', error);
            this.emit('error', { type: 'initialization', error });
            return false;
        }
    }

    /**
     * 从后端获取 TCCC 配置信息
     */
    async fetchTCCCConfig(userId) {
        try {
            const requestBody = userId ? { userId } : { userId: "3dd272d78778baf52cf33a1755be28a1@hcc.cn" };
            const response = await fetch('/tccc/loginTCCC', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
            });

            const data = await response.json();

            // 检查HTTP状态码
            if (!response.ok) {
                // 如果响应不成功，抛出包含错误信息的错误
                let errorMessage = '获取TCCC配置失败';

                if (data && data.message) {
                    errorMessage = data.message;
                } else if (data && data.errMsg) {
                    errorMessage = data.errMsg;
                } else if (typeof data === 'string') {
                    errorMessage = data;
                }

                const error = new Error(errorMessage);
                error.status = response.status;
                error.data = data;
                throw error;
            }

            return data;
        } catch (error) {
            console.error('获取 TCCC 配置失败:', error);

            // 显示错误消息给用户
            let displayMessage = error.message || '获取TCCC配置失败';
            if (typeof showMessage === 'function') {
                showMessage(displayMessage, 'error');
            } else {
                alert(displayMessage);
            }

            throw error;
        }
    }

    /**
     * 动态注入 TCCC SDK 脚本
     */
    async injectTCCCScript({ token, sdkAppId, userId, sdkUrl }) {
        return new Promise((resolve, reject) => {
            // 移除已存在的脚本
            const existingScript = document.querySelector('script[data-tccc-sdk]');
            if (existingScript) {
                existingScript.remove();
            }

            const scriptElement = document.createElement('script');
            scriptElement.setAttribute('crossorigin', 'anonymous');
            scriptElement.setAttribute('data-tccc-sdk', 'true');
            scriptElement.dataset.token = token;
            scriptElement.dataset.sdkAppId = sdkAppId;
            scriptElement.dataset.userid = userId;
            scriptElement.src = sdkUrl;

            scriptElement.addEventListener('load', () => {
                this.setupTCCCEventListeners(userId);
                resolve();
            });

            scriptElement.addEventListener('error', (error) => {
                console.error('TCCC SDK 脚本加载失败:', error);
                reject(new Error('TCCC SDK 脚本加载失败'));
            });

            document.body.appendChild(scriptElement);

            this.currentUserId = userId;
        });
    }

    /**
     * 设置 TCCC 事件监听器
     */
    setupTCCCEventListeners(userId) {
        if (!window.tccc) {
            console.error('TCCC SDK 未正确加载');
            return;
        }

        this.tcccInstance = window.tccc;

        // 监听 SDK 就绪事件
        this.tcccInstance.on('ready', () => {
            console.log('TCCC SDK 就绪');
            this.isInitialized = true;
            this.currentStatus = this.tcccInstance.Agent.getStatus();
            this.emit('ready', { userId, status: this.currentStatus });

            // 启动状态监控
            this.startStatusMonitoring();
        });

        // 监听通话相关事件
        this.setupCallEventListeners();
    }

    /**
     * 设置通话事件监听器
     */
    setupCallEventListeners() {
        if (!this.tcccInstance) return;

        // 监听呼出开始
        this.tcccInstance.on('onCallStart', (callInfo) => {
            console.log('呼叫开始:', callInfo);
            this.emit('callStart', callInfo);
        });

        // 监听呼叫结束
        this.tcccInstance.on('onCallEnd', (callInfo) => {
            console.log('呼叫结束:', callInfo);
            this.emit('callEnd', callInfo);
            
            // 通话结束后释放座席
            this.releaseSeat().catch(error => {
                console.error('释放座席失败:', error);
            });
        });

        this.tcccInstance.on('sessionEnded', (callInfo) => {
            console.log('✅ 会话结束', callInfo);
            this.emit('sessionEnded', callInfo);
            
            // 会话结束后也释放座席，确保座席被正确释放
            this.releaseSeat().catch(error => {
                console.error('释放座席失败:', error);
            });
        });

        // 监听呼叫接通
        this.tcccInstance.on('onCallConnected', (callInfo) => {
            console.log('呼叫接通:', callInfo);
            this.emit('callConnected', callInfo);
        });

        // 监听呼叫失败
        this.tcccInstance.on('onCallFailed', (error) => {
            console.error('呼叫失败:', error);
            this.emit('callFailed', error);
        });
    }

    /**
     * 启动状态监控
     */
    startStatusMonitoring() {
        if (this.statusMonitor) {
            clearInterval(this.statusMonitor);
        }

        this.statusMonitor = setInterval(() => {
            if (this.tcccInstance && this.tcccInstance.Agent) {
                const newStatus = this.tcccInstance.Agent.getStatus();
                if (newStatus !== this.currentStatus) {
                    const oldStatus = this.currentStatus;
                    this.currentStatus = newStatus;
                    this.emit('statusChange', {
                        oldStatus,
                        newStatus,
                        statusText: this.statusMap[newStatus] || newStatus
                    });
                }
            }
        }, 1000);
    }

    /**
     * 发起外呼
     * @param {string} phoneNumber - 电话号码
     * @param {Object} options - 呼叫选项
     * @returns {Promise<boolean>} 呼叫是否成功发起
     */
    async makeOutboundCall(phoneNumber, options = {}) {
        try {
            if (!this.isInitialized || !this.tcccInstance) {
                throw new Error('TCCC SDK 未初始化');
            }

            if (!phoneNumber) {
                throw new Error('电话号码不能为空');
            }

            console.log(`正在拨打电话: ${phoneNumber}`);

            // 更新座席最后使用时间
            try {
                await this.updateSeatLastUsedTime();
            } catch (error) {
                console.warn('更新座席最后使用时间失败:', error);
                // 不阻断呼叫流程，只记录警告
            }

            // 调用 TCCC SDK 的呼出方法
            await this.tcccInstance.Call.startOutboundCall({
                phoneNumber: phoneNumber.toString(),
                ...options
            });

            return true;
        } catch (error) {
            console.error('外呼失败:', error);
            this.emit('callFailed', { phoneNumber, error: error.message });
            throw error;
        }
    }

    /**
     * 更新座席最后使用时间
     * 在拨打电话时调用此方法，更新座席的最后使用时间
     */
    async updateSeatLastUsedTime() {
        try {
            console.log('正在更新座席最后使用时间...');
            
            const response = await fetch('/api/tccc/seat-pool/update-last-used', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`更新座席最后使用时间请求失败: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success && result.updated) {
                console.log('座席最后使用时间更新成功');
            } else {
                console.warn('座席最后使用时间更新失败:', result.message);
            }
            
            return result.success;
        } catch (error) {
            console.error('更新座席最后使用时间时发生错误:', error);
            throw error;
        }
    }

    /**
     * 释放座席
     * 在通话结束后调用此方法，释放后端座席池中的资源
     */
    async releaseSeat() {
        try {
            console.log('正在释放座席...');
            
            const response = await fetch('/tccc/release-seat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`释放座席请求失败: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                console.log('座席释放成功');
            } else {
                console.warn('座席释放失败:', result.message);
            }
            
            return result.success;
        } catch (error) {
            console.error('释放座席时发生错误:', error);
            throw error;
        }
    }

    /**
     * 获取当前状态
     */
    getCurrentStatus() {
        if (!this.isInitialized || !this.tcccInstance) {
            return 'offline';
        }
        return this.tcccInstance.Agent.getStatus();
    }

    /**
     * 获取状态文本
     */
    getStatusText(status = null) {
        const currentStatus = status || this.getCurrentStatus();
        return this.statusMap[currentStatus] || currentStatus;
    }

    /**
     * 检查是否可以发起呼叫
     */
    canMakeCall() {
        const status = this.getCurrentStatus();
        return this.isInitialized && ['free', 'rest'].includes(status);
    }

    /**
     * 事件监听器管理
     */
    on(event, callback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event).push(callback);
    }

    off(event, callback) {
        if (this.eventListeners.has(event)) {
            const listeners = this.eventListeners.get(event);
            const index = listeners.indexOf(callback);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        }
    }

    emit(event, data) {
        if (this.eventListeners.has(event)) {
            this.eventListeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`事件回调执行错误 [${event}]:`, error);
                }
            });
        }
    }

    /**
     * 销毁实例
     */
    async destroy() {
        // 先释放座席
        try {
            await this.releaseSeat();
        } catch (error) {
            console.error('销毁时释放座席失败:', error);
        }

        if (this.statusMonitor) {
            clearInterval(this.statusMonitor);
            this.statusMonitor = null;
        }

        this.eventListeners.clear();
        this.isInitialized = false;
        this.tcccInstance = null;
        this.currentStatus = 'offline';

        // 移除注入的脚本
        const tcccScript = document.querySelector('script[data-tccc-sdk]');
        if (tcccScript) {
            tcccScript.remove();
        }
    }

    /**
     * 获取调试信息
     */
    getDebugInfo() {
        return {
            isInitialized: this.isInitialized,
            currentStatus: this.currentStatus,
            currentUserId: this.currentUserId,
            statusText: this.getStatusText(),
            canMakeCall: this.canMakeCall(),
            hasInstance: !!this.tcccInstance,
        };
    }
}

// 创建全局实例
window.tcccIntegration = new TCCCIntegration();

// 提供便捷的全局函数
window.initializeTCCC = (options) => window.tcccIntegration.initialize(options);
window.makeTCCCCall = (phoneNumber, options) => window.tcccIntegration.makeOutboundCall(phoneNumber, options);
window.getTCCCStatus = () => window.tcccIntegration.getCurrentStatus();
window.getTCCCStatusText = () => window.tcccIntegration.getStatusText();

// 页面卸载时释放座席
window.addEventListener('beforeunload', () => {
    if (window.tcccIntegration && window.tcccIntegration.isInitialized) {
        // 使用同步的方式发送请求，确保在页面卸载前完成
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/tccc/release-seat', false); // 同步请求
        xhr.setRequestHeader('Content-Type', 'application/json');
        try {
            xhr.send();
            console.log('页面卸载时已释放座席');
        } catch (error) {
            console.error('页面卸载时释放座席失败:', error);
        }
    }
});

// 页面隐藏时也尝试释放座席
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && window.tcccIntegration && window.tcccIntegration.isInitialized) {
        // 使用 sendBeacon API，更可靠
        const data = new Blob([JSON.stringify({})], { type: 'application/json' });
        navigator.sendBeacon('/tccc/release-seat', data);
        console.log('页面隐藏时已释放座席');
    }
});

// 导出模块（如果在模块环境中）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TCCCIntegration;
}

/**
 * TCCC自由呼叫工作台核心脚本
 * 基于现有的tccc-integration.js进行扩展
 */

class TCCCWorkspace {
    constructor() {
        this.isInitialized = false;
        this.isInitializing = false; // 新增：标记是否正在初始化
        this.currentCall = null;
        this.callTimer = null;
        this.callStartTime = null;
        
        // DOM元素引用
        this.elements = {
            agentStatus: document.getElementById('agent-status'),
            agentStatusText: document.getElementById('agent-status-text'),
            systemStatus: document.getElementById('system-status'),
            systemStatusText: document.getElementById('system-status-text'),
            phoneNumber: document.getElementById('phone-number'),
            makeCallBtn: document.getElementById('make-call-btn'),
            hangupBtn: document.getElementById('hangup-btn'),
            phoneError: document.getElementById('phone-error'),
            currentCallInfo: document.getElementById('current-call-info'),
            currentCallPhone: document.getElementById('current-call-phone'),
            currentCallDuration: document.getElementById('current-call-duration'),
            initializationLoading: document.getElementById('initialization-loading')
        };
        
        this.bindEvents();
        // 移除自动初始化，改为点击呼叫按钮时初始化
        // this.initializeTCCC();
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 电话号码输入验证
        this.elements.phoneNumber.addEventListener('input', (e) => {
            this.validatePhoneNumber(e.target.value);
        });

        // 发起呼叫按钮
        this.elements.makeCallBtn.addEventListener('click', () => {
            this.makeCall();
        });

        // 挂断按钮
        this.elements.hangupBtn.addEventListener('click', () => {
            this.hangupCall();
        });

        // 电话号码输入框回车键
        this.elements.phoneNumber.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && this.elements.makeCallBtn.disabled === false) {
                this.makeCall();
            }
        });
    }

    /**
     * 初始化TCCC系统
     */
    async initializeTCCC() {
        // 防止重复初始化
        if (this.isInitializing || this.isInitialized) {
            return;
        }
        
        this.isInitializing = true;
        
        try {
            this.showMessage('正在初始化TCCC系统...', 'info');
            this.elements.initializationLoading.style.display = 'flex';

            // 检查TCCC集成是否可用
            if (!window.tcccIntegration) {
                throw new Error('TCCC集成模块未加载');
            }

            // 创建一个Promise来等待onReady事件
            const readyPromise = new Promise((resolve, reject) => {
                this._initResolve = resolve;
                this._initReject = reject;
                
                // 设置超时
                setTimeout(() => {
                    reject(new Error('TCCC初始化超时'));
                }, 30000); // 30秒超时
            });

            // 初始化TCCC
            const success = await window.tcccIntegration.initialize({
                onReady: () => {
                    console.log('TCCC系统就绪');
                    this.onTCCCReady();
                    // 触发Promise resolve
                    if (this._initResolve) {
                        this._initResolve();
                        this._initResolve = null;
                    }
                },
                onStatusChange: (statusInfo) => {
                    console.log('TCCC状态变化:', statusInfo);
                    this.updateAgentStatus(statusInfo);
                },
                onCallStart: (callInfo) => {
                    console.log('呼叫开始:', callInfo);
                    this.onCallStart(callInfo);
                },
                onCallConnected: (callInfo) => {
                    console.log('呼叫接通:', callInfo);
                    this.onCallConnected(callInfo);
                },
                // onCallEnd: (callInfo) => {
                //     console.log('呼叫结束:', callInfo);
                //     this.onCallEnd(callInfo);
                // },
                onCallFailed: (error) => {
                    console.error('呼叫失败:', error);
                    this.onCallFailed(error);
                },
                onError: (error) => {
                    console.error('TCCC错误:', error);
                    this.onTCCCError(error);
                },
                onSessionEnded:(callInfo) => {
                    console.log('呼叫结束:', callInfo);
                    this.onCallEnd(callInfo);
                }
            });

            if (!success) {
                throw new Error('TCCC初始化失败');
            }

            // 等待onReady事件触发
            await readyPromise;
            
            this.isInitialized = true;
            this.updateSystemStatus('online', '已连接');
            this.showMessage('TCCC系统初始化成功，正在发起呼叫...', 'success');

        } catch (error) {
            console.error('TCCC系统初始化失败:', error);
            this.updateSystemStatus('offline', '连接失败');
            this.showMessage(`TCCC系统初始化失败: ${error.message}`, 'error');
            throw error; // 重新抛出错误，让makeCall知道初始化失败
        } finally {
            this.isInitializing = false;
            this.elements.initializationLoading.style.display = 'none';
            this._initResolve = null;
            this._initReject = null;
        }
    }

    /**
     * TCCC系统就绪回调
     */
    onTCCCReady() {
        this.updateSystemStatus('online', '已连接');
        this.updateAgentStatus({ status: 'free', statusText: '空闲中' });
        this.enableCalling();
        this.showMessage('TCCC系统已就绪，可以开始呼叫', 'success');
    }

    /**
     * 更新座席状态
     */
    updateAgentStatus(statusInfo) {
        const statusElement = this.elements.agentStatus;
        const textElement = this.elements.agentStatusText;

        // 移除所有状态类
        statusElement.classList.remove('offline', 'online', 'busy', 'calling');
        
        // 如果有当前通话，强制设置为通话中状态
        if (this.currentCall && this.currentCall.status === 'calling') {
            statusElement.classList.add('calling');
            textElement.textContent = '通话中';
            return;
        }

        // 处理传入的状态信息
        let statusClass = 'online'; // 默认为在线状态，而不是离线
        let displayText = '空闲中';

        if (statusInfo && typeof statusInfo === 'object') {
            const { status, statusText } = statusInfo;
            
            switch (status) {
                case 'free':
                case 'ready':
                case 'idle':
                    statusClass = 'online';
                    displayText = '空闲中';
                    break;
                case 'busy':
                case 'notReady':
                    statusClass = 'busy';
                    displayText = '忙碌中';
                    break;
                case 'calling':
                case 'incall':
                    statusClass = 'calling';
                    displayText = '通话中';
                    break;
                case 'offline':
                    statusClass = 'offline';
                    displayText = '离线';
                    break;
                default:
                    // 对于未知状态，保持在线状态
                    statusClass = 'online';
                    displayText = statusText || '就绪';
            }
        } else if (typeof statusInfo === 'string') {
            // 如果传入的是字符串状态
            switch (statusInfo.toLowerCase()) {
                case 'free':
                case 'ready':
                case 'idle':
                    statusClass = 'online';
                    displayText = '空闲中';
                    break;
                case 'busy':
                case 'notready':
                    statusClass = 'busy';
                    displayText = '忙碌中';
                    break;
                case 'calling':
                case 'incall':
                    statusClass = 'calling';
                    displayText = '通话中';
                    break;
                case 'offline':
                    statusClass = 'offline';
                    displayText = '离线';
                    break;
                default:
                    statusClass = 'online';
                    displayText = '就绪';
            }
        }

        statusElement.classList.add(statusClass);
        textElement.textContent = displayText;
        
        console.log('座席状态已更新:', { statusClass, displayText, originalStatus: statusInfo });
    }

    /**
     * 更新系统状态
     */
    updateSystemStatus(status, text) {
        const statusElement = this.elements.systemStatus;
        const textElement = this.elements.systemStatusText;

        // 移除所有状态类
        statusElement.classList.remove('offline', 'online', 'busy', 'calling');
        
        // 添加新状态类
        statusElement.classList.add(status);
        textElement.textContent = text;
    }

    /**
     * 启用呼叫功能
     */
    enableCalling() {
        // 检查电话号码是否有效
        const phoneNumber = this.elements.phoneNumber.value.trim();
        const isValid = this.isValidPhoneNumber(phoneNumber);
        
        // 修改：只要号码有效就启用按钮，不需要等待初始化
        // 初始化会在点击按钮时进行
        this.elements.makeCallBtn.disabled = !isValid;
    }

    /**
     * 验证电话号码
     */
    validatePhoneNumber(phoneNumber) {
        const isValid = this.isValidPhoneNumber(phoneNumber);
        
        if (phoneNumber && !isValid) {
            this.elements.phoneError.style.display = 'block';
            this.elements.phoneNumber.classList.add('is-invalid');
        } else {
            this.elements.phoneError.style.display = 'none';
            this.elements.phoneNumber.classList.remove('is-invalid');
        }

        this.enableCalling();
        return isValid;
    }

    /**
     * 检查电话号码是否有效
     */
    isValidPhoneNumber(phoneNumber) {
        const sanitizedNumber = phoneNumber.replace(/\D/g, '');
        if (!sanitizedNumber) {
            return false;
        }
        return this.isMobilePhoneNumber(sanitizedNumber) || this.isLandlinePhoneNumber(sanitizedNumber);
    }

    /**
     * 检查是否为手机号码
     */
    isMobilePhoneNumber(phoneNumber) {
        return /^1[3-9]\d{9}$/.test(phoneNumber);
    }

    /**
     * 检查是否为座机号码
     */
    isLandlinePhoneNumber(phoneNumber) {
        return /^0\d{2,3}\d{7,8}$/.test(phoneNumber);
    }

    /**
     * 发起呼叫
     */
    async makeCall() {
        const phoneNumber = this.elements.phoneNumber.value.trim();
        
        if (!this.validatePhoneNumber(phoneNumber)) {
            this.showMessage('请输入正确的手机或座机号码', 'error');
            return;
        }

        // 如果未初始化，先初始化TCCC系统
        if (!this.isInitialized) {
            if (this.isInitializing) {
                this.showMessage('TCCC系统正在初始化中，请稍候...', 'info');
                return;
            }
            
            try {
                this.showMessage('首次呼叫，正在初始化TCCC系统...', 'info');
                await this.initializeTCCC();
                // 初始化成功后继续呼叫
            } catch (error) {
                console.error('TCCC初始化失败:', error);
                this.showMessage(`初始化失败: ${error.message}`, 'error');
                return;
            }
        }

        try {
            this.showMessage('正在发起呼叫...', 'info');
            this.elements.makeCallBtn.disabled = true;

            // 调用TCCC SDK发起呼叫
            await window.tcccIntegration.makeOutboundCall(phoneNumber);
            
        } catch (error) {
            console.error('发起呼叫失败:', error);
            this.showMessage(`发起呼叫失败: ${error.message}`, 'error');
            this.elements.makeCallBtn.disabled = false;
        }
    }

    /**
     * 挂断通话
     */
    async hangupCall() {
        if (!this.currentCall) {
            return;
        }

        try {
            this.showMessage('正在挂断通话...', 'info');
            
            // 调用TCCC SDK挂断通话
            if (window.tcccIntegration && window.tcccIntegration.hangupCall) {
                await window.tcccIntegration.hangupCall();
            }
            
        } catch (error) {
            console.error('挂断通话失败:', error);
            this.showMessage(`挂断通话失败: ${error.message}`, 'error');
        }
    }

    /**
     * 呼叫开始回调
     */
    onCallStart(callInfo) {
        this.currentCall = {
            ...callInfo,
            phoneNumber: callInfo.phoneNumber || this.elements.phoneNumber.value,
            startTime: new Date(),
            status: 'calling'
        };

        this.showCurrentCall();
        // 强制更新座席状态为通话中
        this.updateAgentStatus({ status: 'calling', statusText: '通话中' });
        this.elements.makeCallBtn.style.display = 'none';
        this.elements.hangupBtn.style.display = 'block';
        
        this.showMessage('正在呼叫中...', 'info');
        this.startCallTimer();
        
        // 更新座席最后使用时间
        this.updateSeatLastUsedTime();
        
        console.log('呼叫已开始，当前通话信息:', this.currentCall);
    }

    /**
     * 呼叫接通回调
     */
    onCallConnected(callInfo) {
        if (this.currentCall) {
            this.currentCall.status = 'connected';
            this.currentCall.connectedTime = new Date();
        }
        
        this.showMessage('通话已接通', 'success');
        this.updateAgentStatus({ status: 'calling', statusText: '通话中' });
    }

    /**
     * 呼叫结束回调
     */
    onCallEnd(callInfo) {


    debugger

        if (this.currentCall) {
            this.currentCall.endTime = new Date();
            this.currentCall.duration = this.getCurrentCallDuration();
            this.currentCall.status = 'completed';
        }

        this.hideCurrentCall();
        this.stopCallTimer();
        this.resetCallInterface();
        this.updateAgentStatus({ status: 'free', statusText: '空闲中' });
        
        this.showMessage('通话已结束', 'info');
        this.currentCall = null;
    }

    /**
     * 呼叫失败回调
     */
    onCallFailed(error) {
        if (this.currentCall) {
            this.currentCall.endTime = new Date();
            this.currentCall.duration = this.getCurrentCallDuration();
            this.currentCall.status = 'failed';
            this.currentCall.error = error.message || '呼叫失败';
        }

        this.hideCurrentCall();
        this.stopCallTimer();
        this.resetCallInterface();
        this.updateAgentStatus({ status: 'free', statusText: '空闲中' });
        
        this.showMessage(`呼叫失败: ${error.message || '未知错误'}`, 'error');
        this.currentCall = null;
    }

    /**
     * TCCC错误回调
     */
    onTCCCError(error) {
        console.error('TCCC系统错误:', error);
        this.updateSystemStatus('offline', '连接异常');
        this.showMessage(`TCCC系统错误: ${error.message || '未知错误'}`, 'error');
        
        // 如果有当前通话，结束它
        if (this.currentCall) {
            this.onCallEnd({ reason: 'system_error' });
        }
    }

    /**
     * 显示当前通话信息
     */
    showCurrentCall() {
        if (!this.currentCall) return;

        const phoneNumber = this.currentCall.phoneNumber || this.elements.phoneNumber.value;
        this.elements.currentCallPhone.textContent = `正在呼叫: ${phoneNumber}`;
        this.elements.currentCallDuration.textContent = '通话时长: 00:00';
        this.elements.currentCallInfo.style.display = 'block';
    }

    /**
     * 隐藏当前通话信息
     */
    hideCurrentCall() {
        this.elements.currentCallInfo.style.display = 'none';
    }

    /**
     * 开始通话计时
     */
    startCallTimer() {
        this.callStartTime = Date.now();
        this.callTimer = setInterval(() => {
            const duration = this.getCurrentCallDuration();
            this.elements.currentCallDuration.textContent = `通话时长: ${duration}`;
        }, 1000);
    }

    /**
     * 停止通话计时
     */
    stopCallTimer() {
        if (this.callTimer) {
            clearInterval(this.callTimer);
            this.callTimer = null;
        }
        this.callStartTime = null;
    }

    /**
     * 获取当前通话时长
     */
    getCurrentCallDuration() {
        if (!this.callStartTime) return '00:00';
        
        const duration = Math.floor((Date.now() - this.callStartTime) / 1000);
        const minutes = Math.floor(duration / 60);
        const seconds = duration % 60;
        
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * 重置呼叫界面
     */
    resetCallInterface() {
        this.elements.makeCallBtn.style.display = 'block';
        this.elements.hangupBtn.style.display = 'none';
        this.elements.makeCallBtn.disabled = false;
        this.enableCalling();
    }


    /**
     * 格式化时间
     */
    formatTime(date) {
        if (!date) return '未知时间';
        
        const d = new Date(date);
        return d.toLocaleString('zh-CN', {
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }

    /**
     * 更新座席最后使用时间（拨打电话时调用）
     */
    async updateSeatLastUsedTime() {
        try {
            const response = await fetch('/api/tccc/seat-pool/update-last-used', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            const result = await response.json();
            if (result.success && result.updated) {
                console.log('座席最后使用时间已更新');
            } else {
                console.log('座席最后使用时间更新失败或用户未占用座席:', result.message);
            }
        } catch (error) {
            console.error('更新座席最后使用时间失败:', error);
        }
    }

    /**
     * 显示消息提示
     */
    showMessage(message, type = 'info') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toast-message');
        
        if (!toast || !toastMessage) {
            console.log(`[${type}] ${message}`);
            return;
        }

        // 设置消息内容
        toastMessage.textContent = message;
        
        // 设置toast样式
        toast.className = 'toast';
        const header = toast.querySelector('.toast-header i');
        
        switch (type) {
            case 'success':
                if (header) {
                    header.className = 'fas fa-check-circle text-success me-2';
                }
                break;
            case 'error':
                if (header) {
                    header.className = 'fas fa-exclamation-circle text-danger me-2';
                }
                break;
            case 'warning':
                if (header) {
                    header.className = 'fas fa-exclamation-triangle text-warning me-2';
                }
                break;
            default: // info
                if (header) {
                    header.className = 'fas fa-info-circle text-primary me-2';
                }
        }

        // 显示toast
        const bsToast = new bootstrap.Toast(toast, {
            delay: type === 'error' ? 8000 : 5000
        });
        bsToast.show();
    }
}

// 页面加载完成后初始化工作台
document.addEventListener('DOMContentLoaded', function() {
    console.log('TCCC工作台页面加载完成');
    
    // 等待TCCC集成模块加载
    const initWorkspace = () => {
        if (window.tcccIntegration) {
            window.tcccWorkspace = new TCCCWorkspace();
            console.log('TCCC工作台已初始化');
        } else {
            console.log('等待TCCC集成模块加载...');
            setTimeout(initWorkspace, 1000);
        }
    };
    
    // 延迟初始化，确保所有依赖都已加载
    setTimeout(initWorkspace, 500);
});

// 页面卸载时清理资源
window.addEventListener('beforeunload', function() {
    if (window.tcccWorkspace && window.tcccWorkspace.callTimer) {
        clearInterval(window.tcccWorkspace.callTimer);
    }
});

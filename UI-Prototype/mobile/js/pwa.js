// PWA功能支持脚本

class PWAManager {
    constructor() {
        this.deferredPrompt = null;
        this.isInstalled = false;
        this.init();
    }

    // 初始化PWA功能
    init() {
        this.registerServiceWorker();
        this.setupInstallPrompt();
        this.setupNotifications();
        this.checkInstallStatus();
        this.setupOfflineSupport();
    }

    // 注册Service Worker
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('./sw.js', {
                    scope: './'
                });
                
                console.log('Service Worker注册成功:', registration);
                
                // 监听更新
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            this.showUpdateAvailable();
                        }
                    });
                });
                
            } catch (error) {
                console.error('Service Worker注册失败:', error);
            }
        }
    }

    // 设置应用安装提示
    setupInstallPrompt() {
        // 监听beforeinstallprompt事件
        window.addEventListener('beforeinstallprompt', (e) => {
            // 阻止默认的安装提示
            e.preventDefault();
            this.deferredPrompt = e;
            
            // 显示自定义安装按钮
            this.showInstallButton();
        });

        // 监听应用安装完成
        window.addEventListener('appinstalled', () => {
            console.log('应用安装成功');
            this.isInstalled = true;
            this.hideInstallButton();
            this.showToast('应用安装成功！', 'success');
        });
    }

    // 显示安装按钮
    showInstallButton() {
        // 创建安装提示横幅
        const installBanner = document.createElement('div');
        installBanner.id = 'installBanner';
        installBanner.className = 'install-banner';
        installBanner.innerHTML = `
            <div class="install-content">
                <div class="install-icon">
                    <i class="fas fa-mobile-alt"></i>
                </div>
                <div class="install-text">
                    <div class="install-title">安装应用</div>
                    <div class="install-subtitle">安装到主屏幕，获得更好的体验</div>
                </div>
                <div class="install-actions">
                    <button class="install-btn primary" onclick="pwaManager.installApp()">
                        安装
                    </button>
                    <button class="install-btn secondary" onclick="pwaManager.dismissInstall()">
                        取消
                    </button>
                </div>
            </div>
        `;

        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            .install-banner {
                position: fixed;
                bottom: 80px;
                left: 20px;
                right: 20px;
                background: var(--white);
                border-radius: var(--radius-xl);
                box-shadow: var(--shadow-lg);
                z-index: 1001;
                border: 1px solid var(--gray-200);
                animation: slideUp 0.3s ease-out;
            }
            
            @keyframes slideUp {
                from { transform: translateY(100%); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
            }
            
            .install-content {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 16px;
            }
            
            .install-icon {
                width: 40px;
                height: 40px;
                border-radius: var(--radius-lg);
                background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--white);
                font-size: 18px;
                flex-shrink: 0;
            }
            
            .install-text {
                flex: 1;
            }
            
            .install-title {
                font-size: 14px;
                font-weight: 600;
                color: var(--gray-900);
                margin-bottom: 2px;
            }
            
            .install-subtitle {
                font-size: 12px;
                color: var(--gray-600);
            }
            
            .install-actions {
                display: flex;
                gap: 8px;
                flex-shrink: 0;
            }
            
            .install-btn {
                padding: 8px 16px;
                border: none;
                border-radius: var(--radius-md);
                font-size: 12px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .install-btn.primary {
                background: var(--primary-color);
                color: var(--white);
            }
            
            .install-btn.primary:hover {
                background: var(--primary-dark);
            }
            
            .install-btn.secondary {
                background: var(--gray-100);
                color: var(--gray-700);
            }
            
            .install-btn.secondary:hover {
                background: var(--gray-200);
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(installBanner);
    }

    // 隐藏安装按钮
    hideInstallButton() {
        const banner = document.getElementById('installBanner');
        if (banner) {
            banner.remove();
        }
    }

    // 安装应用
    async installApp() {
        if (!this.deferredPrompt) return;

        try {
            // 显示安装提示
            this.deferredPrompt.prompt();
            
            // 等待用户选择
            const result = await this.deferredPrompt.userChoice;
            
            if (result.outcome === 'accepted') {
                console.log('用户接受安装');
            } else {
                console.log('用户拒绝安装');
            }
            
            this.deferredPrompt = null;
            this.hideInstallButton();
            
        } catch (error) {
            console.error('安装失败:', error);
            this.showToast('安装失败，请稍后重试', 'danger');
        }
    }

    // 取消安装
    dismissInstall() {
        this.hideInstallButton();
        this.deferredPrompt = null;
        
        // 记录用户拒绝安装
        localStorage.setItem('installDismissed', Date.now().toString());
    }

    // 检查安装状态
    checkInstallStatus() {
        // 检查是否已安装
        if (window.matchMedia('(display-mode: standalone)').matches || 
            window.navigator.standalone === true) {
            this.isInstalled = true;
            console.log('应用已安装');
        }

        // 检查是否曾经拒绝过安装
        const dismissTime = localStorage.getItem('installDismissed');
        if (dismissTime) {
            const daysSinceDismiss = (Date.now() - parseInt(dismissTime)) / (1000 * 60 * 60 * 24);
            // 如果超过7天，重新显示安装提示
            if (daysSinceDismiss > 7) {
                localStorage.removeItem('installDismissed');
            }
        }
    }

    // 设置通知支持
    setupNotifications() {
        if ('Notification' in window) {
            // 检查通知权限
            if (Notification.permission === 'default') {
                this.requestNotificationPermission();
            }
        }
    }

    // 请求通知权限
    async requestNotificationPermission() {
        try {
            const permission = await Notification.requestPermission();
            
            if (permission === 'granted') {
                console.log('通知权限已授予');
                this.scheduleWelcomeNotification();
            } else {
                console.log('通知权限被拒绝');
            }
        } catch (error) {
            console.error('请求通知权限失败:', error);
        }
    }

    // 发送欢迎通知
    scheduleWelcomeNotification() {
        setTimeout(() => {
            this.sendNotification(
                '欢迎使用健康档案',
                '您的健康管理助手已准备就绪',
                {
                                    icon: './favicon.svg',
                badge: './favicon.svg',
                    tag: 'welcome'
                }
            );
        }, 3000);
    }

    // 发送通知
    sendNotification(title, body, options = {}) {
        if ('Notification' in window && Notification.permission === 'granted') {
            const notification = new Notification(title, {
                body: body,
                            icon: options.icon || './favicon.svg',
            badge: options.badge || './favicon.svg',
                tag: options.tag || 'default',
                requireInteraction: options.requireInteraction || false,
                silent: options.silent || false,
                ...options
            });

            // 点击通知事件
            notification.onclick = () => {
                window.focus();
                notification.close();
                
                // 处理点击事件
                if (options.onClick) {
                    options.onClick();
                }
            };

            // 自动关闭通知
            setTimeout(() => {
                notification.close();
            }, options.duration || 5000);

            return notification;
        }
    }

    // 设置离线支持
    setupOfflineSupport() {
        // 监听网络状态
        window.addEventListener('online', () => {
            this.showToast('网络连接已恢复', 'success');
            this.syncOfflineData();
        });

        window.addEventListener('offline', () => {
            this.showToast('当前处于离线状态', 'warning');
        });

        // 检查当前网络状态
        if (!navigator.onLine) {
            this.showToast('当前处于离线状态', 'warning');
        }
    }

    // 同步离线数据
    syncOfflineData() {
        // 同步离线期间的数据变更
        console.log('开始同步离线数据...');
        
        // 这里可以实现具体的数据同步逻辑
        // 例如：上传离线期间的用户操作、下载最新数据等
    }

    // 显示更新可用提示
    showUpdateAvailable() {
        if (window.mobileApp) {
            window.mobileApp.showModal('应用更新', `
                <div class="update-content">
                    <div class="update-icon">
                        <i class="fas fa-download"></i>
                    </div>
                    <h6>新版本可用</h6>
                    <p>发现新版本，点击更新以获得最新功能和修复。</p>
                    <div class="update-actions">
                        <button class="btn btn-primary" onclick="pwaManager.updateApp()">
                            立即更新
                        </button>
                        <button class="btn btn-secondary" data-bs-dismiss="modal">
                            稍后提醒
                        </button>
                    </div>
                </div>
            `);
        }
    }

    // 更新应用
    updateApp() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.getRegistration().then(registration => {
                if (registration && registration.waiting) {
                    // 通知service worker跳过等待
                    registration.waiting.postMessage({ action: 'skipWaiting' });
                    
                    // 刷新页面
                    window.location.reload();
                }
            });
        }
    }

    // 显示Toast消息
    showToast(message, type = 'info') {
        if (window.mobileApp) {
            window.mobileApp.showToast(message, type);
        } else {
            console.log(`${type}: ${message}`);
        }
    }

    // 获取应用信息
    getAppInfo() {
        return {
            isInstalled: this.isInstalled,
            isOnline: navigator.onLine,
            hasNotificationPermission: 'Notification' in window && Notification.permission === 'granted',
            hasServiceWorker: 'serviceWorker' in navigator,
            platform: this.getPlatform()
        };
    }

    // 获取平台信息
    getPlatform() {
        const userAgent = navigator.userAgent.toLowerCase();
        
        if (/android/.test(userAgent)) {
            return 'android';
        } else if (/iphone|ipad|ipod/.test(userAgent)) {
            return 'ios';
        } else if (/windows/.test(userAgent)) {
            return 'windows';
        } else if (/mac/.test(userAgent)) {
            return 'mac';
        } else {
            return 'unknown';
        }
    }

    // 添加到主屏幕指导
    showAddToHomeScreenGuide() {
        const platform = this.getPlatform();
        let guide = '';

        if (platform === 'ios') {
            guide = `
                <div class="add-guide">
                    <h6>添加到主屏幕</h6>
                    <ol>
                        <li>点击浏览器底部的分享按钮 <i class="fas fa-share"></i></li>
                        <li>选择"添加到主屏幕"</li>
                        <li>点击"添加"完成</li>
                    </ol>
                </div>
            `;
        } else if (platform === 'android') {
            guide = `
                <div class="add-guide">
                    <h6>添加到主屏幕</h6>
                    <ol>
                        <li>点击浏览器菜单按钮 <i class="fas fa-ellipsis-v"></i></li>
                        <li>选择"添加到主屏幕"</li>
                        <li>点击"添加"完成</li>
                    </ol>
                </div>
            `;
        }

        if (guide && window.mobileApp) {
            window.mobileApp.showModal('安装指导', guide);
        }
    }
}

// 全局实例
let pwaManager;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    pwaManager = new PWAManager();
});

// 导出供其他模块使用
window.pwaManager = pwaManager;

// 认证管理工具类
class AuthManager {
    constructor() {
        this.checkAuthStatus();
    }

    // 检查认证状态
    checkAuthStatus() {
        const currentPage = window.location.pathname.split('/').pop();
        
        // 如果是登录页面，不需要检查登录状态
        if (currentPage === 'login.html') {
            return;
        }

        // 检查是否已登录
        if (!this.isLoggedIn()) {
            this.redirectToLogin();
            return;
        }

        // 检查会话是否过期
        if (this.isSessionExpired()) {
            this.logout();
            return;
        }

        // 初始化页面
        this.initializePage();
    }

    // 检查是否已登录
    isLoggedIn() {
        return localStorage.getItem('healthApp_isLoggedIn') === 'true' ||
               sessionStorage.getItem('healthApp_sessionLogin') === 'true';
    }

    // 获取用户名
    getUsername() {
        return localStorage.getItem('healthApp_username') || 'demo';
    }

    // 获取登录时间
    getLoginTime() {
        const loginTime = localStorage.getItem('healthApp_loginTime');
        return loginTime ? new Date(loginTime) : null;
    }

    // 检查会话是否过期
    isSessionExpired() {
        const loginTime = this.getLoginTime();
        if (!loginTime) return true;

        const now = new Date();
        const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
        const rememberLogin = localStorage.getItem('healthApp_rememberLogin');

        // 如果没有勾选"记住登录"，24小时后过期
        if (!rememberLogin && hoursDiff > 24) {
            return true;
        }

        // 如果勾选了"记住登录"，7天后过期
        if (rememberLogin && hoursDiff > 24 * 7) {
            return true;
        }

        return false;
    }

    // 登录
    login(username, password, remember = false) {
        // 验证凭据
        if (username === 'demo' && password === '123') {
            // 保存登录状态
            localStorage.setItem('healthApp_isLoggedIn', 'true');
            localStorage.setItem('healthApp_username', username);
            localStorage.setItem('healthApp_loginTime', new Date().toISOString());
            
            if (remember) {
                localStorage.setItem('healthApp_rememberLogin', 'true');
            } else {
                sessionStorage.setItem('healthApp_sessionLogin', 'true');
            }

            return { success: true, message: '登录成功' };
        } else {
            return { success: false, message: '用户名或密码错误' };
        }
    }

    // 退出登录
    logout() {
        // 清除所有登录相关的存储
        localStorage.removeItem('healthApp_isLoggedIn');
        localStorage.removeItem('healthApp_username');
        localStorage.removeItem('healthApp_loginTime');
        localStorage.removeItem('healthApp_rememberLogin');
        sessionStorage.removeItem('healthApp_sessionLogin');
        
        // 跳转到登录页
        this.redirectToLogin();
    }

    // 跳转到登录页
    redirectToLogin() {
        window.location.href = 'login.html';
    }

    // 初始化页面
    initializePage() {
        // 更新用户显示
        this.updateUserDisplay();
        
        // 添加退出登录功能
        this.setupLogoutButton();
        
        // 更新页面标题
        this.updatePageTitle();
    }

    // 更新用户显示
    updateUserDisplay() {
        const username = this.getUsername();
        
        // 更新用户名显示
        const userNameElements = document.querySelectorAll('#userName, .user-name, [data-user-name]');
        userNameElements.forEach(element => {
            if (element) {
                element.textContent = username;
            }
        });

        // 更新欢迎信息
        const welcomeElements = document.querySelectorAll('.welcome-text, [data-welcome]');
        welcomeElements.forEach(element => {
            if (element) {
                element.textContent = `欢迎，${username}`;
            }
        });
    }

    // 设置退出登录按钮
    setupLogoutButton() {
        const logoutButtons = document.querySelectorAll('#logoutButton, .logout-btn, [data-logout]');
        
        logoutButtons.forEach(button => {
            if (button) {
                button.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.confirmLogout();
                });
            }
        });
    }

    // 确认退出登录
    confirmLogout() {
        if (confirm('确定要退出登录吗？')) {
            this.logout();
        }
    }

    // 更新页面标题
    updatePageTitle() {
        const username = this.getUsername();
        const originalTitle = document.title;
        
        if (!originalTitle.includes(username)) {
            document.title = `${originalTitle} - ${username}`;
        }
    }

    // 刷新认证状态
    refreshAuth() {
        // 更新登录时间
        if (this.isLoggedIn()) {
            localStorage.setItem('healthApp_lastActivity', new Date().toISOString());
        }
    }

    // 获取用户权限
    getUserPermissions() {
        // 演示用户拥有所有权限
        return {
            canViewHealthInfo: true,
            canViewCheckupRecords: true,
            canViewHealthPlan: true,
            canEditBasicInfo: false, // 演示版不允许编辑
            canExportData: true
        };
    }

    // 检查用户权限
    hasPermission(permission) {
        const permissions = this.getUserPermissions();
        return permissions[permission] || false;
    }
}

// 创建全局认证管理器实例
window.authManager = new AuthManager();

// 全局认证工具函数（向后兼容）
window.AuthUtils = {
    isLoggedIn: () => window.authManager.isLoggedIn(),
    getUsername: () => window.authManager.getUsername(),
    logout: () => window.authManager.logout(),
    requireLogin: () => {
        if (!window.authManager.isLoggedIn()) {
            window.authManager.redirectToLogin();
            return false;
        }
        return true;
    }
};

// 页面活动监听（防止长时间无操作）
let activityTimer;

function resetActivityTimer() {
    clearTimeout(activityTimer);
    
    // 15分钟无操作则提醒用户
    activityTimer = setTimeout(() => {
        if (window.authManager.isLoggedIn()) {
            const continueSession = confirm('您已经长时间未操作，是否继续当前会话？');
            if (continueSession) {
                window.authManager.refreshAuth();
                resetActivityTimer();
            } else {
                window.authManager.logout();
            }
        }
    }, 15 * 60 * 1000); // 15分钟
}

// 监听用户活动
document.addEventListener('click', resetActivityTimer);
document.addEventListener('keypress', resetActivityTimer);
document.addEventListener('scroll', resetActivityTimer);
document.addEventListener('touchstart', resetActivityTimer);

// 监听页面可见性变化
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        // 页面重新可见时检查认证状态
        window.authManager.checkAuthStatus();
        resetActivityTimer();
    } else {
        // 页面隐藏时清除计时器
        clearTimeout(activityTimer);
    }
});

// 初始化活动计时器
resetActivityTimer();

// 导出供其他模块使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AuthManager, authManager: window.authManager };
}

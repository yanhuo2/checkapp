/**
 * 自动会话检查脚本
 * 用于确保在所有页面上都能正确加载session-check.js
 */

(function() {
  // 添加调试日志函数
  function debugLog(message, data = null) {
    const timestamp = new Date().toISOString().substr(11, 8);
    console.log(`[AutoSessionCheck ${timestamp}] ${message}`, data || '');
  }

  debugLog('初始化自动会话检查');

  // 检查session-check.js是否已加载
  function isSessionCheckLoaded() {
    return typeof window.__sessionCheckInitialized !== 'undefined';
  }

  // 动态加载session-check.js
  function loadSessionCheck() {
    if (isSessionCheckLoaded()) {
      debugLog('会话检查脚本已加载');
      return Promise.resolve();
    }

    debugLog('开始加载会话检查脚本');
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/public/js/session-check.js';
      script.onload = () => {
        debugLog('会话检查脚本加载成功');
        resolve();
      };
      script.onerror = (error) => {
        debugLog('会话检查脚本加载失败', error);
        reject(error);
      };
      document.head.appendChild(script);
    });
  }

  // 确保jQuery已加载
  function ensureJQueryLoaded() {
    if (typeof jQuery !== 'undefined') {
      debugLog('jQuery已加载');
      return Promise.resolve();
    }

    debugLog('开始加载jQuery');
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/static/js/jquery.min.js';
      script.onload = () => {
        debugLog('jQuery加载成功');
        resolve();
      };
      script.onerror = (error) => {
        debugLog('jQuery加载失败', error);
        reject(error);
      };
      document.head.appendChild(script);
    });
  }

  // 检查是否是登录页面
  function isLoginPage() {
    const path = window.location.pathname;
    return path === '/login' || path === '/';
  }

  // 初始化
  async function init() {
    try {
      // 如果是登录页面，不需要加载会话检查脚本
      if (isLoginPage()) {
        debugLog('当前是登录页面，不加载会话检查脚本');
        return;
      }

      // 确保jQuery已加载
      await ensureJQueryLoaded();
      
      // 加载session-check.js
      await loadSessionCheck();

      debugLog('自动会话检查初始化完成');
    } catch (error) {
      debugLog('自动会话检查初始化失败', error);
      
      // 如果加载失败且不在登录页面，可以考虑重定向到登录页面
      if (!isLoginPage()) {
        debugLog('由于脚本加载失败，重定向到登录页面');
        // 添加一个延迟，确保不会立即重定向
        setTimeout(() => {
          window.location.href = '/login';
        }, 1000);
      }
    }
  }

  // 当DOM加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(); 
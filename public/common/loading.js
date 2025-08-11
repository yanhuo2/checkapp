/**
 * 通用加载动画脚本
 * 提供简洁的加载动画，并自动在短时间内隐藏
 */

// 全局加载动画计数器
let loadingCounter = 0;

// 显示加载动画
function showLoading(message = '加载中...', autoHide = true, duration = 3000) {
  // 增加计数器
  loadingCounter++;
  
  // 检查是否已存在加载动画
  let loadingOverlay = document.getElementById('global-loading-overlay');
  
  if (!loadingOverlay) {
    // 创建加载动画元素
    loadingOverlay = document.createElement('div');
    loadingOverlay.id = 'global-loading-overlay';
    loadingOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(255, 255, 255, 0.8);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 10000;
      backdrop-filter: blur(2px);
      transition: opacity 0.3s ease;
    `;
    
    // 添加加载动画内容
    loadingOverlay.innerHTML = `
      <div style="text-align: center;">
        <div class="loading-spinner"></div>
        <div class="loading-message">${message}</div>
      </div>
    `;
    
    // 添加样式
    if (!document.getElementById('loading-styles')) {
      const style = document.createElement('style');
      style.id = 'loading-styles';
      style.textContent = `
        .loading-spinner {
          width: 36px;
          height: 36px;
          border: 3px solid #f3f3f3;
          border-top: 3px solid #007bff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 15px;
        }
        
        .loading-message {
          font-size: 16px;
          color: #333;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        #global-loading-overlay.fade-out {
          opacity: 0;
        }
        
        #global-error-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(255, 255, 255, 0.95);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 10001;
        }
        
        .error-container {
          text-align: center;
          max-width: 400px;
          padding: 30px;
          background: white;
          border-radius: 10px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }
        
        .error-icon {
          width: 60px;
          height: 60px;
          background: #dc3545;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
          color: white;
          font-size: 24px;
        }
        
        .error-title {
          color: #dc3545;
          margin-bottom: 15px;
          font-size: 1.5rem;
        }
        
        .error-message {
          color: #666;
          margin-bottom: 20px;
        }
        
        .error-button {
          background: #007bff;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 5px;
          cursor: pointer;
          font-size: 14px;
          transition: background-color 0.2s;
        }
        
        .error-button:hover {
          background: #0069d9;
        }
      `;
      document.head.appendChild(style);
    }
    
    // 添加到页面
    document.body.appendChild(loadingOverlay);
  } else {
    // 更新消息
    const messageElement = loadingOverlay.querySelector('.loading-message');
    if (messageElement) {
      messageElement.textContent = message;
    }
    
    // 确保可见
    loadingOverlay.classList.remove('fade-out');
    loadingOverlay.style.display = 'flex';
  }
  
  // 如果设置了自动隐藏
  if (autoHide) {
    setTimeout(() => {
      hideLoading(true); // 强制隐藏
    }, duration);
  }
  
  return loadingOverlay;
}

// 隐藏加载动画
function hideLoading(force = false) {
  // 减少计数器
  loadingCounter = Math.max(0, loadingCounter - 1);
  
  // 如果计数器为0或强制隐藏，则隐藏加载动画
  if (loadingCounter === 0 || force) {
    const loadingOverlay = document.getElementById('global-loading-overlay');
    
    if (loadingOverlay) {
      // 添加淡出效果
      loadingOverlay.classList.add('fade-out');
      
      // 淡出后移除元素
      setTimeout(() => {
        if (loadingOverlay.parentNode) {
          loadingOverlay.remove();
        }
        
        // 如果是强制隐藏，重置计数器
        if (force) {
          loadingCounter = 0;
        }
      }, 300);
    }
  }
}

// 更新加载消息
function updateLoadingMessage(message) {
  const loadingOverlay = document.getElementById('global-loading-overlay');
  if (loadingOverlay) {
    const messageElement = loadingOverlay.querySelector('.loading-message');
    if (messageElement) {
      messageElement.textContent = message;
    }
  }
}

// 显示错误状态
function showErrorState(message, title = '初始化失败', buttonText = '重新加载', buttonAction = null) {
  // 隐藏任何可能存在的加载动画
  hideLoading(true);
  
  // 移除任何已存在的错误覆盖层
  const existingErrorOverlay = document.getElementById('global-error-overlay');
  if (existingErrorOverlay) {
    existingErrorOverlay.remove();
  }
  
  // 创建错误覆盖层
  const errorOverlay = document.createElement('div');
  errorOverlay.id = 'global-error-overlay';
  
  // 创建错误内容
  errorOverlay.innerHTML = `
    <div class="error-container">
      <div class="error-icon">
        <i class="fas fa-exclamation-triangle"></i>
      </div>
      <h4 class="error-title">${title}</h4>
      <p class="error-message">${message}</p>
      <button class="error-button">
        <i class="fas fa-redo me-2"></i>${buttonText}
      </button>
    </div>
  `;
  
  // 添加到页面
  document.body.appendChild(errorOverlay);
  
  // 添加按钮事件
  const button = errorOverlay.querySelector('.error-button');
  if (button) {
    button.addEventListener('click', () => {
      if (typeof buttonAction === 'function') {
        buttonAction();
      } else {
        window.location.reload();
      }
    });
  }
  
  return errorOverlay;
}

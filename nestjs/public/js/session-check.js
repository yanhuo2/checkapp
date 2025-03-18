/**
 * 会话检查脚本
 * 用于检测用户会话是否有效，如果会话失效则显示登录弹窗
 */

// 全局变量，用于跟踪会话状态
let isSessionValid = true;
let loginModalInstance = null;
// 存储被拦截的请求队列
let pendingRequests = [];

// 确保Bootstrap已加载
function ensureBootstrapLoaded() {
  return new Promise((resolve) => {
    if (typeof bootstrap !== 'undefined') {
      resolve();
      return;
    }

    console.log('Bootstrap not loaded, attempting to load it dynamically');
    
    // 检查jQuery是否已加载
    if (typeof jQuery === 'undefined') {
      console.error('jQuery is required for Bootstrap but not loaded');
      resolve();
      return;
    }
    
    // 动态加载Bootstrap
    const script = document.createElement('script');
    script.src = '/static/js/bootstrap.bundle.min.js';
    script.onload = () => {
      console.log('Bootstrap loaded dynamically');
      resolve();
    };
    script.onerror = () => {
      console.error('Failed to load Bootstrap dynamically');
      resolve();
    };
    document.head.appendChild(script);
  });
}

// 创建登录模态框
function createLoginModal() {
  // 检查是否已存在模态框
  if (document.getElementById('session-login-modal')) {
    return loginModalInstance;
  }

  const modalHtml = `
  <div class="modal fade" id="session-login-modal" tabindex="-1" aria-labelledby="sessionLoginModalLabel" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="sessionLoginModalLabel">会话已过期</h5>
        </div>
        <div class="modal-body">
          <div class="login-header text-center mb-4">
            <h1>健康管理系统</h1>
            <p>请重新登录您的账号</p>
          </div>
          <form id="session-login-form">
            <div class="mb-3">
              <div class="input-group">
                <span class="input-group-text">
                  <span class="user-icon">👤</span>
                </span>
                <input type="text" class="form-control" id="session-username" placeholder="请输入用户名" required>
              </div>
            </div>
            <div class="mb-3">
              <div class="input-group">
                <span class="input-group-text">
                  <span class="lock-icon">🔒</span>
                </span>
                <input type="password" class="form-control" id="session-password" placeholder="请输入密码" required>
              </div>
            </div>
            <div id="session-login-error" class="alert alert-danger d-none" role="alert">
              登录失败，请检查用户名和密码
            </div>
          </form>
        </div>
        <div class="modal-footer justify-content-center">
          <button type="button" class="btn btn-login btn-primary w-100" id="session-login-submit">登录</button>
        </div>
      </div>
    </div>
  </div>
  `;

  // 添加模态框到页面
  document.body.insertAdjacentHTML('beforeend', modalHtml);

  // 添加样式
  const styleElement = document.createElement('style');
  styleElement.textContent = `
    #session-login-modal .modal-content {
      border: none;
      box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
      border-radius: 10px;
    }
    #session-login-modal .modal-header {
      border-bottom: none;
      padding-bottom: 0;
      justify-content: center;
      padding-top: 2rem;
    }
    #session-login-modal .modal-title {
      display: none;
    }
    #session-login-modal .login-header h1 {
      color: #2c3e50;
      font-size: 1.8rem;
      margin-bottom: 0.5rem;
    }
    #session-login-modal .login-header p {
      color: #7f8c8d;
      font-size: 0.9rem;
    }
    #session-login-modal .modal-body {
      padding: 2rem;
    }
    #session-login-modal .modal-footer {
      border-top: none;
      padding: 0 2rem 2rem 2rem;
    }
    #session-login-modal .input-group-text {
      background-color: transparent;
      border-right: none;
    }
    #session-login-modal .form-control:not(:first-child) {
      border-left: none;
    }
    #session-login-modal .form-control:focus {
      box-shadow: none;
      border-color: #80bdff;
    }
    #session-login-modal .btn-login {
      padding: 0.75rem;
      font-size: 1rem;
      background-color: #007bff;
      border: none;
      border-radius: 5px;
      transition: all 0.3s;
    }
    #session-login-modal .btn-login:hover {
      background-color: #0056b3;
      transform: translateY(-1px);
    }
  `;
  document.head.appendChild(styleElement);

  // 获取模态框实例
  loginModalInstance = new bootstrap.Modal(document.getElementById('session-login-modal'), {
    backdrop: 'static',
    keyboard: false
  });

  // 添加回车键提交登录表单的功能
  document.getElementById('session-username').addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      document.getElementById('session-password').focus();
    }
  });
  
  document.getElementById('session-password').addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      document.getElementById('session-login-submit').click();
    }
  });

  // 添加登录表单提交事件
  document.getElementById('session-login-submit').addEventListener('click', function() {
    const username = document.getElementById('session-username').value;
    const password = document.getElementById('session-password').value;
    const errorElement = document.getElementById('session-login-error');

    if (!username || !password) {
      errorElement.textContent = '请输入用户名和密码';
      errorElement.classList.remove('d-none');
      return;
    }

    // 隐藏错误信息
    errorElement.classList.add('d-none');
    
    // 显示加载状态
    const submitButton = document.getElementById('session-login-submit');
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> 登录中...';

    // 发送登录请求
    fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userName: username,
        password: password
      })
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('登录失败');
      }
      return response.json();
    })
    .then(data => {
      if (data.redirect) {
        // 登录成功，恢复会话状态
        isSessionValid = true;
        
        // 执行所有被挂起的请求
        executePendingRequests();
        
        // 隐藏登录模态框
        loginModalInstance.hide();
        
        // 恢复按钮状态
        submitButton.disabled = false;
        submitButton.textContent = originalText;
      } else {
        throw new Error('登录失败');
      }
    })
    .catch(error => {
      console.error('Error:', error);
      errorElement.textContent = '登录失败，请检查用户名和密码';
      errorElement.classList.remove('d-none');
      
      // 恢复按钮状态
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    });
  });

  return loginModalInstance;
}

// 执行被挂起的请求
function executePendingRequests() {
  console.log(`执行 ${pendingRequests.length} 个被挂起的请求`);
  
  // 复制并清空挂起的请求队列
  const requests = [...pendingRequests];
  pendingRequests = [];
  
  // 执行每个请求
  requests.forEach(request => {
    try {
      request();
    } catch (error) {
      console.error('执行挂起的请求时出错:', error);
    }
  });
}

// 检查会话状态
function checkSession() {
  // 如果会话已经被标记为无效，不再进行检查
  if (!isSessionValid) {
    return Promise.resolve(false);
  }

  return fetch('/api/users/current')
    .then(response => {
      if (!response.ok) {
        if (response.status === 401) {
          // 会话已过期，标记会话状态为无效
          isSessionValid = false;
          // 显示登录弹窗
          showLoginModal();
          return false;
        }
        throw new Error('Network response was not ok');
      }
      return response.json().then(() => true);
    })
    .catch(error => {
      console.error('Session check failed:', error);
      return false;
    });
}

// 显示登录模态框
async function showLoginModal() {
  // 确保Bootstrap已加载
  await ensureBootstrapLoaded();
  
  if (!loginModalInstance) {
    loginModalInstance = createLoginModal();
  }
  loginModalInstance.show();
}

// 拦截 AJAX 请求，检查 401 响应
function setupAjaxInterceptor() {
  // 保存原始的 fetch 方法
  const originalFetch = window.fetch;
  
  // 重写 fetch 方法
  window.fetch = function() {
    const fetchArgs = arguments;
    const url = arguments[0];
    const options = arguments[1] || {};
    
    // 如果是密码验证接口，不拦截401响应
    if (url.includes('/api/auth/validate-password')) {
      return originalFetch.apply(this, arguments);
    }
    
    // 如果会话已经无效，并且不是登录请求
    if (!isSessionValid && !url.includes('/api/auth/login')) {
      console.log('会话已失效，请求被挂起:', url);
      return new Promise((resolve, reject) => {
        // 将请求添加到挂起队列
        pendingRequests.push(() => {
          console.log('执行之前被挂起的请求:', url);
          originalFetch.apply(window, fetchArgs)
            .then(resolve)
            .catch(reject);
        });
        
        // 显示登录模态框
        showLoginModal();
      });
    }
    
    return originalFetch.apply(this, arguments)
      .then(response => {
        // 如果是密码验证接口，不处理401响应
        if (url.includes('/api/auth/validate-password')) {
          return response;
        }
        
        if (response.status === 401) {
          // 会话已过期，标记会话状态为无效
          isSessionValid = false;
          console.log('检测到401响应，会话已失效:', url);
          
          // 如果不是登录请求，则将其添加到挂起队列
          if (!url.includes('/api/auth/login')) {
            return new Promise((resolve, reject) => {
              pendingRequests.push(() => {
                console.log('执行之前因401而挂起的请求:', url);
                originalFetch.apply(window, fetchArgs)
                  .then(resolve)
                  .catch(reject);
              });
              
              // 显示登录模态框
              showLoginModal();
            });
          }
        }
        return response;
      })
      .catch(error => {
        console.error('Fetch error:', error);
        return Promise.reject(error);
      });
  };

  // 如果使用 jQuery，也拦截 jQuery 的 AJAX 请求
  if (window.jQuery) {
    // 保存原始的 jQuery ajax 方法
    const originalAjax = $.ajax;
    
    // 重写 jQuery ajax 方法
    $.ajax = function(url, options) {
      // 规范化参数
      if (typeof url === 'object') {
        options = url;
        url = undefined;
      }
      
      options = options || {};
      const requestUrl = options.url || url;
      
      // 如果是密码验证接口，不拦截401响应
      if (requestUrl && requestUrl.includes('/api/auth/validate-password')) {
        return originalAjax.apply($, [url, options]);
      }
      
      // 如果会话已经无效，并且不是登录请求
      if (!isSessionValid && !(requestUrl && requestUrl.includes('/api/auth/login'))) {
        console.log('会话已失效，jQuery请求被挂起:', requestUrl);
        const deferred = $.Deferred();
        
        // 将请求添加到挂起队列
        pendingRequests.push(() => {
          console.log('执行之前被挂起的jQuery请求:', requestUrl);
          originalAjax.apply($, [url, options])
            .done(deferred.resolve)
            .fail(deferred.reject);
        });
        
        // 显示登录模态框
        showLoginModal();
        
        return deferred.promise();
      }
      
      // 创建一个拦截器来处理 401 响应
      const originalComplete = options.complete;
      const originalSuccess = options.success;
      const originalError = options.error;
      
      options.complete = function(jqXHR, textStatus) {
        // 如果是密码验证接口，不处理401响应
        if (requestUrl && requestUrl.includes('/api/auth/validate-password')) {
          if (originalComplete) {
            originalComplete.apply(this, arguments);
          }
          return;
        }
        
        if (jqXHR.status === 401) {
          // 会话已过期，标记会话状态为无效
          isSessionValid = false;
          console.log('检测到401响应，会话已失效 (jQuery):', requestUrl);
          
          // 如果不是登录请求，则将其添加到挂起队列
          if (!(requestUrl && requestUrl.includes('/api/auth/login'))) {
            // 显示登录模态框
            showLoginModal();
            
            // 阻止原始的回调执行
            return;
          }
        }
        
        // 调用原始的 complete 回调
        if (originalComplete) {
          originalComplete.apply(this, arguments);
        }
      };
      
      // 替换成功回调
      options.success = function(data, textStatus, jqXHR) {
        // 只有在会话有效时才执行原始成功回调
        if (isSessionValid && originalSuccess) {
          originalSuccess.apply(this, arguments);
        }
      };
      
      // 替换错误回调
      options.error = function(jqXHR, textStatus, errorThrown) {
        // 如果是密码验证接口，不处理401响应
        if (requestUrl && requestUrl.includes('/api/auth/validate-password')) {
          if (originalError) {
            originalError.apply(this, arguments);
          }
          return;
        }
        
        if (jqXHR.status === 401) {
          // 会话已过期，标记会话状态为无效
          isSessionValid = false;
          console.log('检测到401响应，会话已失效 (jQuery error):', requestUrl);
          
          // 如果不是登录请求，则将其添加到挂起队列
          if (!(requestUrl && requestUrl.includes('/api/auth/login'))) {
            const deferred = $.Deferred();
            
            pendingRequests.push(() => {
              console.log('执行之前因401而挂起的jQuery请求:', requestUrl);
              originalAjax.apply($, [url, options])
                .done(deferred.resolve)
                .fail(function(jqXHR, textStatus, errorThrown) {
                  // 避免再次触发401处理
                  if (jqXHR.status !== 401 && originalError) {
                    originalError.apply(this, arguments);
                  }
                });
            });
            
            // 显示登录模态框
            showLoginModal();
            return;
          }
        }
        
        // 对于非401错误，调用原始错误回调
        if (jqXHR.status !== 401 && originalError) {
          originalError.apply(this, arguments);
        }
      };
      
      return originalAjax.apply($, [url, options]);
    };
    
    // 移除之前的全局 ajaxError 处理程序，因为我们现在在 $.ajax 中处理了
    $(document).off('ajaxError.sessionCheck');
  }
}

// 拦截用户交互事件
function setupUserInteractionInterceptor() {
  // 需要拦截的事件类型
  const eventTypes = [
    'click', 'mousedown', 'mouseup', 'keydown', 'keyup', 'submit', 'change', 'input'
  ];
  
  // 防抖函数，避免频繁检查会话
  function debounce(func, wait) {
    let timeout;
    return function() {
      const context = this;
      const args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(context, args), wait);
    };
  }
  
  // 创建一个防抖版本的会话检查函数
  const debouncedCheckSession = debounce(() => {
    // 只有当会话被认为是有效的时候才检查
    if (isSessionValid) {
      checkSession();
    }
  }, 300); // 300ms 防抖时间
  
  // 为每种事件类型添加事件监听器
  eventTypes.forEach(eventType => {
    document.addEventListener(eventType, function(event) {
      // 如果会话已经被标记为无效，并且登录模态框存在，阻止事件传播
      if (!isSessionValid && loginModalInstance) {
        // 允许在登录模态框内的事件
        if (event.target.closest('#session-login-modal')) {
          return;
        }
        
        // 阻止事件传播
        event.preventDefault();
        event.stopPropagation();
        
        // 显示登录模态框
        showLoginModal();
        return;
      }
      
      // 移除对 AI 建议模态框的特殊处理，让模态框内的元素继续触发会话检查
      
      // 如果会话被认为是有效的，检查会话状态
      debouncedCheckSession();
    }, true); // 使用捕获阶段，确保在事件到达目标之前拦截
  });
}

// 初始化
document.addEventListener('DOMContentLoaded', async function() {
  // 确保Bootstrap已加载
  await ensureBootstrapLoaded();
  
  if (typeof bootstrap === 'undefined') {
    console.error('Bootstrap is not loaded. Session check requires Bootstrap for modal functionality.');
    return;
  }
  
  // 初始检查会话状态
  checkSession();
  
  // 设置 AJAX 拦截器
  setupAjaxInterceptor();
  
  // 设置用户交互拦截器
  setupUserInteractionInterceptor();
  
  // 定期检查会话状态（每5分钟）
  setInterval(checkSession, 5 * 60 * 1000);
}); 
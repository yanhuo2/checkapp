/**
 * 会话检查脚本
 * 用于检测用户会话是否有效，如果会话失效则显示登录弹窗
 */

// 全局变量，用于跟踪会话状态
let isSessionValid = true;
let loginModalInstance = null;
// 存储被拦截的请求队列
let pendingRequests = [];
// 添加标志，防止重复加载和重复请求
let isCheckingSession = false;
let isLoadingBootstrap = false;

// 添加调试日志函数
function debugLog(message, data = null) {
  const timestamp = new Date().toISOString().substr(11, 8);
  console.log(`[SessionCheck ${timestamp}] ${message}`, data || '');
}

// 确保Bootstrap已加载
function ensureBootstrapLoaded() {
  if (isLoadingBootstrap) {
    debugLog('Bootstrap正在加载中，等待完成');
    return new Promise((resolve) => {
      const checkInterval = setInterval(() => {
        if (!isLoadingBootstrap) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);
    });
  }

  if (typeof bootstrap !== 'undefined') {
    debugLog('Bootstrap已加载');
    return Promise.resolve();
  }

  debugLog('Bootstrap未加载，尝试动态加载');
  isLoadingBootstrap = true;

  // 检查jQuery是否已加载
  if (typeof jQuery === 'undefined') {
    debugLog('错误：jQuery未加载，尝试动态加载jQuery');

    return new Promise((resolve) => {
      // 动态加载jQuery
      const jqueryScript = document.createElement('script');
      jqueryScript.src = '/static/js/jquery.min.js';
      jqueryScript.onload = () => {
        debugLog('jQuery动态加载成功，继续加载Bootstrap');

        // jQuery加载成功后加载Bootstrap
        const bootstrapScript = document.createElement('script');
        bootstrapScript.src = '/static/vendor/bootstrap/js/bootstrap.bundle.min.js';
        bootstrapScript.onload = () => {
          debugLog('Bootstrap动态加载成功');
          isLoadingBootstrap = false;
          resolve();
        };
        bootstrapScript.onerror = () => {
          debugLog('错误：Bootstrap动态加载失败');
          isLoadingBootstrap = false;
          resolve();
        };
        document.head.appendChild(bootstrapScript);
      };
      jqueryScript.onerror = () => {
        debugLog('错误：jQuery动态加载失败');
        isLoadingBootstrap = false;
        resolve();
      };
      document.head.appendChild(jqueryScript);
    });
  }

  return new Promise((resolve) => {
    // 动态加载Bootstrap
    const script = document.createElement('script');
    script.src = '/static/vendor/bootstrap/js/bootstrap.bundle.min.js';
    script.onload = () => {
      debugLog('Bootstrap动态加载成功');
      isLoadingBootstrap = false;
      resolve();
    };
    script.onerror = () => {
      debugLog('错误：Bootstrap动态加载失败');
      isLoadingBootstrap = false;
      resolve();
    };
    document.head.appendChild(script);
  });
}

// 创建登录模态框
function createLoginModal() {
  // 检查是否已存在模态框
  if (document.getElementById('session-login-modal')) {
    debugLog('登录模态框已存在');
    return loginModalInstance;
  }

  debugLog('创建登录模态框');
  const modalHtml = `
  <div class="modal fade" id="session-login-modal" tabindex="-1" aria-labelledby="sessionLoginModalLabel" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="sessionLoginModalLabel">会话已过期</h5>
        </div>
        <div class="modal-body">
          <div class="login-header text-center mb-4">
            <h1 class="system-name">健康管理系统</h1>
            <p>请重新登录</p>
          </div>
          <form id="session-login-form">
            <div class="mb-3">
              <div class="input-group flex-nowrap">
                <span class="input-group-text">
                  <i class="fas fa-user"></i>
                </span>
                <input type="text" class="form-control" id="session-username" placeholder="请输入用户名" required>
              </div>
            </div>
            <div class="mb-3">
              <div class="input-group flex-nowrap">
                <span class="input-group-text">
                  <i class="fas fa-lock"></i>
                </span>
                <input type="password" class="form-control" id="session-password" placeholder="请输入密码" required>
              </div>
            </div>
            <div class="remember-me">
              <input type="checkbox" id="session-remember-me" name="rememberMe">
              <label for="session-remember-me">记住密码</label>
            </div>
            <div id="session-login-error" class="alert alert-danger d-none" role="alert">
              登录失败，请检查用户名和密码
            </div>
          </form>
        </div>
        <div class="modal-footer justify-content-end">
          <button type="button" class="btn btn-primary" id="session-login-submit">登录</button>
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
    /* 登录模态框 - 最高优先级 */
    #session-login-modal {
      z-index: 10000 !important;
    }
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
    #session-login-modal .input-group {
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      align-items: center !important;
      width: 100%;
    }
    #session-login-modal .input-group-text {
      background-color: #f8f9fa;
      border: 1px solid #ced4da;
      border-right: none;
      padding: 0.5rem 0.75rem;
      display: flex !important;
      align-items: center;
      justify-content: center;
      min-width: 45px;
      height: 40px;
      flex-shrink: 0;
    }
    #session-login-modal .input-group-text i {
      color: #007bff;
      font-size: 1rem;
    }
    #session-login-modal .form-control {
      border: 1px solid #ced4da;
      border-left: none;
      padding: 0.5rem 0.75rem;
      flex: 1 1 auto;
      width: 1%;
      min-width: 0;
      height: 40px;
    }
    #session-login-modal .form-control:focus {
      border-color: #80bdff;
      box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
      outline: 0;
      position: relative;
      z-index: 3;
    }
    #session-login-modal .input-group:focus-within .input-group-text {
      border-color: #80bdff;
      z-index: 3;
    }
    #session-login-modal .btn-primary {
      padding: 0.5rem 1.5rem;
      font-size: 1rem;
      background-color: #007bff;
      border: none;
      border-radius: 5px;
      transition: all 0.3s;
    }
    #session-login-modal .btn-primary:hover {
      background-color: #0056b3;
      transform: translateY(-1px);
    }
    #session-login-modal .remember-me {
      display: flex;
      align-items: center;
      margin: 1rem 0;
    }
    #session-login-modal .remember-me input {
      margin-right: 0.5rem;
    }
    /* 登录按钮加载状态样式 */
    #session-login-modal .btn-loading {
      position: relative;
      color: transparent !important;
    }
    #session-login-modal .btn-loading::after {
      content: '';
      position: absolute;
      width: 16px;
      height: 16px;
      top: 50%;
      left: 50%;
      margin-top: -8px;
      margin-left: -8px;
      border: 2px solid rgba(255, 255, 255, 0.5);
      border-radius: 50%;
      border-top-color: white;
      animation: spin 0.8s infinite linear;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    /* 防止backdrop闪烁 */
    .modal-backdrop {
      -webkit-backface-visibility: hidden;
      backface-visibility: hidden;
      will-change: opacity;
    }
    /* 登录模态框的backdrop样式（去掉过渡，防止两次闪烁） */
    .modal-backdrop.session-login-backdrop {
      z-index: 9999 !important;
      opacity: 0.5 !important;
      transition: none !important;
    }
    /* 覆盖Bootstrap的fade初始透明度，避免首帧为0 */
    .modal-backdrop.fade.session-login-backdrop {
      opacity: 0.5 !important;
    }
  `;
  document.head.appendChild(styleElement);

  try {
    // 获取模态框实例
    if (typeof bootstrap === 'undefined') {
      debugLog('错误：无法创建模态框实例，Bootstrap未加载');
      return null;
    }

    const modalElement = document.getElementById('session-login-modal');
    if (!modalElement) {
      debugLog('错误：无法找到模态框元素');
      return null;
    }

    loginModalInstance = new bootstrap.Modal(modalElement, {
      backdrop: 'static',
      keyboard: false
    });

    debugLog('模态框实例创建成功');

    // 添加回车键提交登录表单的功能
    document.getElementById('session-username').addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        document.getElementById('session-password').focus();
      }
    });

    document.getElementById('session-password').addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        document.getElementById('session-login-submit').click();
      }
    });

    // 添加登录表单提交事件
    document.getElementById('session-login-submit').addEventListener('click', function () {
      const username = document.getElementById('session-username').value;
      const password = document.getElementById('session-password').value;
      const rememberMe = document.getElementById('session-remember-me').checked;
      const errorElement = document.getElementById('session-login-error');

      if (!username || !password) {
        errorElement.textContent = '请输入用户名和密码';
        errorElement.classList.remove('d-none');
        return;
      }

      // 隐藏错误信息
      errorElement.classList.add('d-none');

      // 显示加载状态 - 使用更简洁的加载样式
      const submitButton = document.getElementById('session-login-submit');
      const originalText = submitButton.textContent;
      submitButton.disabled = true;
      submitButton.classList.add('btn-loading');

      debugLog('发送登录请求');

      // 如果选择记住密码，保存登录信息
      if (rememberMe) {
        debugLog('保存登录信息到本地存储');
        localStorage.setItem('savedUsername', username);
        localStorage.setItem('savedPassword', password);
        localStorage.setItem('rememberMe', 'true');
      } else {
        debugLog('从本地存储中移除登录信息');
        localStorage.removeItem('savedUsername');
        localStorage.removeItem('savedPassword');
        localStorage.removeItem('rememberMe');
      }

      // 使用超时处理，避免请求无响应
      const loginTimeout = setTimeout(() => {
        debugLog('登录请求超时');
        errorElement.textContent = '登录请求超时，请重试';
        errorElement.classList.remove('d-none');
        submitButton.disabled = false;
        submitButton.classList.remove('btn-loading');
        submitButton.textContent = originalText;
      }, 15000); // 15秒超时

      // 发送登录请求
      fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userName: username,
          password: password
        }),
        // 添加凭据，确保Cookie能被正确发送和接收
        credentials: 'same-origin'
      })
        .then(response => {
          // 清除超时
          clearTimeout(loginTimeout);

          if (!response.ok) {
            throw new Error(`登录失败: ${response.status}`);
          }
          return response.json();
        })
        .then(data => {
          if (data.redirect) {
            debugLog('登录成功，重置会话状态');
            // 登录成功，恢复会话状态
            isSessionValid = true;

            // 检查是否需要强制修改密码
            if (data.forceChangePassword) {
              // 显示提示信息
              if (data.message) {
                alert(data.message);
              }
              window.location.href = data.redirect;
              return;
            }
            
            // 检查是否为健管师（positionId = 3）
            if (data.PositionID === 3) {
              debugLog('健管师用户登录成功，需要选择座席');
              // 隐藏登录模态框
              loginModalInstance.hide();
              
              // 恢复按钮状态
              submitButton.disabled = false;
              submitButton.classList.remove('btn-loading');
              submitButton.textContent = originalText;
              
              // 延迟显示座席选择模态框，确保登录框完全隐藏
              setTimeout(() => {
                showSeatSelectionModal();
              }, 500);
              return;
            }

            // 非健管师用户，直接完成登录流程
            // 隐藏登录模态框
            loginModalInstance.hide();
            
            // 完成登录流程
            completeLoginProcess();

            // 恢复按钮状态
            submitButton.disabled = false;
            submitButton.classList.remove('btn-loading');
            submitButton.textContent = originalText;

            // 检查当前页面是否是随访任务页面，如果是则刷新整个页面
            if (window.location.pathname === '/followup-tasks') {
              debugLog('登录成功，刷新随访任务页面');
              setTimeout(() => {
                window.location.reload();
              }, 300);
            } else {
              // 不做任何业务操作（不恢复请求、不派发事件），仅关闭登录框
              debugLog('登录成功，仅关闭登录模态框，不执行其他操作');
            }
          } else {
            throw new Error('登录成功但未返回重定向信息');
          }
        })
        .catch(error => {
          // 清除超时（如果尚未清除）
          clearTimeout(loginTimeout);

          debugLog('登录错误', error);
          errorElement.textContent = '登录失败，请检查用户名和密码';
          errorElement.classList.remove('d-none');

          // 恢复按钮状态
          submitButton.disabled = false;
          submitButton.classList.remove('btn-loading');
          submitButton.textContent = originalText;
        });
    });

    return loginModalInstance;
  } catch (error) {
    debugLog('创建模态框时出错', error);
    return null;
  }
}

// 完成登录流程（清理UI状态）
function completeLoginProcess() {
  debugLog('完成登录流程，清理UI状态');
  
  // 清理backdrop自定义类并恢复其他模态框
  setTimeout(() => {
    const backdrops = document.querySelectorAll('.modal-backdrop.session-login-backdrop');
    backdrops.forEach(backdrop => backdrop.classList.remove('session-login-backdrop'));
    
    // 恢复被隐藏的模态框
    const loginModal = document.getElementById('session-login-modal');
    if (loginModal && loginModal.dataset.hiddenModals) {
      try {
        const hiddenModalIds = JSON.parse(loginModal.dataset.hiddenModals);
        hiddenModalIds.forEach(modalId => {
          const modal = document.getElementById(modalId);
          if (modal) {
            modal.style.removeProperty('visibility');
            debugLog(`恢复模态框: ${modalId}`);
          }
        });
        delete loginModal.dataset.hiddenModals;
      } catch (e) {
        debugLog('恢复模态框失败', e);
      }
    }
    
    // 恢复其他backdrop
    const otherBackdrops = document.querySelectorAll('.modal-backdrop:not(.session-login-backdrop)');
    otherBackdrops.forEach(backdrop => {
      backdrop.style.removeProperty('visibility');
    });

    // 恢复浮动话术窗口的z-index
    const floatingScript = document.getElementById('floating-script');
    if (floatingScript && floatingScript.dataset.originalZIndex !== undefined) {
      floatingScript.style.setProperty('z-index', floatingScript.dataset.originalZIndex, 'important');
      delete floatingScript.dataset.originalZIndex;
      debugLog('已恢复浮动话术窗口z-index');
    }
  }, 300);
}

// 显示座席选择模态框
function showSeatSelectionModal() {
  debugLog('显示座席选择模态框');
  
  // 创建座席选择模态框（复用登录页面的设计）
  if (!document.getElementById('session-seat-selection-modal')) {
    createSeatSelectionModal();
  }
  
  // 获取模态框实例
  const modalElement = document.getElementById('session-seat-selection-modal');
  const seatSelectionModal = bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement, {
    backdrop: 'static',
    keyboard: false
  });
  
  // 显示模态框
  seatSelectionModal.show();
  
  // 加载座席列表
  loadSeatListForSession();
}

// 创建座席选择模态框
function createSeatSelectionModal() {
  const modalHtml = `
  <div class="modal fade" id="session-seat-selection-modal" tabindex="-1" data-bs-backdrop="static" data-bs-keyboard="false">
    <div class="modal-dialog modal-lg" style="max-width: 800px;">
      <div class="modal-content" style="border-radius: 8px;">
        <div class="modal-header" style="border-bottom: 1px solid #dee2e6;">
          <h5 class="modal-title">选择座席</h5>
        </div>
        <div class="modal-body" style="padding: 1.5rem; max-height: 500px; overflow-y: auto;">
          <div class="text-center mb-4">
            <i class="fas fa-headset text-primary" style="font-size: 2.5rem; margin-bottom: 1rem;"></i>
            <h6 class="text-muted">请选择一个座席来继续使用系统</h6>
            <small class="text-muted">选择后将绑定到您的账户，用于呼叫中心功能</small>
          </div>
          
          <div id="session-seat-spinner" class="text-center py-5">
            <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem;">
              <span class="visually-hidden">加载中...</span>
            </div>
            <p class="mt-3 text-muted">正在加载座席列表...</p>
          </div>
          
          <div id="session-seat-list" class="d-none">
            <div class="table-responsive">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th width="50"></th>
                    <th>座席ID</th>
                    <th>座席名称</th>
                    <th>最后使用用户</th>
                    <th>最后使用时间</th>
                  </tr>
                </thead>
                <tbody id="session-seat-table-body">
                  <!-- 座席行将在这里动态生成 -->
                </tbody>
              </table>
            </div>
          </div>
          
          <div id="session-seat-error" class="alert alert-danger d-none">
            <div class="d-flex align-items-center">
              <i class="fas fa-exclamation-triangle me-2"></i>
              <span id="session-seat-error-message">加载座席列表失败</span>
            </div>
            <button class="btn btn-outline-danger btn-sm mt-2" onclick="loadSeatListForSession()">
              <i class="fas fa-refresh me-1"></i>重新加载
            </button>
          </div>
        </div>
        <div class="modal-footer" style="border-top: 1px solid #dee2e6;">
          <button type="button" class="btn btn-primary" id="session-confirm-seat-selection" disabled>确认选择</button>
        </div>
      </div>
    </div>
  </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHtml);
  
  // 添加座席选择事件监听器
  let selectedSeatId = null;
  
  // 确认座席选择按钮
  document.getElementById('session-confirm-seat-selection').addEventListener('click', function() {
    if (!selectedSeatId) {
      alert('请选择一个座席');
      return;
    }

    // 获取座席信息用于确认对话框
    const seatRow = document.querySelector(`input[value="${selectedSeatId}"]`).closest('tr');
    const seatName = seatRow.querySelector('strong').textContent;
    
    // 显示确认对话框
    const confirmMessage = `确认选择座席:\n\n座席ID: ${selectedSeatId}\n座席名称: ${seatName}\n\n选择后将绑定到您的账户，用于呼叫中心功能。\n\n确定要选择这个座席吗？`;
    
    if (!confirm(confirmMessage)) {
      return; // 用户取消选择
    }

    // 禁用按钮，显示加载状态
    const button = this;
    button.disabled = true;
    button.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>选择中...';

    // 提交座席选择
    fetch('/api/tccc/seat-pool/select', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        seatId: selectedSeatId
      })
    })
    .then(response => response.json())
    .then(result => {
      if (result.success) {
        // 选择成功，关闭模态框并完成登录流程
        debugLog('座席选择成功，完成登录流程');
        const modal = bootstrap.Modal.getInstance(document.getElementById('session-seat-selection-modal'));
        modal.hide();
        
        // 完成登录流程
        setTimeout(() => {
          completeLoginProcess();
          // 刷新页面或执行其他必要操作
          if (window.location.pathname === '/followup-tasks') {
            window.location.reload();
          }
        }, 300);
      } else {
        // 恢复按钮状态
        button.disabled = false;
        button.innerHTML = `确认选择 (${seatName})`;
        alert('座席选择失败: ' + result.message);
      }
    })
    .catch(error => {
      debugLog('座席选择失败:', error);
      // 恢复按钮状态
      button.disabled = false;
      button.innerHTML = `确认选择 (${seatName})`;
      alert('座席选择失败，请稍后重试');
    });
  });

  // 设置全局选择函数
  window.selectSeatForSession = function(seatId) {
    selectedSeatId = seatId;
    document.getElementById('session-confirm-seat-selection').disabled = false;
    
    // 更新按钮文字显示当前选择
    const seatRow = document.querySelector(`input[value="${seatId}"]`).closest('tr');
    const seatName = seatRow.querySelector('strong').textContent;
    const confirmBtn = document.getElementById('session-confirm-seat-selection');
    confirmBtn.innerHTML = `确认选择 (${seatName})`;
    confirmBtn.classList.remove('btn-success');
    confirmBtn.classList.add('btn-primary');
  };
}

// 为session模态框加载座席列表
function loadSeatListForSession() {
  debugLog('为session模态框加载座席列表');
  
  fetch('/api/tccc/seat-pool/selectable')
    .then(response => response.json())
    .then(result => {
      if (result.success) {
        renderSeatListForSession(result.data);
      } else {
        showSeatErrorForSession('获取座席列表失败: ' + result.message);
      }
    })
    .catch(error => {
      debugLog('加载座席列表失败:', error);
      showSeatErrorForSession('加载座席列表失败，请稍后重试');
    });
}

// 为session模态框渲染座席列表
function renderSeatListForSession(seats) {
  const spinner = document.getElementById('session-seat-spinner');
  const seatList = document.getElementById('session-seat-list');
  const seatTableBody = document.getElementById('session-seat-table-body');

  // 隐藏加载动画，显示列表
  spinner.classList.add('d-none');
  seatList.classList.remove('d-none');

  // 清空表格
  seatTableBody.innerHTML = '';

  if (seats.length === 0) {
    seatTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-muted py-4">
          <i class="fas fa-info-circle me-2"></i>
          暂无可用座席，请联系管理员添加座席
        </td>
      </tr>
    `;
    return;
  }

  // 渲染座席行
  seats.forEach(seat => {
    const lastUsedUser = seat.lastUsedByUserName || '暂无';
    const lastUsedTime = seat.lastUsedAt ? formatDateTimeForSession(seat.lastUsedAt) : '暂无';
    const seatName = seat.seatName || seat.seatId;
    
    const row = document.createElement('tr');
    row.className = 'seat-row';
    row.style.cursor = 'pointer';
    row.innerHTML = `
      <td class="text-center">
        <input type="radio" name="sessionSeatSelection" value="${seat.seatId}" class="form-check-input" 
               onchange="selectSeatForSession('${seat.seatId}')" style="transform: scale(1.2);">
      </td>
      <td>
        <code class="text-primary">${seat.seatId}</code>
      </td>
      <td>
        <strong>${seatName}</strong>
      </td>
      <td>
        <span class="text-muted">${lastUsedUser}</span>
      </td>
      <td>
        <small class="text-muted">${lastUsedTime}</small>
      </td>
    `;
    
    // 添加点击行选择功能
    row.addEventListener('click', function(e) {
      if (e.target.type !== 'radio') {
        const radio = this.querySelector('input[type="radio"]');
        radio.checked = true;
        selectSeatForSession(seat.seatId);
      }
    });
    
    seatTableBody.appendChild(row);
  });
}

// 为session模态框显示座席错误信息
function showSeatErrorForSession(message) {
  const spinner = document.getElementById('session-seat-spinner');
  const seatList = document.getElementById('session-seat-list');
  const seatError = document.getElementById('session-seat-error');
  const errorMessage = document.getElementById('session-seat-error-message');

  spinner.classList.add('d-none');
  seatList.classList.add('d-none');
  seatError.classList.remove('d-none');
  errorMessage.textContent = message;
}

// 格式化日期时间（session模态框使用）
function formatDateTimeForSession(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// 执行被挂起的请求
function executePendingRequests() {
  debugLog(`执行 ${pendingRequests.length} 个被挂起的请求`);

  // 复制并清空挂起的请求队列
  const requests = [...pendingRequests];
  pendingRequests = [];

  // 执行每个请求
  requests.forEach(request => {
    try {
      request();
    } catch (error) {
      debugLog('执行挂起的请求时出错:', error);
    }
  });
}

// 检查会话状态
function checkSession() {
  // 如果已经在检查会话，不再重复检查
  if (isCheckingSession) {
    debugLog('会话检查正在进行中，跳过重复检查');
    return Promise.resolve(false);
  }

  // 如果会话已经被标记为无效，不再进行检查
  if (!isSessionValid) {
    debugLog('会话已标记为无效，跳过检查');
    return Promise.resolve(false);
  }

  isCheckingSession = true;
  debugLog('开始检查会话状态');

  return fetch('/api/users/current')
    .then(response => {
      if (!response.ok) {
        if (response.status === 401) {
          debugLog('会话已过期（401响应）');
          // 会话已过期，标记会话状态为无效
          isSessionValid = false;
          // 显示登录弹窗
          showLoginModal();
          isCheckingSession = false;
          return false;
        }
        throw new Error('Network response was not ok');
      }
      debugLog('会话有效');
      isCheckingSession = false;
      return response.json().then(() => true);
    })
    .catch(error => {
      debugLog('会话检查失败', error);
      isCheckingSession = false;
      return false;
    });
}

// 显示登录模态框
async function showLoginModal() {
  debugLog('尝试显示登录模态框');

  // 如果当前页面是登录页面，不显示模态框
  if (window.location.pathname === '/login' || window.location.pathname === '/') {
    debugLog('当前已在登录页面，不显示模态框');
    return;
  }

  // 如果模态框已经显示，不再重复显示
  if (document.querySelector('#session-login-modal.show')) {
    debugLog('登录模态框已经显示，不再重复显示');
    return;
  }

  try {
    // 确保导航栏显示完整（与管理员账号登录后一致）
    updateNavigationForModal();

    // 确保Bootstrap已加载
    await ensureBootstrapLoaded();

    if (typeof bootstrap === 'undefined') {
      debugLog('Bootstrap加载失败，无法显示模态框，重定向到登录页面');
      window.location.href = '/login';
      return;
    }

    // 1. 创建或获取模态框实例
    if (!loginModalInstance) {
      loginModalInstance = createLoginModal();

      // 如果模态框创建失败，直接重定向到登录页面
      if (!loginModalInstance) {
        debugLog('模态框实例创建失败，重定向到登录页面');
        window.location.href = '/login';
        return;
      }
    }

    // 2. 处理登录表单
    const usernameInput = document.getElementById('session-username');
    const passwordInput = document.getElementById('session-password');
    const errorElement = document.getElementById('session-login-error');
    const rememberMeCheckbox = document.getElementById('session-remember-me');

    // 清空错误信息
    if (errorElement) errorElement.classList.add('d-none');

    // 检查是否有保存的登录信息
    const savedUsername = localStorage.getItem('savedUsername');
    const savedPassword = localStorage.getItem('savedPassword');
    const rememberMe = localStorage.getItem('rememberMe');

    // 填充保存的登录信息
    if (rememberMe === 'true' && savedUsername && savedPassword) {
      debugLog('发现保存的登录信息，自动填充');
      if (usernameInput) usernameInput.value = savedUsername;
      if (passwordInput) passwordInput.value = savedPassword;
      if (rememberMeCheckbox) rememberMeCheckbox.checked = true;
    } else {
      if (usernameInput) usernameInput.value = '';
      if (passwordInput) passwordInput.value = '';
      if (rememberMeCheckbox) rememberMeCheckbox.checked = false;
    }

    // 3. 处理UI层级
    // 隐藏所有加载遮罩层（避免遮挡登录框）
    const loadingOverlays = document.querySelectorAll('[id$="-loading-overlay"], [id^="global-loading"]');
    loadingOverlays.forEach(overlay => {
      if (overlay && overlay.style) {
        overlay.style.display = 'none';
      }
    });

    // 隐藏其他可能打开的模态框，防止backdrop冲突
    const otherModals = document.querySelectorAll('.modal.show:not(#session-login-modal)');
    const hiddenModals = [];
    otherModals.forEach(modal => {
      if (modal.id !== 'session-login-modal') {
        modal.style.setProperty('visibility', 'hidden', 'important');
        hiddenModals.push(modal.id);
        debugLog(`临时隐藏模态框: ${modal.id}`);
      }
    });

    // 隐藏其他模态框的backdrop，防止闪烁
    const otherBackdrops = document.querySelectorAll('.modal-backdrop:not(.session-login-backdrop)');
    otherBackdrops.forEach(backdrop => {
      backdrop.style.setProperty('visibility', 'hidden', 'important');
    });

    // 处理浮动话术窗口，防止z-index冲突导致闪烁（仅降低层级，不改变可见性）
    const floatingScript = document.getElementById('floating-script');
    if (floatingScript) {
      const cs = window.getComputedStyle(floatingScript);
      floatingScript.dataset.originalZIndex = floatingScript.style.zIndex || cs.zIndex || '';
      floatingScript.style.setProperty('z-index', '9998', 'important');
      debugLog('已临时降低浮动话术窗口z-index到 9998');
    }

    // 设置模态框z-index - 使用最高优先级
    const loginModal = document.getElementById('session-login-modal');
    if (loginModal) {
      loginModal.style.setProperty('z-index', '10000', 'important');
      
      // 保存被隐藏的模态框列表，登录后恢复
      loginModal.dataset.hiddenModals = JSON.stringify(hiddenModals);
    }

    // 4. 更新系统名称
    debugLog('更新登录模态框中的系统名称');
    updateModalSystemName();

    // 5. 在显示前预先标记backdrop，避免初次渲染层级变化导致闪烁
    const handleModalShow = () => {
      const bodyEl = document.body;
      const observer = new MutationObserver((mutations, obs) => {
        const backs = document.querySelectorAll('.modal-backdrop');
        if (backs.length > 0) {
          const loginBackdrop = backs[backs.length - 1];
          loginBackdrop.classList.add('session-login-backdrop', 'show');
          loginBackdrop.style.setProperty('z-index', '9999', 'important');
          loginBackdrop.style.setProperty('opacity', '0.5', 'important');
          obs.disconnect();
        }
      });
      observer.observe(bodyEl, { childList: true });
    };

    // 6. 显示完成后再次兜底设置
    const handleModalShown = () => {
      // 为登录模态框的backdrop添加自定义类
      const modalBackdrops = document.querySelectorAll('.modal-backdrop');
      if (modalBackdrops.length > 0) {
        const loginBackdrop = modalBackdrops[modalBackdrops.length - 1];
        loginBackdrop.classList.add('session-login-backdrop');
        loginBackdrop.style.setProperty('z-index', '9999', 'important');
        debugLog('已设置登录模态框backdrop样式');
      }
      
      // 聚焦用户名输入框
      if (usernameInput) {
        usernameInput.focus();
      }
    };

    // 监听模态框显示前与显示完成事件
    loginModal.addEventListener('show.bs.modal', handleModalShow, { once: true });
    loginModal.addEventListener('shown.bs.modal', handleModalShown, { once: true });

    // 7. 显示模态框
    debugLog('显示登录模态框');
    loginModalInstance.show();

    // 6. 添加超时处理
    const timeoutId = setTimeout(() => {
      if (!isSessionValid && document.querySelector('#session-login-modal.show')) {
        const currentUsername = document.getElementById('session-username');
        const currentPassword = document.getElementById('session-password');

        // 如果用户已经开始输入，则不重定向
        if (currentUsername && currentPassword &&
          !currentUsername.value && !currentPassword.value) {
          debugLog('登录模态框超时未交互，重定向到登录页面');
          window.location.href = '/login';
        } else {
          debugLog('用户已开始输入，不进行重定向');
        }
      }
    }, 30000); // 30秒超时，给用户足够的时间输入

    // 当模态框关闭时清除超时
    const modalElement = document.getElementById('session-login-modal');
    if (modalElement) {
      modalElement.addEventListener('hidden.bs.modal', function () {
        clearTimeout(timeoutId);
      });
    }
  } catch (error) {
    debugLog('显示登录模态框时出错', error);
    // 如果显示模态框失败，重定向到登录页面
    window.location.href = '/login';
  }
}

// 更新登录模态框中的系统名称
function updateModalSystemName() {
  debugLog('从API获取系统配置');

  // 首先尝试从缓存获取
  try {
    const cacheData = localStorage.getItem('system_config_cache');
    if (cacheData) {
      const { config, timestamp } = JSON.parse(cacheData);
      const CACHE_DURATION = 5 * 60 * 1000; // 5分钟

      // 如果缓存未过期，直接使用
      if (Date.now() - timestamp < CACHE_DURATION) {
        const systemName = config['system.name'] || '健康管理系统';
        const systemNameElements = document.querySelectorAll('#session-login-modal .system-name');
        systemNameElements.forEach(element => {
          element.textContent = systemName;
        });
        debugLog('使用缓存的系统名称:', systemName);
        return;
      }
    }
  } catch (error) {
    debugLog('读取缓存失败:', error);
  }

  // 如果会话已失效，不调用需要会话验证的API，直接使用默认值
  if (!isSessionValid) {
    debugLog('会话已失效，使用默认系统名称');
    const systemNameElements = document.querySelectorAll('#session-login-modal .system-name');
    systemNameElements.forEach(element => {
      element.textContent = '健康管理系统';
    });
    return;
  }

  // 从API获取最新配置（仅在会话有效时）
  debugLog('从API获取系统配置');
  fetch('/system-config/public')
    .then(response => response.json())
    .then(config => {
      const systemName = config['system.name'] || '健康管理系统';
      const systemNameElements = document.querySelectorAll('#session-login-modal .system-name');
      systemNameElements.forEach(element => {
        element.textContent = systemName;
      });
      debugLog('从API获取系统名称:', systemName);
    })
    .catch(error => {
      debugLog('获取系统配置失败:', error);
      // 使用默认值
      const systemNameElements = document.querySelectorAll('#session-login-modal .system-name');
      systemNameElements.forEach(element => {
        element.textContent = '健康管理系统';
      });
    });
}

// 更新导航栏，使其与管理员账号登录后显示的导航栏一致
function updateNavigationForModal() {
  debugLog('更新导航栏，使其与管理员账号登录后显示的导航栏一致');

  // 获取导航栏容器
  const navPillsContainer = document.querySelector('.nav-pills');
  if (!navPillsContainer) {
    debugLog('找不到导航栏容器');
    return;
  }

  // 检查是否已经有完整导航
  const hasToolsNav = navPillsContainer.querySelector('.nav-pill[data-page="tools"]');
  const hasStatsNav = navPillsContainer.querySelector('.nav-pill[data-page="statistics"]');
  const hasAdminNav = navPillsContainer.querySelector('.nav-pill[data-page="admin"]');

  // 如果已经有完整导航，不需要再添加
  if (hasToolsNav && hasStatsNav && hasAdminNav) {
    debugLog('导航栏已经是完整状态');
    return;
  }

  // 添加工具导航
  if (!hasToolsNav) {
    const toolsNav = document.createElement('div');
    toolsNav.className = 'dropdown';
    toolsNav.innerHTML = `
      <a class="nav-pill dropdown-toggle" href="#" role="button" data-page="tools">
        <i class="fas fa-tools me-2"></i>工具
      </a>
      <div class="dropdown-menu">
        <a class="dropdown-item" href="/excel-import-v2">客户数据导入</a>
        <a class="dropdown-item" href="/bmi-calculator">BMI计算器</a>
      </div>
    `;
    navPillsContainer.appendChild(toolsNav);
  }

  // 添加统计数据导航
  if (!hasStatsNav) {
    const statsNav = document.createElement('div');
    statsNav.className = 'dropdown';
    statsNav.innerHTML = `
      <a class="nav-pill dropdown-toggle" href="#" role="button" data-page="statistics">
        <i class="fas fa-chart-bar me-2"></i>统计数据
      </a>
      <div class="dropdown-menu">
        <a class="dropdown-item" href="/statistics/daily-checkin">每日打卡客户统计</a>
        <a class="dropdown-item" href="/statistics/checkin-record">打卡数据统计详情</a>
        <a class="dropdown-item" href="/Statistics">活跃度统计</a>
      </div>
    `;
    navPillsContainer.appendChild(statsNav);
  }

  // 添加管理后台导航
  if (!hasAdminNav) {
    const adminNav = document.createElement('div');
    adminNav.className = 'dropdown';
    adminNav.innerHTML = `
      <a class="nav-pill dropdown-toggle" href="#" role="button" data-page="admin">
        <i class="fas fa-cogs me-2"></i>管理后台
      </a>
      <div class="dropdown-menu">
        <a class="dropdown-item" href="/Setup">后台配置</a>
        <a class="dropdown-item" href="/Users">用户管理</a>
        <a class="dropdown-item" href="/api/batch-sync/page">批量数据同步</a>
      </div>
    `;
    navPillsContainer.appendChild(adminNav);
  }

  // 确保用户名显示为"未知用户"
  const userNameElement = document.querySelector('.user-name');
  if (userNameElement) {
    userNameElement.textContent = '未知用户';
  }

  // 确保角色显示为空
  const userRoleElement = document.querySelector('.user-role');
  if (userRoleElement) {
    userRoleElement.textContent = '';
  }
}

// 拦截 AJAX 请求，检查 401 响应
function setupAjaxInterceptor() {
  debugLog('设置AJAX拦截器');

  // 保存原始的 fetch 方法
  const originalFetch = window.fetch;

  // 判断是否为第三方URL（外部URL）
  function isExternalUrl(url) {
    if (!url) return false;
    // 如果是字符串类型的URL
    const urlStr = typeof url === 'string' ? url : (url.url || '');
    // 以 http:// 或 https:// 开头，但不是本站域名的URL视为第三方URL
    if (urlStr.startsWith('http://') || urlStr.startsWith('https://')) {
      try {
        const urlObj = new URL(urlStr);
        // 如果域名不是当前站点，则为第三方URL
        return urlObj.origin !== window.location.origin;
      } catch (e) {
        return false;
      }
    }
    return false;
  }

  // 重写 fetch 方法
  window.fetch = function () {
    const fetchArgs = arguments;
    const url = arguments[0];
    const options = arguments[1] || {};

    // 如果是第三方URL，不拦截（直接使用原始fetch）
    if (isExternalUrl(url)) {
      debugLog('第三方URL请求，跳过拦截:', url);
      return originalFetch.apply(this, arguments);
    }

    // 如果是密码验证接口，不拦截401响应
    if (url.includes('/api/auth/validate-password')) {
      return originalFetch.apply(this, arguments);
    }

    // 如果会话已经无效，并且不是登录请求
    if (!isSessionValid && !url.includes('/api/auth/login')) {
      debugLog('会话已失效，请求被挂起:', url);
      return new Promise((resolve, reject) => {
        // 将请求添加到挂起队列
        pendingRequests.push(() => {
          debugLog('执行之前被挂起的请求:', url);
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
          debugLog('检测到401响应，会话已失效:', url);

          // 如果不是登录请求，则将其添加到挂起队列
          if (!url.includes('/api/auth/login')) {
            return new Promise((resolve, reject) => {
              pendingRequests.push(() => {
                debugLog('执行之前因401而挂起的请求:', url);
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
        debugLog('Fetch错误:', error);
        return Promise.reject(error);
      });
  };

  // 如果使用 jQuery，也拦截 jQuery 的 AJAX 请求
  if (window.jQuery) {
    debugLog('设置jQuery AJAX拦截器');

    // 保存原始的 jQuery ajax 方法
    const originalAjax = $.ajax;

    // 重写 jQuery ajax 方法
    $.ajax = function (url, options) {
      // 规范化参数
      if (typeof url === 'object') {
        options = url;
        url = undefined;
      }

      options = options || {};
      const requestUrl = options.url || url;

      // 如果是第三方URL，不拦截（直接使用原始ajax）
      if (isExternalUrl(requestUrl)) {
        debugLog('第三方URL请求，跳过jQuery拦截:', requestUrl);
        return originalAjax.apply($, [url, options]);
      }

      // 如果是密码验证接口，不拦截401响应
      if (requestUrl && requestUrl.includes('/api/auth/validate-password')) {
        return originalAjax.apply($, [url, options]);
      }

      // 如果会话已经无效，并且不是登录请求
      if (!isSessionValid && !(requestUrl && requestUrl.includes('/api/auth/login'))) {
        debugLog('会话已失效，jQuery请求被挂起:', requestUrl);
        const deferred = $.Deferred();

        // 将请求添加到挂起队列
        pendingRequests.push(() => {
          debugLog('执行之前被挂起的jQuery请求:', requestUrl);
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

      options.complete = function (jqXHR, textStatus) {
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
          debugLog('检测到401响应，会话已失效 (jQuery):', requestUrl);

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
      options.success = function (data, textStatus, jqXHR) {
        // 只有在会话有效时才执行原始成功回调
        if (isSessionValid && originalSuccess) {
          originalSuccess.apply(this, arguments);
        }
      };

      // 替换错误回调
      options.error = function (jqXHR, textStatus, errorThrown) {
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
          debugLog('检测到401响应，会话已失效 (jQuery error):', requestUrl);

          // 如果不是登录请求，则将其添加到挂起队列
          if (!(requestUrl && requestUrl.includes('/api/auth/login'))) {
            const deferred = $.Deferred();

            pendingRequests.push(() => {
              debugLog('执行之前因401而挂起的jQuery请求:', requestUrl);
              originalAjax.apply($, [url, options])
                .done(deferred.resolve)
                .fail(function (jqXHR, textStatus, errorThrown) {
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
  debugLog('设置用户交互拦截器');

  // 需要拦截的事件类型
  const eventTypes = [
    'click', 'mousedown', 'mouseup', 'keydown', 'keyup', 'submit', 'change', 'input'
  ];

  // 防抖函数，避免频繁检查会话
  function debounce(func, wait) {
    let timeout;
    return function () {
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
    document.addEventListener(eventType, function (event) {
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

      // 如果会话被认为是有效的，检查会话状态
      debouncedCheckSession();
    }, true); // 使用捕获阶段，确保在事件到达目标之前拦截
  });
}

// 确保脚本只执行一次的标志
if (typeof window.__sessionCheckInitialized === 'undefined') {
  window.__sessionCheckInitialized = true;
  debugLog('初始化会话检查');

  // 初始化
  document.addEventListener('DOMContentLoaded', async function () {
    debugLog('DOM加载完成，开始初始化会话检查');

    try {
      // 确保Bootstrap已加载
      await ensureBootstrapLoaded();

      if (typeof bootstrap === 'undefined') {
        debugLog('错误：Bootstrap未加载，会话检查需要Bootstrap提供模态框功能');
        return;
      }

      // 检查页面是否标记为需要登录
      const needLoginElement = document.getElementById('need-login');
      if (needLoginElement && needLoginElement.value === 'true') {
        debugLog('页面标记为需要登录，显示登录模态框');
        isSessionValid = false;
        showLoginModal();
      } else {
        // 初始检查会话状态
        checkSession();
      }

      // 设置 AJAX 拦截器
      setupAjaxInterceptor();

      // 设置用户交互拦截器
      setupUserInteractionInterceptor();

      // 定期检查会话状态（每5分钟）
      setInterval(checkSession, 5 * 60 * 1000);

      debugLog('会话检查初始化完成');
    } catch (error) {
      debugLog('会话检查初始化失败', error);
    }
  });
}

// 导出公共方法，以便其他脚本可以使用
window.sessionCheck = {
  checkSession: checkSession,
  showLoginModal: showLoginModal,
  debug: debugLog,
  get isSessionValid() { return isSessionValid; }
}; 
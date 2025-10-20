/**
 * 登录调试脚本
 * 用于监控和诊断登录过程中的问题
 */

(function() {
  // 添加调试日志函数
  function debugLog(message, data = null) {
    const timestamp = new Date().toISOString().substr(11, 8);
    console.log(`[LoginDebug ${timestamp}] ${message}`, data || '');
  }

  // 监控网络请求
  function monitorNetworkRequests() {
    debugLog('开始监控网络请求');
    
    // 保存原始的fetch方法
    const originalFetch = window.fetch;
    
    // 重写fetch方法
    window.fetch = function() {
      const url = arguments[0];
      const options = arguments[1] || {};
      
      // 记录请求信息
      let bodyInfo;
      if (options.body) {
        if (options.body instanceof FormData) {
          bodyInfo = '[FormData]';
        } else if (typeof options.body === 'string') {
          try {
            bodyInfo = JSON.parse(options.body);
          } catch (e) {
            bodyInfo = options.body;
          }
        } else {
          bodyInfo = options.body;
        }
      }
      
      debugLog(`发送请求: ${options.method || 'GET'} ${url}`, {
        headers: options.headers,
        body: bodyInfo
      });
      
      const startTime = Date.now();
      
      // 调用原始fetch方法
      return originalFetch.apply(this, arguments)
        .then(response => {
          const duration = Date.now() - startTime;
          
          // 克隆响应对象，因为响应体只能被读取一次
          const clonedResponse = response.clone();
          
          // 尝试解析响应体
          clonedResponse.text().then(text => {
            try {
              const responseData = text ? JSON.parse(text) : {};
              debugLog(`收到响应: ${response.status} ${url} (${duration}ms)`, {
                status: response.status,
                statusText: response.statusText,
                headers: Object.fromEntries(response.headers.entries()),
                data: responseData
              });
            } catch (e) {
              debugLog(`收到响应: ${response.status} ${url} (${duration}ms)`, {
                status: response.status,
                statusText: response.statusText,
                headers: Object.fromEntries(response.headers.entries()),
                text: text.substring(0, 500) + (text.length > 500 ? '...' : '')
              });
            }
          }).catch(error => {
            debugLog(`解析响应失败: ${url}`, error);
          });
          
          return response;
        })
        .catch(error => {
          debugLog(`请求失败: ${url}`, error);
          throw error;
        });
    };
    
    // 如果使用jQuery，也监控jQuery的AJAX请求
    if (window.jQuery) {
      const originalAjax = $.ajax;
      
      $.ajax = function() {
        const options = arguments[0] || {};
        const url = options.url || '';
        
        debugLog(`发送jQuery AJAX请求: ${options.type || 'GET'} ${url}`, {
          data: options.data,
          contentType: options.contentType
        });
        
        const startTime = Date.now();
        
        // 保存原始回调
        const originalSuccess = options.success;
        const originalError = options.error;
        const originalComplete = options.complete;
        
        // 重写回调
        options.success = function(data, textStatus, jqXHR) {
          const duration = Date.now() - startTime;
          debugLog(`jQuery AJAX请求成功: ${url} (${duration}ms)`, {
            data: data,
            status: jqXHR.status,
            statusText: textStatus
          });
          
          if (originalSuccess) {
            originalSuccess.apply(this, arguments);
          }
        };
        
        options.error = function(jqXHR, textStatus, errorThrown) {
          const duration = Date.now() - startTime;
          debugLog(`jQuery AJAX请求失败: ${url} (${duration}ms)`, {
            status: jqXHR.status,
            statusText: textStatus,
            error: errorThrown
          });
          
          if (originalError) {
            originalError.apply(this, arguments);
          }
        };
        
        options.complete = function(jqXHR, textStatus) {
          if (originalComplete) {
            originalComplete.apply(this, arguments);
          }
        };
        
        return originalAjax.apply(this, arguments);
      };
    }
  }

  // 监控会话状态
  function monitorSessionState() {
    debugLog('开始监控会话状态');
    
    // 检查当前会话状态
    function checkCurrentSession() {
      const sessionData = document.getElementById('session-data');
      if (sessionData) {
        const userId = sessionData.getAttribute('data-user-id');
        debugLog('当前会话状态', {
          userId: userId,
          isValid: !!userId
        });
      } else {
        debugLog('未找到会话数据元素');
      }
    }
    
    // 初始检查
    checkCurrentSession();
    
    // 定期检查
    setInterval(checkCurrentSession, 10000);
  }

  // 监控登录模态框
  function monitorLoginModal() {
    debugLog('开始监控登录模态框');
    
    // 使用MutationObserver监控DOM变化
    const observer = new MutationObserver(mutations => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          // 检查是否添加了登录模态框
          const addedNodes = Array.from(mutation.addedNodes);
          for (const node of addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const modalElement = node.id === 'session-login-modal' ? 
                node : node.querySelector('#session-login-modal');
              
              if (modalElement) {
                debugLog('检测到登录模态框被添加到DOM');
                
                // 监控模态框的显示和隐藏
                if (typeof bootstrap !== 'undefined') {
                  const modal = bootstrap.Modal.getInstance(modalElement);
                  if (modal) {
                    modalElement.addEventListener('shown.bs.modal', () => {
                      debugLog('登录模态框已显示');
                    });
                    
                    modalElement.addEventListener('hidden.bs.modal', () => {
                      debugLog('登录模态框已隐藏');
                    });
                  }
                }
                
                // 监控登录表单提交
                const submitButton = modalElement.querySelector('#session-login-submit');
                if (submitButton) {
                  const originalClick = submitButton.onclick;
                  submitButton.onclick = function(event) {
                    debugLog('点击登录按钮');
                    if (originalClick) {
                      return originalClick.call(this, event);
                    }
                  };
                }
              }
            }
          }
        }
      }
    });
    
    // 开始观察document.body的变化
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // 初始化
  function init() {
    debugLog('登录调试脚本初始化');
    
    // 监控网络请求
    monitorNetworkRequests();
    
    // 监控会话状态
    monitorSessionState();
    
    // 监控登录模态框
    monitorLoginModal();
    
    debugLog('登录调试脚本初始化完成');
  }

  // 当DOM加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(); 
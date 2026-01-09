/**
 * 随访电话功能模块
 * 处理随访任务中的电话通话相关功能
 */

// 全局变量，用于存储通话相关信息
let currentCallSession = {
  sessionId: null,
  startTime: null,
  endTime: null,
  duration: null,
  calleeLocation: null,
  calleePhoneNumber: null,
  callerPhoneNumber: null,
  serverType: null,
  remark: null
};

/**
 * 执行电话随访
 * @param {Object} task - 任务对象
 */
async function executePhoneFollowup(task) {
  try {
    console.log('开始执行电话随访:', task);

    // 获取客户ID
    const urlParams = new URLSearchParams(window.location.search);
    const customerId = parseInt(urlParams.get('customerId'));

    if (!customerId) {
      showMessage('无法获取客户ID', 'error');
      return;
    }

    // 获取客户所有手机号码
    const phonesResponse = await fetch(`/api/customer-phone/customer/${customerId}`);
    if (!phonesResponse.ok) {
      throw new Error('获取客户手机号码失败');
    }

    const phonesResult = await phonesResponse.json();
    const customerPhones = phonesResult.data || [];

    if (!customerPhones || customerPhones.length === 0) {
      showMessage('未找到客户手机号码，无法发起呼叫', 'warning');
      return;
    }

    // 如果客户有多个手机号码，让用户选择拨打哪个
    let phoneNumber = null;
    let phoneLabel = '';
    
    if (customerPhones.length === 1) {
      // 只有一个号码，直接使用
      phoneNumber = customerPhones[0].phone;
      phoneLabel = customerPhones[0].label || '本人';
    } else {
      // 多个号码，弹出选择对话框
      // 获取上次选择的号码（从 localStorage）
      const lastSelectedPhone = localStorage.getItem(`lastSelectedPhone_${customerId}`);
      
      const phoneOptions = customerPhones.map(p => {
        const isPrimary = p.isPrimary === 1;
        const label = p.label || '本人';
        return {
          value: p.phone,
          text: `${p.phone} (${label})${isPrimary ? ' [主要]' : ''}`,
          isLast: p.phone === lastSelectedPhone
        };
      });

      // 如果有上次选择的号码，将其排在第一位
      if (lastSelectedPhone) {
        phoneOptions.sort((a, b) => {
          if (a.isLast) return -1;
          if (b.isLast) return 1;
          return 0;
        });
      }

      const optionsHtml = phoneOptions.map(opt => 
        `<option value="${opt.value}" ${opt.isLast ? 'selected' : ''}>${opt.text}${opt.isLast ? ' [上次选择]' : ''}</option>`
      ).join('');

      // 使用 Promise 创建选择对话框
      const selectedPhone = await new Promise((resolve) => {
        // 创建模态框 HTML
        const modalHtml = `
          <div class="modal fade" id="phoneSelectModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered">
              <div class="modal-content">
                <div class="modal-header border-0 pb-2">
                  <h6 class="modal-title fw-bold text-dark">
                    <i class="fas fa-phone me-2"></i>选择拨打号码
                  </h6>
                  <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="关闭"></button>
                </div>
                <div class="modal-body pt-2">
                  <select id="phone-select-dropdown" class="form-select form-select-lg">
                    ${optionsHtml}
                  </select>
                </div>
                <div class="modal-footer border-0 pt-2">
                  <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                    <i class="fas fa-times me-1"></i>取消
                  </button>
                  <button type="button" class="btn btn-primary" id="confirm-call-btn">
                    <i class="fas fa-phone me-1"></i>拨打
                  </button>
                </div>
              </div>
            </div>
          </div>
        `;
        
        // 添加到页面
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        const modalElement = document.getElementById('phoneSelectModal');
        const modal = new bootstrap.Modal(modalElement);
        
        // 确认按钮点击事件
        document.getElementById('confirm-call-btn').addEventListener('click', () => {
          const select = document.getElementById('phone-select-dropdown');
          resolve(select.value);
          modal.hide();
        });
        
        // 模态框关闭后清理
        modalElement.addEventListener('hidden.bs.modal', () => {
          modalElement.remove();
          if (!document.getElementById('phone-select-dropdown')) {
            resolve(null);
          }
        });
        
        modal.show();
      });

      if (!selectedPhone) {
        return; // 用户取消
      }

      phoneNumber = selectedPhone;
      const selectedPhoneObj = customerPhones.find(p => p.phone === selectedPhone);
      phoneLabel = selectedPhoneObj ? (selectedPhoneObj.label || '本人') : '';
      
      // 保存用户选择的号码到 localStorage
      localStorage.setItem(`lastSelectedPhone_${customerId}`, selectedPhone);
    }

    console.log(`选择的电话号码: ${phoneNumber} (${phoneLabel})`);

    // 设置当前执行的任务
    window.currentExecutingTask = task;

    // 初始化TCCC
    showMessage('正在初始化呼叫中心系统...', 'info');
    const initSuccess = await initializeTCCC();

    if (!initSuccess) {
      showMessage('呼叫系统初始化失败', 'error');
      return;
    }

    // 更新座席最后使用时间
    try {
      await updateSeatLastUsedTime();
    } catch (error) {
      console.warn('更新座席最后使用时间失败:', error);
      // 不阻断呼叫流程，只记录警告
    }

    // 发起外呼
    const callResponse = await startOutboundCall(phoneNumber);
    console.log('外呼响应:', callResponse);

    // 保存会话信息
    currentCallSession = {
      sessionId: callResponse.sessionId,
      startTime: new Date(),
      endTime: null,
      duration: null,
      calleeLocation: callResponse.calleeLocation,
      calleePhoneNumber: callResponse.calleePhoneNumber,
      callerPhoneNumber: callResponse.callerPhoneNumber,
      serverType: callResponse.serverType,
      remark: callResponse.remark
    };

    // 监听通话结束事件
    window.tcccIntegration.on('sessionEnd', handleSessionEnd);

  } catch (error) {
    console.error('执行电话随访失败:', error);
    showMessage('执行电话随访失败: ' + error.message, 'error');
  }
}

/**
 * 处理通话结束事件
 * @param {Object} event - 会话结束事件对象
 */
async function handleSessionEnd(event) {
  try {
    console.log('通话结束事件:', event);

    // 更新会话结束时间
    currentCallSession.endTime = new Date();

    // 计算通话时长（秒）
    currentCallSession.duration = Math.floor(
      (currentCallSession.endTime - currentCallSession.startTime) / 1000
    );

    // 移除事件监听
    window.tcccIntegration.off('sessionEnd', handleSessionEnd);

    // 显示创建随访记录弹框
    await showCreateFollowupRecordModal(window.currentExecutingTask);

  } catch (error) {
    console.error('处理通话结束事件失败:', error);
    showMessage('处理通话结束事件失败: ' + error.message, 'error');
  }
}

/**
 * 显示创建随访记录弹框
 * @param {Object} task - 当前执行的任务
 */
async function showCreateFollowupRecordModal(task) {
  try {
    // 获取当前用户信息
    const currentUser = await getCurrentUser();

    // 初始化弹框数据
    document.getElementById('record-related-task').value = task.id;
    document.getElementById('record-staff').value = currentUser.id;
    document.getElementById('record-call-duration').value = currentCallSession.duration || 0;

    // 设置联系方式为电话
    const phoneRadio = document.querySelector('input[name="contact-method"][value="phone"]');
    if (phoneRadio) {
      phoneRadio.checked = true;
    }

    // 显示弹框
    const modal = new bootstrap.Modal(document.getElementById('createFollowupRecordModal'));
    modal.show();

  } catch (error) {
    console.error('显示创建随访记录弹框失败:', error);
    showMessage('显示创建随访记录弹框失败: ' + error.message, 'error');
  }
}

/**
 * 获取当前登录用户信息
 * @returns {Promise<Object>} 用户信息
 */
async function getCurrentUser() {
  const response = await fetch('/api/current-user');
  if (!response.ok) {
    throw new Error('获取当前用户信息失败');
  }
  return await response.json();
}

/**
 * 更新座席最后使用时间
 * 在拨打电话时调用此方法，更新座席的最后使用时间
 */
async function updateSeatLastUsedTime() {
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

// 导出需要的函数
window.executePhoneFollowup = executePhoneFollowup;
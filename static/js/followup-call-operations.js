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

    // 获取客户信息，包括电话号码
    const customerResponse = await fetch(`/api/customer-profile-by-id/${customerId}`);
    if (!customerResponse.ok) {
      throw new Error('获取客户信息失败');
    }

    const customer = await customerResponse.json();
    console.log('客户信息:', customer);

    // 查找客户电话号码
    let phoneNumber = customer.phone;

    if (phoneNumber === '-' || !phoneNumber) {
      showMessage('未找到客户电话号码，无法发起呼叫', 'warning');
      return;
    }

    console.log('客户电话号码:', phoneNumber);

    // 设置当前执行的任务
    window.currentExecutingTask = task;

    // 初始化TCCC
    showMessage('正在初始化呼叫中心系统...', 'info');
    const initSuccess = await initializeTCCC();

    if (!initSuccess) {
      showMessage('呼叫系统初始化失败', 'error');
      return;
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

// 导出需要的函数
window.executePhoneFollowup = executePhoneFollowup; 
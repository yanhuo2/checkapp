/**
 * 移动端报表公共 JavaScript 函数库
 * 适用于所有移动端统计报表页面
 */

/**
 * 解析转录文本为消息数组（对话格式）
 * @param {string} transcription - 转录文本
 * @returns {Array} 消息数组
 */
function parseTranscription(transcription) {
  if (!transcription) {
    return [];
  }

  const lines = transcription.split('\n');
  const messages = [];
  let currentRole = null;
  let currentContent = '';
  let currentTimestamp = null;

  lines.forEach((line) => {
    line = line.trim();
    if (!line) return;

    // 匹配格式：[客服 HH:MM:SS] 内容
    const match = line.match(/^\[(客服|顾客)\s+(\d{2}:\d{2}:\d{2})\]\s*(.*)$/);
    
    if (match) {
      // 保存上一条消息
      if (currentRole && currentContent) {
        messages.push({
          role: currentRole,
          content: currentContent.trim(),
          timestamp: currentTimestamp
        });
      }

      // 开始新消息
      currentRole = match[1] === '客服' ? 'agent' : 'customer';
      currentTimestamp = match[2];
      currentContent = match[3];
    } else if (currentRole) {
      // 追加到当前消息
      currentContent += '\n' + line;
    }
  });

  // 保存最后一条消息
  if (currentRole && currentContent) {
    messages.push({
      role: currentRole,
      content: currentContent.trim(),
      timestamp: currentTimestamp
    });
  }

  return messages;
}

/**
 * 创建聊天消息 HTML
 * @param {Object} msg - 消息对象 {role, content, timestamp}
 * @returns {string} HTML 字符串
 */
function createChatMessage(msg) {
  const roleClass = msg.role === 'agent' ? 'agent' : 'customer';
  const avatar = msg.role === 'agent' ? '客' : '顾';
  const content = escapeHtml(msg.content);
  const timestamp = msg.timestamp || '';

  return `
    <div class="chat-message ${roleClass}">
      <div class="chat-avatar">${avatar}</div>
      <div class="chat-content">
        <div class="chat-bubble">${content}</div>
        ${timestamp ? `<div class="chat-timestamp">${timestamp}</div>` : ''}
      </div>
    </div>
  `;
}

/**
 * HTML 转义
 * @param {string} text - 要转义的文本
 * @returns {string} 转义后的文本
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * 格式化时长（秒转为分:秒）
 * @param {number} seconds - 秒数
 * @returns {string} 格式化后的时长
 */
function formatDuration(seconds) {
  if (!seconds || seconds === 0) return '0秒';
  
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  
  if (mins > 0) {
    return `${mins}分${secs}秒`;
  }
  return `${secs}秒`;
}

/**
 * 格式化日期
 * @param {string} dateStr - 日期字符串
 * @returns {string} 格式化后的日期
 */
function formatDate(dateStr) {
  if (!dateStr) return '--';
  
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * 格式化金额
 * @param {number} amount - 金额
 * @returns {string} 格式化后的金额
 */
function formatAmount(amount) {
  if (!amount || amount === 0) return '¥0';
  return `¥${amount.toFixed(2)}`;
}

/**
 * 显示错误提示
 * @param {string} message - 错误消息
 */
function showError(message) {
  alert(message || '操作失败，请重试');
}

/**
 * 显示成功提示
 * @param {string} message - 成功消息
 */
function showSuccess(message) {
  alert(message || '操作成功');
}

/**
 * 加载客服列表（用于筛选器）
 * @param {string} selectId - select元素ID
 * @param {string} apiUrl - API地址
 * @param {Function} callback - 加载完成回调
 */
function loadStaffList(selectId, apiUrl, callback) {
  $.get(apiUrl)
    .done(function(response) {
      if (response.code === 200 && response.data) {
        const $select = $(`#${selectId}`);
        $select.empty();
        
        response.data.forEach(staff => {
          $select.append(`<option value="${staff.staffId}">${staff.staffName}</option>`);
        });
        
        // 默认全选
        $select.find('option').prop('selected', true);
        
        if (callback) callback();
      } else {
        $(`#${selectId}`).html('<option value="">加载失败</option>');
      }
    })
    .fail(function() {
      $(`#${selectId}`).html('<option value="">加载失败</option>');
    });
}

/**
 * 加载任务类型列表（用于筛选器）
 * @param {string} selectId - select元素ID
 * @param {string} apiUrl - API地址
 * @param {Function} callback - 加载完成回调
 */
function loadTaskTypes(selectId, apiUrl, callback) {
  $.get(apiUrl)
    .done(function(response) {
      if (response.code === 200 && response.data) {
        const $select = $(`#${selectId}`);
        $select.empty();
        
        response.data.forEach(type => {
          $select.append(`<option value="${type.dictId}">${type.dictName}</option>`);
        });
        
        // 默认全选
        $select.find('option').prop('selected', true);
        
        if (callback) callback();
      } else {
        $(`#${selectId}`).html('<option value="">加载失败</option>');
      }
    })
    .fail(function() {
      $(`#${selectId}`).html('<option value="">加载失败</option>');
    });
}

/**
 * 更新多选框的标签提示（"全选" 或 "已选X个"）
 * @param {string} selectId - select元素ID
 * @param {string} labelId - 标签元素ID
 */
function updateSelectLabel(selectId, labelId) {
  const $select = $(`#${selectId}`);
  const selected = $select.val() || [];
  const total = $select.find('option').length;
  const $label = $(`#${labelId}`);
  
  if (selected.length === 0 || selected.length === total) {
    $label.text('全选');
  } else {
    $label.text(`已选${selected.length}个`);
  }
}

/**
 * 重置所有筛选条件
 * @param {Object} selectors - 选择器对象 {timeRange, staff, taskType, ...}
 * @param {Function} loadDataFunc - 加载数据的函数
 */
function resetFilters(selectors, loadDataFunc) {
  // 重置时间范围
  if (selectors.timeRange) {
    $(selectors.timeRange).val('thisMonth');
  }
  
  // 重置客服选择（全选）
  if (selectors.staff) {
    $(selectors.staff).find('option').prop('selected', true);
    if (selectors.staffLabel) {
      updateSelectLabel(selectors.staff.replace('#', ''), selectors.staffLabel.replace('#', ''));
    }
  }
  
  // 重置任务类型选择（全选）
  if (selectors.taskType) {
    $(selectors.taskType).find('option').prop('selected', true);
    if (selectors.taskTypeLabel) {
      updateSelectLabel(selectors.taskType.replace('#', ''), selectors.taskTypeLabel.replace('#', ''));
    }
  }
  
  // 重新加载数据
  if (loadDataFunc) {
    loadDataFunc();
  }
}

/**
 * 切换转录内容显示/隐藏
 * @param {string} containerId - 容器ID
 */
function toggleTranscription(containerId) {
  const $container = $(`#${containerId}`);
  $container.slideToggle(200);
}

/**
 * 播放录音
 * @param {string} audioUrl - 录音URL
 * @param {string} playerId - 播放器元素ID
 */
function playAudio(audioUrl, playerId) {
  const audio = document.getElementById(playerId);
  if (!audio) {
    const newAudio = document.createElement('audio');
    newAudio.id = playerId;
    newAudio.src = audioUrl;
    newAudio.controls = true;
    newAudio.className = 'audio-player';
    document.body.appendChild(newAudio);
  }
  
  const player = document.getElementById(playerId);
  if (player.paused) {
    player.play();
  } else {
    player.pause();
  }
}

/**
 * 跳转到详情页面
 * @param {string} url - 目标URL
 */
function navigateToDetail(url) {
  window.location.href = url;
}

/**
 * 在新窗口打开页面
 * @param {string} url - 目标URL
 */
function openInNewTab(url) {
  window.open(url, '_blank');
}

/**
 * 返回上一页
 */
function goBack() {
  if (window.history.length > 1) {
    window.history.back();
  } else {
    window.location.href = '/statistics/mobile';
  }
}

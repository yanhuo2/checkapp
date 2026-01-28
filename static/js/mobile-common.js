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

/**
 * 初始化移动端多选组件
 * @param {string} selectId - 原生select元素的ID
 * @param {string} title - 选择器标题
 */
function initMobileSelect(selectId, title) {
  const $select = $('#' + selectId);
  if ($select.length === 0 || !$select.attr('multiple')) return;
  
  // 创建包装器
  const wrapperId = selectId + '_wrapper';
  const displayId = selectId + '_display';
  const dropdownId = selectId + '_dropdown';
  const overlayId = selectId + '_overlay';
  
  // 如果已经初始化过，先移除
  $('#' + wrapperId).remove();
  $('#' + dropdownId).remove();
  $('#' + overlayId).remove();
  
  // 创建显示框
  const $wrapper = $('<div>', {
    id: wrapperId,
    class: 'mobile-select-wrapper'
  });
  
  const $display = $('<div>', {
    id: displayId,
    class: 'mobile-select-display',
    html: '<span class="select-placeholder">请选择</span>'
  });
  
  // 创建下拉面板
  const $dropdown = $('<div>', {
    id: dropdownId,
    class: 'mobile-select-dropdown'
  });
  
  const $header = $('<div>', { class: 'mobile-select-header' });
  $header.append($('<div>', { class: 'mobile-select-title', text: title || '请选择' }));
  
  const $actions = $('<div>', { class: 'mobile-select-actions' });
  const $selectAllBtn = $('<button>', {
    class: 'mobile-select-action-btn select-all',
    text: '全选',
    click: function(e) {
      e.stopPropagation();
      const allChecked = $optionsContainer.find('input[type="checkbox"]:checked').length === $select.find('option').length;
      $optionsContainer.find('input[type="checkbox"]').prop('checked', !allChecked);
      updateSelectDisplay();
      $(this).text(allChecked ? '全选' : '取消全选');
    }
  });
  const $closeBtn = $('<button>', {
    class: 'mobile-select-action-btn close',
    text: '完成',
    click: function(e) {
      e.stopPropagation();
      closeDropdown();
    }
  });
  $actions.append($selectAllBtn, $closeBtn);
  $header.append($actions);
  
  const $optionsContainer = $('<div>', { class: 'mobile-select-options' });
  
  // 创建选项
  $select.find('option').each(function() {
    const value = $(this).val();
    const text = $(this).text();
    const selected = $(this).prop('selected');
    
    const $option = $('<div>', {
      class: 'mobile-select-option' + (selected ? ' selected' : ''),
      click: function(e) {
        if (e.target.tagName !== 'INPUT') {
          const $checkbox = $(this).find('input[type="checkbox"]');
          $checkbox.prop('checked', !$checkbox.prop('checked'));
          updateSelectDisplay();
        }
      }
    });
    
    const $checkbox = $('<input>', {
      type: 'checkbox',
      value: value,
      checked: selected,
      change: function() {
        updateSelectDisplay();
      }
    });
    
    const $label = $('<label>', { text: text });
    
    $option.append($checkbox, $label);
    $optionsContainer.append($option);
  });
  
  $dropdown.append($header, $optionsContainer);
  
  // 创建遮罩层
  const $overlay = $('<div>', {
    id: overlayId,
    class: 'mobile-select-overlay',
    click: closeDropdown
  });
  
  // 插入DOM
  $select.after($wrapper);
  $wrapper.append($display);
  $('body').append($overlay, $dropdown);
  
  // 更新显示
  function updateSelectDisplay() {
    const checkedCount = $optionsContainer.find('input[type="checkbox"]:checked').length;
    const totalCount = $select.find('option').length;
    
    // 更新原生select
    $optionsContainer.find('input[type="checkbox"]').each(function() {
      const value = $(this).val();
      $select.find('option[value="' + value + '"]').prop('selected', $(this).prop('checked'));
    });
    
    // 更新选项样式
    $optionsContainer.find('.mobile-select-option').each(function() {
      const $checkbox = $(this).find('input[type="checkbox"]');
      $(this).toggleClass('selected', $checkbox.prop('checked'));
    });
    
    // 更新显示框
    if (checkedCount === 0) {
      $display.html('<span class="select-placeholder">请选择</span>');
    } else if (checkedCount === totalCount) {
      $display.html('<span class="select-count">全选 (' + totalCount + ')</span>');
    } else {
      $display.html('<span class="select-count">已选 ' + checkedCount + ' 项</span>');
    }
    
    // 更新全选按钮文字
    $selectAllBtn.text(checkedCount === totalCount ? '取消全选' : '全选');
    
    // 触发change事件
    $select.trigger('change');
  }
  
  // 打开下拉
  function openDropdown() {
    $overlay.addClass('show');
    $dropdown.addClass('show');
    $display.addClass('open');
    $('body').css('overflow', 'hidden');
  }
  
  // 关闭下拉
  function closeDropdown() {
    $overlay.removeClass('show');
    $dropdown.removeClass('show');
    $display.removeClass('open');
    $('body').css('overflow', '');
  }
  
  // 点击显示框打开下拉
  $display.on('click', function(e) {
    e.stopPropagation();
    openDropdown();
  });
  
  // 初始化显示
  updateSelectDisplay();
  
  // 返回控制方法
  return {
    updateDisplay: updateSelectDisplay,
    open: openDropdown,
    close: closeDropdown
  };
}

/**
 * 初始化固定分页：进入数据区域后，分页固定到底部
 * @param {Object} options - 配置
 * @param {string} options.paginationId - 分页容器ID
 * @param {string} options.triggerId - 数据区域容器ID（进入该区域后才显示固定分页）
 */
function initializeFixedPagination(options) {
  const paginationId = options && options.paginationId;
  const triggerId = options && options.triggerId;
  if (!paginationId || !triggerId) {
    return;
  }
  const paginationEl = document.getElementById(paginationId);
  const triggerEl = document.getElementById(triggerId);
  const contentEl = document.querySelector('.content');
  if (!paginationEl || !triggerEl || !contentEl) {
    return;
  }
  const headerOffset = 72;
  const update = () => {
    const isPaginationHidden = window.getComputedStyle(paginationEl).display === 'none';
    if (isPaginationHidden) {
      paginationEl.classList.remove('pagination-fixed');
      contentEl.classList.remove('with-fixed-pagination');
      return;
    }
    const rect = triggerEl.getBoundingClientRect();
    const hasEnteredDataArea = rect.top <= headerOffset;
    if (hasEnteredDataArea) {
      paginationEl.classList.add('pagination-fixed');
      contentEl.classList.add('with-fixed-pagination');
      return;
    }
    paginationEl.classList.remove('pagination-fixed');
    contentEl.classList.remove('with-fixed-pagination');
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  update();
}

function openIndicatorHelp(pageKey) {
  ensureIndicatorHelpSheet();
  const data = getIndicatorHelpData(pageKey);
  document.getElementById('indicatorHelpTitle').textContent = data.title;
  const body = document.getElementById('indicatorHelpBody');
  body.innerHTML = data.items.map((item) => {
    return `
      <div class="indicator-help-item">
        <div class="indicator-help-item-title">${escapeHtml(item.name)}</div>
        <div class="indicator-help-item-desc">${escapeHtml(item.description)}</div>
      </div>
    `;
  }).join('');
  document.getElementById('indicatorHelpOverlay').style.display = 'block';
  document.getElementById('indicatorHelpSheet').classList.add('show');
}

function closeIndicatorHelp() {
  const overlay = document.getElementById('indicatorHelpOverlay');
  const sheet = document.getElementById('indicatorHelpSheet');
  if (sheet) {
    sheet.classList.remove('show');
  }
  if (overlay) {
    overlay.style.display = 'none';
  }
}

function ensureIndicatorHelpSheet() {
  if (document.getElementById('indicatorHelpSheet')) {
    return;
  }
  const overlay = document.createElement('div');
  overlay.id = 'indicatorHelpOverlay';
  overlay.className = 'indicator-help-overlay';
  overlay.addEventListener('click', closeIndicatorHelp);
  const sheet = document.createElement('div');
  sheet.id = 'indicatorHelpSheet';
  sheet.className = 'indicator-help-sheet';
  sheet.innerHTML = `
    <div class="indicator-help-header">
      <div class="indicator-help-title" id="indicatorHelpTitle">指标说明</div>
      <button type="button" class="indicator-help-close" onclick="closeIndicatorHelp(); return false;">✕</button>
    </div>
    <div class="indicator-help-body" id="indicatorHelpBody"></div>
  `;
  document.body.appendChild(overlay);
  document.body.appendChild(sheet);
}

/**
 * 初始化自定义时间范围选择器
 * @param {string} selectId - 时间范围select元素的ID
 * @param {Object} options - 配置选项
 */
function initCustomDateRange(selectId, options) {
  const $select = $('#' + selectId);
  if ($select.length === 0) return;
  
  const config = Object.assign({
    startDateId: 'customStartDate',
    endDateId: 'customEndDate',
    onChange: null
  }, options || {});
  
  // 检查是否已有"自定义"选项
  if ($select.find('option[value="custom"]').length === 0) {
    $select.append('<option value="custom">自定义</option>');
  }
  
  // 创建日期输入容器（如果不存在）
  let $dateContainer = $('#custom-date-container');
  if ($dateContainer.length === 0) {
    $dateContainer = $('<div>', {
      id: 'custom-date-container',
      class: 'filter-date-range',
      style: 'display: none;'
    });
    
    // 创建开始日期输入
    const $startDateDiv = $('<div>', { style: 'margin-bottom: 12px;' });
    $startDateDiv.append($('<div>', { 
      class: 'filter-label', 
      text: '开始日期',
      style: 'margin-top: 0;'
    }));
    $startDateDiv.append($('<input>', {
      type: 'date',
      id: config.startDateId,
      class: 'filter-select',
      style: 'margin-bottom: 0;'
    }));
    
    // 创建结束日期输入
    const $endDateDiv = $('<div>');
    $endDateDiv.append($('<div>', { 
      class: 'filter-label',
      text: '结束日期'
    }));
    $endDateDiv.append($('<input>', {
      type: 'date',
      id: config.endDateId,
      class: 'filter-select',
      style: 'margin-bottom: 0;'
    }));
    
    $dateContainer.append($startDateDiv, $endDateDiv);
    $select.after($dateContainer);
  }
  
  // 监听时间范围选择变化
  $select.off('change.customDateRange').on('change.customDateRange', function() {
    const value = $(this).val();
    if (value === 'custom') {
      $dateContainer.addClass('show').slideDown(200);
      // 设置默认日期为本月
      const today = new Date();
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      $('#' + config.startDateId).val(formatDateForInput(firstDay));
      $('#' + config.endDateId).val(formatDateForInput(today));
    } else {
      $dateContainer.removeClass('show').slideUp(200);
    }
    
    if (config.onChange) {
      config.onChange(value);
    }
  });
  
  // 触发初始状态检查
  if ($select.val() === 'custom') {
    $dateContainer.addClass('show').show();
  }
}

/**
 * 格式化日期为input[type=date]格式
 */
function formatDateForInput(date) {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 获取自定义日期范围
 * @param {Object} config - 配置
 * @returns {Object} {startDate, endDate}
 */
function getCustomDateRange(config) {
  config = config || {};
  const startDateId = config.startDateId || 'customStartDate';
  const endDateId = config.endDateId || 'customEndDate';
  
  const startDate = $('#' + startDateId).val();
  const endDate = $('#' + endDateId).val();
  
  return {
    startDate: startDate || null,
    endDate: endDate || null
  };
}

function getIndicatorHelpData(pageKey) {
  const key = String(pageKey || '').trim();
  const map = {
    'workload': {
      title: '工作量指标说明',
      items: [
        { name: '总任务数', description: '筛选时间范围内分配给客服的随访任务数量。' },
        { name: '已完成/进行中/待处理', description: '按任务状态划分的任务数量。' },
        { name: '通话相关指标', description: '基于通话记录统计的拨打次数、接通次数、通话时长等。' },
      ],
    },
    'task-completion': {
      title: '任务完成情况指标说明',
      items: [
        { name: '完成率', description: '已完成任务数 / 总任务数 × 100%。' },
        { name: '完成数', description: '任务状态为已完成的数量。' },
        { name: '未完成数', description: '非已完成状态的数量（待处理/进行中等）。' },
      ],
    },
    'call-connection': {
      title: '电话接通率指标说明',
      items: [
        { name: '接通率', description: '接通次数 / 拨打次数 × 100%。' },
        { name: '未接原因', description: '按通话结果/未接原因分类汇总。' },
        { name: '通话时长', description: '已接通通话的时长统计（秒）。' },
      ],
    },
    'followup-quality': {
      title: '随访质量指标说明',
      items: [
        { name: '平均通话时长', description: '有效随访记录的平均通话时长。' },
        { name: '客户配合度', description: '随访记录中客户配合度评分的分布与均值。' },
        { name: '录音完整性', description: '是否存在录音/转录等质量相关统计。' },
      ],
    },
    'followup-detail': {
      title: '随访明细字段说明',
      items: [
        { name: '客户姓名', description: '被随访客户的姓名，显示在每条记录的标题位置。' },
        { name: '客服人员', description: '负责该随访任务的客服人员姓名，显示在客户姓名下方。' },
        { name: '完成时间', description: '随访任务的完成时间，显示在客服姓名旁边。' },
        { name: '任务类型', description: '随访任务的分类，如"普通检后复查任务"、"VIP检后随访任务"等，显示在右上角标签位置。' },
        { name: '任务状态', description: '任务的当前状态：待处理、进行中、已完成。已完成显示为绿色，进行中显示为蓝色，待处理显示为橙色。' },
        { name: '电话', description: '客户联系电话，已自动去除 0086/+86 前缀，仅展示11位手机号；若无电话显示为"--"。' },
        { name: '通话', description: '本次随访的实际通话时长，单位为秒；未通话时显示为"0秒"。' },
        { name: '配合度', description: '客服对客户在随访过程中配合程度的评分，范围0-5分。不同分数用不同颜色的徽章展示：5分绿色、4分蓝色、3分橙色、2分红色、1分深红、0分灰色。' },
        { name: '联系结果', description: '本次随访的联系状态，如"已完成但未提交记录"、"正常结束"、"其他/特殊情况"等。' },
        { name: '订单金额', description: '与本次随访相关的订单金额，格式化显示为人民币金额（保留两位小数）；如果没有订单金额则不显示此字段。' },
        { name: '任务描述', description: '随访任务的详细描述信息，已去除富文本HTML标签保留纯文本；当内容超过200个字符时，仅显示前60个字符并提供"展开"按钮查看完整内容，点击"折叠"可以收起。' },
        { name: '随访内容', description: '客服记录的本次随访具体内容和客户反馈，已去除富文本HTML标签保留纯文本；当内容超过200个字符时，仅显示前80个字符并提供"展开"按钮查看完整内容；未提交随访记录时显示"未提交随访记录"或"无随访记录"。' },
        { name: '上传图片', description: '随访过程中客服上传的相关图片数量，显示为"X张"；如果没有上传图片则不显示此字段。' },
        { name: '录音', description: '随访通话录音，支持在线播放；录音播放器右侧提供菜单按钮，可下载录音文件或复制录音地址（已做iOS/Android兼容处理）；如果没有录音则不显示此字段。' },
        { name: '转录对话', description: '录音的AI自动转录文本，点击"查看转录对话"按钮可展开，以对话形式展示客服与客户的交流内容（区分客服和客户的发言）；如果没有转录文本或没有录音则不显示此功能。' },
      ],
    },
    'reexam-statistics': {
      title: '复查统计指标说明',
      items: [
        { name: '复查次数', description: '有效随访后客户产生新订单的次数。' },
        { name: '复查率', description: '复查次数 / 有效随访次数 × 100%。' },
        { name: '平均间隔', description: '从随访到复查订单的平均天数。' },
        { name: '收入', description: '按“随访后第一单”汇总的订单金额。' },
      ],
    },
    'reexam-detail': {
      title: '复查明细字段说明',
      items: [
        { name: '随访前订单', description: '客户在随访前最近一次订单信息。' },
        { name: '客服随访', description: '随访任务与随访时间信息。' },
        { name: '随访后订单', description: '随访后产生的第一笔订单，视为有效复查。' },
      ],
    },
  };
  if (map[key]) {
    return map[key];
  }
  return {
    title: '指标说明',
    items: [{ name: '说明', description: '暂无可用说明。' }],
  };
}

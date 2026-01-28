/**
 * 随访明细表 - 移动端 JavaScript
 */

let currentPage = 1;
let totalPages = 1;

// 页面加载时初始化
$(function () {
  loadStaffList();
  loadTaskTypes();
  // 初始化自定义时间范围选择器
  if (typeof initCustomDateRange === 'function') {
    initCustomDateRange('timeRange', {
      startDateId: 'customStartDate',
      endDateId: 'customEndDate'
    });
  }
  loadData();
  // 进入数据区域后固定分页（避免必须滚动到底部）
  if (typeof initializeFixedPagination === 'function') {
    initializeFixedPagination({ paginationId: 'pagination', triggerId: 'detailList' });
  }
});

// 加载客服列表
function loadStaffList() {
  $.get('/statistics/followup-detail/staff-list')
    .done(function (response) {
      if (response.code === 200 && response.data) {
        const $select = $('#staffSelect');
        $select.empty();
        response.data.forEach(function (staff) {
          $select.append(`<option value="${staff.id}">${staff.name}</option>`);
        });
        // 默认全选
        $select.find('option').prop('selected', true);
        initMobileSelect('staffSelect', '选择客服人员');
      }
    })
    .fail(function () {
      $('#staffSelect').html('<option value="">加载失败</option>');
    });
}

// 加载任务类型列表
function loadTaskTypes() {
  $.get('/statistics/followup-detail/task-types')
    .done(function (response) {
      if (response.code === 200 && response.data) {
        const $select = $('#taskTypeSelect');
        $select.empty();
        response.data.forEach(function (type) {
          $select.append(`<option value="${type.id}">${type.name}</option>`);
        });
        // 默认全选
        $select.find('option').prop('selected', true);
        initMobileSelect('taskTypeSelect', '选择任务类型');
      }
    })
    .fail(function () {
      $('#taskTypeSelect').html('<option value="">加载失败</option>');
    });
}

// 重置筛选条件
function resetFilters() {
  $('#timeRange').val('thisMonth');
  $('#staffSelect option').prop('selected', true);
  $('#taskTypeSelect option').prop('selected', true);
  $('#hasRecording').val('');
  $('#sortMode').val('');
  initMobileSelect('staffSelect', '选择客服人员');
  initMobileSelect('taskTypeSelect', '选择任务类型');
  loadData();
}

function loadData() {
  loadPage(1);
}

function loadPage(page) {
  const timeRange = $('#timeRange').val();
  const staffIds = $('#staffSelect').val() || [];
  const taskTypeIds = $('#taskTypeSelect').val() || [];

  $('#loadingOverlay').css('display', 'flex');

  const params = {
    timeRange: timeRange,
    page: page,
    pageSize: 10
  };

  // 如果是自定义时间范围，添加开始和结束日期
  if (timeRange === 'custom' && typeof getCustomDateRange === 'function') {
    const customRange = getCustomDateRange();
    if (customRange.startDate) {
      params.startDate = customRange.startDate;
    }
    if (customRange.endDate) {
      params.endDate = customRange.endDate;
    }
  }

  // 添加客服筛选（如果不是全选）
  if (staffIds.length > 0 && staffIds.length < $('#staffSelect option').length) {
    params.staffIds = staffIds.join(',');
  }

  // 添加任务类型筛选（如果不是全选）
  if (taskTypeIds.length > 0 && taskTypeIds.length < $('#taskTypeSelect option').length) {
    params.taskTypeIds = taskTypeIds.join(',');
  }

  // 添加录音筛选
  const hasRecording = $('#hasRecording').val();
  if (hasRecording) {
    params.hasRecording = hasRecording;
  }

  // 排序：录音时长降序
  const sortMode = $('#sortMode').val();
  if (sortMode === 'callDurationDesc') {
    params.sortBy = 'callDuration';
    params.sortOrder = 'desc';
  }

  $.get('/statistics/followup-detail/data', params)
    .done(function (response) {
      if (response.code === 200 && response.data) {
        currentPage = response.data.page;
        totalPages = response.data.totalPages;
        renderDetails(response.data.data);
        updatePagination();
      } else {
        showError('数据加载失败');
      }
    })
    .fail(function () {
      showError('网络请求失败');
    })
    .always(function () {
      $('#loadingOverlay').hide();
    });
}

function renderDetails(data) {
  if (!data || data.length === 0) {
    $('#detailList').html('<div class="empty-state">暂无数据</div>');
    $('#pagination').hide();
    return;
  }

  let html = '';
  data.forEach(item => {
    const coopLevel = item.customerCooperation || 0;
    const hasRecording = item.recordingUrl && item.recordingUrl !== '--';
    const phone = formatPhoneNumber(item.customerPhone || '--');
    const gender = formatGenderDisplay(item.customerGender);
    const rawTaskDescription = String(item.taskDescription || '').trim();
    const plainTaskDescription = stripRichText(rawTaskDescription);
    const hasTaskDescription = !!plainTaskDescription;
    const taskDescriptionPreview = hasTaskDescription ? truncateText(plainTaskDescription, 60) : '--';
    const rawFollowupContent = String(item.followupContent || '').trim();
    const plainFollowupContent = stripRichText(rawFollowupContent);
    const hasFollowupContent = !!plainFollowupContent;
    const followupContentPreview = hasFollowupContent ? truncateText(plainFollowupContent, 80) : '--';

    // 任务状态
    const statusText = item.taskStatus === 'completed' ? '已完成' :
      item.taskStatus === 'processing' ? '进行中' :
        item.taskStatus === 'pending' ? '待处理' : '未知';
    const statusClass = item.taskStatus === 'completed' ? 'status-completed' :
      item.taskStatus === 'processing' ? 'status-processing' : 'status-pending';

    html += `
      <div class="detail-card">
        <div class="detail-top">
          <div class="customer-name">${escapeHtml(item.customerName || '未知')}</div>
        </div>

        <div class="detail-grid">
          <div class="detail-kv">
            <div class="kv-label">性别</div>
            <div class="kv-value">${escapeHtml(gender)}</div>
          </div>
          <div class="detail-kv">
            <div class="kv-label">客服</div>
            <div class="kv-value">${escapeHtml(item.staffName || '--')}</div>
          </div>
          <div class="detail-kv">
            <div class="kv-label">随访完成时间</div>
            <div class="kv-value">${escapeHtml(formatDateTime(item.completeTime))}</div>
          </div>
          <div class="detail-kv">
            <div class="kv-label">任务开始时间</div>
            <div class="kv-value">${escapeHtml(formatDateTime(item.taskStartTime))}</div>
          </div>
          <div class="detail-kv">
            <div class="kv-label">任务结束时间</div>
            <div class="kv-value">${escapeHtml(formatDateTime(item.taskEndTime))}</div>
          </div>
          <div class="detail-kv">
            <div class="kv-label">任务类型</div>
            <div class="kv-value">${escapeHtml(item.taskType || '未分类')}</div>
          </div>
          <div class="detail-kv">
            <div class="kv-label">任务状态</div>
            <div class="kv-value"><span class="task-status ${statusClass}">${escapeHtml(statusText)}</span></div>
          </div>
          <div class="detail-kv">
            <div class="kv-label">电话</div>
            <div class="kv-value">${escapeHtml(phone)}</div>
          </div>
          <div class="detail-kv">
            <div class="kv-label">通话</div>
            <div class="kv-value">${escapeHtml(String(item.callDuration || 0))}秒</div>
          </div>
          <div class="detail-kv">
            <div class="kv-label">配合度</div>
            <div class="kv-value"><span class="cooperation-badge coop-${coopLevel}">${escapeHtml(String(coopLevel))}</span></div>
          </div>
          <div class="detail-kv">
            <div class="kv-label">联系结果</div>
            <div class="kv-value">${escapeHtml(item.contactResult || '--')}</div>
          </div>
          ${item.orderAmount ? `
            <div class="detail-kv">
              <div class="kv-label">订单金额</div>
              <div class="kv-value">¥${parseFloat(item.orderAmount).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            </div>
          ` : ''}
        </div>

        <div class="detail-section">
          <div class="section-title">任务描述</div>
          <div class="section-content">
            ${hasTaskDescription ? (plainTaskDescription.length > 200 ? `
              <span class="section-content-text collapsed" id="task-desc-preview-${item.id || item.recordId}">${escapeHtml(taskDescriptionPreview)}</span>
              <span class="section-content-full" id="task-desc-full-${item.id || item.recordId}">${escapeHtml(plainTaskDescription)}</span>
              <button type="button" class="task-more-btn" id="task-desc-toggle-${item.id || item.recordId}" onclick="toggleContentExpand('task-desc', '${item.id || item.recordId}'); return false;">展开</button>
            ` : escapeHtml(plainTaskDescription)) : '--'}
          </div>
        </div>

        <div class="detail-section">
          <div class="section-title">随访内容</div>
          <div class="section-content">
            ${hasFollowupContent ? (plainFollowupContent.length > 200 ? `
              <span class="section-content-text collapsed" id="followup-content-preview-${item.id || item.recordId}">${escapeHtml(followupContentPreview)}</span>
              <span class="section-content-full" id="followup-content-full-${item.id || item.recordId}">${escapeHtml(plainFollowupContent)}</span>
              <button type="button" class="task-more-btn" id="followup-content-toggle-${item.id || item.recordId}" onclick="toggleContentExpand('followup-content', '${item.id || item.recordId}'); return false;">展开</button>
            ` : escapeHtml(plainFollowupContent)) : '--'}
          </div>
        </div>
        ${item.uploadedImagesCount > 0 ? `
          <div class="detail-section">
            <div class="section-title">上传图片</div>
            <div class="section-content">${escapeHtml(String(item.uploadedImagesCount))}张</div>
          </div>
        ` : ''}
        ${hasRecording ? `
          <div class="transcription-section" style="margin-top: 12px;">
            <div style="font-size: 13px; font-weight: 600; color: #4a5568; margin-bottom: 8px;">
              <i class="fas fa-microphone me-1"></i>录音
            </div>
            <div class="audio-row">
              <audio controls preload="metadata" class="audio-player" data-record-id="${item.id || item.recordId}" onplay="handleAudioPlay(this)">
                <source src="${item.recordingUrl}" type="audio/mpeg">
                您的浏览器不支持音频播放
              </audio>
              <button type="button" class="audio-menu-btn" data-recording-url="${escapeHtml(item.recordingUrl)}" onclick="openAudioActionSheet(this); return false;" title="更多操作">
                <i class="fas fa-ellipsis-v"></i>
              </button>
            </div>
            ${item.transcription ? `
              <button class="transcription-toggle" onclick="toggleTranscript('transcript-${item.id || item.recordId}'); return false;">
                <i class="fas fa-comments me-1"></i>查看转录对话
              </button>
              <div id="transcript-${item.id || item.recordId}" class="transcription-content" style="display: none;">
                ${renderTranscription(item.transcription)}
              </div>
            ` : ''}
          </div>
        ` : ''}
      </div>
    `;
  });
  $('#detailList').html(html);
  $('#pagination').show();
}

function jumpToPage() {
  const value = $('#pageJumpInput').val();
  const page = parseInt(String(value || ''), 10);
  if (!page || page < 1 || page > totalPages) {
    alert(`请输入 1-${totalPages} 的页码`);
    return;
  }
  loadPage(page);
}

function truncateText(text, maxLength) {
  const value = String(text || '');
  if (value.length <= maxLength) {
    return value;
  }
  return value.slice(0, maxLength) + '...';
}

function stripRichText(html) {
  const raw = String(html || '');
  if (!raw) {
    return '';
  }
  const removed = raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');
  const normalized = removed
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/div>/gi, '\n');
  const div = document.createElement('div');
  div.innerHTML = normalized;
  return String(div.textContent || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function formatPhoneNumber(phone) {
  const raw = String(phone || '').trim();
  if (!raw || raw === '--') {
    return '--';
  }
  const digits = raw.replace(/[^\d+]/g, '').replace(/^\+/, '');
  let normalized = digits;
  if (normalized.startsWith('0086')) {
    normalized = normalized.slice(4);
  }
  if (normalized.startsWith('86') && normalized.length > 11) {
    normalized = normalized.slice(2);
  }
  const onlyDigits = normalized.replace(/\D/g, '');
  if (onlyDigits.length >= 11) {
    return onlyDigits.slice(-11);
  }
  return onlyDigits || raw;
}

/**
 * 格式化性别显示
 */
function formatGenderDisplay(value) {
  const raw = String(value || '').trim();
  if (!raw || raw === '--') {
    return '--';
  }
  const normalized = raw.toUpperCase();
  if (normalized === 'M' || raw === '男') {
    return '男';
  }
  if (normalized === 'F' || raw === '女') {
    return '女';
  }
  return raw;
}

function showTextModal(title, content) {
  const modalId = 'mobileTextModal';
  const existing = document.getElementById(modalId);
  if (existing) {
    existing.remove();
  }

  const safeTitle = escapeHtml(title || '详情');

  // 核心优化：逐行清理空白
  // 1. 按换行符分割
  // 2. 对每一行进行 trim() 去除首尾空白（解决缩进问题）
  // 3. 过滤掉纯空行（可选，避免太多空行）
  // 4. 重组为 HTML
  const cleanContent = (content || '')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0) // 过滤空行，使文本更紧凑
    .map(line => escapeHtml(line))
    .join('<br>'); // 使用 br 换行，不使用 p 标签以保持紧凑

  const modalHtml = `
    <div class="modal fade" id="${modalId}" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content" style="border: none; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <div class="modal-header" style="background: white; border-bottom: 1px solid #edf2f7; padding: 16px 20px;">
            <h5 class="modal-title" style="color: #2d3748; font-weight: 700; font-size: 17px;">
              ${safeTitle}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          
          <!-- Body -->
          <div class="modal-body" style="padding: 24px 20px; background-color: #fff;">
            <div style="color: #4a5568; font-size: 15px; line-height: 1.7; word-break: break-word; text-align: left;">
              ${cleanContent}
            </div>
          </div>
          
          <!-- Footer -->
          <div class="modal-footer" style="padding: 12px 20px; border-top: 1px solid #edf2f7; background-color: #f8fafc; border-bottom-left-radius: 16px; border-bottom-right-radius: 16px;">
            <button type="button" class="btn" data-bs-dismiss="modal" style="width: 100%; background: #ebf4ff; color: #5a67d8; border: none; padding: 10px; border-radius: 10px; font-weight: 600; font-size: 15px;">
              关闭详情
            </button>
          </div>

        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);

  try {
    // Try to find bootstrap object
    const bs = window.bootstrap || (typeof bootstrap !== 'undefined' ? bootstrap : null);

    if (bs && bs.Modal) {
      const modal = new bs.Modal(document.getElementById(modalId));
      modal.show();
    } else {
      console.warn('Bootstrap Modal not found, falling back to alert');
      alert(content || ''); // Fallback show raw content
    }
  } catch (e) {
    console.error('Failed to show modal:', e);
    alert(content || '');
  }
}

/**
 * 渲染转录文本为对话形式（使用微信气泡样式）
 */
function renderTranscription(transcription) {
  if (!transcription) {
    return '<div style="text-align: center; padding: 20px; color: #a0aec0;">暂无转录内容</div>';
  }

  // 解析转录文本
  const messages = parseTranscription(transcription);

  if (messages.length === 0) {
    // 如果解析失败，显示原文
    return `<div style="white-space: pre-wrap; font-size: 13px; color: #4a5568; line-height: 1.6;">${escapeHtml(transcription)}</div>`;
  }

  // 生成对话气泡
  return messages.map(msg => createChatMessage(msg)).join('');
}

/**
 * HTML转义，避免注入
 */
function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * 解析转录文本为结构化消息列表
 * 输入示例：
 * [客服] (00:12.280 - 00:18.920)\n内容...\n\n[客户] (..)\n内容...
 */
function parseTranscription(transcription) {
  const content = String(transcription || '').replace(/\r\n/g, '\n').trim();
  if (!content) {
    return [];
  }
  const lines = content.split('\n');
  const messages = [];
  let current = null;
  lines.forEach((line) => {
    const headerMatch = line.match(/^\s*\[([^\]]+)\]\s*\(([^)]+)\)\s*$/);
    if (headerMatch) {
      if (current && current.textLines.length > 0) {
        messages.push({
          role: current.role,
          speaker: current.speaker,
          timestamp: current.timestamp,
          text: current.textLines.join('\n').trim(),
        });
      }
      const speaker = (headerMatch[1] || '').trim();
      const timestamp = (headerMatch[2] || '').trim();
      current = {
        role: getMessageRoleBySpeaker(speaker),
        speaker,
        timestamp,
        textLines: [],
      };
      return;
    }
    if (!current) {
      current = {
        role: 'agent',
        speaker: '客服',
        timestamp: '',
        textLines: [],
      };
    }
    current.textLines.push(line);
  });
  if (current && current.textLines.length > 0) {
    messages.push({
      role: current.role,
      speaker: current.speaker,
      timestamp: current.timestamp,
      text: current.textLines.join('\n').trim(),
    });
  }
  return messages.filter((m) => m.text);
}

function getMessageRoleBySpeaker(speaker) {
  const text = String(speaker || '');
  if (text.includes('客户') || text.includes('患者') || text.includes('家属')) {
    return 'customer';
  }
  return 'agent';
}

function createChatMessage(message) {
  const roleClass = message.role === 'customer' ? 'customer' : 'agent';
  const avatarText = roleClass === 'customer' ? '客' : '服';
  const bubbleHtml = escapeHtml(message.text).replace(/\n/g, '<br>');
  const timestampHtml = message.timestamp ? `<div class="chat-timestamp">${escapeHtml(message.timestamp)}</div>` : '';
  if (roleClass === 'customer') {
    return `
      <div class="chat-message customer">
        <div class="chat-avatar">${avatarText}</div>
        <div class="chat-content">
          <div class="chat-bubble">${bubbleHtml}</div>
          ${timestampHtml}
        </div>
      </div>
    `;
  }
  return `
    <div class="chat-message agent">
      <div class="chat-content">
        <div class="chat-bubble">${bubbleHtml}</div>
        ${timestampHtml}
      </div>
      <div class="chat-avatar">${avatarText}</div>
    </div>
  `;
}

/**
 * 切换转录内容显示/隐藏
 */
function toggleTranscript(id) {
  const $content = $('#' + id);
  $content.slideToggle(200);
}

/**
 * 处理录音播放，自动暂停其他录音
 */
function handleAudioPlay(currentAudio) {
  const allAudios = document.querySelectorAll('audio.audio-player');
  allAudios.forEach(audio => {
    if (audio !== currentAudio && !audio.paused) {
      audio.pause();
    }
  });
}

function updatePagination() {
  $('#pageInfo').text(`${currentPage}/${totalPages}`);
  $('#prevBtn').prop('disabled', currentPage <= 1);
  $('#nextBtn').prop('disabled', currentPage >= totalPages);
}

function formatDateTime(datetime) {
  if (!datetime) return '--';
  return datetime.replace('T', ' ').substring(0, 16);
}

function showError(msg) {
  $('#detailList').html(`<div class="empty-state"><i class="fas fa-exclamation-circle"></i><div>${msg}</div></div>`);
  $('#pagination').hide();
}

$(function () {
  $('#loadingOverlay').hide();
});

window.addEventListener('pageshow', function () {
  $('#loadingOverlay').hide();
});

let currentRecordingUrl = '';

function openAudioActionSheet(buttonEl) {
  const url = buttonEl && buttonEl.dataset ? (buttonEl.dataset.recordingUrl || '') : '';
  if (!url) {
    alert('录音地址为空');
    return;
  }
  currentRecordingUrl = url;
  ensureAudioActionSheet();
  document.getElementById('audioActionSheetOverlay').style.display = 'block';
  const sheet = document.getElementById('audioActionSheet');
  sheet.classList.add('show');
}

function closeAudioActionSheet() {
  const overlay = document.getElementById('audioActionSheetOverlay');
  const sheet = document.getElementById('audioActionSheet');
  if (sheet) {
    sheet.classList.remove('show');
  }
  if (overlay) {
    overlay.style.display = 'none';
  }
}

function ensureAudioActionSheet() {
  if (document.getElementById('audioActionSheet')) {
    return;
  }
  const overlay = document.createElement('div');
  overlay.id = 'audioActionSheetOverlay';
  overlay.className = 'audio-action-sheet-overlay';
  overlay.addEventListener('click', closeAudioActionSheet);
  const sheet = document.createElement('div');
  sheet.id = 'audioActionSheet';
  sheet.className = 'audio-action-sheet';
  sheet.innerHTML = `
    <button type="button" class="audio-action-item primary" onclick="downloadRecording(); return false;">
      <i class="fas fa-download"></i>下载录音
    </button>
    <button type="button" class="audio-action-item" onclick="copyRecordingUrl(); return false;">
      <i class="fas fa-link"></i>复制录音地址
    </button>
    <button type="button" class="audio-action-item" onclick="closeAudioActionSheet(); return false;">
      取消
    </button>
  `;
  document.body.appendChild(overlay);
  document.body.appendChild(sheet);
}

function copyRecordingUrl() {
  const url = currentRecordingUrl;
  if (!url) {
    alert('录音地址为空');
    return;
  }
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(url).then(() => {
      alert('已复制录音地址');
      closeAudioActionSheet();
    }).catch(() => {
      prompt('复制失败，请手动复制', url);
      closeAudioActionSheet();
    });
    return;
  }
  prompt('请手动复制录音地址', url);
  closeAudioActionSheet();
}

function downloadRecording() {
  const url = currentRecordingUrl;
  if (!url) {
    alert('录音地址为空');
    return;
  }
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) {
    window.open(url, '_blank');
    closeAudioActionSheet();
    return;
  }
  const link = document.createElement('a');
  link.href = url;
  link.download = 'recording.mp3';
  link.rel = 'noopener';
  document.body.appendChild(link);
  try {
    link.click();
  } catch (e) {
    window.open(url, '_blank');
  }
  document.body.removeChild(link);
  closeAudioActionSheet();
}

/**
 * 切换内容展开/折叠
 * @param {string} type - 内容类型：'task-desc' 或 'followup-content'
 * @param {string} id - 记录ID
 */
function toggleContentExpand(type, id) {
  const previewEl = document.getElementById(`${type}-preview-${id}`);
  const fullEl = document.getElementById(`${type}-full-${id}`);
  const toggleBtn = document.getElementById(`${type}-toggle-${id}`);
  
  if (!previewEl || !fullEl || !toggleBtn) {
    return;
  }
  
  const isExpanded = fullEl.classList.contains('expanded');
  
  if (isExpanded) {
    // 折叠
    previewEl.classList.remove('collapsed');
    fullEl.classList.remove('expanded');
    previewEl.style.display = 'inline';
    fullEl.style.display = 'none';
    toggleBtn.textContent = '展开';
  } else {
    // 展开
    previewEl.classList.add('collapsed');
    fullEl.classList.add('expanded');
    previewEl.style.display = 'none';
    fullEl.style.display = 'inline';
    toggleBtn.textContent = '折叠';
  }
}

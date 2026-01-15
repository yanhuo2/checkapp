// 审核报表统计页面JavaScript

// 全局变量
let currentPage = 1;
let pageSize = 20;
let currentStatistics = null;

// 页面加载完成后初始化
$(document).ready(function () {
  console.log('审核报表统计页面初始化');
  initializePage();
});

/**
 * 初始化页面
 */
function initializePage() {
  // 设置默认时间范围（近一个月）
  const today = new Date();
  const oneMonthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());

  $('#endDate').val(formatDate(today));
  $('#startDate').val(formatDate(oneMonthAgo));

  // 自动查询统计数据
  queryAuditStatistics();

  // 绑定筛选状态改变事件
  $('#isApprovedFilter').on('change', function () {
    currentPage = 1;
    loadAuditRecords();
  });
}

/**
 * 格式化日期为YYYY-MM-DD格式
 */
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 查询审核统计数据
 */
async function queryAuditStatistics() {
  const startDate = $('#startDate').val();
  const endDate = $('#endDate').val();
  const auditorName = $('#auditorFilter').val().trim();

  // 验证时间范围
  if (!startDate || !endDate) {
    showMessage('请选择时间范围', 'warning');
    return;
  }

  if (new Date(startDate) > new Date(endDate)) {
    showMessage('开始时间不能大于结束时间', 'warning');
    return;
  }

  // 显示加载状态
  showLoading();

  try {
    // 构建查询参数
    const params = new URLSearchParams();
    params.append('startDate', startDate);
    params.append('endDate', endDate);
    if (auditorName) {
      params.append('auditorName', auditorName);
    }

    // 请求统计数据
    const response = await fetch(`/api/script-audit/statistics/detailed?${params.toString()}`);
    const result = await response.json();

    if (result.success && result.data) {
      currentStatistics = result.data;
      renderStatistics(result.data);
      loadAuditRecords();
    } else {
      showMessage(result.message || '查询失败', 'error');
    }
  } catch (error) {
    console.error('查询统计数据失败:', error);
    showMessage('查询失败，请稍后重试', 'error');
  } finally {
    hideLoading();
  }
}

/**
 * 渲染统计数据
 */
function renderStatistics(data) {
  // 更新统计卡片
  $('#totalScripts').text(data.totalScripts || 0);
  $('#totalAudits').text(data.totalAudits || 0);
  $('#auditRate').text((data.auditRate || 0).toFixed(2) + '%');
  $('#pendingAudits').text(data.pendingAudits || 0);

  // 渲染审核人统计表格
  renderAuditorStatsTable(data.auditorStats || []);
}

/**
 * 渲染审核人统计表格
 */
function renderAuditorStatsTable(auditorStats) {
  const tbody = $('#auditorStatsTable tbody');
  tbody.empty();

  if (!auditorStats || auditorStats.length === 0) {
    tbody.append(`
      <tr class="no-data">
        <td colspan="7" class="text-center py-5">
          <i class="fas fa-inbox fa-3x text-muted mb-3 d-block"></i>
          <span class="text-muted">暂无审核人统计数据</span>
        </td>
      </tr>
    `);
    return;
  }

  auditorStats.forEach((stats, index) => {
    const auditRateClass = stats.auditRate >= 80 ? 'success' : stats.auditRate >= 50 ? 'warning' : 'danger';
    const approvalRateClass = stats.approvalRate >= 90 ? 'success' : stats.approvalRate >= 70 ? 'warning' : 'danger';

    tbody.append(`
      <tr>
        <td>${index + 1}</td>
        <td><strong>${stats.auditorName}</strong></td>
        <td>${stats.auditCount}</td>
        <td><span class="badge badge-success">${stats.approvedCount}</span></td>
        <td><span class="badge badge-danger">${stats.rejectedCount}</span></td>
        <td>
          <div class="d-flex align-items-center">
            <div class="progress flex-grow-1 me-2" style="height: 8px;">
              <div class="progress-bar bg-${auditRateClass}" role="progressbar" 
                style="width: ${stats.auditRate}%"></div>
            </div>
            <span class="text-${auditRateClass} fw-600">${stats.auditRate.toFixed(2)}%</span>
          </div>
        </td>
        <td>
          <div class="d-flex align-items-center">
            <div class="progress flex-grow-1 me-2" style="height: 8px;">
              <div class="progress-bar bg-${approvalRateClass}" role="progressbar" 
                style="width: ${stats.approvalRate}%"></div>
            </div>
            <span class="text-${approvalRateClass} fw-600">${stats.approvalRate.toFixed(2)}%</span>
          </div>
        </td>
      </tr>
    `);
  });
}

/**
 * 加载审核记录列表
 */
async function loadAuditRecords() {
  const startDate = $('#startDate').val();
  const endDate = $('#endDate').val();
  const auditorName = $('#auditorFilter').val().trim();
  const isApproved = $('#isApprovedFilter').val();

  if (!startDate || !endDate) {
    return;
  }

  try {
    // 构建查询参数
    const params = new URLSearchParams();
    params.append('startDate', startDate);
    params.append('endDate', endDate);
    params.append('page', currentPage);
    params.append('pageSize', pageSize);

    if (auditorName) {
      params.append('auditorName', auditorName);
    }
    if (isApproved && isApproved !== 'all') {
      params.append('isApproved', isApproved);
    }

    // 请求记录列表
    const response = await fetch(`/api/script-audit/records/list?${params.toString()}`);
    const result = await response.json();

    if (result.success && result.data) {
      renderAuditRecordsList(result.data);
    } else {
      showMessage(result.message || '加载记录失败', 'error');
    }
  } catch (error) {
    console.error('加载审核记录失败:', error);
    showMessage('加载记录失败，请稍后重试', 'error');
  }
}

/**
 * 渲染审核记录列表
 */
function renderAuditRecordsList(data) {
  const tbody = $('#auditRecordsTable tbody');
  tbody.empty();

  if (!data.records || data.records.length === 0) {
    tbody.append(`
      <tr class="no-data">
        <td colspan="8" class="text-center py-5">
          <i class="fas fa-inbox fa-3x text-muted mb-3 d-block"></i>
          <span class="text-muted">暂无审核记录</span>
        </td>
      </tr>
    `);
    $('#recordInfo').text('显示第 0 到 0 条记录，共 0 条记录');
    $('#recordPagination').empty();
    return;
  }

  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, data.total);

  data.records.forEach((record, index) => {
    const approvalBadge = record.isApproved
      ? '<span class="badge badge-success"><i class="fas fa-check me-1"></i>通过</span>'
      : '<span class="badge badge-danger"><i class="fas fa-times me-1"></i>未通过</span>';

    const auditTime = new Date(record.auditTime).toLocaleString('zh-CN');
    const comments = record.auditComments || '-';
    const truncatedComments = comments.length > 30 ? comments.substring(0, 30) + '...' : comments;

    tbody.append(`
      <tr>
        <td>${startIndex + index}</td>
        <td>${record.customerName || '-'}</td>
        <td>${record.customerPhone || '-'}</td>
        <td>${record.auditorName}</td>
        <td>${approvalBadge}</td>
        <td>${auditTime}</td>
        <td title="${comments}">${truncatedComments}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary" onclick="viewAuditDetail(${record.id})">
            <i class="fas fa-eye me-1"></i>查看详情
          </button>
          ${record.customerId ? `
          <button class="btn btn-sm btn-outline-info" onclick="viewCustomerHealth(${record.customerId}, ${record.followupTaskId})">
            <i class="fas fa-user-md me-1"></i>客户档案
          </button>
          ` : ''}
        </td>
      </tr>
    `);
  });

  // 更新分页信息
  $('#recordInfo').text(`显示第 ${startIndex} 到 ${endIndex} 条记录，共 ${data.total} 条记录`);
  renderPagination(data.total, data.page, data.pageSize);
}

/**
 * 渲染分页组件
 */
function renderPagination(total, page, size) {
  const pagination = $('#recordPagination');
  pagination.empty();

  const totalPages = Math.ceil(total / size);

  if (totalPages <= 1) {
    return;
  }

  // 上一页
  pagination.append(`
    <li class="page-item ${page === 1 ? 'disabled' : ''}">
      <a class="page-link" href="javascript:void(0)" onclick="changePage(${page - 1})">
        <i class="fas fa-chevron-left"></i>
      </a>
    </li>
  `);

  // 页码
  const maxPages = 7;
  let startPage = Math.max(1, page - Math.floor(maxPages / 2));
  let endPage = Math.min(totalPages, startPage + maxPages - 1);

  if (endPage - startPage < maxPages - 1) {
    startPage = Math.max(1, endPage - maxPages + 1);
  }

  if (startPage > 1) {
    pagination.append(`
      <li class="page-item">
        <a class="page-link" href="javascript:void(0)" onclick="changePage(1)">1</a>
      </li>
    `);
    if (startPage > 2) {
      pagination.append(`<li class="page-item disabled"><span class="page-link">...</span></li>`);
    }
  }

  for (let i = startPage; i <= endPage; i++) {
    pagination.append(`
      <li class="page-item ${i === page ? 'active' : ''}">
        <a class="page-link" href="javascript:void(0)" onclick="changePage(${i})">${i}</a>
      </li>
    `);
  }

  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      pagination.append(`<li class="page-item disabled"><span class="page-link">...</span></li>`);
    }
    pagination.append(`
      <li class="page-item">
        <a class="page-link" href="javascript:void(0)" onclick="changePage(${totalPages})">${totalPages}</a>
      </li>
    `);
  }

  // 下一页
  pagination.append(`
    <li class="page-item ${page === totalPages ? 'disabled' : ''}">
      <a class="page-link" href="javascript:void(0)" onclick="changePage(${page + 1})">
        <i class="fas fa-chevron-right"></i>
      </a>
    </li>
  `);
}

/**
 * 切换页码
 */
function changePage(page) {
  currentPage = page;
  loadAuditRecords();
}

/**
 * 刷新记录列表
 */
function refreshRecordList() {
  currentPage = 1;
  loadAuditRecords();
}

/**
 * 查看审核详情
 */
async function viewAuditDetail(auditId) {
  try {
    const response = await fetch(`/api/script-audit/${auditId}`);
    const result = await response.json();

    if (result.success && result.data) {
      renderAuditDetail(result.data);
      const modal = new bootstrap.Modal(document.getElementById('auditDetailModal'));
      modal.show();
    } else {
      showMessage(result.message || '获取详情失败', 'error');
    }
  } catch (error) {
    console.error('获取审核详情失败:', error);
    showMessage('获取详情失败，请稍后重试', 'error');
  }
}

/**
 * 渲染审核详情
 */
async function renderAuditDetail(audit) {
  const approvalBadge = audit.isApproved
    ? '<span class="badge badge-success fs-6"><i class="fas fa-check me-2"></i>审核通过</span>'
    : '<span class="badge badge-danger fs-6"><i class="fas fa-times me-2"></i>审核未通过</span>';

  const auditTime = new Date(audit.auditTime).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  const content = `
    <div class="row g-3">
      <div class="col-md-6">
        <div class="mb-3">
          <label class="text-muted small">审核结果</label>
          <div>${approvalBadge}</div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="mb-3">
          <label class="text-muted small">审核时间</label>
          <div class="fw-600">${auditTime}</div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="mb-3">
          <label class="text-muted small">审核人</label>
          <div class="fw-600">${audit.auditorName}</div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="mb-3">
          <label class="text-muted small">话术ID</label>
          <div class="fw-600">#${audit.scriptId}</div>
        </div>
      </div>
      ${audit.followupTaskId ? `
      <div class="col-md-6">
        <div class="mb-3">
          <label class="text-muted small">随访任务ID</label>
          <div class="fw-600">#${audit.followupTaskId}</div>
        </div>
      </div>
      ` : ''}
      <div class="col-12">
        <div class="mb-3">
          <label class="text-muted small">审核意见</label>
          <div class="p-3 bg-light rounded">${audit.auditComments || '无'}</div>
        </div>
      </div>
      <div class="col-12">
        <hr class="my-3">
        <h6 class="fw-bold mb-3">
          <i class="fas fa-stream me-2 text-primary"></i>审核历史时间线
        </h6>
        <div id="auditReportTimeline">
          <div class="text-center py-3">
            <i class="fas fa-spinner fa-spin"></i> 加载时间线...
          </div>
        </div>
      </div>
    </div>
  `;

  $('#auditDetailContent').html(content);

  // 加载时间线
  await loadAuditReportTimeline(audit.scriptId);
}

/**
 * 加载审核报表的时间线
 */
async function loadAuditReportTimeline(scriptId) {
  try {
    const response = await fetch(`/api/script-audit/timeline/${scriptId}`);
    const result = await response.json();

    if (result.success && result.data && result.data.length > 0) {
      // 调试：输出原始数据
      console.log('📊 后端返回的原始时间线数据:', result.data);

      // 按scriptId分组（而不是按遍历顺序）
      const scriptGroups = new Map();

      // 先遍历一遍，建立scriptId到话术和审核记录的映射
      result.data.forEach((item, idx) => {
        console.log(`处理第${idx}条数据:`, {
          type: item.type,
          scriptId: item.data.scriptId,
          scriptId类型: typeof item.data.scriptId,
          time: item.time
        });

        if (item.type === 'generate') {
          // 统一转为字符串作为Map的key
          const itemScriptId = String(item.data.scriptId);
          console.log(`  -> 话术生成记录，scriptId=${itemScriptId} (类型: ${typeof item.data.scriptId})`);
          if (!scriptGroups.has(itemScriptId)) {
            scriptGroups.set(itemScriptId, {
              generate: item,
              audits: []
            });
            console.log(`  -> 创建新组`);
          } else {
            // 如果组已存在，更新generate
            scriptGroups.get(itemScriptId).generate = item;
            console.log(`  -> 更新已存在的组，当前审核数=${scriptGroups.get(itemScriptId).audits.length}`);
          }
        } else if (item.type === 'audit') {
          // 统一转为字符串作为Map的key
          const itemScriptId = String(item.data.scriptId);
          console.log(`  -> 审核记录，scriptId=${itemScriptId} (类型: ${typeof item.data.scriptId})`);
          if (!scriptGroups.has(itemScriptId)) {
            scriptGroups.set(itemScriptId, {
              generate: null,
              audits: []
            });
            console.log(`  -> 创建新组（无生成记录）`);
          }
          scriptGroups.get(itemScriptId).audits.push(item);
          console.log(`  -> 添加到组，当前审核数=${scriptGroups.get(itemScriptId).audits.length}`);
        }
      });

      console.log('📦 分组后的 Map:', scriptGroups);

      // 将Map转为数组，按话术生成时间排序（最老的在前）
      const groups = Array.from(scriptGroups.values())
        .filter(g => g.generate);

      // 调试日志
      console.log('📊 审核报表时间线分组结果:', groups);
      groups.forEach((group, index) => {
        console.log(`第${index + 1}次话术 [ID=${group.generate.data.scriptId}]:`, {
          生成时间: group.generate.time,
          审核记录数: group.audits.length,
          审核记录: group.audits.map(a => ({
            scriptId: a.data.scriptId,
            时间: a.time,
            结果: a.data.isApproved ? '通过' : '不通过',
            审核人: a.data.auditor
          }))
        });
      });

      // 构建时间线HTML（卡片式设计）
      let tableHtml = `
        <style>
          .timeline-container { position: relative; }
          .timeline-item { margin-bottom: 1.5rem; }
          .timeline-card { 
            background: #fff;
            border-radius: 12px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
            overflow: hidden;
            transition: all 0.3s ease;
          }
          .timeline-card:hover { 
            box-shadow: 0 4px 16px rgba(0,0,0,0.12);
            transform: translateY(-2px);
          }
          .timeline-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 1rem 1.25rem;
          }
          .timeline-body { padding: 1.25rem; }
          .audit-item {
            padding: 0.875rem;
            border-left: 3px solid #e9ecef;
            margin-bottom: 0.75rem;
            background: #f8f9fa;
            border-radius: 0 8px 8px 0;
            transition: all 0.2s ease;
          }
          .audit-item:hover {
            border-left-color: #667eea;
            background: #fff;
            box-shadow: 0 2px 6px rgba(102,126,234,0.1);
          }
          .audit-item.approved { border-left-color: #28a745; }
          .audit-item.rejected { border-left-color: #dc3545; }
          .badge-round {
            border-radius: 20px;
            padding: 0.4rem 0.8rem;
            font-weight: 600;
            font-size: 0.8rem;
          }
          .timeline-empty {
            text-align: center;
            padding: 2rem;
            color: #adb5bd;
            font-style: italic;
          }
        </style>
        <div class="timeline-container">
      `;

      groups.forEach((group, index) => {
        const generateTime = new Date(group.generate.time).toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        });

        // 倒序序号：最新的是第1次
        const displayIndex = groups.length - index;

        // 话术生成卡片
        tableHtml += `
          <div class="timeline-item">
            <div class="timeline-card">
              <div class="timeline-header">
                <div class="d-flex align-items-center justify-content-between">
                  <div class="d-flex align-items-center">
                    <span class="badge badge-round bg-white text-primary me-2" style="font-size: 0.85rem;">
                      <i class="fas fa-robot me-1"></i>第 ${displayIndex} 次生成
                    </span>
                    <span style="font-size: 0.9rem; opacity: 0.95;">
                      <i class="far fa-clock me-1"></i>${generateTime}
                    </span>
                  </div>
                  <span class="badge badge-round bg-white bg-opacity-25" style="font-size: 0.8rem;">
                    <i class="fas fa-user me-1"></i>${group.generate.data.operator}
                  </span>
                </div>
              </div>
              <div class="timeline-body">
        `;

        if (group.audits.length > 0) {
          tableHtml += `<div style="margin-top: -0.5rem;">`;

          // 所有审核记录
          group.audits.forEach((audit, auditIndex) => {
            const auditTime = new Date(audit.time).toLocaleString('zh-CN', {
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit'
            });
            const isApproved = audit.data.isApproved;
            const statusClass = isApproved ? 'approved' : 'rejected';
            const statusBadge = isApproved
              ? '<span class="badge badge-round bg-success"><i class="fas fa-check-circle me-1"></i>通过</span>'
              : '<span class="badge badge-round bg-danger"><i class="fas fa-times-circle me-1"></i>不通过</span>';

            tableHtml += `
              <div class="audit-item ${statusClass}">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  ${statusBadge}
                  <small class="text-muted">
                    <i class="far fa-clock me-1"></i>${auditTime}
                  </small>
                </div>
                <div class="d-flex align-items-center mb-1" style="color: #495057; font-size: 0.9rem;">
                  <i class="fas fa-user-check me-2" style="color: #6c757d;"></i>
                  <strong>审核人：</strong>
                  <span class="ms-1">${audit.data.auditor}</span>
                </div>
                ${audit.data.comments ? `
                  <div class="mt-2 p-2" style="background: white; border-radius: 6px; border-left: 3px solid ${isApproved ? '#28a745' : '#dc3545'}; font-size: 0.875rem;">
                    <div class="d-flex align-items-start">
                      <i class="fas fa-comment-dots me-2 mt-1" style="color: ${isApproved ? '#28a745' : '#dc3545'};"></i>
                      <div>
                        <strong class="d-block mb-1" style="color: #495057;">审核意见：</strong>
                        <div style="color: #6c757d;">${audit.data.comments}</div>
                      </div>
                    </div>
                  </div>
                ` : ''}
              </div>
            `;
          });

          tableHtml += `</div>`;

        } else {
          // 没有审核记录
          tableHtml += `
            <div class="timeline-empty">
              <i class="fas fa-inbox fa-2x mb-2" style="opacity: 0.5;"></i>
              <div>暂无审核记录</div>
            </div>
          `;
        }

        tableHtml += `
              </div>
            </div>
          </div>
        `;
      });

      tableHtml += `</div>`;

      $('#auditReportTimeline').html(tableHtml);
    } else {
      $('#auditReportTimeline').html('<div class="text-center text-muted py-3">暂无审核历史</div>');
    }
  } catch (error) {
    console.error('加载审核历史时间线失败:', error);
    $('#auditReportTimeline').html('<div class="text-center text-danger py-3"><i class="fas fa-exclamation-circle me-1"></i>加载失败</div>');
  }
}

/**
 * 跳转到客户健康档案页面（参考随访任务界面的跳转方式）
 */
function viewCustomerHealth(customerId, taskId) {
  if (!customerId) {
    showMessage('客户ID无效', 'warning');
    return;
  }

  // 在新标签页打开客户健康管理页面，携带随访任务ID
  let url = `/customer-health?customerId=${customerId}&from=audit-report`;
  if (taskId) {
    url += `&taskId=${taskId}`;
  }
  window.open(url, '_blank');
}

/**
 * 重置筛选条件
 */
function resetFilters() {
  const today = new Date();
  const oneMonthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());

  $('#endDate').val(formatDate(today));
  $('#startDate').val(formatDate(oneMonthAgo));
  $('#auditorFilter').val('');
  $('#isApprovedFilter').val('all');

  currentPage = 1;
  queryAuditStatistics();
}

/**
 * 导出Excel
 */
function exportToExcel() {
  if (!currentStatistics) {
    showMessage('请先查询数据', 'warning');
    return;
  }

  showMessage('导出功能开发中...', 'info');
  // TODO: 实现Excel导出功能
}

/**
 * 显示消息提示
 */
function showMessage(message, type = 'info') {
  const iconMap = {
    success: 'check-circle',
    error: 'exclamation-circle',
    warning: 'exclamation-triangle',
    info: 'info-circle'
  };

  const colorMap = {
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6'
  };

  // 使用简单的alert，可以替换为更好的提示组件
  const alertHtml = `
    <div class="alert alert-${type} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3" 
         style="z-index: 9999; min-width: 300px;" role="alert">
      <i class="fas fa-${iconMap[type]} me-2"></i>${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;

  $('body').append(alertHtml);

  setTimeout(() => {
    $('.alert').alert('close');
  }, 3000);
}

/**
 * 显示加载状态
 */
function showLoading() {
  if ($('#loadingOverlay').length === 0) {
    $('body').append(`
      <div id="loadingOverlay" style="
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
      ">
        <div class="bg-white p-4 rounded-3 shadow-lg text-center">
          <div class="loading-spinner mb-3"></div>
          <div class="text-muted">加载中...</div>
        </div>
      </div>
    `);
  }
}

/**
 * 隐藏加载状态
 */
function hideLoading() {
  $('#loadingOverlay').remove();
}

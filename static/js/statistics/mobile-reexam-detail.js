/**
 * 复查明细 - 移动端 JavaScript
 */

let currentPage = 1;
let totalPages = 1;
const pageSize = 10;

// 从URL获取参数
const urlParams = new URLSearchParams(window.location.search);
const staffId = urlParams.get('staffId');
const staffName = urlParams.get('staffName');
const timeRange = urlParams.get('timeRange') || 'thisMonth';
const customStartDate = urlParams.get('customStartDate');
const customEndDate = urlParams.get('customEndDate');

// 初始化页面
$(document).ready(function() {
  if (!staffId) {
    alert('缺少必要参数');
    goBack();
    return;
  }

  // 设置标题
  $('#headerTitle').text(staffName ? `${staffName} - 复查明细` : '复查明细');

  // 加载数据
  loadData();
  // 进入数据区域后固定分页（避免必须滚动到底部）
  if (typeof initializeFixedPagination === 'function') {
    initializeFixedPagination({ paginationId: 'pagination', triggerId: 'tableWrapper' });
  }
});

function loadData() {
  $('#loadingOverlay').css('display', 'flex');

  const params = {
    staffId: staffId,
    timeRange: timeRange,
    page: currentPage,
    pageSize: pageSize
  };

  if (timeRange === 'custom' && customStartDate && customEndDate) {
    params.customStartDate = customStartDate;
    params.customEndDate = customEndDate;
  }

  $.get('/statistics/reexam-detail/data', params)
    .done(function(response) {
      if (response.code === 200) {
        const data = response.data;
        
        // 检查数据结构
        console.log('复查明细数据:', data);
        
        // 更新汇总信息 - 兼容不同的数据结构
        if (data.summary) {
          renderSummary(data.summary);
        } else if (data.totalFollowups !== undefined) {
          // 如果直接返回的汇总数据
          renderSummary(data);
        }

        // 渲染列表 - 兼容不同的数据结构
        if (data.details && data.details.data) {
          renderDetails(data.details.data);
          totalPages = data.details.totalPages || 1;
          updatePagination();
        } else if (data.data && Array.isArray(data.data)) {
          renderDetails(data.data);
          totalPages = data.totalPages || 1;
          updatePagination();
        } else if (Array.isArray(data)) {
          renderDetails(data);
          updatePagination();
        } else {
          showError('数据格式不正确');
        }
      } else {
        showError(response.message || '数据加载失败');
      }
    })
    .fail(function(xhr) {
      console.error('请求失败:', xhr);
      showError('网络请求失败: ' + (xhr.statusText || '未知错误'));
    })
    .always(function() {
      $('#loadingOverlay').hide();
    });
}

function renderSummary(summary) {
  $('#totalFollowups').text(summary.totalFollowups || 0);
  $('#reexamCount').text(summary.reexamCount || 0);
  $('#reexamRate').text((summary.reexamRate || 0).toFixed(2) + '%');
  $('#avgDays').text((summary.avgDaysToReexam || 0).toFixed(1) + '天');
  $('#staffCard').show();
}

function renderDetails(data) {
  if (!data || data.length === 0) {
    $('#detailTable').hide();
    $('#detailContainer').html(`
      <div class="empty-state">
        <i class="fas fa-inbox"></i>
        <div>暂无复查记录</div>
      </div>
    `).show();
    $('#pagination').hide();
    return;
  }

  $('#detailContainer').hide();
  $('#detailTable').show();
  
  const startIndex = (currentPage - 1) * pageSize;
  let html = '';
  let totalRevenue = 0; // 合计收入
  
  data.forEach((item, index) => {
    // 累计复查订单金额
    if (item.hasReexam && item.reexamOrderAmount) {
      totalRevenue += parseFloat(item.reexamOrderAmount);
    }
    const hasReexam = item.hasReexam;
    // 每个客户分组交替背景色
    const rowBg = index % 2 === 0 ? '#f7fafc' : '#ffffff';
    
    // 第1行：随访前订单
    const lastOrderAmount = item.lastOrderAmount ? parseFloat(item.lastOrderAmount).toLocaleString('zh-CN', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : '--';
    const lastOrderItems = item.lastOrderItems || '--';
    
    html += `
      <tr style="background: ${rowBg}; border-top: 2px solid #cbd5e0;">
        <td rowspan="3" style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0; font-weight: 600; color: #667eea; vertical-align: middle;">${startIndex + index + 1}</td>
        <td rowspan="3" style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0; font-weight: 600; vertical-align: middle;">${item.customerName || '未知'}</td>
        <td style="padding: 12px 8px; text-align: left; border: 1px solid #e2e8f0; font-size: 12px; color: #718096;">
          <i class="fas fa-shopping-cart me-1"></i>随访前订单
        </td>
        <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0; font-size: 12px;">${formatDateTime(item.lastOrderDatetime || item.lastOrderDate)}</td>
        <td style="padding: 12px 8px; text-align: right; border: 1px solid #e2e8f0; font-size: 12px; font-weight: 600;">${lastOrderAmount}</td>
        <td style="padding: 12px 8px; text-align: left; border: 1px solid #e2e8f0; font-size: 11px; max-width: 200px; overflow: hidden; text-overflow: ellipsis;" title="${lastOrderItems}">${lastOrderItems}</td>
      </tr>
    `;
    
    // 第2行：客服随访
    const daysSinceLastOrder = item.daysSinceLastOrder || (item.daysToReexam && item.daysSinceFollowup ? item.daysToReexam - item.daysSinceFollowup : 0);
    const followupContent = item.followupContent || '--';
    const coopScore = item.customerCooperation || item.cooperation || 0;
    
    html += `
      <tr style="background: ${rowBg};">
        <td style="padding: 12px 8px; text-align: left; border: 1px solid #e2e8f0; font-size: 12px; color: #667eea;">
          <i class="fas fa-phone me-1"></i>客服随访
          <span style="font-size: 10px; color: #a0aec0;">(距上次+${daysSinceLastOrder}天)</span>
        </td>
        <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0; font-size: 12px;">${formatDateTime(item.followupDatetime || item.followupDate)}</td>
        <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0;">
          <span style="display: inline-block; padding: 2px 6px; border-radius: 10px; font-size: 10px; font-weight: 600; background: #e2e8f0; color: #718096;">配合度${coopScore}分</span>
        </td>
        <td style="padding: 12px 8px; text-align: left; border: 1px solid #e2e8f0; font-size: 11px; max-width: 200px; overflow: hidden; text-overflow: ellipsis;" title="${followupContent}">${followupContent}</td>
      </tr>
    `;
    
    // 第3行：随访后订单（如果有复查）
    if (hasReexam) {
      const daysSinceFollowup = item.daysSinceFollowup || 0;
      const reexamAmount = item.reexamOrderAmount ? parseFloat(item.reexamOrderAmount).toLocaleString('zh-CN', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : '--';
      const reexamItems = item.reexamOrderItems || item.reexamItems || '--';
      
      html += `
        <tr style="background: ${rowBg};">
          <td style="padding: 12px 8px; text-align: left; border: 1px solid #e2e8f0; font-size: 12px; color: #48bb78; font-weight: 600;">
            <i class="fas fa-check-circle me-1"></i>随访后订单
            <span style="font-size: 10px; color: #a0aec0;">(+${daysSinceFollowup}天)</span>
          </td>
          <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0; font-size: 12px;">${formatDateTime(item.reexamOrderDatetime || item.reexamDate)}</td>
          <td style="padding: 12px 8px; text-align: right; border: 1px solid #e2e8f0; font-size: 12px; font-weight: 600; color: #48bb78;">${reexamAmount}</td>
          <td style="padding: 12px 8px; text-align: left; border: 1px solid #e2e8f0; font-size: 11px; max-width: 200px; overflow: hidden; text-overflow: ellipsis;" title="${reexamItems}">${reexamItems}</td>
        </tr>
      `;
    } else {
      html += `
        <tr style="background: ${rowBg};">
          <td colspan="4" style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0; color: #a0aec0; font-size: 12px; font-style: italic;">
            <i class="fas fa-times-circle me-1"></i>暂无复查订单
          </td>
        </tr>
      `;
    }
  });

  // 添加合计行
  if (data.length > 0) {
    const revenueFormatted = totalRevenue.toLocaleString('zh-CN', {minimumFractionDigits: 2, maximumFractionDigits: 2});
    html += `
      <tr style="background: #f0f4f8; border-top: 3px solid #667eea;">
        <td colspan="4" style="padding: 12px 8px; text-align: right; border: 1px solid #e2e8f0; font-weight: 700; font-size: 14px; color: #667eea;">
          复查收入合计
        </td>
        <td style="padding: 12px 8px; text-align: right; border: 1px solid #e2e8f0; font-weight: 700; font-size: 15px; color: #48bb78;">
          ${revenueFormatted}
        </td>
        <td style="padding: 12px 8px; text-align: left; border: 1px solid #e2e8f0;"></td>
      </tr>
    `;
  }

  $('#detailTableBody').html(html);
  $('#pagination').show();
}

function updatePagination() {
  $('#pageInfo').text(`${currentPage}/${totalPages}`);
  $('#prevBtn').prop('disabled', currentPage <= 1);
  $('#nextBtn').prop('disabled', currentPage >= totalPages);
}

function jumpToPage() {
  const value = $('#pageJumpInput').val();
  const page = parseInt(String(value || ''), 10);
  if (!page || page < 1 || page > totalPages) {
    alert(`请输入 1-${totalPages} 的页码`);
    return;
  }
  currentPage = page;
  loadData();
}

function prevPage() {
  if (currentPage > 1) {
    currentPage--;
    loadData();
  }
}

function nextPage() {
  if (currentPage < totalPages) {
    currentPage++;
    loadData();
  }
}

function formatDateTime(datetime) {
  if (!datetime) return '--';
  const date = new Date(datetime);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function goBack() {
  if (window.history.length > 1) {
    window.history.back();
  } else {
    window.location.href = '/statistics/mobile/reexam-statistics';
  }
}

function showError(message) {
  $('#detailContainer').html(`
    <div class="empty-state">
      <i class="fas fa-exclamation-circle"></i>
      <div>${message}</div>
    </div>
  `);
}

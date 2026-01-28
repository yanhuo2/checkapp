/**
 * 复查情况统计表 - 移动端 JavaScript
 */

let reexamChart = null;

$(document).ready(function() {
  // 初始化自定义日期范围功能
  initCustomDateRange('timeRange');
  
  loadStaffList();
  loadTaskTypes();
  // 页面加载后默认查询本月数据
  setTimeout(() => loadData(), 500);
});

function loadStaffList() {
  $.get('/statistics/followup-detail/staff-list')
    .done(function(response) {
      if (response.code === 200 && response.data) {
        const $select = $('#staffSelect');
        $select.empty();
        response.data.forEach(staff => {
          $select.append(`<option value="${staff.id}">${staff.name}</option>`);
        });
        $select.find('option').prop('selected', true);
        initMobileSelect('staffSelect', '选择客服人员');
      } else {
        $('#staffSelect').html('<option value="">加载失败</option>');
      }
    })
    .fail(function() {
      $('#staffSelect').html('<option value="">加载失败</option>');
    });
}

function loadTaskTypes() {
  $.get('/statistics/followup-detail/task-types')
    .done(function(response) {
      if (response.code === 200 && response.data) {
        const $select = $('#taskTypeSelect');
        $select.empty();
        response.data.forEach(type => {
          $select.append(`<option value="${type.id}">${type.name}</option>`);
        });
        $select.find('option').prop('selected', true);
        initMobileSelect('taskTypeSelect', '选择任务类型');
      } else {
        $('#taskTypeSelect').html('<option value="">加载失败</option>');
      }
    })
    .fail(function() {
      $('#taskTypeSelect').html('<option value="">加载失败</option>');
    });
}

function resetFilters() {
  $('#timeRange').val('thisMonth');
  $('#staffSelect option').prop('selected', true);
  $('#taskTypeSelect option').prop('selected', true);
  $('#trendDimension').val('none');
  initMobileSelect('staffSelect', '选择客服人员');
  initMobileSelect('taskTypeSelect', '选择任务类型');
  loadData();
}

function loadData() {
  const timeRange = $('#timeRange').val();
  const staffIds = $('#staffSelect').val() || [];
  const taskTypeIds = $('#taskTypeSelect').val() || [];
  const trendDimension = $('#trendDimension').val();
  $('#loadingOverlay').css('display', 'flex');

  const params = { timeRange };
  if (timeRange === 'custom') {
    const customRange = getCustomDateRange();
    if (customRange) {
      params.startDate = customRange.startDate;
      params.endDate = customRange.endDate;
    }
  }
  if (staffIds.length > 0 && staffIds.length < $('#staffSelect option').length) {
    params.staffIds = staffIds.join(',');
  }
  if (taskTypeIds.length > 0 && taskTypeIds.length < $('#taskTypeSelect option').length) {
    params.taskTypeIds = taskTypeIds.join(',');
  }
  if (trendDimension && trendDimension !== 'none') {
    params.trendDimension = trendDimension;
  }

  Promise.all([
    $.get('/statistics/reexam-statistics/data', params),
    $.get('/statistics/reexam-statistics/summary', params)
  ]).then(([dataResp, summaryResp]) => {
    if (dataResp.code === 200) {
      renderReexamList(dataResp.data);
    }
    if (summaryResp.code === 200) {
      renderSummary(summaryResp.data);
    }
  }).catch(() => {
    showError('数据加载失败');
  }).finally(() => {
    $('#loadingOverlay').hide();
  });
}

function renderSummary(data) {
  $('#totalFollowups').text(data.totalFollowups);
  $('#reexamCount').text(data.totalReexams);
  $('#reexamRate').text((Number(data.reexamRate || 0) || 0).toFixed(2) + '%');
  $('#avgDays').text(data.avgDaysToReexam || 0);
  $('#summaryCard').show();
}

function renderReexamList(data) {
  if (!data || data.length === 0) {
    $('#reexamList').html('<div class="empty-state">暂无数据</div>');
    return;
  }

  // 渲染图表
  const ctx = document.getElementById('reexamChart');
  if (ctx) {
    if (reexamChart) reexamChart.destroy();
    
    reexamChart = new Chart(ctx.getContext('2d'), {
      type: 'bar',
      data: {
        labels: data.map(item => item.staffName || '未知'),
        datasets: [{
          label: '复查率(%)',
          data: data.map(item => parseFloat(item.reexamRate || '0')),
          backgroundColor: 'rgba(102, 126, 234, 0.8)'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 2,
        scales: {
          y: { beginAtZero: true, max: 100 }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  let html = '';
  data.forEach(item => {
    const rate = parseFloat(item.reexamRate || '0');
    const rateClass = rate >= 30 ? 'rate-high' : (rate >= 15 ? 'rate-medium' : 'rate-low');
    const evalText = rate >= 30 ? '优秀' : (rate >= 15 ? '良好' : '一般');
    const evalClass = rate >= 30 ? 'excellent' : (rate >= 15 ? 'good' : 'average');
    
    // 构建详情页面URL
    const timeRange = $('#timeRange').val();
    const detailUrl = `/statistics/mobile/reexam-detail?staffId=${item.staffId}&staffName=${encodeURIComponent(item.staffName)}&timeRange=${timeRange}`;
    
    const totalRevenue = formatMoney(item.totalRevenue);
    html += `
      <div class="reexam-item" onclick="window.location.href='${detailUrl}'" style="cursor: pointer;">
        <div class="reexam-content">
          <div class="reexam-header">
            <div class="task-name">${item.staffName || '未知客服'}</div>
            <div class="reexam-badges">
              <span class="rate-badge ${rateClass}">${item.reexamRate}%</span>
              <span class="eval-badge ${evalClass}">${evalText}</span>
            </div>
          </div>
          <div class="reexam-stats">
            <div>随访：${item.totalFollowups || 0}</div>
            <div>复查：${item.reexamCount || 0}</div>
            <div>平均${Math.round(item.avgDaysToReexam || 0)}天</div>
            <div>收入：${totalRevenue}</div>
          </div>
        </div>
        <div class="reexam-arrow">
          <i class="fas fa-chevron-right"></i>
        </div>
      </div>
    `;
  });
  $('#reexamList').html(html);
}

function formatMoney(amount) {
  const value = typeof amount === 'number' ? amount : parseFloat(String(amount || '0'));
  const safeValue = Number.isFinite(value) ? value : 0;
  return '¥' + safeValue.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function showError(msg) {
  $('#reexamList').html(`<div class="empty-state"><i class="fas fa-exclamation-circle"></i><div>${msg}</div></div>`);
}

$(function() {
  $('#loadingOverlay').hide();
});

window.addEventListener('pageshow', function() {
  $('#loadingOverlay').hide();
});

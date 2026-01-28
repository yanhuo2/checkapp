/**
 * 电话接通率分析报表 - 移动端 JavaScript
 */

let statusChart = null;

$(document).ready(function() {
  // 初始化自定义日期范围功能
  initCustomDateRange('timeRange');
  
  loadStaffList();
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

function resetFilters() {
  $('#timeRange').val('thisMonth');
  $('#staffSelect option').prop('selected', true);
  initMobileSelect('staffSelect', '选择客服人员');
  loadData();
}

function loadData() {
  const timeRange = $('#timeRange').val();
  const staffIds = $('#staffSelect').val() || [];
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

  // 并行请求汇总数据和按日数据
  Promise.all([
    $.get('/statistics/call-connection/summary', params),
    $.get('/statistics/call-connection/data', { ...params, granularity: 'day' })
  ])
    .then(([summaryResp, dailyResp]) => {
      if (summaryResp.code === 200 && summaryResp.data) {
        renderData(summaryResp.data);
      }
      if (dailyResp.code === 200 && dailyResp.data) {
        renderDailyStatus(dailyResp.data);
      }
    })
    .catch(() => {
      showError('网络请求失败');
    })
    .finally(() => {
      $('#loadingOverlay').hide();
    });
}

function renderData(data) {
  $('#totalCalls').text(data.totalCalls || 0);
  $('#connectedCalls').text(data.connectedCalls || 0);
  $('#connectionRate').text(data.connectionRate || '0%');
  $('#noAnswerCalls').text(data.noAnswerCalls || 0);
  $('#busyCalls').text(data.busyCalls || 0);
  $('#failedCalls').text(data.failedCalls || 0);
  $('#summaryCard').show();

  // 渲染饼图
  const ctx = document.getElementById('statusChart');
  if (ctx) {
    if (statusChart) statusChart.destroy();
    
    statusChart = new Chart(ctx.getContext('2d'), {
      type: 'pie',
      data: {
        labels: ['接通', '无应答', '占线', '失败'],
        datasets: [{
          data: [
            data.connectedCalls || 0,
            data.noAnswerCalls || 0,
            data.busyCalls || 0,
            data.failedCalls || 0
          ],
          backgroundColor: [
            'rgba(72, 187, 120, 0.8)',
            'rgba(251, 191, 36, 0.8)',
            'rgba(251, 146, 60, 0.8)',
            'rgba(239, 68, 68, 0.8)'
          ]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 1.5,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } }
        }
      }
    });
  }

  const rate = parseFloat(data.connectionRate || '0');
  const rateClass = rate >= 70 ? 'rate-high' : (rate >= 50 ? 'rate-medium' : 'rate-low');

  let html = `
    <div class="data-row">
      <div class="data-label">接通数</div>
      <div class="data-value">${data.connectedCalls} <span class="rate-badge ${rateClass}">${data.connectionRate}</span></div>
    </div>
    <div class="data-row">
      <div class="data-label">无应答</div>
      <div class="data-value">${data.noAnswerCalls}</div>
    </div>
    <div class="data-row">
      <div class="data-label">占线</div>
      <div class="data-value">${data.busyCalls}</div>
    </div>
    <div class="data-row">
      <div class="data-label">失败</div>
      <div class="data-value">${data.failedCalls}</div>
    </div>
  `;
  $('#statusList').html(html);
}

function renderDailyStatus(data) {
  if (!data || data.length === 0) return;
  
  let html = '<div class="daily-status-section">';
  html += '<div class="section-subtitle">每日呼叫状态详情</div>';
  html += '<div class="daily-table-container">';
  html += '<table class="daily-table">';
  html += '<thead><tr>';
  html += '<th>日期</th>';
  html += '<th>总计</th>';
  html += '<th>接通</th>';
  html += '<th>接通率</th>';
  html += '<th>无应答</th>';
  html += '<th>占线</th>';
  html += '<th>失败</th>';
  html += '</tr></thead>';
  html += '<tbody>';
  
  data.forEach(item => {
    const rate = parseFloat(item.connectionRate || '0');
    const rateClass = rate >= 70 ? 'rate-high' : (rate >= 50 ? 'rate-medium' : 'rate-low');
    html += '<tr>';
    html += `<td class="date-cell">${item.timePeriod || '--'}</td>`;
    html += `<td>${item.totalCalls || 0}</td>`;
    html += `<td class="highlight-cell">${item.connectedCalls || 0}</td>`;
    html += `<td><span class="rate-badge ${rateClass}">${item.connectionRate || '0%'}</span></td>`;
    html += `<td>${item.noAnswerCalls || 0}</td>`;
    html += `<td>${item.busyCalls || 0}</td>`;
    html += `<td>${item.failedCalls || 0}</td>`;
    html += '</tr>';
  });
  
  html += '</tbody></table></div></div>';
  $('#statusList').append(html);
}

function showError(msg) {
  $('#statusList').html(`<div class="empty-state"><i class="fas fa-exclamation-circle"></i><div>${msg}</div></div>`);
}

$(function() {
  $('#loadingOverlay').hide();
});

window.addEventListener('pageshow', function() {
  $('#loadingOverlay').hide();
});

/**
 * 电话接通率分析报表 - 移动端 JavaScript
 */

let statusChart = null;

$(document).ready(function() {
  loadStaffList();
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
  if (staffIds.length > 0 && staffIds.length < $('#staffSelect option').length) {
    params.staffIds = staffIds.join(',');
  }

  $.get('/statistics/call-connection/summary', params)
    .done(function(response) {
      if (response.code === 200 && response.data) {
        renderData(response.data);
      } else {
        showError('数据加载失败');
      }
    })
    .fail(function() {
      showError('网络请求失败');
    })
    .always(function() {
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

function showError(msg) {
  $('#statusList').html(`<div class="empty-state"><i class="fas fa-exclamation-circle"></i><div>${msg}</div></div>`);
}

$(function() {
  $('#loadingOverlay').hide();
});

window.addEventListener('pageshow', function() {
  $('#loadingOverlay').hide();
});

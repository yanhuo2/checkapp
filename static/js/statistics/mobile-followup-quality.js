/**
 * 随访质量评估报表 - 移动端 JavaScript
 */

let cooperationChart = null;

$(document).ready(function() {
  loadStaffList();
  // 初始化自定义时间范围选择器
  if (typeof initCustomDateRange === 'function') {
    initCustomDateRange('timeRange');
  }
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
  
  if (staffIds.length > 0 && staffIds.length < $('#staffSelect option').length) {
    params.staffIds = staffIds.join(',');
  }

  Promise.all([
    $.get('/statistics/followup-quality/summary', params),
    $.get('/statistics/followup-quality/cooperation-distribution', params),
    $.get('/statistics/followup-quality/data', params)
  ]).then(([summaryResp, distResp, staffResp]) => {
    if (summaryResp.code === 200) {
      renderSummary(summaryResp.data);
    }
    if (distResp.code === 200) {
      renderCooperation(distResp.data);
    }
    if (staffResp.code === 200 && staffResp.data) {
      renderStaffDetail(staffResp.data);
    }
  }).catch(() => {
    showError('数据加载失败');
  }).finally(() => {
    $('#loadingOverlay').hide();
  });
}

function renderSummary(data) {
  $('#totalFollowups').text(data.totalValidFollowups || 0);
  $('#avgCooperation').text((data.avgCooperation || 0).toFixed(2));
  $('#avgCallDuration').text(data.avgCallDuration || 0);
  $('#highQualityRate').text(data.highCooperationRate || '0%');
  $('#lowQualityRate').text(data.lowCooperationRate || '0%');
  $('#recordingRate').text(data.recordingRate || '0%');
  $('#contentRate').text(data.contentCompleteRate || '0%');
  $('#secondFollowupRate').text(data.secondFollowupRate || '0%');
  $('#summaryCard').show();
}

function renderStaffDetail(data) {
  if (!data || data.length === 0) {
    $('#staffDetailCard').hide();
    return;
  }

  let html = '';
  data.forEach((item) => {
    const cooperationClass = item.avgCooperation >= 4.5 ? 'coop-5' : 
                              item.avgCooperation >= 4.0 ? 'coop-4' : 
                              item.avgCooperation >= 3.5 ? 'coop-3' : 'coop-2';
    
    html += `
      <div class="staff-detail-card">
        <div class="staff-detail-header">
          <div class="staff-name">${item.staffName}</div>
          <div class="cooperation-badge ${cooperationClass}">${(item.avgCooperation || 0).toFixed(2)}</div>
        </div>
        <div class="staff-detail-grid">
          <div class="detail-item">
            <div class="detail-label">有效随访</div>
            <div class="detail-value">${item.validFollowups}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">通话时长</div>
            <div class="detail-value">${item.avgCallDuration}秒</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">优质率(≥4分)</div>
            <div class="detail-value">${item.highCooperationRate || '0%'}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">低质率(≤2分)</div>
            <div class="detail-value">${item.lowCooperationRate || '0%'}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">录音完整</div>
            <div class="detail-value">${item.recordingRate || '0%'}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">内容完整</div>
            <div class="detail-value">${item.contentCompleteRate || '0%'}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">二次随访</div>
            <div class="detail-value">${item.secondFollowupRate || '0%'}</div>
          </div>
        </div>
      </div>
    `;
  });

  $('#staffDetailList').html(html);
  $('#staffDetailCard').show();
}

function renderCooperation(data) {
  if (!data || data.length === 0) {
    $('#cooperationList').html('<div class="empty-state">暂无数据</div>');
    return;
  }

  const labels = ['差', '较差', '一般', '良好', '优秀'];
  
  // 反转数据顺序，从优秀到差（5到1）
  const reversedData = [...data].reverse();
  
  // 渲染图表
  const ctx = document.getElementById('cooperationChart');
  if (ctx) {
    if (cooperationChart) cooperationChart.destroy();
    
    cooperationChart = new Chart(ctx.getContext('2d'), {
      type: 'bar',
      data: {
        labels: reversedData.map(item => labels[item.level - 1] || '未评'),
        datasets: [{
          label: '数量',
          data: reversedData.map(item => item.count),
          backgroundColor: [
            'rgba(16, 185, 129, 0.8)',    // 优秀 - 绿色
            'rgba(59, 130, 246, 0.8)',    // 良好 - 蓝色
            'rgba(245, 158, 11, 0.8)',    // 一般 - 黄色
            'rgba(239, 68, 68, 0.8)',     // 较差 - 橙红色
            'rgba(153, 27, 27, 0.8)'      // 差 - 深红色
          ]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 2,
        scales: {
          y: { beginAtZero: true }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  // 配合度明细也按从优秀到差排序
  let html = '';
  reversedData.forEach(item => {
    const level = item.level;
    html += `
      <div class="quality-item">
        <div class="quality-icon coop-${level}">
          <i class="fas fa-star"></i>
        </div>
        <div class="quality-info">
          <div class="quality-name">${labels[level - 1] || '未评'}（${level}分）</div>
          <div class="quality-stats">数量：${item.count} 占比：${item.percentage}</div>
        </div>
      </div>
    `;
  });
  $('#cooperationList').html(html);
}

function showError(msg) {
  $('#cooperationList').html(`<div class="empty-state"><i class="fas fa-exclamation-circle"></i><div>${msg}</div></div>`);
}

$(function() {
  $('#loadingOverlay').hide();
});

window.addEventListener('pageshow', function() {
  $('#loadingOverlay').hide();
});

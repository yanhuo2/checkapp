/**
 * 任务完成情况统计报表 - 移动端 JavaScript
 */

let completionChart = null;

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
  // 重新初始化多选组件以更新显示
  initMobileSelect('staffSelect', '选择客服人员');
  initMobileSelect('taskTypeSelect', '选择任务类型');
  loadData();
}

function loadData() {
  const timeRange = $('#timeRange').val();
  const staffIds = $('#staffSelect').val() || [];
  const taskTypeIds = $('#taskTypeSelect').val() || [];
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

  Promise.all([
    $.get('/statistics/task-completion/data', params),
    $.get('/statistics/task-completion/summary', params)
  ]).then(([dataResp, summaryResp]) => {
    if (dataResp.code === 200) {
      renderTaskList(dataResp.data);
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
  $('#totalTasks').text(data.totalTasks);
  $('#completedTasks').text(data.completedTasks);
  $('#processingTasks').text(data.processingTasks || 0);
  $('#pendingTasks').text(data.pendingTasks || 0);
  $('#overdueTasks').text(data.overdueTasks || 0);
  $('#avgCompletionTime').text(Math.round(data.avgCompletionTime || 0));
  const rate = data.totalTasks > 0 ? ((data.completedTasks / data.totalTasks) * 100).toFixed(1) : '0.0';
  $('#completionRate').text(rate + '%');
  $('#summaryCard').show();
}

function renderTaskList(data) {
  if (!data || data.length === 0) {
    $('#taskList').html('<div class="empty-state"><i class="fas fa-inbox"></i><div>暂无数据</div></div>');
    return;
  }

  // 渲染图表
  const ctx = document.getElementById('completionChart');
  if (ctx) {
    if (completionChart) completionChart.destroy();
    
    completionChart = new Chart(ctx.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: data.map(item => item.dictName),
        datasets: [{
          data: data.map(item => item.totalTasks),
          backgroundColor: [
            'rgba(102, 126, 234, 0.8)',
            'rgba(240, 147, 251, 0.8)',
            'rgba(79, 172, 254, 0.8)',
            'rgba(67, 233, 123, 0.8)',
            'rgba(250, 112, 154, 0.8)',
            'rgba(48, 207, 208, 0.8)'
          ]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 1.5,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 10 } } }
        }
      }
    });
  }

  let html = '';
  data.forEach(item => {
    const rate = parseFloat(item.completionRate || '0');
    html += `
      <div class="task-item">
        <div class="task-name">${item.dictName}</div>
        <div class="task-progress">
          <div class="task-progress-bar" style="width: ${rate}%"></div>
        </div>
        <div class="task-stats">
          <span>总数：${item.totalTasks}</span>
          <span>已完成：${item.completedTasks}</span>
          <span>完成率：${item.completionRate}</span>
        </div>
      </div>
    `;
  });
  $('#taskList').html(html);
}

function showError(msg) {
  $('#taskList').html(`<div class="empty-state"><i class="fas fa-exclamation-circle"></i><div>${msg}</div></div>`);
}

$(function() {
  $('#loadingOverlay').hide();
});

window.addEventListener('pageshow', function() {
  $('#loadingOverlay').hide();
});

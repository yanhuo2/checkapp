/**
 * 客服工作量汇总表 - 移动端 JavaScript
 */

let taskChart = null;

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
        // 初始化移动端多选组件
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

  $.get('/statistics/customer-service-workload/data', params)
    .done(function(response) {
      if (response.code === 200 && response.data) {
        renderData(response.data);
        renderChart(response.data);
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

function renderChart(data) {
  if (!data || data.length === 0) return;
  
  const ctx = document.getElementById('taskChart');
  if (!ctx) return;
  
  if (taskChart) taskChart.destroy();
  
  const top10 = data.slice(0, 10);
  taskChart = new Chart(ctx.getContext('2d'), {
    type: 'bar',
    data: {
      labels: top10.map(item => item.staffName),
      datasets: [{
        label: '分配任务',
        data: top10.map(item => item.assignedTasks),
        backgroundColor: 'rgba(102, 126, 234, 0.8)'
      }, {
        label: '完成任务',
        data: top10.map(item => item.completedTasks),
        backgroundColor: 'rgba(72, 187, 120, 0.8)'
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
        legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } }
      }
    }
  });
}

function renderData(data) {
  if (!data || data.length === 0) {
    $('#dataList').html('<div class="empty-state"><div class="empty-icon"><i class="fas fa-inbox"></i></div><div>暂无数据</div></div>');
    $('#statsCard').hide();
    return;
  }

  // 计算汇总数据
  const totalTasks = data.reduce((sum, item) => sum + item.assignedTasks, 0);
  const completedTasks = data.reduce((sum, item) => sum + item.completedTasks, 0);
  const totalCalls = data.reduce((sum, item) => sum + item.totalCalls, 0);
  const connectedCalls = data.reduce((sum, item) => sum + item.connectedCalls, 0);
  const totalDuration = data.reduce((sum, item) => sum + (item.totalDuration || 0), 0);
  const validFollowups = data.reduce((sum, item) => sum + (item.validFollowups || 0), 0);
  const totalCooperation = data.reduce((sum, item) => sum + parseFloat(item.avgCooperation || '0'), 0);
  const completionRate = totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(1) : '0.0';
  const connectionRate = totalCalls > 0 ? ((connectedCalls / totalCalls) * 100).toFixed(1) : '0.0';
  const avgDuration = totalCalls > 0 ? Math.round(totalDuration / totalCalls) : 0;
  const avgCooperation = data.length > 0 ? (totalCooperation / data.length).toFixed(1) : '0.0';

  $('#totalTasks').text(totalTasks);
  $('#completedTasks').text(completedTasks);
  $('#completionRate').text(completionRate + '%');
  $('#totalDuration').text(formatDuration(totalDuration));
  $('#avgDuration').text(formatDuration(avgDuration));
  $('#totalCalls').text(totalCalls);
  $('#connectedCalls').text(connectedCalls);
  $('#connectionRate').text(connectionRate + '%');
  $('#validFollowups').text(validFollowups);
  $('#avgCooperation').text(avgCooperation);
  $('#statsCard').show();

  // 计算工作天数（简化为当前月的天数）
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const workDays = Math.min(now.getDate(), daysInMonth);

  // 渲染表格（与PC端保持一致）
  let html = `
    <div style="position: relative; overflow-x: auto;">
      <table style="width: 100%; min-width: 1000px; border-collapse: collapse; font-size: 13px;">
        <thead style="position: sticky; top: 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; z-index: 11;">
          <tr>
            <th style="position: sticky; left: 0; padding: 12px 8px; text-align: center; border: 1px solid rgba(255,255,255,0.2); background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); z-index: 12; min-width: 50px;">排名</th>
            <th style="position: sticky; left: 50px; padding: 12px 8px; text-align: left; border: 1px solid rgba(255,255,255,0.2); background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); z-index: 12; min-width: 80px;">客服姓名</th>
            <th style="padding: 12px 8px; text-align: center; border: 1px solid rgba(255,255,255,0.2); min-width: 90px;">分配任务数</th>
            <th style="padding: 12px 8px; text-align: center; border: 1px solid rgba(255,255,255,0.2); min-width: 90px;">完成任务数</th>
            <th style="padding: 12px 8px; text-align: center; border: 1px solid rgba(255,255,255,0.2); min-width: 70px;">完成率</th>
            <th style="padding: 12px 8px; text-align: center; border: 1px solid rgba(255,255,255,0.2); min-width: 90px;">拨打电话数</th>
            <th style="padding: 12px 8px; text-align: center; border: 1px solid rgba(255,255,255,0.2); min-width: 90px;">接通电话数</th>
            <th style="padding: 12px 8px; text-align: center; border: 1px solid rgba(255,255,255,0.2); min-width: 70px;">接通率</th>
            <th style="padding: 12px 8px; text-align: center; border: 1px solid rgba(255,255,255,0.2); min-width: 90px;">总通话时长</th>
            <th style="padding: 12px 8px; text-align: center; border: 1px solid rgba(255,255,255,0.2); min-width: 100px;">平均通话时长</th>
            <th style="padding: 12px 8px; text-align: center; border: 1px solid rgba(255,255,255,0.2); min-width: 100px;">人均日任务量</th>
            <th style="padding: 12px 8px; text-align: center; border: 1px solid rgba(255,255,255,0.2); min-width: 100px;">人均日通话量</th>
          </tr>
        </thead>
        <tbody>
  `;
  
  data.forEach((item, index) => {
    const rowBg = index % 2 === 0 ? '#f7fafc' : '#ffffff';
    
    // 计算人均日任务量和人均日通话量
    const avgDailyTasks = workDays > 0 ? (item.assignedTasks / workDays).toFixed(1) : '0.0';
    const avgDailyCalls = workDays > 0 ? (item.totalCalls / workDays).toFixed(1) : '0.0';
    
    // 修复平均时长的NaN问题（使用接通次数而不是总拨打次数）
    const avgDurationSeconds = (item.connectedCalls > 0 && item.totalDuration > 0) 
      ? Math.round(item.totalDuration / item.connectedCalls) 
      : 0;
    
    html += `
      <tr style="background: ${rowBg};">
        <td style="position: sticky; left: 0; padding: 10px 8px; text-align: center; border: 1px solid #e2e8f0; font-weight: 600; color: #667eea; background: ${rowBg}; z-index: 2;">${index + 1}</td>
        <td style="position: sticky; left: 50px; padding: 10px 8px; text-align: left; border: 1px solid #e2e8f0; font-weight: 600; background: ${rowBg}; z-index: 2;">${item.staffName || '-'}</td>
        <td style="padding: 10px 8px; text-align: center; border: 1px solid #e2e8f0;">${item.assignedTasks || 0}</td>
        <td style="padding: 10px 8px; text-align: center; border: 1px solid #e2e8f0;">${item.completedTasks || 0}</td>
        <td style="padding: 10px 8px; text-align: center; border: 1px solid #e2e8f0; color: ${parseFloat(item.completionRate) >= 80 ? '#48bb78' : parseFloat(item.completionRate) >= 60 ? '#ed8936' : '#f56565'}; font-weight: 600;">${item.completionRate || '0%'}</td>
        <td style="padding: 10px 8px; text-align: center; border: 1px solid #e2e8f0;">${item.totalCalls || 0}</td>
        <td style="padding: 10px 8px; text-align: center; border: 1px solid #e2e8f0;">${item.connectedCalls || 0}</td>
        <td style="padding: 10px 8px; text-align: center; border: 1px solid #e2e8f0; color: ${parseFloat(item.connectionRate) >= 70 ? '#48bb78' : parseFloat(item.connectionRate) >= 50 ? '#ed8936' : '#f56565'}; font-weight: 600;">${item.connectionRate || '0%'}</td>
        <td style="padding: 10px 8px; text-align: center; border: 1px solid #e2e8f0;">${formatDuration(item.totalDuration)}</td>
        <td style="padding: 10px 8px; text-align: center; border: 1px solid #e2e8f0;">${formatDuration(avgDurationSeconds)}</td>
        <td style="padding: 10px 8px; text-align: center; border: 1px solid #e2e8f0; font-weight: 600; color: #667eea;">${avgDailyTasks}</td>
        <td style="padding: 10px 8px; text-align: center; border: 1px solid #e2e8f0; font-weight: 600; color: #667eea;">${avgDailyCalls}</td>
      </tr>
    `;
  });
  
  // 计算合计的人均日任务量和人均日通话量
  const totalAvgDailyTasks = workDays > 0 ? (totalTasks / workDays).toFixed(1) : '0.0';
  const totalAvgDailyCalls = workDays > 0 ? (totalCalls / workDays).toFixed(1) : '0.0';
  
  // 修复合计行的平均时长（使用接通次数）
  const totalAvgDuration = connectedCalls > 0 ? Math.round(totalDuration / connectedCalls) : 0;

  html += `
      </tbody>
      <tfoot style="position: sticky; bottom: 0; background: #f7fafc; font-weight: 600; border-top: 2px solid #667eea; z-index: 2;">
        <tr>
          <td style="position: sticky; left: 0; padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0; background: #f7fafc; z-index: 3;">-</td>
          <td style="position: sticky; left: 50px; padding: 12px 8px; text-align: left; border: 1px solid #e2e8f0; background: #f7fafc; z-index: 3;">合计</td>
          <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0;">${totalTasks}</td>
          <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0;">${completedTasks}</td>
          <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0;">${completionRate}%</td>
          <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0;">${totalCalls}</td>
          <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0;">${connectedCalls}</td>
          <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0;">${connectionRate}%</td>
          <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0;">${formatDuration(totalDuration)}</td>
          <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0;">${formatDuration(totalAvgDuration)}</td>
          <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0; color: #667eea;">${totalAvgDailyTasks}</td>
          <td style="padding: 12px 8px; text-align: center; border: 1px solid #e2e8f0; color: #667eea;">${totalAvgDailyCalls}</td>
        </tr>
      </tfoot>
    </table>
    </div>
  `;
  $('#dataList').html(html);
}

function formatDuration(seconds) {
  if (!seconds || seconds === 0) return '0秒';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins > 0) {
    return secs > 0 ? `${mins}分${secs}秒` : `${mins}分`;
  }
  return `${secs}秒`;
}

function showError(msg) {
  $('#dataList').html(`<div class="empty-state"><div class="empty-icon"><i class="fas fa-exclamation-circle"></i></div><div>${msg}</div></div>`);
}

// 页面加载时隐藏loading
$(function() {
  $('#loadingOverlay').hide();
});

window.addEventListener('pageshow', function() {
  $('#loadingOverlay').hide();
});

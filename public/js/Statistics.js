/**
 * 统计页面JavaScript文件
 * 负责处理统计页面的所有JavaScript交互
 */

$(document).ready(function() {
    // 初始化日期选择器
    $('#startDate, #endDate').datepicker({
        format: 'yyyy-mm-dd',
        language: 'zh-CN',
        autoclose: true,
        todayHighlight: true
    });
    
    // 加载管理类型
    loadManagementTypes();
    
    // 设置默认日期为当前月份的第一天到今天
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    $('#startDate').datepicker('setDate', firstDay);
    $('#endDate').datepicker('setDate', today);
    
    // 记录日期格式
    console.log('初始日期设置:');
    console.log('开始日期:', $('#startDate').val());
    console.log('结束日期:', $('#endDate').val());
    
    // 延迟加载统计数据，确保管理类型已加载完成
    setTimeout(function() {
        loadStatistics();
    }, 500);
    
    // 查询按钮点击事件
    $('#searchBtn').click(function() {
        loadStatistics();
    });
    
    // 全部时间按钮点击事件
    $('#allTimeBtn').click(function() {
        $('#startDate').val('');
        $('#endDate').val('');
        loadStatistics();
    });
    
    // 详情按钮点击事件
    $(document).on('click', '.detail-btn', function() {
        const type = $(this).data('type');
        showUserDetails(type);
    });

    // 模态框打开时重置滚动位置
    $('#userDetailModal').on('shown.bs.modal', function() {
        $(this).find('.table-responsive').scrollTop(0);
    });
});

// 加载管理类型
function loadManagementTypes() {
    console.log('开始加载管理类型...');
    $.ajax({
        url: '/api/advice-module',
        method: 'GET',
        success: function(response) {
            console.log('成功获取管理类型:', response);
            const select = $('#managementType');
            if (Array.isArray(response) && response.length > 0) {
                response.forEach(function(type) {
                    // 兼容处理字段名大小写问题（Name或name）
                    const typeName = type.Name || type.name;
                    const typeId = type.ID || type.id;
                    select.append(`<option value="${typeId}">${typeName}</option>`);
                });
            } else {
                console.warn('获取到的管理类型为空或格式不正确');
            }
        },
        error: function(xhr, status, error) {
            console.error('加载管理类型失败:', error);
            console.error('状态码:', xhr.status);
            console.error('响应文本:', xhr.responseText);
            alert('加载管理类型失败，请刷新页面重试');
        }
    });
}

// 加载统计数据
function loadStatistics() {
    const params = {
        managementType: $('#managementType').val(),
        startDate: $('#startDate').val(),
        endDate: $('#endDate').val()
    };
    
    console.log('开始加载统计数据，参数:', params);
    
    // 验证日期格式
    if (params.startDate && !/^\d{4}-\d{2}-\d{2}$/.test(params.startDate)) {
        console.error('开始日期格式错误:', params.startDate);
    }
    
    if (params.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(params.endDate)) {
        console.error('结束日期格式错误:', params.endDate);
    }
    
    $.ajax({
        url: '/statistics/data',
        method: 'GET',
        data: params,
        success: function(response) {
            console.log('成功获取统计数据:', response);
            
            // 详细记录响应数据，以便调试
            console.log('总参与管理数:', response.totalUsers);
            console.log('周期内活跃人数:', response.activeUsers);
            console.log('日活人数:', response.dailyActiveUsers);
            console.log('性别分布:', response.genderDistribution);
            
            // 确保响应数据有效
            if (!response) {
                console.error('获取到的统计数据为空');
                alert('获取统计数据失败，请刷新页面重试');
                return;
            }
            
            // 更新统计数字
            $('#totalUsers').text(response.totalUsers || 0);
            $('#activeUsers').text(response.activeUsers || 0);
            $('#dailyActiveUsers').text(response.dailyActiveUsers || 0);
            
            // 更新性别分布表格
            updateGenderTable(response.genderDistribution || []);
            
            // 更新性别分布图表
            updateGenderChart(response.genderDistribution || []);
        },
        error: function(xhr, status, error) {
            console.error('加载统计数据失败:', error);
            console.error('状态码:', xhr.status);
            console.error('响应文本:', xhr.responseText);
            alert('加载统计数据失败，请刷新页面重试');
        }
    });
}

// 更新性别分布表格
function updateGenderTable(genderData) {
    const table = $('#genderTable');
    table.empty();
    
    // 确保 genderData 是数组且有数据
    if (!Array.isArray(genderData) || genderData.length === 0) {
        console.warn('性别分布数据为空或格式不正确，显示空表格');
        genderData = [
            { gender: 'M', count: 0 },
            { gender: 'F', count: 0 }
        ];
    }
    
    const total = genderData.reduce((sum, item) => sum + item.count, 0);
    
    genderData.forEach(function(item) {
        const percentage = total > 0 ? ((item.count / total) * 100).toFixed(2) + '%' : '0%';
        table.append(`
            <tr>
                <td>${item.gender === 'M' ? '男' : '女'}</td>
                <td>${item.count}</td>
                <td>${percentage}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary gender-detail-btn" 
                            data-gender="${item.gender}">查看详情</button>
                </td>
            </tr>
        `);
    });
    
    // 绑定性别详情按钮点击事件
    $('.gender-detail-btn').click(function() {
        const gender = $(this).data('gender');
        showUserDetailsByGender(gender);
    });
}

// 更新性别分布图表
function updateGenderChart(genderData) {
    const ctx = document.getElementById('genderChart').getContext('2d');
    
    // 如果已经存在图表，先销毁
    if (window.genderChart && typeof window.genderChart.destroy === 'function') {
        window.genderChart.destroy();
    }
    
    // 确保 genderData 是数组且有数据
    if (!Array.isArray(genderData) || genderData.length === 0) {
        console.warn('性别分布数据为空或格式不正确，显示空图表');
        genderData = [
            { gender: 'M', count: 0 },
            { gender: 'F', count: 0 }
        ];
    }
    
    const labels = genderData.map(item => item.gender === 'M' ? '男' : '女');
    const data = genderData.map(item => item.count);
    const colors = ['#1a73e8', '#ea4335'];
    
    window.genderChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// 显示用户详情
function showUserDetails(type) {
    const params = {
        type: type,
        managementType: $('#managementType').val(),
        startDate: $('#startDate').val(),
        endDate: $('#endDate').val()
    };
    
    console.log(`开始加载${type}类型的用户详情，参数:`, params);
    
    $.ajax({
        url: '/statistics/users',
        method: 'GET',
        data: params,
        success: function(response) {
            console.log(`成功获取${type}类型的用户详情:`, response);
            updateUserDetailModal(response.users, type);
            $('#userDetailModal').modal('show');
        },
        error: function(xhr, status, error) {
            console.error(`加载${type}类型的用户详情失败:`, error);
            console.error('状态码:', xhr.status);
            console.error('响应文本:', xhr.responseText);
            alert('加载用户详情失败，请重试');
        }
    });
}

// 按性别显示用户详情
function showUserDetailsByGender(gender) {
    const params = {
        type: 'gender',
        gender: gender,
        managementType: $('#managementType').val(),
        startDate: $('#startDate').val(),
        endDate: $('#endDate').val()
    };
    
    console.log(`开始加载性别为${gender === 'M' ? '男' : '女'}的用户详情，参数:`, params);
    
    $.ajax({
        url: '/statistics/users',
        method: 'GET',
        data: params,
        success: function(response) {
            console.log(`成功获取性别为${gender === 'M' ? '男' : '女'}的用户详情:`, response);
            updateUserDetailModal(response.users, '性别-' + (gender === 'M' ? '男' : '女'));
            $('#userDetailModal').modal('show');
        },
        error: function(xhr, status, error) {
            console.error(`加载性别为${gender === 'M' ? '男' : '女'}的用户详情失败:`, error);
            console.error('状态码:', xhr.status);
            console.error('响应文本:', xhr.responseText);
            alert('加载用户详情失败，请重试');
        }
    });
}

// 更新用户详情模态框
function updateUserDetailModal(users, type) {
    console.log(`更新用户详情模态框: type=${type}, users=`, users);
    
    // 调试第一个用户的订单时间字段
    if (users && users.length > 0) {
        console.log('第一个用户订单时间:', users[0].order_time);
        if (users[0].order_time) {
            console.log('格式化后的订单时间:', new Date(users[0].order_time).toLocaleString('zh-CN'));
        }
        
        // 调试订单类型字段
        console.log('第一个用户订单类型:', users[0].order_type);
        if (!users[0].order_type) {
            console.warn('订单类型字段为空或不存在!');
        }
        
        // 调试团检组织字段
        console.log('第一个用户团检组织:', users[0].check_group_name);
        if (!users[0].check_group_name) {
            console.warn('团检组织字段为空或不存在!');
        }
    }
    
    const table = $('#userDetailTable');
    table.empty();
    
    // 更新模态框标题
    let title = '用户详情';
    if (type === 'total') {
        title = '总参与管理用户详情';
    } else if (type === 'active') {
        title = '活跃用户详情';
    } else if (type === 'daily') {
        title = '日活用户详情';
    } else if (type.startsWith('性别')) {
        title = type + '用户详情';
    }
    
    // 添加用户总数提示
    if (Array.isArray(users) && users.length > 0) {
        title += ` (共${users.length}条记录，可滚动查看)`;
    }
    
    $('#userDetailModalLabel').text(title);
    
    // 检查用户数据是否有效
    if (!Array.isArray(users) || users.length === 0) {
        console.warn('用户数据为空或格式不正确');
        table.append(`
            <tr>
                <td colspan="${type === 'active' ? 13 : 12}" class="text-center">暂无数据</td>
            </tr>
        `);
        return;
    }
    
    // 如果是活跃用户，添加打卡率列标题
    const tableHead = $('#userDetailTableHead');
    if (type === 'active') {
        // 检查是否已经存在打卡率列
        if (tableHead.find('th.checkin-rate-col').length === 0) {
            tableHead.find('tr').append('<th class="checkin-rate-col">打卡率</th>');
        }
    } else {
        // 移除打卡率列（如果存在）
        tableHead.find('th.checkin-rate-col').remove();
    }
    
    // 填充用户数据
    users.forEach(function(user, index) {
        const row = $('<tr></tr>');
        
        row.append(`<td>${index + 1}</td>`);
        row.append(`<td>${user.name || '-'}</td>`);
        row.append(`<td>${user.phone || '-'}</td>`);
        row.append(`<td>${user.gender === 'M' ? '男' : user.gender === 'F' ? '女' : '-'}</td>`);
        row.append(`<td>${user.age || '-'}</td>`);
        row.append(`<td>${user.order_time ? new Date(user.order_time).toLocaleString('zh-CN', {year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'}) : '-'}</td>`);
        row.append(`<td>${user.order_type || '-'}</td>`);
        row.append(`<td title="${user.check_group_name_full || user.check_group_name || ''}" class="check-group-cell ${user.check_group_name ? '' : 'text-muted'}">${user.check_group_name || '个检'}</td>`);
        row.append(`<td class="diagnosis-cell">${user.diagnosis_name || '-'}</td>`);
        row.append(`<td>${user.module_name || '-'}</td>`);
        row.append(`<td>${user.manager_name || '-'}</td>`);
        row.append(`<td>${user.doctor_name || '-'}</td>`);
        
        // 如果是活跃用户，添加打卡率列
        if (type === 'active') {
            let checkinRateText = '-';
            if (user.checkin_rate_percent) {
                checkinRateText = user.checkin_rate_percent;
            } else if (user.checkin_rate) {
                checkinRateText = (user.checkin_rate * 100).toFixed(2) + '%';
            } else if (user.checkin_days && user.total_days) {
                checkinRateText = `${((user.checkin_days / user.total_days) * 100).toFixed(2)}% (${user.checkin_days}/${user.total_days})`;
            }
            row.append(`<td>${checkinRateText}</td>`);
        }
        
        table.append(row);
    });
    
    // 如果是活跃用户，添加打卡率信息
    if (type === 'active' && users.length > 0) {
        // 无论是否存在checkin_rate字段，都添加打卡率说明
        table.append(`
            <tr class="table-info">
                <td colspan="12" class="text-center">
                    <strong>注：</strong> 活跃用户是指打卡率 ≥ 70% 的用户
                </td>
            </tr>
        `);
    }
} 
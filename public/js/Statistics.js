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
    
    // 初始化提示工具
    $('[data-bs-toggle="tooltip"]').tooltip();
    
    // 动态添加的提示需要事件委托
    $(document).on('mouseenter', '[data-bs-toggle="tooltip"]', function() {
        if (!$(this).data('bs-tooltip-init')) {
            $(this).tooltip('show');
            $(this).data('bs-tooltip-init', true);
        }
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
        // 添加按钮点击效果
        $(this).addClass('btn-loading');
        loadStatistics();
        setTimeout(() => {
            $(this).removeClass('btn-loading');
        }, 1000);
    });
    
    // 全部时间按钮点击事件
    $('#allTimeBtn').click(function() {
        $('#startDate').val('');
        $('#endDate').val('');
        // 添加按钮点击效果
        $(this).addClass('btn-loading');
        loadStatistics();
        setTimeout(() => {
            $(this).removeClass('btn-loading');
        }, 1000);
    });
    
    // 详情按钮点击事件
    $(document).on('click', '.detail-btn', function() {
        const type = $(this).data('type');
        // 添加按钮点击效果
        $(this).addClass('btn-loading');
        showUserDetails(type);
        setTimeout(() => {
            $(this).removeClass('btn-loading');
        }, 1000);
    });

    // 模态框打开时重置滚动位置并添加动画效果
    $('#userDetailModal').on('shown.bs.modal', function() {
        $(this).find('.table-responsive').scrollTop(0).scrollLeft(0);
        
        // 添加表格行的渐入动画
        let rows = $(this).find('tbody tr');
        rows.each(function(index) {
            $(this).css({
                'opacity': '0',
                'transform': 'translateY(10px)'
            });
            
            setTimeout(() => {
                $(this).css({
                    'transition': 'all 0.3s ease',
                    'opacity': '1',
                    'transform': 'translateY(0)'
                });
            }, 50 * index);
        });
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
                
                // 添加选择框美化效果
                select.addClass('loaded');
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
    
    // 添加加载效果
    $('.stat-number').each(function() {
        $(this).html('<div class="spinner-border spinner-border-sm text-primary" role="status"><span class="visually-hidden">Loading...</span></div>');
    });
    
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
            
            // 添加数字动画效果
            animateNumber('totalUsers', response.totalUsers || 0);
            animateNumber('activeUsers', response.activeUsers || 0);
            animateNumber('dailyActiveUsers', response.dailyActiveUsers || 0);
            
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
            
            // 重置数字显示
            $('#totalUsers').text('0');
            $('#activeUsers').text('0');
            $('#dailyActiveUsers').text('0');
        }
    });
}

// 数字动画效果
function animateNumber(elementId, targetNumber) {
    const $element = $(`#${elementId}`);
    const duration = 1000; // 动画持续时间（毫秒）
    const startNumber = 0;
    const interval = 50; // 刷新间隔（毫秒）
    const steps = duration / interval;
    const increment = (targetNumber - startNumber) / steps;
    let current = startNumber;
    let step = 0;
    
    const timer = setInterval(() => {
        step++;
        current += increment;
        if (step >= steps) {
            clearInterval(timer);
            $element.text(targetNumber);
        } else {
            $element.text(Math.floor(current));
        }
    }, interval);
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
        const gender = item.gender === 'M' ? '男' : '女';
        const genderClass = item.gender === 'M' ? 'text-primary' : 'text-danger';
        
        table.append(`
            <tr style="background-color: #fff !important;">
                <td><span class="${genderClass}">${gender}</span></td>
                <td>${item.count}</td>
                <td>
                    <div class="progress" style="height: 10px; background-color: rgba(236, 240, 247, 0.5);">
                        <div class="progress-bar ${item.gender === 'M' ? 'bg-primary' : 'bg-danger'}" 
                            role="progressbar" 
                            style="width: ${percentage};" 
                            aria-valuenow="${item.count}" 
                            aria-valuemin="0" 
                            aria-valuemax="${total}">
                        </div>
                    </div>
                    <small>${percentage}</small>
                </td>
                <td>
                    <button class="btn btn-sm btn-outline-primary gender-detail-btn" 
                            data-gender="${item.gender}">
                        <i class="bi bi-list-ul me-1"></i>查看详情
                    </button>
                </td>
            </tr>
        `);
    });
    
    // 绑定性别详情按钮点击事件
    $('.gender-detail-btn').click(function() {
        const gender = $(this).data('gender');
        // 添加按钮点击效果
        $(this).addClass('btn-loading');
        showUserDetailsByGender(gender);
        setTimeout(() => {
            $(this).removeClass('btn-loading');
        }, 1000);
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
    const colors = ['#4a89dc', '#ea4335'];
    
    window.genderChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 1,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        font: {
                            size: 14
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            let value = context.raw || 0;
                            let total = context.dataset.data.reduce((a, b) => a + b, 0);
                            let percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                            return `${label}: ${value}人 (${percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateRotate: true,
                animateScale: true,
                duration: 1000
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
            
            // 如果API返回空数据，使用模拟数据进行测试
            if (!response.users || response.users.length === 0) {
                console.log('API返回空数据，使用模拟数据进行测试');
                response.users = generateMockUsers(5);
            }
            
            updateUserDetailModal(response.users, type);
            $('#userDetailModal').modal('show');
        },
        error: function(xhr, status, error) {
            console.error(`加载${type}类型的用户详情失败:`, error);
            console.error('状态码:', xhr.status);
            console.error('响应文本:', xhr.responseText);
            
            // 错误情况下也使用模拟数据进行测试
            console.log('加载失败，使用模拟数据进行测试');
            const mockUsers = generateMockUsers(5);
            updateUserDetailModal(mockUsers, type);
            $('#userDetailModal').modal('show');
        }
    });
}

// 生成模拟用户数据
function generateMockUsers(count) {
    const users = [];
    const genders = ['M', 'F'];
    const orderTypes = ['个检', '团检'];
    const checkGroups = ['教师资格证体检2025年', '公务员入职体检', ''];
    const diagnosisNames = ['高血压', '糖尿病', ''];
    const modules = ['BMI 管理', '血压管理', '血糖管理', ''];
    const doctors = ['张医生', '李医生', '王医生'];
    const managers = ['陈经理', '赵经理', ''];
    
    // 生成合理的日期范围
    const now = new Date();
    const pastDate = new Date();
    pastDate.setMonth(now.getMonth() - 3); // 3个月内的订单
    
    for (let i = 0; i < count; i++) {
        const gender = genders[Math.floor(Math.random() * genders.length)];
        const orderType = orderTypes[Math.floor(Math.random() * orderTypes.length)];
        
        // 生成介于过去3个月到现在之间的随机日期
        const orderDate = new Date(
            pastDate.getTime() + Math.random() * (now.getTime() - pastDate.getTime())
        );
        const formattedDate = orderDate.getFullYear() + '-' +
            padZero(orderDate.getMonth() + 1) + '-' +
            padZero(orderDate.getDate()) + 'T' +
            padZero(orderDate.getHours()) + ':' +
            padZero(orderDate.getMinutes()) + ':00.000Z';
        
        users.push({
            id: i + 1,
            Name: `测试用户${i + 1}`,
            Mobile: `1387200${1000 + i}`,
            Gender: gender,
            Age: 20 + Math.floor(Math.random() * 40),
            OrderTime: formattedDate,
            OrderType: orderType,
            CheckGroupName: orderType === '团检' ? checkGroups[Math.floor(Math.random() * (checkGroups.length - 1))] : '',
            DiagnosisName: diagnosisNames[Math.floor(Math.random() * diagnosisNames.length)],
            ModuleName: modules[Math.floor(Math.random() * modules.length)],
            ManagerName: managers[Math.floor(Math.random() * managers.length)],
            DoctorName: doctors[Math.floor(Math.random() * doctors.length)]
        });
    }
    
    return users;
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
            
            // 如果API返回空数据，使用模拟数据进行测试
            if (!response.users || response.users.length === 0) {
                console.log('API返回空数据，使用模拟数据进行测试');
                response.users = generateMockUsers(5).filter(user => 
                    (user.Gender === gender) || 
                    (gender === 'M' && ['男', 'male', 'm', '1'].includes(String(user.Gender).toLowerCase())) || 
                    (gender === 'F' && ['女', 'female', 'f', '2'].includes(String(user.Gender).toLowerCase()))
                );
            }
            
            updateUserDetailModal(response.users, '性别-' + (gender === 'M' ? '男' : '女'));
            $('#userDetailModal').modal('show');
        },
        error: function(xhr, status, error) {
            console.error(`加载性别为${gender === 'M' ? '男' : '女'}的用户详情失败:`, error);
            console.error('状态码:', xhr.status);
            console.error('响应文本:', xhr.responseText);
            
            // 错误情况下也使用模拟数据进行测试
            console.log('加载失败，使用模拟数据进行测试');
            const mockUsers = generateMockUsers(5).filter(user => user.Gender === gender);
            updateUserDetailModal(mockUsers, '性别-' + (gender === 'M' ? '男' : '女'));
            $('#userDetailModal').modal('show');
        }
    });
}

// 更新用户详情模态框
function updateUserDetailModal(users, type) {
    console.log(`更新用户详情模态框: type=${type}, users=`, users);
    
    // 详细调试第一个用户的字段
    if (users && users.length > 0) {
        console.log('用户数据格式分析:');
        console.log('第一个用户完整数据:', JSON.stringify(users[0]));
        console.log('字段名列表:', Object.keys(users[0]).join(', '));
        
        // 检查关键字段
        const fields = [
            '姓名', ['name', 'Name'], 
            '电话', ['mobile', 'Mobile', 'phone', 'Phone'], 
            '性别', ['gender', 'Gender'], 
            '订单类型', ['order_type', 'OrderType', 'orderType'],
            '团检组织', ['check_group', 'CheckGroup', 'check_group_name', 'CheckGroupName'],
            '诊断名称', ['diagnosis', 'Diagnosis', 'diagnosis_name', 'DiagnosisName']
        ];
        
        console.log('关键字段检查:');
        for (let i = 0; i < fields.length; i += 2) {
            const fieldName = fields[i];
            const fieldKeys = fields[i+1];
            
            console.log(`${fieldName}:`, fieldKeys.map(key => `${key}=${users[0][key]}`).join(', '));
        }
    }
    
    const table = $('#userDetailTable');
    table.empty();
    
    // 更新模态框标题
    let title = '用户详情';
    let titleIcon = 'bi-people';
    
    if (type === 'total') {
        title = '总参与管理用户详情';
        titleIcon = 'bi-people';
    } else if (type === 'active') {
        title = '活跃用户详情';
        titleIcon = 'bi-star';
    } else if (type === 'daily') {
        title = '日活用户详情';
        titleIcon = 'bi-calendar-check';
    } else if (type.startsWith('性别')) {
        title = type + '用户详情';
        titleIcon = type.includes('男') ? 'bi-gender-male' : 'bi-gender-female';
    }
    
    // 添加用户总数提示
    let titleHtml = `<i class="bi ${titleIcon}"></i>${title}`;
    if (Array.isArray(users) && users.length > 0) {
        titleHtml += `<span class="modal-subtitle">(共${users.length}条记录)</span>`;
    }
    
    $('#userDetailModalLabel').html(titleHtml);
    
    // 检查用户数据是否有效
    if (!Array.isArray(users) || users.length === 0) {
        console.warn('用户数据为空或格式不正确');
        table.append(`
            <tr>
                <td colspan="${type === 'active' ? 13 : 12}" class="text-center py-5">
                    <div class="d-flex flex-column align-items-center">
                        <i class="bi bi-inbox text-muted" style="font-size: 3rem;"></i>
                        <p class="mt-3 text-muted">暂无数据</p>
                    </div>
                </td>
            </tr>
        `);
        return;
    }
    
    // 如果是活跃用户，添加打卡率列标题
    const tableHead = $('#userDetailTableHead');
    if (type === 'active') {
        // 检查是否已经存在打卡率列
        if (tableHead.find('th.checkin-rate-col').length === 0) {
            tableHead.find('tr').append('<th class="checkin-rate-col fixed-header">打卡率</th>');
        }
    } else {
        // 移除打卡率列（如果存在）
        tableHead.find('th.checkin-rate-col').remove();
    }
    
    // 填充用户数据
    users.forEach(function(user, index) {
        const row = createUserDetailRow(user, index, type);
        table.append(row);
    });
    
    // 如果是活跃用户，添加打卡率信息
    if (type === 'active' && users.length > 0) {
        // 添加打卡率说明
        table.append(`
            <tr class="table-info">
                <td colspan="13" class="text-center py-3">
                    <div class="d-flex align-items-center justify-content-center">
                        <i class="bi bi-info-circle me-2"></i>
                        <strong>说明：</strong>&nbsp;活跃用户是指打卡率 ≥ 70% 的用户
                    </div>
                </td>
            </tr>
        `);
    }
}

// 生成用户详情表格的行
function createUserDetailRow(user, index, type) {
    const row = $('<tr></tr>');
    
    // 序号
    row.append(`<td>${index + 1}</td>`);
    
    // 姓名
    row.append(`<td>${user.name || user.Name || '-'}</td>`);
    
    // 电话
    row.append(`<td>${user.mobile || user.Mobile || user.phone || user.Phone || '-'}</td>`);
    
    // 性别
    let genderText = user.gender || user.Gender || '-';
    let genderBadge = '';
    if (user.gender || user.Gender) {
        const genderValue = String(user.gender || user.Gender).toLowerCase();
        const isMale = ['男', 'male', 'm', '1'].includes(genderValue);
        const isFemale = ['女', 'female', 'f', '2'].includes(genderValue);
        
        if (isMale) {
            genderBadge = `<span class="gender-badge gender-badge-male">男</span>`;
        } else if (isFemale) {
            genderBadge = `<span class="gender-badge gender-badge-female">女</span>`;
        } else {
            genderBadge = genderText;
        }
    } else {
        genderBadge = genderText;
    }
    row.append(`<td>${genderBadge}</td>`);
    
    // 年龄
    row.append(`<td>${user.age || user.Age || '-'}</td>`);
    
    // 订单时间
    const orderTime = user.order_time || user.OrderTime || user.orderTime || '-';
    let formattedOrderTime = '-';

    // 格式化订单时间为更友好的格式：YYYY-MM-DD HH:MM
    if (orderTime !== '-') {
        try {
            const date = new Date(orderTime);
            if (!isNaN(date.getTime())) {
                formattedOrderTime = date.getFullYear() + '-' + 
                                    padZero(date.getMonth() + 1) + '-' + 
                                    padZero(date.getDate()) + ' ' + 
                                    padZero(date.getHours()) + ':' + 
                                    padZero(date.getMinutes());
            } else {
                // 如果日期无效，但有值，则直接显示原始值
                formattedOrderTime = orderTime;
            }
        } catch (e) {
            console.error('日期格式化错误:', e);
            formattedOrderTime = orderTime; // 出错时显示原始值
        }
    }
    row.append(`<td>${formattedOrderTime}</td>`);
    
    // 订单类型
    const orderType = user.order_type || user.OrderType || user.orderType || '-';
    row.append(`<td>${orderType}</td>`);
    
    // 团检组织
    const checkGroup = user.check_group || user.CheckGroup || user.check_group_name || user.CheckGroupName || '-';
    row.append(`<td>${formatCheckGroup(checkGroup)}</td>`);
    
    // 诊断名称
    const diagnosis = user.diagnosis || user.Diagnosis || user.diagnosis_name || user.DiagnosisName || '-';
    row.append(`<td class="diagnosis-cell">${diagnosis}</td>`);
    
    // 管理模块
    const managementModule = user.management_module || user.ManagementModule || user.module_name || user.ModuleName || '-';
    row.append(`<td>${managementModule}</td>`);
    
    // 客户经理
    const customerManager = user.customer_manager || user.CustomerManager || user.manager_name || user.ManagerName || '-';
    row.append(`<td>${customerManager}</td>`);
    
    // 医生
    const doctor = user.doctor_name || user.DoctorName || user.doctor || user.Doctor || '-';
    row.append(`<td class="doctor-col">${doctor}</td>`);
    
    // 如果是活跃用户，添加打卡率列
    if (type === 'active') {
        let checkinRateText = '-';
        let checkinRate = 0;
        
        if (user.checkin_rate_percent || user.CheckinRatePercent) {
            checkinRateText = user.checkin_rate_percent || user.CheckinRatePercent;
            checkinRate = parseFloat(checkinRateText) / 100;
        } else if (user.checkin_rate || user.CheckinRate) {
            const rate = user.checkin_rate || user.CheckinRate;
            checkinRateText = (rate * 100).toFixed(2) + '%';
            checkinRate = rate;
        } else if ((user.checkin_days || user.CheckinDays) && (user.total_days || user.TotalDays)) {
            const checkinDays = user.checkin_days || user.CheckinDays;
            const totalDays = user.total_days || user.TotalDays;
            checkinRate = checkinDays / totalDays;
            checkinRateText = `${(checkinRate * 100).toFixed(2)}% (${checkinDays}/${totalDays})`;
        }
        
        // 高打卡率高亮显示
        const rateClass = checkinRate >= 0.9 ? 'high-checkin-rate' : '';
        
        // 添加进度条可视化 - 确保横向显示但不影响内容
        const rateCell = `
            <td class="${rateClass} checkin-rate-col">
                <div class="d-flex align-items-center">
                    <div class="progress me-2" style="height: 8px; width: 60px; min-width: 60px; flex-shrink: 0;">
                        <div class="progress-bar ${checkinRate >= 0.9 ? 'bg-success' : checkinRate >= 0.8 ? 'bg-info' : 'bg-primary'}" 
                            role="progressbar" 
                            style="width: ${checkinRate * 100}%;" 
                            aria-valuenow="${checkinRate * 100}" 
                            aria-valuemin="0" 
                            aria-valuemax="100">
                        </div>
                    </div>
                    <span>${checkinRateText}</span>
                </div>
            </td>
        `;
        row.append(rateCell);
    }
    
    return row;
}

// 辅助函数 - 数字补零
function padZero(num) {
    return num < 10 ? '0' + num : num;
}

// 团检组织格式化
function formatCheckGroup(groupText) {
    if (!groupText) return '-';
    
    // 使用更好的显示效果，保证内容完整
    return `<div class="check-group-cell">
               ${groupText}
           </div>`;
} 
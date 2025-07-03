/**
 * 统计页面JavaScript文件
 * 负责处理统计页面的所有JavaScript交互
 */

$(document).ready(function() {
    // 初始化日期选择器
    $('#dateRange').daterangepicker({
        startDate: moment().startOf('month'),
        endDate: moment(),
        maxSpan: { 
            "years": 10 // 支持最多10年的日期范围
        },
        showDropdowns: true, // 允许通过下拉菜单快速选择年/月
        locale: {
            format: 'YYYY-MM-DD',
            applyLabel: '确定',
            cancelLabel: '取消',
            fromLabel: '从',
            toLabel: '至',
            customRangeLabel: '自定义',
            weekLabel: 'W',
            daysOfWeek: ['日', '一', '二', '三', '四', '五', '六'],
            monthNames: ['一月', '二月', '三月', '四月', '五月', '六月',
                '七月', '八月', '九月', '十月', '十一月', '十二月'],
            firstDay: 1
        },
        ranges: {
            '今天': [moment(), moment()],
            '昨天': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
            '过去7天': [moment().subtract(6, 'days'), moment()],
            '过去30天': [moment().subtract(29, 'days'), moment()],
            '本月': [moment().startOf('month'), moment().endOf('month')],
            '上月': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')],
            '过去3个月': [moment().subtract(3, 'month').startOf('day'), moment()],
            '过去6个月': [moment().subtract(6, 'month').startOf('day'), moment()],
            '过去12个月': [moment().subtract(12, 'month').startOf('day'), moment()],
            '所有时间': [moment().subtract(10, 'year'), moment()]
        }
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
    
    // 记录日期格式
    console.log('初始日期设置:');
    console.log('日期范围:', $('#dateRange').val());
    
    // 延迟加载统计数据，确保管理类型已加载完成
    setTimeout(function() {
        loadStatistics();
    }, 500);
    
    // 查询按钮点击事件
    $('#searchBtn').click(function() {
        // 添加按钮点击效果
        const $btn = $(this);
        $btn.prop('disabled', true);
        $btn.html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> 查询中...');
        
        loadStatistics();
        
        setTimeout(() => {
            $btn.prop('disabled', false);
            $btn.html('查询');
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

    // 模态框显示问题修复
    $('#userDetailModal').on('shown.bs.modal', function() {
        console.log('模态框已显示');
        
        // 如果表格内容为空，尝试添加测试数据
        const table = $('#userDetailTable');
        if (table.find('tr').length === 0 || 
            (table.find('tr').length === 1 && table.find('tr').text().includes('暂无数据'))) {
            console.log('表格内容为空');
        }
    });
});

/**
 * 增强下拉菜单动画效果
 */
function enhanceDropdownAnimations() {
    console.log('初始化下拉菜单动画');
    
    // 为日期选择器添加动画效果
    $('#dateRange').on('show.daterangepicker', function(ev, picker) {
        console.log('日期选择器显示');
        setTimeout(() => {
            $('.daterangepicker').addClass('show-animation');
        }, 0);
    });
    
    $('#dateRange').on('hide.daterangepicker', function() {
        $('.daterangepicker').removeClass('show-animation');
    });
    
    // 为表头添加额外样式
    $('head').append(`
    <style>
        /* 确保下拉菜单动画效果 */
        .show-animation {
            animation: dropdown-animation 0.3s ease forwards !important;
        }
        
        /* 模态框行动画效果 */
        #userDetailTable tr {
            transition: all 0.3s ease;
        }
        
        /* 确保用户详情显示正确 */
        #userDetailTable td {
            vertical-align: middle;
        }
    </style>
    `);
    
    // 解决可能的模态框显示问题
    $('#userDetailModal').on('shown.bs.modal', function() {
        console.log('模态框已显示');
        
        // 如果表格内容为空，尝试添加测试数据
        const table = $('#userDetailTable');
        if (table.find('tr').length === 0 || 
            (table.find('tr').length === 1 && table.find('tr').text().includes('暂无数据'))) {
            console.log('表格内容为空');
        }
    });
}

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
    // 获取日期范围
    const dateRange = $('#dateRange').val().split(' - ');
    const startDate = dateRange[0];
    const endDate = dateRange[1];
    
    const params = {
        managementType: $('#managementType').val(),
        startDate: startDate,
        endDate: endDate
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
        console.log(`点击了性别详情按钮：${gender}`);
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
    console.log(`显示用户详情: type=${type}`);
    
    // 获取查询参数
    const dateRange = $('#dateRange').val().split(' - ');
    const startDate = dateRange[0];
    const endDate = dateRange[1];
    const managementType = $('#managementType').val();
    
    // 显示模态框
    $('#userDetailModal').modal('show');
    
    // 显示加载中
    $('#userDetailTable').empty().append(`
        <tr>
            <td colspan="8" class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-3">加载中...</p>
            </td>
        </tr>
    `);
    
    // 更新模态框标题
    let title = '用户详情';
    let titleIcon = 'bi-people';
    let url = '/statistics/users';
    
    if (type === 'total') {
        title = '总参与管理用户详情';
        titleIcon = 'bi-people';
    } else if (type === 'active') {
        title = '活跃用户详情';
        titleIcon = 'bi-star';
        url = '/statistics/active-user-details'; // 使用专用API端点
    } else if (type === 'daily') {
        title = '日活用户详情';
        titleIcon = 'bi-calendar-check';
    }
    
    $('#userDetailModalLabel').html(`<i class="bi ${titleIcon}"></i>${title}`);
    
    // 调用API获取用户数据
    $.ajax({
        url: url,
        method: 'GET',
        data: {
            type: type,
            managementType: managementType,
            startDate: startDate,
            endDate: endDate
        }
    })
    .done(function(response) {
        if (!response || response.length === 0) {
            $('#userDetailTable').empty().append(`
                <tr>
                    <td colspan="8" class="text-center py-5">
                        <div class="d-flex flex-column align-items-center">
                            <i class="bi bi-inbox text-muted" style="font-size: 3rem;"></i>
                            <p class="mt-3 text-muted">暂无${type === 'active' ? '活跃' : type === 'daily' ? '日活' : ''}用户数据</p>
                        </div>
                    </td>
                </tr>
            `);
        } else {
            updateUserDetailModal(response, type);
        }
    })
    .fail(function(error) {
        console.error(`获取${type}用户数据失败:`, error);
        $('#userDetailTable').empty().append(`
            <tr>
                <td colspan="8" class="text-center py-5">
                    <div class="d-flex flex-column align-items-center">
                        <i class="bi bi-exclamation-triangle text-danger" style="font-size: 3rem;"></i>
                        <p class="mt-3 text-danger">获取数据失败，请稍后重试</p>
                    </div>
                </td>
            </tr>
        `);
    });
}

// 显示性别用户详情
function showUserDetailsByGender(gender) {
    console.log(`显示性别用户详情: gender=${gender}`);
    
    // 获取查询参数
    const dateRange = $('#dateRange').val().split(' - ');
    const startDate = dateRange[0];
    const endDate = dateRange[1];
    const managementType = $('#managementType').val();
    
    // 获取性别标识和显示文本
    let genderCode, genderText;
    
    // 处理不同的传入参数格式
    if (gender === 'M' || gender === '男') {
        genderCode = 'M';
        genderText = '男';
    } else {
        genderCode = 'F';
        genderText = '女';
    }
    
    // 显示模态框
    $('#userDetailModal').modal('show');
    
    // 显示加载中
    $('#userDetailTable').empty().append(`
        <tr>
            <td colspan="8" class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-3">加载中...</p>
            </td>
        </tr>
    `);
    
    // 更新模态框标题
    $('#userDetailModalLabel').html(`<i class="bi bi-gender-${genderCode === 'M' ? 'male' : 'female'}"></i>性别-${genderText}用户详情`);
    
    // 调用API获取用户数据
    $.ajax({
        url: '/statistics/users',
        method: 'GET',
        data: {
            type: 'gender',
            gender: genderCode,
            managementType,
            startDate,
            endDate
        }
    })
    .done(function(response) {
        if (!response || response.length === 0) {
            $('#userDetailTable').empty().append(`
                <tr>
                    <td colspan="8" class="text-center py-5">
                        <div class="d-flex flex-column align-items-center">
                            <i class="bi bi-inbox text-muted" style="font-size: 3rem;"></i>
                            <p class="mt-3 text-muted">暂无${genderText}用户数据</p>
                        </div>
                    </td>
                </tr>
            `);
        } else {
            updateUserDetailModal(response, `性别-${genderText}`);
        }
    })
    .fail(function(error) {
        console.error(`获取${genderText}用户数据失败:`, error);
        $('#userDetailTable').empty().append(`
            <tr>
                <td colspan="8" class="text-center py-5">
                    <div class="d-flex flex-column align-items-center">
                        <i class="bi bi-exclamation-triangle text-danger" style="font-size: 3rem;"></i>
                        <p class="mt-3 text-danger">获取数据失败，请稍后重试</p>
                    </div>
                </td>
            </tr>
        `);
    });
}

// 更新用户详情模态框
function updateUserDetailModal(users, type) {
    console.log(`更新用户详情模态框: type=${type}, users=`, users);
    
    // 数据格式处理 - 规范化数据结构
    if (!users) {
        console.warn('用户数据为空');
        users = [];
    } else if (typeof users === 'string') {
        try {
            users = JSON.parse(users);
        } catch (e) {
            console.error('解析JSON字符串失败', e);
            users = [];
        }
    }
    
    // 检查数据结构
    if (users && !Array.isArray(users)) {
        if (users.users && Array.isArray(users.users)) {
            // 兼容 {users: [...]} 的数据结构
            users = users.users;
        } else if (users.data && Array.isArray(users.data)) {
            // 兼容 {data: [...]} 的数据结构
            users = users.data;
        } else {
            // 单个对象转为数组
            users = [users];
        }
    }
    
    // 详细调试信息
    console.log('处理后的数据类型:', typeof users);
    console.log('是否是数组:', Array.isArray(users));
    console.log('数据长度:', Array.isArray(users) ? users.length : 0);
    
    // 如果有数据，输出第一条记录
    if (Array.isArray(users) && users.length > 0) {
        console.log('第一条用户数据:', users[0]);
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
                <td colspan="${type === 'active' ? 9 : 8}" class="text-center py-5">
                    <div class="d-flex flex-column align-items-center">
                        <i class="bi bi-inbox text-muted" style="font-size: 3rem;"></i>
                        <p class="mt-3 text-muted">暂无数据</p>
                    </div>
                </td>
            </tr>
        `);
        
        // 移除生成测试数据的功能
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
        try {
            const row = createUserDetailRow(user, index, type);
            table.append(row);
        } catch (e) {
            console.error('创建用户行出错:', e, user);
        }
    });
    
    // 如果是活跃用户，添加打卡率说明
    if (type === 'active' && users.length > 0) {
        // 添加打卡率说明
        table.append(`
            <tr class="table-info">
                <td colspan="9" class="text-center py-3">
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
    if (!user) {
        console.error('用户数据为空');
        return $('<tr><td colspan="8" class="text-center">无效数据</td></tr>');
    }
    
    // 创建行
    const row = $('<tr></tr>');
    
    try {
        // 序号
        row.append(`<td>${index + 1}</td>`);
        
        // 姓名 - 尝试多种可能的字段名
        const name = user.name || user.Name || user.username || user.UserName || '-';
        row.append(`<td>${name}</td>`);
        
        // 电话 - 尝试多种可能的字段名
        const mobile = user.mobile || user.Mobile || user.phone || user.Phone || 
                     user.telephone || user.Telephone || user.tel || user.Tel || '-';
        row.append(`<td>${mobile}</td>`);
        
        // 性别 - 尝试多种可能的字段名和格式
        const genderRaw = user.gender || user.Gender || user.sex || user.Sex || '-';
        let genderText = genderRaw;
        let genderBadge = '';
        
        // 处理各种性别值格式
        if (genderRaw && genderRaw !== '-') {
            const genderValue = String(genderRaw).toLowerCase();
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
        
        // 年龄 - 尝试多种可能的字段名
        const age = user.age || user.Age || '-';
        row.append(`<td>${age}</td>`);
        
        // 管理模块 - 尝试多种可能的字段名
        const managementModule = user.management_module || user.ManagementModule || 
                              user.module_name || user.ModuleName || 
                              user.module || user.Module || '-';
        row.append(`<td>${managementModule}</td>`);
        
        // 客户经理 - 尝试多种可能的字段名
        const customerManager = user.customer_manager || user.CustomerManager || 
                             user.manager_name || user.ManagerName || 
                             user.manager || user.Manager || '-';
        row.append(`<td>${customerManager}</td>`);
        
        // 医生 - 尝试多种可能的字段名
        const doctor = user.doctor_name || user.DoctorName || 
                    user.doctor || user.Doctor || '-';
        row.append(`<td class="doctor-col">${doctor}</td>`);
        
        // 如果是活跃用户，添加打卡率
        if (type === 'active') {
            let checkinRateDisplay = '-';
            // 尝试多种可能的打卡率字段名和格式
            if (user.hasOwnProperty('checkin_rate_percent')) {
                checkinRateDisplay = user.checkin_rate_percent;
            } else if (user.hasOwnProperty('checkin_rate')) {
                const rate = parseFloat(user.checkin_rate);
                checkinRateDisplay = !isNaN(rate) ? (rate * 100).toFixed(2) + '%' : '-';
            } else if (user.hasOwnProperty('checkin_days') && user.hasOwnProperty('total_days')) {
                const checkinDays = parseInt(user.checkin_days);
                const totalDays = parseInt(user.total_days);
                if (!isNaN(checkinDays) && !isNaN(totalDays) && totalDays > 0) {
                    const rate = checkinDays / totalDays;
                    checkinRateDisplay = (rate * 100).toFixed(2) + '%';
                }
            } else if (user.hasOwnProperty('check_rate')) {
                const rate = parseFloat(user.check_rate);
                checkinRateDisplay = !isNaN(rate) ? (rate * 100).toFixed(2) + '%' : '-';
            }
            
            // 根据打卡率设置样式
            let rateBadgeClass = '';
            if (checkinRateDisplay !== '-') {
                // 提取百分比数值
                const rateValue = parseFloat(checkinRateDisplay);
                if (!isNaN(rateValue)) {
                    if (rateValue >= 90) {
                        rateBadgeClass = 'text-success fw-bold';
                    } else if (rateValue >= 70) {
                        rateBadgeClass = 'text-primary fw-bold';
                    } else {
                        rateBadgeClass = 'text-muted';
                    }
                }
            }
            
            row.append(`<td class="checkin-rate-col ${rateBadgeClass}">${checkinRateDisplay}</td>`);
        }
    } catch (e) {
        console.error('处理用户行数据出错:', e);
        return $('<tr><td colspan="8" class="text-center">数据处理错误</td></tr>');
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
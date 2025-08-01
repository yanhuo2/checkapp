// 主应用逻辑

// 页面初始化
document.addEventListener('DOMContentLoaded', function () {
    initializeApp();
});

// 初始化应用
function initializeApp() {
    console.log('开始初始化应用...');

    // 检查必要的依赖是否已加载
    const dependencies = ['sampleData', 'taskTypes', 'taskTypeConfig', 'formatDate'];
    const missing = dependencies.filter(dep => typeof window[dep] === 'undefined');
    if (missing.length > 0) {
        console.error('缺少依赖:', missing);
        setTimeout(initializeApp, 100); // 延迟重试
        return;
    }

    // 设置默认的时间范围为近3天
    setDateRange('recent3');

    // 设置默认的下次随访日期为一周后
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    if (document.getElementById('next-follow-up-date')) {
        document.getElementById('next-follow-up-date').value = nextWeek.toISOString().split('T')[0];
    }

    // 初始化筛选条件展开收起功能
    initializeFilterCollapse();

    // 初始化数据展示（添加延迟确保DOM完全准备好）
    // 注意：数据加载已由页面初始化脚本(followup-tasks.ejs)中的switchDataSource()完成
    // 这里只需要做UI初始化，避免重复API调用
    setTimeout(async () => {
        console.log('应用UI初始化完成，数据已由switchDataSource()加载');
    }, 50);
}

// 初始化筛选条件展开收起功能
function initializeFilterCollapse() {
    const filterCollapse = document.getElementById('filterCollapse');
    const filterChevron = document.getElementById('filter-chevron');

    if (filterCollapse && filterChevron) {
        filterCollapse.addEventListener('show.bs.collapse', function () {
            filterChevron.style.transform = 'rotate(0deg)';
        });

        filterCollapse.addEventListener('hide.bs.collapse', function () {
            filterChevron.style.transform = 'rotate(-90deg)';
        });
    }
}

// 关闭所有下拉菜单
function closeDropdowns() {
    const dropdowns = document.querySelectorAll('.dropdown-menu.show');
    dropdowns.forEach(dropdown => {
        dropdown.classList.remove('show');
    });
    const dropdownToggles = document.querySelectorAll('[data-bs-toggle="dropdown"][aria-expanded="true"]');
    dropdownToggles.forEach(toggle => {
        toggle.setAttribute('aria-expanded', 'false');
    });
}

// 页面切换
function showPage(pageId) {
    // 关闭下拉菜单
    closeDropdowns();
    // 隐藏所有页面
    const pages = document.querySelectorAll('.page-content');
    pages.forEach(page => page.style.display = 'none');

    // 显示目标页面
    document.getElementById(pageId + '-page').style.display = 'block';

    // 更新导航状态
    const navPills = document.querySelectorAll('.nav-pill');
    navPills.forEach(pill => pill.classList.remove('active'));

    // 根据页面类型设置对应的导航按钮为活跃状态
    let activeNavSelector = '';
    if (pageId === 'tasks') {
        // 随访任务页面，激活随访任务按钮
        activeNavSelector = '.nav-pill[data-page="tasks"]';
    } else {
        // 其他页面，查找对应的导航按钮
        activeNavSelector = `.nav-pill[data-page="${pageId}"]`;
    }

    const activePill = document.querySelector(activeNavSelector);
    if (activePill) {
        activePill.classList.add('active');
    }

    // 根据页面刷新数据 - 避免重复API调用
    // 注意：初始数据已由switchDataSource()加载，这里只在必要时刷新
    switch (pageId) {
        case 'tasks':
            // 任务页面数据已由switchDataSource()加载，无需重复调用
            console.log('切换到任务页面，数据已存在');
            break;
        case 'customers':
            // 检查是否有缓存数据，如果没有则需要加载
            console.log('切换到客户页面，检查数据缓存状态...');
            console.log('缓存数据状态:', window.callCenterAllCustomersCache?.length || 0, '个客户');

            if (typeof loadCustomers === 'function') {
                // loadCustomers会智能判断是否使用缓存数据
                console.log('调用loadCustomers函数...');
                loadCustomers();
            } else {
                console.error('loadCustomers函数不存在');
            }
            break;
        case 'statistics':
            if (typeof updateStatisticsPageWorkloadStats === 'function') {
                updateStatisticsPageWorkloadStats();
            }
            if (typeof renderStatisticsPageTeamWorkload === 'function') {
                renderStatisticsPageTeamWorkload();
            }
            break;
    }
}

// 设置日期范围
function setDateRange(range) {
    const today = new Date();
    const startDateEl = document.getElementById('start-date');
    const endDateEl = document.getElementById('end-date');

    let startDate, endDate;

    switch (range) {
        case 'today':
            startDate = endDate = today;
            break;
        case 'yesterday':
            startDate = endDate = new Date(today.getTime() - 24 * 60 * 60 * 1000);
            break;
        case 'recent3':
            startDate = new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000);
            endDate = today;
            break;
        case 'week':
            const weekStart = new Date(today);
            weekStart.setDate(today.getDate() - today.getDay());
            startDate = weekStart;
            endDate = today;
            break;
        case 'month':
            startDate = new Date(today.getFullYear(), today.getMonth(), 1);
            endDate = today;
            break;
    }

    if (startDateEl) startDateEl.value = startDate.toISOString().split('T')[0];
    if (endDateEl) endDateEl.value = endDate.toISOString().split('T')[0];

    // 不在这里更新按钮状态，由onclick事件处理

    // 触发筛选
    filterTasksByDateRange();
}

// 按日期范围筛选任务
function filterTasksByDateRange() {
    const startDate = document.getElementById('start-date')?.value;
    const endDate = document.getElementById('end-date')?.value;

    if (!startDate || !endDate) {
        console.warn('开始日期或结束日期未设置');
        return;
    }

    // 更新当前显示的日期范围
    const currentDateDisplay = document.getElementById('current-date-display');
    if (currentDateDisplay) {
        if (startDate === endDate) {
            currentDateDisplay.textContent = formatDateChinese(startDate);
        } else {
            currentDateDisplay.textContent = `${formatDateChinese(startDate)} - ${formatDateChinese(endDate)}`;
        }
    }

    // 确保在调用函数之前检查是否已定义
    if (typeof selectedTaskType !== 'undefined') {
        selectedTaskType = '';
    }

    // 数据已在初始化时加载，这里只需要重新渲染界面
    console.log('日期范围已更新，数据由初始化时加载，无需重复调用API');
}

// 设置日期范围并更新按钮状态
function setDateRangeAndUpdateButton(button, range) {
    // 更新按钮状态
    const buttons = button.parentElement.querySelectorAll('.btn-outline-primary');
    buttons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    // 设置日期范围
    setDateRange(range);
} 
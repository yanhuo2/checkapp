document.addEventListener('DOMContentLoaded', function() {
    const positionId = $('#session-data').data('position-id');
    const userId = $('#session-data').data('user-id');
    
    // DOM Elements
    const searchDiagnosisInput = document.getElementById('search-diagnosis');
    const searchStartDateInput = document.getElementById('search-start-date');
    const searchEndDateInput = document.getElementById('search-end-date');
    const searchModuleSelect = document.getElementById('search-module');
    const searchButton = document.getElementById('search-btn');
    const resetButton = document.getElementById('reset-btn');
    const adviceTableBody = document.getElementById('advice-table-body');
    const scrollTopButton = document.getElementById('scroll-top');
    const scrollBottomButton = document.getElementById('scroll-bottom');

    // 保存搜索条件
    function saveSearchValues() {
        localStorage.setItem('adviceList_diagnosis', searchDiagnosisInput.value);
        localStorage.setItem('adviceList_startDate', searchStartDateInput.value);
        localStorage.setItem('adviceList_endDate', searchEndDateInput.value);
        localStorage.setItem('adviceList_module', searchModuleSelect.value);
    }

    // 重置搜索条件
    function resetSearch() {
        searchDiagnosisInput.value = '';
        searchStartDateInput.value = '';
        searchEndDateInput.value = '';
        searchModuleSelect.value = '';
        localStorage.removeItem('adviceList_diagnosis');
        localStorage.removeItem('adviceList_startDate');
        localStorage.removeItem('adviceList_endDate');
        localStorage.removeItem('adviceList_module');
        fetchAdviceList();
    }

    // 初始化管理模块选项
    async function initModuleOptions() {
        try {
            const response = await fetch('/api/advice-module');
            const modules = await response.json();
            searchModuleSelect.innerHTML = '<option value="">全部管理模块</option>';
            modules.forEach(module => {
                const option = document.createElement('option');
                option.value = module.ID;
                option.textContent = module.name;
                searchModuleSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading advice modules:', error);
            showMessage('加载管理模块失败', 'error');
        }
    }

    // 初始化日期选择器
    function initializeDatePicker() {
        const commonConfig = {
            locale: 'zh',
            dateFormat: 'Y-m-d',
            allowInput: true
        };

        // 初始化开始日期选择器
        flatpickr(searchStartDateInput, {
            ...commonConfig,
            onChange: function(selectedDates, dateStr) {
                endDatePicker.set('minDate', dateStr);
                if (searchEndDateInput.value) {
                    if (new Date(searchEndDateInput.value) < new Date(dateStr)) {
                        endDatePicker.setDate(dateStr);
                    }
                    fetchAdviceList();
                }
                saveSearchValues();
            }
        });

        // 初始化结束日期选择器
        const endDatePicker = flatpickr(searchEndDateInput, {
            ...commonConfig,
            onChange: function(selectedDates, dateStr) {
                if (searchStartDateInput.value) {
                    fetchAdviceList();
                }
                saveSearchValues();
            }
        });
    }

    // 获取建议列表
    async function fetchAdviceList() {
        try {
            const params = new URLSearchParams();
            if (searchDiagnosisInput.value) params.append('diagnosis', searchDiagnosisInput.value);
            if (searchStartDateInput.value) params.append('startDate', searchStartDateInput.value);
            if (searchEndDateInput.value) params.append('endDate', searchEndDateInput.value);
            if (searchModuleSelect.value) params.append('moduleId', searchModuleSelect.value);

            const response = await fetch(`/api/users/${userId}/advice?${params.toString()}`);
            if (!response.ok) throw new Error('获取建议列表失败');
            
            const data = await response.json();
            renderAdviceList(data.data || []);
        } catch (error) {
            console.error('Error fetching advice list:', error);
            showMessage('获取建议列表失败', 'error');
        }
    }

    // 渲染建议列表
    function renderAdviceList(adviceList) {
        adviceTableBody.innerHTML = '';
        adviceList.forEach((advice, index) => {
            const row = document.createElement('tr');
            row.className = 'table-row';
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${advice.customerName || '-'}</td>
                <td>${advice.customerPhone || '-'}</td>
                <td>${advice.customerGender || '-'}</td>
                <td>${advice.orderTime || '-'}</td>
                <td>${advice.diagnosisNames || '-'}</td>
                <td>${advice.adviceModuleName || '-'}</td>
                <td>
                    <span class="badge ${advice.status === '已完成' ? 'bg-success' : 'bg-warning'}">
                        ${advice.status || '待处理'}
                    </span>
                </td>
                <td>
                    <button class="btn btn-primary btn-sm" onclick="window.location.href='/AdviceEdit?orderId=${advice.orderId}'">
                        编辑建议
                    </button>
                </td>
            `;
            adviceTableBody.appendChild(row);
        });
    }

    // 初始化页面数据
    async function initializePageData() {
        await initModuleOptions();
        initializeDatePicker();

        // 恢复保存的搜索条件
        searchDiagnosisInput.value = localStorage.getItem('adviceList_diagnosis') || '';
        searchStartDateInput.value = localStorage.getItem('adviceList_startDate') || '';
        searchEndDateInput.value = localStorage.getItem('adviceList_endDate') || '';
        searchModuleSelect.value = localStorage.getItem('adviceList_module') || '';

        fetchAdviceList();
    }

    // 事件监听器
    searchButton.addEventListener('click', () => {
        saveSearchValues();
        fetchAdviceList();
    });

    resetButton.addEventListener('click', resetSearch);

    // 滚动按钮事件
    scrollTopButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    scrollBottomButton.addEventListener('click', () => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));

    // 监听滚动事件来显示/隐藏滚动按钮
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        scrollTopButton.style.display = scrollY > 200 ? 'flex' : 'none';
        scrollBottomButton.style.display = scrollY < (document.documentElement.scrollHeight - window.innerHeight - 200) ? 'flex' : 'none';
    });

    // 初始化页面
    initializePageData();
});

document.addEventListener('DOMContentLoaded', () => {
  // 通过检查cookie中的connect.sid字段来判断用户是否登录
  function isUserLoggedIn() {
    const cookies = document.cookie.split(';');
    return cookies.some((cookie) => cookie.trim().startsWith('connect.sid='));
  }

  // 标记用户是否已登录
  const userLoggedInStatus = isUserLoggedIn();

  // 获取当前登录用户ID - 注释该变量，因为已不需要
  // let userId = null;

  // 尝试从页面元素或全局变量中获取用户ID
  if (typeof window.currentUserId !== 'undefined') {
    userId = window.currentUserId;
  } else if (document.querySelector('meta[name="user-id"]')) {
    const userIdMeta = document.querySelector('meta[name="user-id"]');
    const userIdContent = userIdMeta.getAttribute('content');
    if (userIdContent && userIdContent.trim() !== '') {
      userId = userIdContent;
    }
  }

  const customerTableBody = document.getElementById('customer-table-body');
  const searchDiagnosisInput = document.getElementById('search-diagnosis');
  const searchStartDateInput = document.getElementById('search-start-date');
  const searchEndDateInput = document.getElementById('search-end-date');
  const searchModuleSelect = document.getElementById('search-module');
  const searchDoctorSelect = document.getElementById('search-doctor');
  const searchOrderTypeSelect = document.getElementById('search-order-type');
  const searchGroupNameInput = document.getElementById('search-group-name');
  const searchCustomerNameInput = document.getElementById(
    'search-customer-name',
  );
  const searchCustomerPhoneInput = document.getElementById(
    'search-customer-phone',
  );
  const searchGenderSelect = document.getElementById('search-gender');
  const searchMinAgeInput = document.getElementById('search-min-age');
  const searchMaxAgeInput = document.getElementById('search-max-age');
  const searchHospitalSelect = document.getElementById('search-hospital');
  const searchFollowupStatusSelect = document.getElementById('search-followup-status');
  const adviceModuleSelect = document.getElementById('advice-module-select');
  const doctorSelect = document.getElementById('doctor-select');
  const searchButton = document.getElementById('search-btn');
  const resetButton = document.getElementById('reset-btn');
  const checkAllCheckbox = document.getElementById('check-all');
  const submitButton = document.getElementById('submit-button');

  // 添加搜索区域展开/收起功能
  const toggleSearchBtn = document.getElementById('toggle-search-btn');
  const searchArea = document.querySelector('.search-area');

  // 简化搜索框元素
  const searchCustomerNameCollapsed = document.getElementById(
    'search-customer-name-collapsed',
  );
  const searchStartDateCollapsed = document.getElementById(
    'search-start-date-collapsed',
  );
  const searchEndDateCollapsed = document.getElementById(
    'search-end-date-collapsed',
  );
  const searchGenderCollapsed = document.getElementById('search-gender-collapsed');
  const searchMinAgeCollapsed = document.getElementById('search-min-age-collapsed');
  const searchMaxAgeCollapsed = document.getElementById('search-max-age-collapsed');
  const searchBtnCollapsed = document.getElementById('search-btn-collapsed');
  const resetBtnCollapsed = document.getElementById('reset-btn-collapsed');

  // 从本地存储获取搜索区域状态
  const isSearchAreaCollapsed =
    localStorage.getItem('orderList_searchAreaCollapsed') === 'true';

  // 初始化搜索区域状态
  if (isSearchAreaCollapsed) {
    searchArea.classList.add('collapsed');
    toggleSearchBtn.classList.add('collapsed');
  }

  // 同步展开/收起状态的输入框值
  function syncInputValues(fromCollapsed = false) {
    if (fromCollapsed) {
      // 从收起状态同步到展开状态
      if (searchCustomerNameInput && searchCustomerNameCollapsed) searchCustomerNameInput.value = searchCustomerNameCollapsed.value;
      if (searchGenderSelect && searchGenderCollapsed) searchGenderSelect.value = searchGenderCollapsed.value;
      if (searchMinAgeCollapsed && searchMinAgeInput) searchMinAgeInput.value = searchMinAgeCollapsed.value;
      if (searchMaxAgeCollapsed && searchMaxAgeInput) searchMaxAgeInput.value = searchMaxAgeCollapsed.value;
    } else {
      // 从展开状态同步到收起状态
      if (searchCustomerNameInput && searchCustomerNameCollapsed) searchCustomerNameCollapsed.value = searchCustomerNameInput.value;
      if (searchGenderSelect && searchGenderCollapsed) searchGenderCollapsed.value = searchGenderSelect.value;
      if (searchMinAgeCollapsed && searchMinAgeInput) searchMinAgeCollapsed.value = searchMinAgeInput.value;
      if (searchMaxAgeCollapsed && searchMaxAgeInput) searchMaxAgeCollapsed.value = searchMaxAgeInput.value;
    }
    // 注意：日期选择器值现在由Flatpickr实例间相互同步
  }

  // 分页相关元素
  const pageSizeSelect = document.getElementById('page-size');
  const firstPageBtn = document.getElementById('first-page');
  const prevPageBtn = document.getElementById('prev-page');
  const nextPageBtn = document.getElementById('next-page');
  const lastPageBtn = document.getElementById('last-page');
  const currentPageEl = document.getElementById('current-page');
  const totalPagesEl = document.getElementById('total-pages');
  const currentRangeEl = document.getElementById('current-range');
  const totalCountEl = document.getElementById('total-count');

  // 分页状态变量
  let currentPage = 1;
  let pageSize = 10;
  let totalPages = 1;
  let totalCount = 0;

  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.id = 'cancel-button';
  cancelButton.className = 'btn btn-danger ms-2';
  cancelButton.textContent = '取消分配';

  // 将取消按钮添加到提交按钮后面
  submitButton.parentNode.insertBefore(cancelButton, submitButton.nextSibling);

  // 添加确认对话框
  const modalHtml = `
    <div class="modal fade" id="cancelConfirmModal" tabindex="-1" aria-labelledby="cancelConfirmModalLabel" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="cancelConfirmModalLabel">确认取消分配</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <p>您确定要取消以下订单的管理模块和医生分配吗？</p>
            <div id="selectedOrdersList" class="mt-3"></div>
            <div class="alert alert-warning mt-3">
              <i class="fas fa-exclamation-triangle me-2"></i>
              警告：取消分配后，这些订单的建议内容将无法保留，并且用户将无法登录客户端。
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
            <button type="button" class="btn btn-danger" onclick="confirmCancel()">确认取消</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // 如果模态框不存在，则添加到页面
  if (!document.getElementById('cancelConfirmModal')) {
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }

  // 取消按钮点击事件
  cancelButton.addEventListener('click', () => {
    const selectedCustomers = [];
    document.querySelectorAll('.customer-checkbox').forEach((checkbox) => {
      if (checkbox.checked) {
        const row = checkbox.closest('tr');
        selectedCustomers.push({
          orderId: checkbox.getAttribute('rowKey'),
          name: row.cells[2].textContent,
          phone: row.cells[3].textContent,
        });
      }
    });

    if (selectedCustomers.length === 0) {
      showMessage({
        message: '请选择要取消分配的客户',
        type: 'warning',
      });
      return;
    }

    const ordersList = document.getElementById('selectedOrdersList');
    ordersList.innerHTML = selectedCustomers
      .map(
        (order) => `
      <div class="mb-2">
        <strong>客户姓名：</strong>${order.name}
        <strong class="ms-3">手机号：</strong>${order.phone}
      </div>
    `,
      )
      .join('');

    const modal = new bootstrap.Modal(
      document.getElementById('cancelConfirmModal'),
    );
    modal.show();
  });

  // 确认取消的处理函数
  window.confirmCancel = async function () {
    const selectedOrderIds = [];
    document.querySelectorAll('.customer-checkbox').forEach((checkbox) => {
      if (checkbox.checked) {
        selectedOrderIds.push(checkbox.getAttribute('rowKey'));
      }
    });

    try {
      const response = await fetch('/api/orders/cancel-assignment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderIds: selectedOrderIds,
        }),
      });

      if (!response.ok) {
        throw new Error('取消分配失败');
      }

      // 关闭模态框
      const modal = bootstrap.Modal.getInstance(
        document.getElementById('cancelConfirmModal'),
      );
      modal.hide();

      showMessage({
        message: '已成功取消所选客户的分配',
        type: 'success',
      });

      // 重新加载客户列表
      await fetchCustomers(searchStartDateInput.value, searchEndDateInput.value);
    } catch (error) {
      console.error('Error canceling assignments:', error);
      showMessage({
        message: `取消分配失败：${error.message}`,
        type: 'error',
      });
    }
  };

  let customers = [];
  let filteredCustomers = [];

  // 设置默认日期，结束日期为今天，起始日期为空（查询所有历史数据）
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const startDateStr = null; // 改为null，表示不自动填充开始时间

  // 存储上次搜索的值
  let savedStartDate = '';
  let savedEndDate = '';
  let savedCustomerName = '';
  let savedCustomerPhone = '';
  let savedModule = '';
  let savedDoctor = '';
  let savedOrderType = '';
  let savedGender = '';
  let savedMinAge = '';
  let savedMaxAge = '';
  let savedHospital = '';
  let savedFollowupStatus = '';

  // 直接设置初始值 - 不自动填充开始时间
  searchDiagnosisInput.value = '';
  searchStartDateInput.value = ''; // 不自动填充开始时间
  searchEndDateInput.value = todayStr;
  searchModuleSelect.value = '';
  searchDoctorSelect.value = '';
  searchOrderTypeSelect.value = '';
  searchGroupNameInput.value = '';
  searchCustomerNameInput.value = '';
  searchCustomerPhoneInput.value = '';
  searchGenderSelect.value = '';
  searchMinAgeInput.value = '';
  searchMaxAgeInput.value = '';

  // 添加回车键触发搜索功能
  function handleEnterKeySearch(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchButton.click();
    }
  }

  // 重置搜索条件
  function resetSearch() {
    searchDiagnosisInput.value = '';
    searchStartDateInput.value = ''; // 重置时不自动填充开始时间
    searchEndDateInput.value = todayStr;
    searchModuleSelect.value = '';
    searchDoctorSelect.value = '';
    searchOrderTypeSelect.value = '';
    searchGroupNameInput.value = '';
    searchCustomerNameInput.value = '';
    searchCustomerPhoneInput.value = '';
    searchGenderSelect.value = '';
    searchMinAgeInput.value = '';
    searchMaxAgeInput.value = '';
    
    // 重置医院选择器
    if (searchHospitalSelect) {
      searchHospitalSelect.value = '';
      // 清除本地存储中的医院选择
      localStorage.removeItem('orderList_hospital');
    }
    
    // 重置随访状态选择器
    if (searchFollowupStatusSelect) {
      searchFollowupStatusSelect.value = '';
    }
    
    // 同步收起状态的输入值
    searchCustomerNameCollapsed.value = '';
    searchStartDateCollapsed.value = ''; // 重置时不自动填充开始时间
    searchEndDateCollapsed.value = todayStr;
    searchGenderCollapsed.value = '';
    if (searchMinAgeCollapsed && searchMaxAgeCollapsed) {
      searchMinAgeCollapsed.value = '';
      searchMaxAgeCollapsed.value = '';
    }
    
    currentPage = 1;
    pageSize = 10;
    pageSizeSelect.value = '10';

    fetchCustomers('', todayStr); // 使用空字符串作为起始日期
  }

  // 初始化日期选择器
  async function initializeDatePicker() {
    // 确保两组日期选择器都使用相同的配置
    const commonConfig = {
      dateFormat: 'Y-m-d',
      locale: 'zh',
      inline: false,
      allowInput: true, // 允许手动输入日期
      onReady: function (selectedDates, dateStr, instance) {
        const customStyle = document.createElement('style');
        customStyle.innerHTML = `
          /* 日期样式 */
          .flatpickr-calendar .flatpickr-day:not(.prevMonthDay):not(.nextMonthDay) {
            color: #333 !important;
            background-color: transparent !important;
          }
          
          /* 上个月和下个月的日期 */
          .flatpickr-calendar .flatpickr-day.prevMonthDay,
          .flatpickr-calendar .flatpickr-day.nextMonthDay {
            color: #ccc !important;
            opacity: 1 !important;
          }
          
          /* 选中的日期 */
          .flatpickr-calendar .flatpickr-day.selected {
            background-color: #1a73e8 !important;
            color: white !important;
            border-color: #1a73e8 !important;
            font-weight: 600 !important;
          }
          
          /* 鼠标悬停效果 */
          .flatpickr-calendar .flatpickr-day:hover {
            background-color: #d2e3fc !important;
          }
        `;
        instance.calendarContainer.appendChild(customStyle);
      },
    };

    // 初始化展开状态的开始日期选择器
    flatpickr(searchStartDateInput, {
      ...commonConfig,
      defaultDate: null, // 不设置默认日期，不自动填充开始时间
      onChange: function (selectedDates, dateStr) {
        savedStartDate = dateStr;
        // 设置结束日期选择器的最小日期，只有当有选择日期时才设置
        if (dateStr) {
          const endDatePicker = document.querySelector('#search-end-date')._flatpickr;
          if (endDatePicker) {
            endDatePicker.set('minDate', dateStr);
            if (endDatePicker.selectedDates[0] && new Date(endDatePicker.selectedDates[0]) < new Date(dateStr)) {
              endDatePicker.setDate(dateStr);
            }
          }
        }
        // 同步到收起状态的日期选择器
        if (searchStartDateCollapsed) {
          const collapsedPicker = document.querySelector('#search-start-date-collapsed')._flatpickr;
          if (collapsedPicker) {
            collapsedPicker.setDate(dateStr);
          }
        }
        saveSearchValues();
      }
    });

    // 初始化展开状态的结束日期选择器
    flatpickr(searchEndDateInput, {
      ...commonConfig,
      defaultDate: todayStr,
      // 移除最小日期限制，允许选择任何日期
      onChange: function (selectedDates, dateStr) {
        savedEndDate = dateStr;
        // 同步到收起状态的日期选择器
        if (searchEndDateCollapsed) {
          const collapsedPicker = document.querySelector('#search-end-date-collapsed')._flatpickr;
          if (collapsedPicker) {
            collapsedPicker.setDate(dateStr);
          }
        }
        saveSearchValues();
      }
    });

    // 初始化收起状态的开始日期选择器
    if (searchStartDateCollapsed) {
      flatpickr(searchStartDateCollapsed, {
        ...commonConfig,
        defaultDate: null, // 不设置默认日期，不自动填充开始时间
        onChange: function (selectedDates, dateStr) {
          savedStartDate = dateStr;
          // 设置结束日期选择器的最小日期，只有当有选择日期时才设置
          if (dateStr) {
            const endDatePicker = document.querySelector('#search-end-date-collapsed')._flatpickr;
            if (endDatePicker) {
              endDatePicker.set('minDate', dateStr);
              if (endDatePicker.selectedDates[0] && new Date(endDatePicker.selectedDates[0]) < new Date(dateStr)) {
                endDatePicker.setDate(dateStr);
              }
            }
          }
          // 同步到展开状态的日期选择器
          const expandedPicker = document.querySelector('#search-start-date')._flatpickr;
          if (expandedPicker) {
            expandedPicker.setDate(dateStr);
          }
          saveSearchValues();
        }
      });
    }

    // 初始化收起状态的结束日期选择器
    if (searchEndDateCollapsed) {
      flatpickr(searchEndDateCollapsed, {
        ...commonConfig,
        defaultDate: todayStr,
        // 移除最小日期限制，允许选择任何日期
        onChange: function (selectedDates, dateStr) {
          savedEndDate = dateStr;
          // 同步到展开状态的日期选择器
          const expandedPicker = document.querySelector('#search-end-date')._flatpickr;
          if (expandedPicker) {
            expandedPicker.setDate(dateStr);
          }
          saveSearchValues();
        }
      });
    }
  }

  // 保存搜索值到 localStorage
  function saveSearchValues() {
    // 判断使用哪个输入框的值并保存
    savedStartDate = searchStartDateInput.value;
    savedEndDate = searchEndDateInput.value;
    
    if (searchArea.classList.contains('collapsed')) {
      savedCustomerName = searchCustomerNameCollapsed.value;
    } else {
      savedCustomerName = searchCustomerNameInput.value;
    }
    savedCustomerPhone = searchCustomerPhoneInput.value;
    savedModule = searchModuleSelect.value;
    savedDoctor = searchDoctorSelect.value;
    savedOrderType = searchOrderTypeSelect.value;
    savedGender = searchGenderSelect.value;
    savedMinAge = searchMinAgeInput.value;
    savedMaxAge = searchMaxAgeInput.value;
    
    // 保存医院选择
    if (searchHospitalSelect) {
      savedHospital = searchHospitalSelect.value;
    }

    // 保存随访状态
    savedFollowupStatus = searchFollowupStatusSelect.value;
  }

  // 初始化管理模块选项
  async function initModuleOptions() {
    try {
      const response = await fetch('/api/advice-module');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const modules = await response.json();

      // 清空现有选项
      searchModuleSelect.innerHTML = '<option value="">全部管理模块</option>';
      adviceModuleSelect.innerHTML = '<option value="">请选择管理模块</option>';

      // 添加选项
      modules.forEach((module) => {
        // 为搜索区域的下拉框添加选项
        const searchOption = document.createElement('option');
        searchOption.value = module.ID;
        searchOption.textContent = module.name;
        searchModuleSelect.appendChild(searchOption);

        // 为底部工具栏的下拉框添加选项
        const adviceOption = document.createElement('option');
        adviceOption.value = module.ID;
        adviceOption.textContent = module.name;
        adviceModuleSelect.appendChild(adviceOption);
      });

      // 恢复保存的选择
      if (savedModule) {
        searchModuleSelect.value = savedModule;
      }
    } catch (error) {
      console.error('Failed to fetch advice modules:', error);
      showMessage('获取管理模块列表失败，请刷新页面重试');
    }
  }

  // 初始化医生选项
  async function initDoctorOptions() {
    try {
      const response = await fetch('/api/users/order-doctors');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const doctors = await response.json();

      // 清空现有选项
      searchDoctorSelect.innerHTML = '<option value="">全部医生</option>';
      doctorSelect.innerHTML = '<option value="">请选择医生</option>';

      // 添加选项
      doctors.forEach((doctor) => {
        // 为搜索区域的下拉框添加选项
        const searchOption = document.createElement('option');
        searchOption.value = doctor.ID;
        searchOption.textContent = doctor.name;
        searchDoctorSelect.appendChild(searchOption);

        // 为底部工具栏的下拉框添加选项
        const doctorOption = document.createElement('option');
        doctorOption.value = doctor.ID;
        doctorOption.textContent = doctor.name;
        doctorSelect.appendChild(doctorOption);
      });

      // 恢复保存的选择
      if (savedDoctor) {
        searchDoctorSelect.value = savedDoctor;
      }
    } catch (error) {
      console.error('Failed to fetch doctors:', error);
      showMessage('获取医生列表失败，请刷新页面重试');
    }
  }

  // 获取有订单的日期列表
  async function getDatesWithOrders() {
    try {
      const response = await fetch('/api/orders/dates-with-orders');
      if (!response.ok) {
        throw new Error('Failed to fetch dates with orders');
      }
      const dates = await response.json();
      return dates;
    } catch (error) {
      console.error('Error fetching dates with orders:', error);
      return [];
    }
  }

  // 获取诊断名称列表并设置搜索提示
  async function setupDiagnosisSearch() {
    try {
      const response = await fetch('/api/orders/diagnosis-names');
      if (!response.ok) {
        throw new Error('Failed to fetch diagnosis names');
      }
      const diagnosisNames = await response.json();

      // 创建 datalist 元素
      const datalist = document.createElement('datalist');
      datalist.id = 'diagnosis-list';

      // 添加选项
      diagnosisNames.forEach((name) => {
        const option = document.createElement('option');
        option.value = name;
        datalist.appendChild(option);
      });

      // 添加到页面
      document.body.appendChild(datalist);

      // 将 datalist 与输入框关联
      searchDiagnosisInput.setAttribute('list', 'diagnosis-list');
    } catch (error) {
      console.error('Error setting up diagnosis search:', error);
    }
  }

  // 更新分页信息显示
  function updatePaginationInfo(totalItems, currentPage, pageSize) {
    totalCount = totalItems;
    totalPages = Math.ceil(totalItems / pageSize);

    // 计算当前页显示的记录范围
    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalItems);

    // 更新页面显示
    currentPageEl.textContent = currentPage;
    totalPagesEl.textContent = totalPages;
    currentRangeEl.textContent = totalItems > 0 ? `${start}-${end}` : '0-0';
    totalCountEl.textContent = totalItems;

    // 启用/禁用分页按钮
    firstPageBtn.classList.toggle('disabled', currentPage <= 1);
    prevPageBtn.classList.toggle('disabled', currentPage <= 1);
    nextPageBtn.classList.toggle('disabled', currentPage >= totalPages);
    lastPageBtn.classList.toggle('disabled', currentPage >= totalPages);
  }

  // 获取特定日期范围的客户数据
  const fetchCustomers = async (startDate, endDate) => {
    try {
      // 检查用户是否已登录（通过cookie判断）
      window.globalLoading.show();

      const moduleId = searchModuleSelect.value;
      const doctorId = searchDoctorSelect.value;
      const orderType = searchOrderTypeSelect.value;
      const groupName = searchGroupNameInput.value;
      const diagnosisName = searchDiagnosisInput.value;
      const gender = searchGenderSelect.value;
      const minAge = searchMinAgeInput.value;
      const maxAge = searchMaxAgeInput.value;
      const hospitalName = searchHospitalSelect ? searchHospitalSelect.value : '';
      
      // 获取随访状态筛选条件
      const followupStatus = searchFollowupStatusSelect ? searchFollowupStatusSelect.value : '';

      // 验证年龄输入
      if (minAge && maxAge) {
        // 如果都填写了，但是最小年龄大于最大年龄
        if (parseInt(minAge) > parseInt(maxAge)) {
          showMessage({
            message: '年龄范围有误，起始年龄不能大于截止年龄',
            type: 'warning',
          });
          // 交换两个值
          searchMinAgeInput.value = maxAge;
          searchMaxAgeInput.value = minAge;
          return;
        }
      } else if (minAge && minAge < 0) {
        // 验证起始年龄不小于0
        showMessage({
          message: '起始年龄不能小于0',
          type: 'warning',
        });
        searchMinAgeInput.value = '0';
        return;
      } else if (maxAge && maxAge < 0) {
        // 验证截止年龄不小于0
        showMessage({
          message: '截止年龄不能小于0',
          type: 'warning',
        });
        searchMaxAgeInput.value = '0';
        return;
      }
      // 不再自动填充年龄值，让每个输入框保持原有输入

      // 诊断名称查询可能较慢，添加提示

      // 判断使用哪个输入框的值
      let customerName = '';
      if (
        searchArea.classList.contains('collapsed') &&
        searchCustomerNameCollapsed
      ) {
        customerName = searchCustomerNameCollapsed.value || '';
      } else if (searchCustomerNameInput) {
        customerName = searchCustomerNameInput.value || '';
      }

      const customerPhone = searchCustomerPhoneInput?.value || '';

      let url = `/api/customers/past-day?startDate=${startDate}&endDate=${endDate}`;

      if (moduleId) {
        url += `&moduleId=${moduleId}`;
      }

      if (doctorId) {
        url += `&doctorId=${doctorId}`;
      }

      if (customerName) {
        url += `&customerName=${encodeURIComponent(customerName)}`;
      }

      if (customerPhone) {
        url += `&customerPhone=${encodeURIComponent(customerPhone)}`;
      }

      // 添加订单类型和团检组织名称参数
      if (orderType) {
        url += `&orderType=${encodeURIComponent(orderType)}`;
      }

      if (groupName) {
        url += `&groupName=${encodeURIComponent(groupName)}`;
      }
      
      // 添加诊断名称参数
      if (diagnosisName) {
        url += `&diagnosisName=${encodeURIComponent(diagnosisName)}`;
      }

      // 添加性别和年龄参数
      if (gender) {
        url += `&gender=${encodeURIComponent(gender)}`;
      }

      // 修改年龄参数逻辑
      if (minAge && maxAge) {
        // 两个年龄都有，查询范围
        url += `&minAge=${encodeURIComponent(minAge)}&maxAge=${encodeURIComponent(maxAge)}`;
      } else if (minAge) {
        // 只有起始年龄，查询大于等于该年龄的数据
        url += `&minAge=${encodeURIComponent(minAge)}`;
        // 设置一个非常大的最大年龄值，确保包含所有大于等于最小年龄的数据
        url += `&maxAge=200`;
        console.log(`设置最小年龄过滤: ${minAge}, 最大年龄设为200`);
      } else if (maxAge) {
        // 只有截止年龄，查询0到该年龄的数据
        url += `&minAge=0&maxAge=${encodeURIComponent(maxAge)}`;
      }

      // 添加医院筛选参数
      if (hospitalName) {
        url += `&hospitalName=${encodeURIComponent(hospitalName)}`;
      }

      // 添加随访状态筛选参数
      if (followupStatus) {
        url += `&followupStatus=${encodeURIComponent(followupStatus)}`;
      }

      // 添加分页参数
      url += `&page=${currentPage}&limit=${pageSize}`;

              console.log('Fetching customers with URL:', url);

      let controller;
      let timeoutId;
      
      try {
        // 添加请求超时处理
        controller = new AbortController();
        timeoutId = setTimeout(() => controller.abort(), 30000); // 30秒超时（从15秒增加到30秒）
        
        const response = await fetch(url, {
          signal: controller.signal
        });

        clearTimeout(timeoutId);
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(`HTTP error! status: ${response.status}, message: ${errorData.message || 'Unknown error'}`);
        }

        // 服务器现在返回的是包含分页信息的对象
        const result = await response.json();
        console.log('Fetched Customers Result:', result);

                  // 解构获取客户数据和分页信息
          if (result && result.data) {
            customers = result.data;

            // 更新分页信息
            if (result.pagination) {
              updatePaginationInfo(
                result.pagination.total,
                result.pagination.currentPage,
                result.pagination.limit,
              );
            }

            // 直接渲染客户数据，不再进行本地过滤
            renderCustomers(customers);
          } else {
            // 如果没有数据，清空表格并显示提示信息
            customers = [];
            renderCustomers([]);
            updatePaginationInfo(0, 1, pageSize);
          }
      } catch (error) {
        if (error.name === 'AbortError') {
          // 请求超时处理
          console.error('Request timed out:', error);
          showMessage({
            message: '请求超时，请尝试减少筛选条件或移除诊断名称条件',
            type: 'error',
          });
          // 清空表格并重置状态
          customers = [];
          renderCustomers([]);
          updatePaginationInfo(0, 1, pageSize);
        } else {
          // 其他错误处理
          console.error('Failed to fetch customers:', error);
          showMessage({
            message: `获取客户数据失败：${error.message}`,
            type: 'error',
          });
          // 清空表格并重置状态
          customers = [];
          renderCustomers([]);
          updatePaginationInfo(0, 1, pageSize);
        }
      } finally {
        // 确保在所有情况下都隐藏加载效果
        window.globalLoading.hide();
        // 清理超时计时器
        if (timeoutId) clearTimeout(timeoutId);
      }
    } catch (error) {
      // 外层错误处理，确保无论如何都会隐藏加载效果
      console.error('Unexpected error in fetchCustomers:', error);
      window.globalLoading.hide();
      
      // 清空表格并显示错误信息
      customers = [];
      renderCustomers([]);
      updatePaginationInfo(0, 1, pageSize);
      showMessage({
        message: `获取客户数据失败：意外错误`,
        type: 'error',
      });
    }
  };

  function updateCheckAllState() {
    const checkAllCheckbox = document.getElementById('check-all');
    const customerCheckboxes = document.querySelectorAll('.customer-checkbox');
    const checkedCount = document.querySelectorAll(
      '.customer-checkbox:checked',
    ).length;

    if (customerCheckboxes.length > 0) {
      checkAllCheckbox.checked = checkedCount === customerCheckboxes.length;
      checkAllCheckbox.indeterminate =
        checkedCount > 0 && checkedCount < customerCheckboxes.length;
    } else {
      checkAllCheckbox.checked = false;
      checkAllCheckbox.indeterminate = false;
    }
  }

  // 修改现有的 renderCustomers 函数，以客户维度显示最近一次体检记录，添加随访信息列
  async function renderCustomers(data) {
    // 确保在渲染新数据前清空表格
    customerTableBody.innerHTML = '';

    console.log('Rendering Customers:', data);
    if (!data || data.length === 0) {
      const row = document.createElement('tr');
      row.innerHTML =
        '<td colspan="16" class="text-center">没有找到相关客户</td>';
      customerTableBody.appendChild(row);
      return;
    }

    // 优化DOM操作，使用文档片段一次性添加，减少重排
    const fragment = document.createDocumentFragment();

    // 直接渲染客户数据，显示每个客户的最近一次体检记录
    data.forEach((customer, index) => {
      // 创建状态图标
      const robotIcon = `<i class="fas fa-robot status-icon ${customer.ai_created === true ? 'active' : 'inactive'}"></i>`;
      const humanIcon = `<i class="fas fa-user status-icon ${customer.ai_created === false ? 'active' : 'inactive'}"></i>`;

      // 格式化最近体检时间为年月日时分
      const orderTime = new Date(customer.Check_Date || customer.Order_Time);
      const formattedTime =
        orderTime.getFullYear() +
        '-' +
        String(orderTime.getMonth() + 1).padStart(2, '0') +
        '-' +
        String(orderTime.getDate()).padStart(2, '0') +
        '  ' +
        String(orderTime.getHours()).padStart(2, '0') +
        ':' +
        String(orderTime.getMinutes()).padStart(2, '0');

      // 计算年龄
      let age = '-';
      if (customer.birthday) {
        const birthDate = new Date(customer.birthday);
        const today = new Date();
        let calculatedAge = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (
          monthDiff < 0 ||
          (monthDiff === 0 && today.getDate() < birthDate.getDate())
        ) {
          calculatedAge--;
        }
        age = calculatedAge.toString();
      }
      
      // 格式化性别显示
      let genderDisplay = '-';
      if (customer.gender) {
        if (customer.gender === 'M' || customer.gender === 'm' || customer.gender === '男') {
          genderDisplay = '男';
        } else if (customer.gender === 'F' || customer.gender === 'f' || customer.gender === '女') {
          genderDisplay = '女';
        } else {
          genderDisplay = customer.gender; // 保留原始值
        }
      }

      // 计算序号，考虑分页
      const rowNumber = (currentPage - 1) * pageSize + index + 1;
      
      // 处理随访信息
      let followupInfoHtml = '-';
      
      // 解析随访信息
      try {
        if (customer.followup_info) {
          // 如果是字符串格式，解析为JSON
          let followupInfo = null;
          
          if (typeof customer.followup_info === 'string') {
            // 避免解析空字符串或"null"字符串
            if (customer.followup_info !== '' && customer.followup_info !== 'null') {
              followupInfo = JSON.parse(customer.followup_info);
            }
          } else {
            followupInfo = customer.followup_info;
          }
          
          if (followupInfo && Array.isArray(followupInfo) && followupInfo.length > 0) {
            followupInfoHtml = '';
            followupInfo.forEach(info => {
              // 如果是超时的随访，添加警告样式
              const followupClass = info.isOverdue ? 'text-danger' : '';
              followupInfoHtml += `<div class="${followupClass}">${info.displayText}</div>`;
            });
          }
        }
      } catch (e) {
        console.error('解析随访信息失败:', e, customer.followup_info);
      }

      const html = `
            <tr class="table-row">
                <td><input type="checkbox" class="customer-checkbox" rowKey="${customer.latest_order_id}" customerId="${customer.Customer_ID}"></td>
                <td>${rowNumber}</td>
                <td>${customer.name || '-'}</td>
                <td>${customer.phone || '-'}</td>
                <td>${customer.gender || '-'}</td>
                <td>${age}</td>
                <td>${formattedTime}</td>
                <td>${customer.Order_Type || ''}</td>
                <td>${customer.Check_Group_Name || ''}</td>
                <td>${customer.data_source_name || '-'}</td>
                <td>${customer.diagnosisNames || '-'}</td>
                <td>${customer.Advice_Module_ID ? (customer.AdviceModuleName || '已分配') : '-'}</td>
                <td>${customer.managerName || '-'}</td>
                <td>${customer.doctorName || '-'}</td>
                <td>${followupInfoHtml}</td>
                <td style="text-align: center">${robotIcon}${humanIcon}</td>
                <td>
                    <button type="button" class="btn btn-primary btn-sm btn-edit text-xs">
                        编辑建议
                    </button>
                </td>
            </tr>
        `;

      customerTableBody.insertAdjacentHTML('beforeend', html);
      const row = customerTableBody.lastElementChild;

      // 修改编辑按钮点击事件，使用新窗口打开
      const editBtn = row.querySelector('.btn-edit');
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.open(`/AdviceEdit/${customer.latest_order_id}`, '_blank');
      });

      // 添加行点击事件
      row.addEventListener('click', (e) => {
        if (e.target.closest('.btn-edit')) {
          return;
        }
        const checkbox = row.querySelector('.customer-checkbox');
        checkbox.checked = !checkbox.checked;
        checkbox.dispatchEvent(new Event('change'));
        row.classList.toggle('table-active', checkbox.checked);
      });

      // 添加复选框点击事件
      const checkbox = row.querySelector('.customer-checkbox');
      checkbox.addEventListener('click', (e) => {
        e.stopPropagation();
        row.classList.toggle('table-active', e.target.checked);
        updateCheckAllState();
      });
    });

    // 更新选中状态
    updateCheckAllState();
  }

  // 分页按钮事件处理
  firstPageBtn.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage = 1;
      fetchCustomers(searchStartDateInput.value, searchEndDateInput.value);
    }
  });

  prevPageBtn.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      fetchCustomers(searchStartDateInput.value, searchEndDateInput.value);
    }
  });

  nextPageBtn.addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage++;
      fetchCustomers(searchStartDateInput.value, searchEndDateInput.value);
    }
  });

  lastPageBtn.addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage = totalPages;
      fetchCustomers(searchStartDateInput.value, searchEndDateInput.value);
    }
  });

  // 每页显示数量选择器
  pageSizeSelect.addEventListener('change', () => {
    pageSize = parseInt(pageSizeSelect.value);
    currentPage = 1; // 切换每页数量时，返回第一页
    saveSearchValues();
    fetchCustomers(searchStartDateInput.value, searchEndDateInput.value);
  });

  // 填充医生下拉菜单
  const populateDoctors = async () => {
    try {
      const response = await fetch('/api/users/order-doctors');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const doctors = await response.json();
      console.log('Fetched Doctors:', doctors);

      const doctorSelect = document.getElementById('doctor-select');
      doctorSelect.innerHTML = '<option value="">请选择医生</option>';
      doctors.forEach((doctor) => {
        const option = document.createElement('option');
        option.value = doctor.ID;
        option.textContent = doctor.name;
        doctorSelect.appendChild(option);
      });
    } catch (error) {
      console.error('Failed to fetch doctors:', error);
      showMessage({
        message: '获取医生列表失败，请刷新页面重试',
        type: 'error',
      });
    }
  };

  // 填充 Advice_Module 下拉菜单
  const populateAdviceModules = async () => {
    try {
      const response = await fetch('/api/advice-module');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const adviceModules = await response.json();
      // console.log("Fetched Advice Modules:", adviceModules); // 添加日志记录

      const adviceModuleSelect = document.getElementById(
        'advice-module-select',
      );
      adviceModuleSelect.innerHTML = '<option value="">请选择管理模块</option>'; // 清空容器
      adviceModules.forEach((module) => {
        if (module.ID !== undefined && module.name !== undefined) {
          const option = document.createElement('option');
          option.value = module.ID;
          option.textContent = module.name;
          adviceModuleSelect.appendChild(option);
        } else {
          console.error('Undefined ID or Name in Advice Module:', module); // 添加日志记录
        }
      });
    } catch (error) {
      console.error('Failed to fetch advice modules:', error);
    }
  };

  // 初始化订单类型选项
  async function initOrderTypes() {
    try {
      const response = await fetch('/api/orders/order-types');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const orderTypes = await response.json();

      // 清空现有选项
      searchOrderTypeSelect.innerHTML =
        '<option value="">全部订单类型</option>';

      // 添加选项
      orderTypes.forEach((type) => {
        const option = document.createElement('option');
        option.value = type;
        option.textContent = type;
        searchOrderTypeSelect.appendChild(option);
      });

      // 恢复保存的选择
      if (savedOrderType) {
        searchOrderTypeSelect.value = savedOrderType;
      }
    } catch (error) {
      console.error('Failed to fetch order types:', error);
      showMessage('获取订单类型列表失败，请刷新页面重试');
    }
  }

  // 加载医院列表
  async function initHospitals() {
    try {
      const response = await fetch('/api/orders/hospitals');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const hospitals = await response.json();

      // 清空现有选项，使用外部已定义的searchHospitalSelect变量
      if (!searchHospitalSelect) return;

      searchHospitalSelect.innerHTML = '<option value="">全部医院</option>';

      // 添加选项
      hospitals.forEach((hospital) => {
        const option = document.createElement('option');
        option.value = hospital;
        option.textContent = hospital;
        searchHospitalSelect.appendChild(option);
      });

      // 尝试从本地存储恢复选择
      const savedHospital = localStorage.getItem('orderList_hospital');
      if (savedHospital) {
        searchHospitalSelect.value = savedHospital;
      }
    } catch (error) {
      console.error('Failed to fetch hospitals:', error);
      showMessage({
        message: '获取医院列表失败，请刷新页面重试',
        type: 'error',
      });
    }
  }

  // 事件监听器
  searchButton.addEventListener('click', () => {
    currentPage = 1; // 搜索时重置为第一页
    saveSearchValues();
    fetchCustomers(searchStartDateInput.value, searchEndDateInput.value);
  });

  resetButton.addEventListener('click', resetSearch);

  // 为收起状态的搜索按钮添加事件监听
  if (searchBtnCollapsed) {
    searchBtnCollapsed.addEventListener('click', () => {
      syncInputValues(true); // 从收起状态同步到展开状态
      // 直接调用fetchCustomers，保证接口一定被调用
      currentPage = 1;
      saveSearchValues();
      fetchCustomers(searchStartDateInput.value, searchEndDateInput.value);
    });
  }

  // 为收起状态的重置按钮添加事件监听
  if (resetBtnCollapsed) {
    resetBtnCollapsed.addEventListener('click', () => {
      // 重置收起状态的输入框
      searchCustomerNameCollapsed.value = '';
      searchStartDateCollapsed.value = ''; // 重置时不自动填充开始时间
      searchEndDateCollapsed.value = todayStr;

      // 同步到展开状态的搜索区域
      syncInputValues(true);

      // 执行主重置按钮的点击事件
      resetButton.click();
    });
  }

  // 监听搜索条件变化，客户姓名、电话、诊断名称、订单类型、团检组织名称等
  // 修改这些事件监听器，只保存值而不触发搜索
  searchModuleSelect.addEventListener('change', saveSearchValues);
  searchDoctorSelect.addEventListener('change', saveSearchValues);
  searchDiagnosisInput.addEventListener('input', saveSearchValues);
  searchOrderTypeSelect.addEventListener('change', saveSearchValues);
  searchGroupNameInput.addEventListener('input', saveSearchValues);
  searchCustomerNameInput.addEventListener('input', saveSearchValues);
  searchCustomerPhoneInput.addEventListener('input', saveSearchValues);
  searchGenderSelect.addEventListener('change', saveSearchValues);
  searchMinAgeInput.addEventListener('input', saveSearchValues);
  searchMaxAgeInput.addEventListener('input', saveSearchValues);
  
  // 添加医院筛选器的变更事件监听
  if (searchHospitalSelect) {
    searchHospitalSelect.addEventListener('change', function() {
      // 保存到本地存储
      localStorage.setItem('orderList_hospital', this.value);
      saveSearchValues();
    });
  }

  // 添加随访状态筛选器的变更事件监听
  if (searchFollowupStatusSelect) {
    searchFollowupStatusSelect.addEventListener('change', saveSearchValues);
  }

  // 添加回车键触发搜索的事件监听器
  searchDiagnosisInput.addEventListener('keydown', handleEnterKeySearch);
  searchGroupNameInput.addEventListener('keydown', handleEnterKeySearch);
  searchCustomerNameInput.addEventListener('keydown', handleEnterKeySearch);
  searchCustomerPhoneInput.addEventListener('keydown', handleEnterKeySearch);
  searchGenderSelect.addEventListener('keydown', handleEnterKeySearch);
  searchMinAgeInput.addEventListener('keydown', handleEnterKeySearch);
  searchMaxAgeInput.addEventListener('keydown', handleEnterKeySearch);
  
  // 为医院选择框添加回车键搜索事件
  if (searchHospitalSelect) {
    searchHospitalSelect.addEventListener('keydown', handleEnterKeySearch);
  }

  // 全选复选框
  checkAllCheckbox.addEventListener('change', (event) => {
    const isChecked = event.target.checked;
    const checkboxes = document.querySelectorAll('.customer-checkbox');
    checkboxes.forEach((checkbox) => {
      checkbox.checked = isChecked;
      // 触发 change 事件
      checkbox.dispatchEvent(new Event('change'));
      // 更新行的选中状态
      checkbox.closest('tr').classList.toggle('table-active', isChecked);
    });
  });

  // 阻止全选复选框的点击事件冒泡
  checkAllCheckbox.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  // 提交按钮
  submitButton.addEventListener('click', async () => {
    const selectedOrders = [];
    const selectedDoctorId = document.getElementById('doctor-select').value;
    const selectedAdviceModuleId = document.getElementById(
      'advice-module-select',
    ).value;
    const selectedAdviceModuleName = document.getElementById(
      'advice-module-select',
    ).options[document.getElementById('advice-module-select').selectedIndex]
      .text;

    if (!selectedDoctorId || !selectedAdviceModuleId) {
      showMessage({
        message: '请选择医生和管理模块',
        type: 'warning',
      });
      return;
    }

    // 获取选中的客户
    document.querySelectorAll('.customer-checkbox').forEach((checkbox) => {
      if (checkbox.checked) {
        const customerId = checkbox.getAttribute('customerId');
        // 从当前页面的数据中查找订单信息
        const row = checkbox.closest('tr');
        const cells = row.cells;
        const orderInfo = {
          Customer_ID: customerId,
          name: cells[2].textContent,
          phone: cells[3].textContent,
        };
        selectedOrders.push(orderInfo);
      }
    });

    if (selectedOrders.length === 0) {
      showMessage({
        message: '请选择客户',
        type: 'warning',
      });
      return;
    }

    try {
      // 获取当前登录用户的ID
      const currentUserResponse = await fetch('/api/users/current');
      if (!currentUserResponse.ok) {
        throw new Error('Failed to get current user information');
      }
      const currentUser = await currentUserResponse.json();

      // 获取选中的建议模块的所有建议类型
      const adviceTypesResponse = await fetch(
        `/api/advice-module-advice-type/${selectedAdviceModuleId}`,
      );
      if (!adviceTypesResponse.ok) {
        throw new Error('获取建议类型失败');
      }
      const adviceTypeIds = await adviceTypesResponse.json();

      if (!adviceTypeIds || adviceTypeIds.length === 0) {
        throw new Error('所选建议模块没有关联的建议类型');
      }

      // 提交所有选中的订单
      const advicePromises = selectedOrders.flatMap((order) => {
        // 为每个订单的每个建议类型创建建议记录
        return adviceTypeIds.map((adviceTypeId) => {
          const adviceData = {
            customerId: parseInt(order.Customer_ID), // 使用customerId而不是orderId
            adviceModuleId: parseInt(selectedAdviceModuleId),
            adviceTypeId: adviceTypeId,
            adviceText: '',
            assignUserId: currentUser.ID,
            adviceUserId: parseInt(selectedDoctorId),
            enable: 0,
          };

          return fetch('/api/advice/create-or-update', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(adviceData),
          }).then(async (response) => {
            const data = await response.json();
            if (!response.ok) {
              throw new Error(data.message || `提交订单 ${order.Customer_ID} 失败`);
            }
            return data;
          });
        });
      });

      await Promise.all(advicePromises);

      showMessage({
        message: '建议已成功提交',
        type: 'success',
      });

      // 重新获取最新数据
      await fetchCustomers(searchStartDateInput.value, searchEndDateInput.value);
    } catch (error) {
      console.error('Failed to submit advice:', error);
      showMessage({
        message: error.message || '提交失败，请重试',
        type: 'error',
      });
    }
  });

  // 返回顶部和底部按钮功能
  const scrollTopBtn = document.getElementById('scroll-top');
  const scrollBottomBtn = document.getElementById('scroll-bottom');
  const tableBodyContainer = document.querySelector('.table-body-container');

  // 添加切换搜索区域展开/收起的事件
  if (toggleSearchBtn) {
    toggleSearchBtn.addEventListener('click', () => {
      searchArea.classList.toggle('collapsed');
      toggleSearchBtn.classList.toggle('collapsed');
      
      // 切换状态时同步输入框值
      if (searchArea.classList.contains('collapsed')) {
        // 从展开状态同步到收起状态
        syncInputValues(false);
        // 优化折叠状态下的表格高度
        tableBodyContainer.style.maxHeight = 'none'; // 移除固定高度限制
      } else {
        // 从收起状态同步到展开状态
        syncInputValues(true);
        // 优化展开状态下的表格高度，考虑到我们已经将搜索行从三行减少到两行
        tableBodyContainer.style.maxHeight = 'none'; // 移除固定高度限制
      }
      
      // 添加延迟以确保DOM更新后滚动到最上方（可选）
      setTimeout(() => {
        tableBodyContainer.scrollTo({
          top: 0,
          behavior: 'auto'
        });
      }, 50);
    });
  }

  // 如果搜索区域已收起，设置收起状态的默认值
  if (
    searchCustomerNameCollapsed &&
    searchStartDateCollapsed &&
    searchEndDateCollapsed
  ) {
    searchCustomerNameCollapsed.value = searchCustomerNameInput.value || '';
    // 注意：日期值已在initializeDatePicker中设置，这里不需要额外设置
    
    // 添加回车键触发搜索事件
    searchCustomerNameCollapsed.addEventListener('keydown', handleEnterKeySearch);
  }

  // 如果搜索区域已收起，调整表格高度
  if (isSearchAreaCollapsed && tableBodyContainer) {
    tableBodyContainer.style.maxHeight = 'none'; // 移除固定高度限制
  } else if (tableBodyContainer) {
    tableBodyContainer.style.maxHeight = 'none'; // 移除固定高度限制
  }

  // 返回顶部
  scrollTopBtn.addEventListener('click', () => {
    tableBodyContainer.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  });

  // 返回底部
  scrollBottomBtn.addEventListener('click', () => {
    tableBodyContainer.scrollTo({
      top: tableBodyContainer.scrollHeight,
      behavior: 'smooth',
    });
  });

  // 控制按钮显示/隐藏
  tableBodyContainer.addEventListener('scroll', () => {
    const scrollTop = tableBodyContainer.scrollTop;
    const scrollHeight = tableBodyContainer.scrollHeight;
    const clientHeight = tableBodyContainer.clientHeight;

    // 当表格内容区域滚动超过100px时显示返回顶部按钮
    scrollTopBtn.style.display = scrollTop > 100 ? 'flex' : 'none';

    // 当距离底部超过100px时显示返回底部按钮
    scrollBottomBtn.style.display =
      scrollHeight - scrollTop - clientHeight > 100 ? 'flex' : 'none';
  });

  // 添加页面可见性变化监听
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      // 当页面变为可见时，重新获取数据
      if (searchEndDateInput.value) {
        // 使用当前设置的日期范围
        fetchCustomers(searchStartDateInput.value, searchEndDateInput.value);
      } else {
        // 如果没有设置结束日期，使用当前日期作为结束日期
        fetchCustomers(searchStartDateInput.value, todayStr);
      }
    }
  });

  // 初始化页面数据
  async function initializePageData() {
    try {

      setupDiagnosisSearch()

      // 初始化控件和日期选择器
      await Promise.all([
        initModuleOptions(),
        initDoctorOptions(),
        initOrderTypes(),
        initHospitals(),
      ]);
      
      // 初始化日期选择器必须在其他初始化之后
      await initializeDatePicker();
      
      // 使用空起始日期和当前日期作为结束日期获取客户数据
      await fetchCustomers('', todayStr);
    } catch (error) {
      console.error('Error initializing page:', error);
      showMessage('页面初始化失败，请刷新重试');
    }
  }

  // 初始化页面时执行一次搜索
  initializePageData();

  // 收起状态下的操作
  if (searchCustomerNameCollapsed) {
    searchCustomerNameCollapsed.addEventListener('input', () => {
      searchCustomerNameInput.value = searchCustomerNameCollapsed.value;
    });
  }

  if (searchGenderCollapsed) {
    searchGenderCollapsed.addEventListener('change', () => {
      searchGenderSelect.value = searchGenderCollapsed.value;
    });
  }
  
  if (searchMinAgeCollapsed) {
    searchMinAgeCollapsed.addEventListener('input', () => {
      searchMinAgeInput.value = searchMinAgeCollapsed.value;
    });
  }
  
  if (searchMaxAgeCollapsed) {
    searchMaxAgeCollapsed.addEventListener('input', () => {
      searchMaxAgeInput.value = searchMaxAgeCollapsed.value;
    });
  }
});
